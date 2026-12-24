/**
 * Contas de IA do Pauta Bot (como no OpenMausBot): várias contas por provedor, cada uma com a sua pasta de login.
 * Nada de senha ou token passa por aqui: o login é feito pelo próprio programa do provedor, numa janela de terminal.
 *
 * - GET    /api/contas              → { contas, modelos }
 * - POST   /api/contas              { conta } (cria ou atualiza)
 * - POST   /api/contas/remover      { id }
 * - POST   /api/contas/entrar       { id } → abre o terminal de login daquela conta
 *
 * Arquivo: ~/.pauta-bot/contas.json. A ordem e as permissões por agente orientam a escolha da conta.
 */
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PASTA_DADOS } from './runtime-config';
import { spawn } from 'node:child_process';
import type { Plugin } from 'vite';
import { forcarVerificacaoClaude, iniciarLoginClaudeMac, resolverClaude, verificarLoginClaude } from './claude-local';
import { testarContaIA, contasParaAgente, LIMITE_CONTA } from './motor-ia';
import { opcoesDoTurno } from './politica-conta';
import { consultarVerificacao, invalidarVerificacao, verificarConexao } from './verificacao-conexao';

export type Provedor = 'antigravity' | 'claude' | 'claude-api' | 'chatgpt' | 'openai-api' | 'gemini' | 'gemini-api' | 'grok' | 'kimi' | 'openrouter';

/** Catálogo de provedores: nome, como entra (login ou chave) e de onde vem a lista de modelos. */
export const CATALOGO: Record<Provedor, { nome: string; via: 'login' | 'chave'; dominio: string; lista?: string; padrao: string[]; dica: string }> = {
  claude: { nome: 'Claude', via: 'login', dominio: 'claude.ai', lista: 'claude', padrao: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-fable-5-2'], dica: 'Assinatura Pro, Max ou Team. Entra pelo navegador.' },
  'claude-api': { nome: 'Claude API', via: 'chave', dominio: 'claude.ai', lista: 'claudeApi', padrao: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-fable-5-2'], dica: 'Chave do console da Anthropic. Paga por uso.' },
  chatgpt: { nome: 'ChatGPT', via: 'login', dominio: 'chatgpt.com', lista: 'chatgpt', padrao: ['gpt-6.2-astra', 'gpt-6.2-sol'], dica: 'Assinatura Plus ou Pro. Entra pelo navegador.' },
  'openai-api': { nome: 'OpenAI API', via: 'chave', dominio: 'openai.com', lista: 'codex', padrao: ['gpt-6.2-astra', 'gpt-6.2-sol'], dica: 'Chave da plataforma OpenAI. Paga por uso.' },
  antigravity: { nome: 'Antigravity', via: 'login', dominio: 'antigravity.google', lista: 'antigravity', padrao: ['gemini-4-argon', 'gemini-4-hydrogen', 'gemini-4-neon', 'gemini-4-carbon'], dica: 'CLI agy do Antigravity (Gemini 4 Argon, Hydrogen, Neon e Carbon). Argon é o mais barato.' },
  gemini: { nome: 'Gemini', via: 'login', dominio: 'gemini.google.com', lista: 'antigravity', padrao: ['gemini-4-argon', 'gemini-4-hydrogen', 'gemini-4-neon', 'gemini-4-carbon'], dica: 'Conta Google. Entra pelo navegador.' },
  'gemini-api': { nome: 'Gemini API', via: 'chave', dominio: 'gemini.google.com', lista: 'antigravity', padrao: ['gemini-4-argon', 'gemini-4-hydrogen', 'gemini-4-neon', 'gemini-4-carbon'], dica: 'Chave do Google AI Studio.' },
  grok: { nome: 'Grok', via: 'chave', dominio: 'x.ai', lista: 'grok', padrao: ['grok-4.7'], dica: 'Chave da xAI.' },
  kimi: { nome: 'Kimi', via: 'chave', dominio: 'kimi.com', lista: 'kimi', padrao: ['kimi-code/k3'], dica: 'Chave da Moonshot.' },
  openrouter: { nome: 'OpenRouter', via: 'chave', dominio: 'openrouter.ai', padrao: ['anthropic/claude-opus-5.5', 'openai/gpt-6.2', 'google/gemini-3.8-flash', 'deepseek/deepseek-v4'], dica: 'Uma chave para vários modelos de vários provedores.' },
};
export interface Conta {
  id: string;
  provedor: Provedor;
  apelido: string;
  tipo: 'assinatura' | 'api';
  plano?: string;
  /** Pasta de login desta conta (CLAUDE_CONFIG_DIR / CODEX_HOME / GEMINI home). */
  pasta: string;
  modelo?: string;
  /** Modelo rápido para conversa no chat (ex.: claude-sonnet-5-5 ou claude-haiku-5-5). */
  modeloChat?: string;
  /** Agentes que usam esta conta ([] = todos). */
  bots: string[];
  ativa: boolean;
  ordem: number;
  ultimoUso?: string;
  ultimoLimite?: string;
  /** Chave de API (só contas por chave). Nunca volta inteira para a tela. */
  chave?: string;
}

const DIR = PASTA_DADOS;
const ARQ = path.join(DIR, 'contas.json');
const HOME = os.homedir();

/** Pasta padrão de login de cada provedor. */
const PADRAO: Record<'claude' | 'chatgpt' | 'gemini', string> = {
  claude: path.join(HOME, '.claude'),
  chatgpt: path.join(HOME, '.codex'),
  gemini: path.join(HOME, '.gemini'),
};
const noMac = process.platform === 'darwin';
const loginsMac = new Map<string, Awaited<ReturnType<typeof verificarLoginClaude>>>();

export async function prepararContasClaudeMac(lista?: Conta[]) {
  if (!noMac) return;
  const pastas = new Set([PADRAO.claude, ...(lista ?? lerContas()).filter((c) => c.provedor === 'claude').map((c) => c.pasta)]);
  const provedoresOmb = path.join(HOME, '.openmausbot', 'providers');
  if (fs.existsSync(provedoresOmb)) {
    for (const nome of fs.readdirSync(provedoresOmb)) {
      if (/^claude-[0-9a-f-]{8,}$/.test(nome)) pastas.add(path.join(provedoresOmb, nome));
    }
  }
  await Promise.all([...pastas].map(async (pasta) => {
    const estado = await verificarLoginClaude(pasta);
    loginsMac.set(pasta, estado);
  }));
}

const configTeste = (c: Conta) => [c.provedor, c.pasta, c.chave, c.modelo, c.modeloChat];

function estadoDaConta(c: Conta) {
  const login = noMac && c.provedor === 'claude' ? loginsMac.get(c.pasta) : undefined;
  const logadaNaConta = credencialLocal(c);
  const teste = consultarVerificacao(`ia:${c.id}`, configTeste(c));
  const limite = Date.parse(c.ultimoLimite ?? '');
  const ultimoUso = Date.parse(c.ultimoUso ?? '');
  const limiteRecente = limite > (ultimoUso || 0) && Date.now() >= limite && Date.now() - limite < 60 * 60_000;
  const verificada = !!(c.ativa && logadaNaConta && teste?.ok && teste.recente && !limiteRecente);
  const status = !c.ativa ? 'pausada' : !logadaNaConta ? 'sem-credencial' : limiteRecente ? 'limite-relatado'
    : teste?.verificando ? 'testando' : verificada ? 'verificada' : teste?.recente && !teste.ok ? 'indisponivel' : 'nao-verificada';
  const aviso = status === 'limite-relatado' ? 'O provedor sinalizou um limite. A renovação não foi informada.'
    : status === 'indisponivel' ? 'Este modelo não respondeu ao último teste.'
    : status === 'sem-credencial' ? 'Reconecte esta conta para usá-la.' : undefined;
  return { logada: logadaNaConta, verificada, verificando: !!teste?.verificando, aguardando: !!login?.aguardando,
    status, aviso, evidencias: {
      origem: verificada ? 'resposta-do-modelo' : logadaNaConta ? 'configuracao-local' : 'nenhuma',
      ultimoTeste: teste?.testadoEm ? { em: teste.testadoEm, respondeu: teste.ok, recente: teste.recente } : null,
      permissao: { origem: 'configuracao-do-pauta', agentes: [...(c.bots ?? [])], todosOsAgentes: !c.bots?.length, escoposDoProvedor: null },
      cobranca: CATALOGO[c.provedor].via === 'chave' ? 'api-por-uso' : 'conta-conectada', valor: null,
    } };
}

/** Arquivo que só existe depois do login (só checamos se existe; o conteúdo nunca é lido). */
export function credencialLocal(c: Conta) {
  if (CATALOGO[c.provedor]?.via === 'chave') return !!c.chave?.trim();
  const p = c.pasta;
  if (c.provedor === 'claude' && noMac && loginsMac.has(p)) return loginsMac.get(p)!.logada;
  if (c.provedor === 'claude') return fs.existsSync(path.join(p, '.credentials.json')) || (p === PADRAO.claude && fs.existsSync(path.join(HOME, '.claude.json')));
  if (c.provedor === 'chatgpt') return fs.existsSync(path.join(p, 'auth.json'));
  if (c.provedor === 'antigravity') return path.resolve(c.pasta) === path.resolve(PADRAO.gemini) && (comandoNoPath('agy') || fs.existsSync(path.join(HOME, 'AppData', 'Local', 'agy', 'bin', 'agy.exe')) || fs.existsSync(path.join(HOME, 'AppData', 'Local', 'agy', 'bin', 'agy')));
  return fs.existsSync(path.join(p, 'oauth_creds.json')) || fs.existsSync(path.join(p, 'google_accounts.json'));
}

/** Primeira vez: importa o que já existe neste PC (Claude Code, perfis do OpenMausBot, Codex, Gemini). */
function descobrir(): Conta[] {
  const achadas: Conta[] = [];
  const add = (provedor: Provedor, apelido: string, pasta: string, plano?: string) =>
    achadas.push({ id: `${provedor}-${achadas.length + 1}`, provedor, apelido, tipo: 'assinatura', plano, pasta, bots: [], ativa: true, ordem: achadas.length });
  if (fs.existsSync(PADRAO.claude)) add('claude', 'Claude principal', PADRAO.claude);
  const omb = path.join(HOME, '.openmausbot', 'providers');
  if (fs.existsSync(omb)) {
    fs.readdirSync(omb).filter((d) => /^claude-[0-9a-f-]{8,}$/.test(d)).forEach((d, i) => add('claude', `Claude ${i + 2} (OpenMausBot)`, path.join(omb, d)));
  }
  if (fs.existsSync(PADRAO.chatgpt)) add('chatgpt', 'ChatGPT', PADRAO.chatgpt);
  if (fs.existsSync(PADRAO.gemini)) {
    add('gemini', 'Gemini', PADRAO.gemini);
    if (cliInstalado('antigravity', PADRAO.gemini)) add('antigravity', 'Antigravity', PADRAO.gemini);
  }
  return achadas;
}

type ProvedorLocal = 'claude' | 'chatgpt' | 'antigravity' | 'gemini';

const CHATS_LOCAIS: Array<{ provedor: ProvedorLocal; nome: string; descricao: string; cmd: string; pasta: string }> = [
  { provedor: 'claude', nome: 'Claude', descricao: 'Assinatura Pro, Max ou Team', cmd: 'claude', pasta: PADRAO.claude },
  { provedor: 'chatgpt', nome: 'ChatGPT', descricao: 'Assinatura Plus ou Pro', cmd: 'codex', pasta: PADRAO.chatgpt },
  { provedor: 'antigravity', nome: 'Antigravity', descricao: 'Conta Google · Gemini 4', cmd: 'agy', pasta: PADRAO.gemini },
  { provedor: 'gemini', nome: 'Gemini', descricao: 'Conta Google · Gemini CLI', cmd: 'gemini', pasta: PADRAO.gemini },
];

function comandoNoPath(nome: string): boolean {
  const pathEnv = process.env.PATH ?? '';
  const dirs = pathEnv.split(path.delimiter).filter(Boolean);
  const sufixos = process.platform === 'win32' ? ['', '.exe', '.cmd', '.bat'] : [''];
  for (const dir of dirs) {
    for (const suf of sufixos) {
      try {
        if (fs.existsSync(path.join(dir, `${nome}${suf}`))) return true;
      } catch { /* ignora diretório inválido */ }
    }
  }
  return false;
}

function cliInstalado(provedor: ProvedorLocal, pasta: string): boolean {
  if (provedor === 'claude') {
    if (noMac) return resolverClaude() !== 'claude' || comandoNoPath('claude');
    return fs.existsSync(path.join(HOME, '.local', 'bin', 'claude.exe')) || comandoNoPath('claude') || fs.existsSync(pasta);
  }
  if (provedor === 'antigravity') {
    return (
      fs.existsSync(path.join(HOME, 'AppData', 'Local', 'agy', 'bin', 'agy.exe')) ||
      fs.existsSync(path.join(HOME, 'AppData', 'Local', 'agy', 'bin', 'agy')) ||
      comandoNoPath('agy')
    );
  }
  if (provedor === 'chatgpt') return comandoNoPath('codex') || fs.existsSync(pasta);
  return comandoNoPath('gemini') || fs.existsSync(pasta);
}

function logadoNaPastaPadrao(provedor: ProvedorLocal, pasta: string): boolean {
  return credencialLocal({
    id: provedor,
    provedor,
    apelido: provedor,
    tipo: 'assinatura',
    pasta,
    bots: [],
    ativa: true,
    ordem: 0,
  });
}

function detectarLocais(lista: Conta[]) {
  return CHATS_LOCAIS.map((item) => {
    const daLista = lista.filter((c) => c.provedor === item.provedor);
    const ativaConectada = daLista.find((c) => c.ativa && credencialLocal(c));
    const algumaLogada = daLista.find((c) => credencialLocal(c));
    const logadoNoPc = !!algumaLogada || logadoNaPastaPadrao(item.provedor, item.pasta);
    const conta = ativaConectada ?? algumaLogada ?? daLista[0];
    const estado = conta && estadoDaConta(conta);
    return {
      provedor: item.provedor,
      nome: item.nome,
      descricao: item.descricao,
      instalado: cliInstalado(item.provedor, item.pasta),
      logadoNoPc,
      conectado: !!ativaConectada && !!estado?.verificada,
      contaId: conta?.id,
      ...(estado && {
        aguardando: !!(estado.aguardando || estado.verificando),
        aviso: estado.aviso,
      }),
    };
  });
}

export function lerContas(): Conta[] {
  try {
    if (fs.existsSync(ARQ)) return JSON.parse(fs.readFileSync(ARQ, 'utf8'));
  } catch { /* recria */ }
  const c = descobrir();
  salvar(c);
  return c;
}
function salvar(c: Conta[]) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(ARQ, JSON.stringify(c, null, 2));
}
export function marcarConta(id: string, campo: 'ultimoUso' | 'ultimoLimite') {
  const c = lerContas();
  const x = c.find((y) => y.id === id);
  if (x) { x[campo] = new Date().toISOString(); salvar(c); }
}

/** Contas habilitadas em ordem de prioridade. Falta de credencial deve PAUSAR, não promover outra conta. */
export function contasDisponiveis(provedores: Provedor[], bot?: string): Conta[] {
  return lerContas()
    .filter((c) => provedores.includes(c.provedor) && c.ativa && (!bot || !c.bots?.length || c.bots.includes(bot)))
    .sort((a, b) => a.ordem - b.ordem);
}

/** Modelos de cada provedor: reaproveita as listas que o OpenMausBot mantém atualizadas. Nemotron fica de fora (Argon liberado em 30/11/2026). */
function modelos(): Record<string, { id: string; label: string }[]> {
  const ler = (nome?: string) => {
    if (!nome) return [];
    try {
      const j = JSON.parse(fs.readFileSync(path.join(HOME, '.openmausbot', 'providers', 'engine-models', `${nome}.json`), 'utf8'));
      return (j.options ?? []).map((o: { id: string; label?: string }) => ({ id: o.id, label: o.label ?? o.id }));
    } catch { return []; }
  };
  const fora = /nemotron/i;
  return Object.fromEntries(
    (Object.keys(CATALOGO) as Provedor[]).map((p) => {
      const l = ler(CATALOGO[p].lista);
      const semFlash = p === 'antigravity' || p === 'gemini' || p === 'gemini-api';
      const lista = (l.length ? l : CATALOGO[p].padrao.map((id) => ({ id, label: id })))
        .filter((m: { id: string }) => !fora.test(m.id) && (!semFlash || !/flash/i.test(m.id)));
      return [p, lista];
    }),
  );
}

/** Abre uma janela de terminal com o login desta conta (o usuário entra pelo navegador do provedor). */
function resolverExeClaude(): string | null {
  const local = path.join(HOME, '.local', 'bin', 'claude.exe');
  if (fs.existsSync(local)) return local;
  return comandoNoPath('claude') ? 'claude' : null;
}

function resolverExeAgy(): string | null {
  const local = path.join(HOME, 'AppData', 'Local', 'agy', 'bin', 'agy.exe');
  if (fs.existsSync(local)) return local;
  return comandoNoPath('agy') ? 'agy' : null;
}

function abrirLogin(c: Conta): { scriptPath: string; cliInstalado: boolean } {
  fs.mkdirSync(c.pasta, { recursive: true });
  if (process.platform !== 'win32') {
    const exe = c.provedor === 'claude' || c.provedor === 'claude-api'
      ? 'claude /login'
      : c.provedor === 'chatgpt'
        ? 'codex login'
        : c.provedor === 'antigravity'
          ? 'agy'
          : (comandoNoPath('gemini') ? 'gemini' : 'npx -y @google/gemini-cli');
    const envVar = c.provedor === 'claude' || c.provedor === 'claude-api' ? { CLAUDE_CONFIG_DIR: c.pasta } : c.provedor === 'chatgpt' ? { CODEX_HOME: c.pasta } : { GEMINI_CLI_HOME: c.pasta };
    spawn('sh', ['-c', exe], { detached: true, stdio: 'ignore', env: { ...process.env, ...envVar } }).unref();
    return { scriptPath: '', cliInstalado: true };
  }
  const tituloSeg = String(c.apelido || 'Conta IA').replace(/["&|<>^%]/g, '').trim() || 'Conta IA';
  const linhas = [
    '@echo off',
    'chcp 65001 >nul',
    `title Entrar - ${tituloSeg}`,
    `echo Conectando ${tituloSeg} no Pauta Bot...`,
    'echo Aguarde abrir a tela de login no navegador.',
    'echo.',
  ];
  let temCli = true;
  if (c.provedor === 'claude' || c.provedor === 'claude-api') {
    const exe = resolverExeClaude();
    temCli = !!exe;
    linhas.push(`set "CLAUDE_CONFIG_DIR=${c.pasta}"`);
    if (exe) {
      linhas.push(`"${exe}" /login`);
    } else {
      // PC sem Claude Code: instalador oficial da Anthropic (não precisa de Node) e login em seguida.
      const destino = path.join(HOME, '.local', 'bin', 'claude.exe');
      linhas.push('echo O Claude ainda nao esta neste PC. Instalando pelo instalador oficial (1 a 2 minutos)...');
      linhas.push('powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://claude.ai/install.ps1 | iex"');
      linhas.push(`if exist "${destino}" ("${destino}" /login) else (echo Nao consegui instalar. Baixe em https://claude.com/download e clique em Conectar de novo.)`);
    }
  } else if (c.provedor === 'chatgpt') {
    temCli = comandoNoPath('codex');
    linhas.push(`set "CODEX_HOME=${c.pasta}"`);
    if (temCli) linhas.push('codex login');
    else if (comandoNoPath('npx')) linhas.push('npx -y @openai/codex login');
    else linhas.push('echo Para usar o ChatGPT aqui, instale o Node.js (https://nodejs.org), feche esta janela e clique em Conectar de novo.');
  } else if (c.provedor === 'antigravity') {
    const exe = resolverExeAgy();
    temCli = !!exe;
    if (exe) linhas.push(`"${exe}"`);
    else linhas.push('echo Antigravity CLI (agy.exe) nao encontrado neste PC. Abra ou instale o Antigravity e tente novamente.');
  } else {
    temCli = comandoNoPath('gemini');
    linhas.push(`set "GEMINI_CLI_HOME=${c.pasta}"`);
    if (temCli) {
      linhas.push('gemini');
    } else {
      if (comandoNoPath('npx')) {
        linhas.push('echo Gemini CLI nao encontrado no PC. Iniciando via npx (pode levar alguns segundos)...');
        linhas.push('npx -y @google/gemini-cli');
      } else {
        linhas.push('echo Para usar o Gemini aqui, instale o Node.js (https://nodejs.org), feche esta janela e clique em Conectar de novo.');
      }
    }
  }
  fs.mkdirSync(DIR, { recursive: true });
  const scriptPath = path.join(DIR, `login-${c.id.replace(/[^a-z0-9_-]+/gi, '-')}.cmd`);
  fs.writeFileSync(scriptPath, linhas.join('\r\n') + '\r\n', 'utf8');
  const psCmd = `$p = '${scriptPath.replace(/'/g, "''")}'; Start-Process -FilePath 'cmd.exe' -ArgumentList '/k', ('"' + $p + '"') -WindowStyle Normal`;
  spawn('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', psCmd], {
    detached: true,
    stdio: 'ignore',
    windowsHide: false,
  }).unref();
  return { scriptPath, cliInstalado: temCli };
}

function corpo(req: import('node:http').IncomingMessage): Promise<any> {
  return new Promise((ok) => {
    let s = '';
    req.on('data', (d) => (s += d));
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { ok({}); } });
  });
}

export function contasIA(): Plugin {
  return {
    name: 'pauta-contas-ia',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/contas')) return next();
        const json = (d: unknown) => {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(d));
        };
        const url = req.url.split('?')[0];
        if (req.method === 'GET' && url === '/api/contas/turno') {
          try {
            const qs = new URL(req.url, 'http://localhost').searchParams;
            const bot = qs.get('bot') ?? '';
            const thread = qs.get('threadId') ?? '';
            await prepararContasClaudeMac();
            return json(opcoesDoTurno(contasParaAgente(bot), bot, thread));
          } catch {
            return json({ erro: 'Confira as contas deste agente em Conexões → IAs.' });
          }
        }
        if (req.method === 'GET' && url === '/api/contas') {
          const lista = lerContas();
          await prepararContasClaudeMac(lista);
          return json({
            contas: lista.map((c) => {
              const estado = estadoDaConta(c);
              // Contrato explícito: senha, caminho do perfil e campos desconhecidos não vão à tela.
              return {
                id: c.id, provedor: c.provedor, apelido: c.apelido, tipo: CATALOGO[c.provedor].via === 'chave' ? 'api' : 'assinatura',
                plano: c.plano, modelo: c.modelo, modeloChat: c.modeloChat, bots: c.bots, ativa: c.ativa, ordem: c.ordem,
                ultimoUso: c.ultimoUso, ultimoLimite: c.ultimoLimite, logada: estado.logada, verificada: estado.verificada,
                chaveFinal: c.chave ? '••••' : undefined, aguardandoLogin: estado.aguardando,
                verificandoModelo: estado.verificando, avisoConexao: estado.aviso, status: estado.status, evidencias: estado.evidencias,
              };
            }),
            modelos: modelos(),
            catalogo: CATALOGO,
            locais: detectarLocais(lista),
          });
        }
        if (req.method !== 'POST') return next();
        const b = await corpo(req);
        let lista = lerContas();
        if (url === '/api/contas/verificar') {
          if (!req.headers['content-type']?.startsWith('application/json')) return json({ erro: 'Requisição inválida.' });
          // Nunca teste uma API faturável em lote nem ao abrir a tela.
          // Para testar via API: id específico + autorização do custo desta única verificação.
          const alvos = lista.filter(c => c.ativa && credencialLocal(c) && (!b.id || c.id === b.id));
          const paga = (c: Conta) => CATALOGO[c.provedor].via === 'chave';
          if (b.id && !alvos.length) return json({ erro: 'Conta indisponível para teste.' });
          if (b.id && alvos.some(paga) && b.confirmarUso !== true) {
            res.statusCode = 409; return json({ erro: 'Confirme o teste desta API por uso; o preço não foi informado.' });
          }
          let iniciados = 0;
          for (const c of alvos) {
            if (paga(c) && !b.id) continue;
            invalidarVerificacao(`ia:${c.id}`);
            if (noMac && c.provedor === 'claude') forcarVerificacaoClaude(c.pasta);
            verificarConexao(`ia:${c.id}`, configTeste(c), async () => {
              try {
                const ok = await testarContaIA(c);
                if (ok) marcarConta(c.id, 'ultimoUso');
                return ok;
              } catch (e) {
                if (LIMITE_CONTA.test(String(e))) marcarConta(c.id, 'ultimoLimite');
                throw e;
              }
            });
            iniciados++;
          }
          return json({ ok: true, iniciados, ignoradas: alvos.length - iniciados });

        }
        if (url === '/api/contas') {
          const c = b.conta as Partial<Conta>;
          if (!c?.provedor || !Object.hasOwn(CATALOGO, c.provedor) || typeof c.apelido !== 'string' || !c.apelido.trim()) return json({ erro: 'Falta provedor ou nome' });
          const existe = lista.find((x) => x.id === c.id);
          const id = existe?.id ?? `${c.provedor}-${randomUUID()}`;
          if (existe) {
            if (c.provedor !== existe.provedor) return json({ erro: 'Para trocar de provedor, crie outra conta.' });
            for (const k of ['apelido', 'plano', 'modelo', 'modeloChat'] as const) if (typeof c[k] === 'string') existe[k] = c[k]!;
            if (typeof c.chave === 'string' && c.chave.trim()) existe.chave = c.chave.trim();
            if (Array.isArray(c.bots) && c.bots.every(v => typeof v === 'string')) existe.bots = c.bots;
            if (typeof c.ativa === 'boolean') existe.ativa = c.ativa;
            if (c.modeloChat === '') delete existe.modeloChat;
            if (c.modelo === '') delete existe.modelo;
          } else {
            lista.push({
              id, provedor: c.provedor, apelido: c.apelido, tipo: c.tipo ?? 'assinatura', plano: c.plano, modelo: c.modelo,
              modeloChat: c.modeloChat || undefined,
              pasta: path.join(DIR, 'perfis', id), bots: c.bots ?? [], ativa: true, ordem: lista.length, chave: c.chave || undefined,
            });
          }
          salvar(lista);
          return json({ ok: true, id });
        }
        if (url === '/api/contas/remover') {
          // Exclui a conta. Se a pasta de login foi criada pelo Pauta Bot, apaga também (o login sai do PC).
          const alvo = lista.find((x) => x.id === b.id);
          const perfis = path.join(DIR, 'perfis') + path.sep;
          if (alvo && alvo.pasta.startsWith(perfis) && fs.existsSync(alvo.pasta)) fs.rmSync(alvo.pasta, { recursive: true, force: true });
          salvar(lista.filter((x) => x.id !== b.id));
          return json({ ok: true });
        }
        if (url === '/api/contas/reordenar') {
          const ids = Array.isArray(b.ids) ? b.ids.map(String) : [];
          if (!ids.length) return json({ erro: 'Falta lista de ids' });
          const mapa = new Map(ids.map((id: string, idx: number) => [id, idx]));
          const ordenada = lista.map((c, i) => ({ ...c, ordem: mapa.has(c.id) ? mapa.get(c.id)! : ids.length + i }));
          ordenada.sort((a, b2) => a.ordem - b2.ordem);
          salvar(ordenada);
          return json({ ok: true });
        }
        if (url === '/api/contas/entrar') {
          const c = lista.find((x) => x.id === b.id);
          if (!c) return json({ erro: 'Conta não encontrada' });
          invalidarVerificacao(`ia:${c.id}`, true);
          if (noMac && c.provedor === 'claude') {
            if (!req.headers['content-type']?.startsWith('application/json')) return json({ erro: 'Requisição inválida.' });
            try {
              await iniciarLoginClaudeMac(c.pasta);
              return json({ ok: true, abriuLogin: true });
            } catch (e) {
              return json({ erro: e instanceof Error ? e.message : 'Não consegui abrir o login do Claude.' });
            }
          }
          abrirLogin(c);
          return json({ ok: true });
        }
        if (url === '/api/contas/conectar-rapido') {
          if (noMac && b.provedor === 'claude' && !req.headers['content-type']?.startsWith('application/json')) {
            return json({ erro: 'Requisição inválida.' });
          }
          await prepararContasClaudeMac(lista);
          lista = lerContas();
          if (b.todos === true) {
            let mudou = false;
            const conectadas: string[] = [];

            // 1. Garante perfis locais padrão já logados no PC
            for (const item of CHATS_LOCAIS) {
              const prontosNaLista = lista.filter((c) => c.provedor === item.provedor && credencialLocal(c));
              if (prontosNaLista.length > 0) {
                for (const c of prontosNaLista) {
                  if (!c.ativa) {
                    c.ativa = true;
                    mudou = true;
                  }
                  conectadas.push(c.apelido);
                }
              } else if (logadoNaPastaPadrao(item.provedor, item.pasta)) {
                const existentePasta = lista.find((c) => c.provedor === item.provedor && c.pasta === item.pasta);
                if (existentePasta) {
                  if (!existentePasta.ativa) {
                    existentePasta.ativa = true;
                    mudou = true;
                  }
                  conectadas.push(existentePasta.apelido);
                } else {
                  const nova: Conta = {
                    id: `${item.provedor}-${Date.now().toString(36)}-${lista.length + 1}`,
                    provedor: item.provedor,
                    apelido: item.provedor === 'claude' ? 'Claude principal' : item.nome,
                    tipo: 'assinatura',
                    pasta: item.pasta,
                    bots: [],
                    ativa: true,
                    ordem: lista.length,
                  };
                  lista.push(nova);
                  mudou = true;
                  conectadas.push(nova.apelido);
                }
              }
            }

            // 2. Perfis Claude do OpenMausBot já logados
            const omb = path.join(HOME, '.openmausbot', 'providers');
            if (fs.existsSync(omb)) {
              const dirsOmb = fs.readdirSync(omb).filter((d) => /^claude-[0-9a-f-]{8,}$/.test(d));
              dirsOmb.forEach((d, idx) => {
                const pastaOmb = path.join(omb, d);
                const ja = lista.find((c) => c.pasta === pastaOmb);
                if (ja) {
                  if (credencialLocal(ja)) {
                    if (!ja.ativa) {
                      ja.ativa = true;
                      mudou = true;
                    }
                    if (!conectadas.includes(ja.apelido)) conectadas.push(ja.apelido);
                  }
                } else {
                  const nova: Conta = {
                    id: `claude-omb-${Date.now().toString(36)}-${idx}`,
                    provedor: 'claude',
                    apelido: `Claude ${idx + 2} (OpenMausBot)`,
                    tipo: 'assinatura',
                    pasta: pastaOmb,
                    bots: [],
                    ativa: true,
                    ordem: lista.length,
                  };
                  if (credencialLocal(nova)) {
                    lista.push(nova);
                    mudou = true;
                    conectadas.push(nova.apelido);
                  }
                }
              });
            }

            if (mudou) salvar(lista);
            const totalConectadas = lista.filter((c) => estadoDaConta(c).verificada).length;
            return json({
              ok: true,
              conectadas: [...new Set(conectadas)],
              totalConectadas,
              precisaEntrar: totalConectadas === 0,
              locais: detectarLocais(lista),
            });
          }

          const prov = String(b.provedor || '') as ProvedorLocal;
          const info = CHATS_LOCAIS.find((item) => item.provedor === prov);
          if (!info) return json({ erro: 'Provedor local inválido' });

          let mudou = false;
          let conta =
            lista.find((c) => c.provedor === prov && c.ativa && credencialLocal(c)) ??
            lista.find((c) => c.provedor === prov && credencialLocal(c)) ??
            lista.find((c) => c.provedor === prov && c.pasta === info.pasta) ??
            lista.find((c) => c.provedor === prov);

          if (!conta) {
            conta = {
              id: `${prov}-${Date.now().toString(36)}`,
              provedor: prov,
              apelido: prov === 'claude' ? 'Claude principal' : info.nome,
              tipo: 'assinatura',
              pasta: info.pasta,
              bots: [],
              ativa: true,
              ordem: lista.length,
            };
            lista.push(conta);
            mudou = true;
          } else if (!conta.ativa) {
            conta.ativa = true;
            mudou = true;
          }

          if (mudou) salvar(lista);
          const jaLogada = credencialLocal(conta);
          if (noMac && conta.provedor === 'claude') {
            try {
              if (!jaLogada) {
                invalidarVerificacao(`ia:${conta.id}`);
                await iniciarLoginClaudeMac(conta.pasta);
              }
              await prepararContasClaudeMac([conta]);
              const locais = detectarLocais(lista);
              const claude = locais.find((item) => item.provedor === 'claude');
              return json({ ok: true, logada: claude?.conectado, abriuLogin: !jaLogada, aguardando: claude?.aguardando, aviso: claude?.aviso, locais });
            } catch (e) {
              return json({ erro: e instanceof Error ? e.message : 'Não consegui abrir o login do Claude.' });
            }
          }
          const loginRes = !jaLogada ? abrirLogin(conta) : { scriptPath: '', cliInstalado: true };

          const estado = estadoDaConta(conta);
          return json({
            ok: true,
            id: conta.id,
            apelido: conta.apelido,
            logada: estado.verificada,
            aguardando: estado.verificando,
            aviso: estado.aviso,
            abriuLogin: !jaLogada,
            usouNpx: !jaLogada && !loginRes.cliInstalado,
            locais: detectarLocais(lista),
          });
        }
        return next();
      });
    },
  };
}
