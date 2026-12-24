import { contaDaExecucao } from './politica-conta';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { contasDisponiveis, marcarConta, type Conta, type Provedor } from './contas-plugin';
import { chamarModeloAPI, ehContaAPI, modeloDaContaAPI } from './motor-api';

import { ambienteClaude, CLAUDE_OPUS_PADRAO, modeloDaContaClaude, resolverClaude } from './claude-local';
const CODEX_NPM = process.platform === 'win32' && process.env.APPDATA
  ? path.join(process.env.APPDATA, 'npm', 'node_modules', '@openai', 'codex', 'node_modules', '@openai',
    `codex-win32-${process.arch}`, 'vendor', `${process.arch === 'arm64' ? 'aarch64' : 'x86_64'}-pc-windows-msvc`, 'bin', 'codex.exe')
  : '';
const CODEX = process.env.BOT_DESIGN_CODEX || (CODEX_NPM && fs.existsSync(CODEX_NPM) ? CODEX_NPM : 'codex');
const MODELO_CLAUDE = process.env.BOT_DESIGN_MODELO || CLAUDE_OPUS_PADRAO;
const MODELO_CHAT = process.env.BOT_DESIGN_MODELO_CHAT || 'claude-sonnet-5-5';
const AGY_LOCAL = path.join(os.homedir(), 'AppData', 'Local', 'agy', 'bin', 'agy.exe');
const AGY = process.env.BOT_DESIGN_AGY || (fs.existsSync(AGY_LOCAL) ? AGY_LOCAL : 'agy');
/** Antigravity: Gemini 4 Hydrogen (execução) e Carbon (conversa). Argon liberado (o mais barato); Nemotron e Flash nunca entram. */
const MODELO_AGY = 'gemini-4-hydrogen';
const MODELO_AGY_CHAT = 'gemini-4-carbon';
const LIMITE_MS = 240_000;
const SISTEMA = 'Você é diretor de arte e redator sênior de uma agência de performance. Responda só com o JSON pedido.';
const PROVEDORES_TODOS: Provedor[] = ['claude-api', 'claude', 'openai-api', 'gemini-api', 'openrouter', 'grok', 'kimi', 'chatgpt', 'antigravity', 'gemini'];

export function contasParaAgente(bot?: string): Conta[] {
  return contasDisponiveis(PROVEDORES_TODOS, bot);
}

type OpcClaude = { signal?: AbortSignal; pasta?: string; ler?: boolean; sistema?: string; mcp?: string; ferramentas?: string; permitir?: string; pastas?: string[]; limite?: number; conectores?: boolean; modelo?: string; papel?: 'chat' | 'execucao';
  /** Sessão contínua do Claude CLI: cria com --session-id e retoma com --resume (mesma pasta de trabalho). */
  sessao?: { id: string; retomar: boolean; pasta: string } };

export const LIMITE_CONTA = /usage[ _-]limit|rate[ _-]limit|limit reached|hit your (?:\d+[ -](?:hours?|days?|minutes?)[ -])?limit|weekly limit|limite de uso|quota|out of (?:usage )?credits|insufficient[ _-](?:credits|quota)|credit balance|\b429\b/i;
export const INDISPONIVEL = /\b(?:ENOENT|EACCES|ENAMETOOLONG|E2BIG|401|403|50[0234])\b|overloaded|unavailable|not logged in|authentication|unauthorized|invalid (?:api key|token)|(?:session|token) expired|(?:model|modelo).{0,120}(?:not found|not supported|does not exist)|network error|connection (?:refused|reset)|timed? out|demorou demais/i;

function executar(executavel: string, args: string[], prompt: string, env: NodeJS.ProcessEnv, pasta = os.tmpdir(), limite = LIMITE_MS) {
  return new Promise<{ out: string; err: string; code: number | null }>((resolve, reject) => {
    const filho = spawn(executavel, args, { cwd: pasta, windowsHide: true, env });
    let out = '';
    let err = '';
    const timer = setTimeout(() => {
      filho.kill();
      reject(new Error(`O motor demorou demais (${Math.round(limite / 60000)} min).`));
    }, limite);
    filho.stdout.on('data', (d) => (out += String(d)));
    filho.stderr.on('data', (d) => (err += String(d)));
    filho.on('error', (erro) => {
      clearTimeout(timer);
      reject(erro);
    });
    filho.on('close', (code) => {
      clearTimeout(timer);
      resolve({ out, err, code });
    });
    filho.stdin.on('error', (erro: NodeJS.ErrnoException) => {
      if (erro.code !== 'EPIPE' && erro.code !== 'ERR_STREAM_DESTROYED') reject(erro);
    });
    filho.stdin.end(prompt);
  });
}

async function rodarClaudeCom(prompt: string, opc: OpcClaude, conta?: Conta): Promise<string> {
  const env = conta ? ambienteClaude(conta.pasta, conta.provedor === 'claude-api' ? conta.chave : undefined) : { ...process.env };
  const modelo = (opc.papel === 'chat' ? conta?.modeloChat || conta?.modelo : conta?.modelo || conta?.modeloChat) || opc.modelo || (opc.papel === 'chat' ? MODELO_CHAT : MODELO_CLAUDE);
  const args = [
    '-p', '--output-format', 'json', '--tools', opc.ferramentas ?? (opc.ler ? 'Read' : ''),
    ...(opc.sessao ? (opc.sessao.retomar ? ['--resume', opc.sessao.id] : ['--session-id', opc.sessao.id]) : ['--no-session-persistence']),
    ...(opc.conectores ? [] : ['--strict-mcp-config']), ...(opc.mcp ? ['--mcp-config', opc.mcp] : []),
    ...(opc.mcp || opc.permitir ? ['--allowedTools', opc.permitir ?? 'mcp__pluginos__*'] : []),
    ...(opc.pastas ?? []).flatMap((d) => ['--add-dir', d]),
    '--disable-slash-commands', ...(opc.conectores ? [] : ['--setting-sources', 'local']),
    '--system-prompt', opc.sistema ?? SISTEMA,
    '--model', modelo,
    ...(opc.pasta ? ['--add-dir', opc.pasta] : []),
  ];
  const { out, err, code } = await executar(resolverClaude(), args, prompt, env, opc.pasta, opc.limite);
  let resposta: { is_error?: boolean; result?: string } | undefined;
  try { resposta = JSON.parse(out); } catch { /* Algumas versões imprimem texto em caso de erro. */ }
  if (resposta?.is_error || code !== 0) {
    const mensagem = resposta?.result || `${out}\n${err}`.trim() || `Claude saiu com código ${code}`;
    throw new Error(mensagem.slice(0, 1200));
  }
  return resposta ? String(resposta.result ?? '') : out;
}

async function rodarCodexCom(prompt: string, conta: Conta, imagens: string[], pesquisa = false, sistema = SISTEMA, limite?: number): Promise<string> {
  const env = { ...process.env, CODEX_HOME: conta.pasta } as NodeJS.ProcessEnv;
  delete env.OPENAI_API_KEY;
  delete env.CODEX_API_KEY;
  const args = [
    'exec', '--json', '--ephemeral', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check',
    '--sandbox', 'read-only', '--disable', 'shell_tool', '--disable', 'apps', '--disable', 'hooks', '--enable', 'skip_host_skill_discovery',
    '-c', 'approval_policy="never"', '-c', `web_search="${pesquisa ? 'live' : 'disabled'}"`, '-c', 'project_doc_max_bytes=0',
    ...(conta.modelo ? ['--model', conta.modelo] : []),
    ...imagens.flatMap((arquivo) => ['--image', arquivo]), '-',
  ];
  const { out, err, code } = await executar(CODEX, args, `${sistema}\n\n${prompt}`, env, os.tmpdir(), limite);
  let texto = '';
  let falha = '';
  for (const linha of out.split('\n')) {
    let evento;
    try { evento = JSON.parse(linha); } catch { continue; }
    if (evento.type === 'item.completed' && evento.item?.type === 'agent_message') texto = evento.item.text;
    if (evento.type === 'error' || evento.type === 'turn.failed') falha = evento.error?.message ?? evento.message ?? falha;
  }
  if (code === 0 && texto) return texto;
  throw new Error((falha || err.trim() || `Codex saiu com código ${code} sem devolver a resposta.`).slice(0, 1200));
}

function ambienteGoogle(pasta: string): NodeJS.ProcessEnv {
  const env = { ...process.env, GEMINI_CLI_HOME: pasta } as NodeJS.ProcessEnv;
  // O login local nunca deve herdar credenciais de API/Vertex de outro fluxo.
  for (const k of ['GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GOOGLE_GENAI_USE_VERTEXAI', 'GOOGLE_APPLICATION_CREDENTIALS']) delete env[k];
  return env;
}

async function rodarAgyCom(prompt: string, conta: Conta, imagens: string[], pastas: string[] = [], sistema = SISTEMA, limite?: number, papel: 'chat' | 'execucao' = 'execucao'): Promise<string> {
  const bruto = papel === 'chat' ? (conta.modeloChat || conta.modelo || MODELO_AGY_CHAT) : (conta.modelo || conta.modeloChat || MODELO_AGY);
  if (/nemotron|flash/i.test(bruto)) throw new Error('O modelo escolhido não está habilitado neste app. Não foi substituído.');
  const modelo = bruto;
  const extra = imagens.length ? '\nImagens de referência visual (abra se puder): ' + JSON.stringify(imagens) : '';
  const longo = promptPorArquivo(`${sistema}

${prompt}${extra}`);
  const args = ['--output-format', 'json', '--model', modelo, '--disable-slash-commands', ...[...pastas, ...longo.pastas].flatMap((d) => ['--add-dir', d]), `-p=${longo.texto}`];
  const { out, err, code } = await executar(AGY, args, '', ambienteGoogle(conta.pasta), os.tmpdir(), limite);
  let r: { status?: string; response?: string; error?: string } | undefined;
  try { r = JSON.parse(out); } catch { /* texto de erro */ }
  if (code === 0 && r?.status === 'SUCCESS' && r.response) return r.response;
  throw new Error((r?.error || `${out}
${err}`.trim() || `Antigravity saiu com código ${code}`).slice(0, 1200));
}

/** Linha de comando do Windows aceita ~32 mil caracteres: acima de 24 mil, o pedido vai num arquivo que o CLI lê. */
function promptPorArquivo(texto: string): { texto: string; pastas: string[] } {
  if (texto.length < 24_000) return { texto, pastas: [] };
  const dir = path.join(os.tmpdir(), 'pauta-bot-prompts');
  fs.mkdirSync(dir, { recursive: true });
  const arquivo = path.join(dir, `pedido-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.md`);
  fs.writeFileSync(arquivo, texto, 'utf8');
  return {
    texto: `Suas instruções completas e a conversa estão no arquivo ${arquivo}. Leia o arquivo inteiro e siga o que ele pede, respondendo no formato pedido lá.`,
    pastas: [dir],
  };
}

function temGeminiCli(): boolean {
  const sufixos = process.platform === 'win32' ? ['', '.exe', '.cmd', '.bat'] : [''];
  for (const dir of (process.env.PATH ?? '').split(path.delimiter).filter(Boolean)) {
    for (const suf of sufixos) {
      try { if (fs.existsSync(path.join(dir, `gemini${suf}`))) return true; } catch { /* ok */ }
    }
  }
  return false;
}

async function rodarGeminiCom(prompt: string, conta: Conta, imagens: string[], sistema = SISTEMA, limite?: number): Promise<string> {
  const env = ambienteGoogle(conta.pasta);
  const extra = imagens.length ? '\nImagens de referência visual: ' + JSON.stringify(imagens) : '';
  const textoPrompt = promptPorArquivo(`${sistema}\n\n${prompt}${extra}`).texto;
  const instalado = temGeminiCli();
  const exe = instalado ? (process.platform === 'win32' ? 'gemini.cmd' : 'gemini') : (process.platform === 'win32' ? 'npx.cmd' : 'npx');
  const args = [
    ...(instalado ? [] : ['-y', '@google/gemini-cli']),
    '--output-format', 'json', ...(conta.modelo ? ['--model', conta.modelo] : []), '-p', textoPrompt,
  ];
  const { out, err, code } = await executar(exe, args, '', env, os.tmpdir(), limite);
  let resultado: { response?: string; error?: { message?: string } } | undefined;
  try { resultado = JSON.parse(out); } catch { /* Mensagens de instalação podem vir em texto. */ }
  if (code === 0 && !resultado?.error && resultado?.response?.trim()) return resultado.response.trim();
  throw new Error((resultado?.error?.message || err.trim() || out.trim() || `Gemini CLI saiu com código ${code}`).slice(0, 1200));
}

/** Fluxos que dependem das ferramentas e conectores do Claude Code (ou API direta quando não usa ferramentas locais). */
export async function rodarClaude(prompt: string, opc: OpcClaude = {}): Promise<string> {
  const conta = contaDaExecucao(contasParaAgente());
  if (conta.provedor !== 'claude' && conta.provedor !== 'claude-api') {
    throw new Error('Este fluxo precisa de Claude. A conta atual não foi trocada.');
  }
  const precisaCli = !!(opc.ferramentas || opc.mcp || opc.ler || opc.conectores || opc.pasta || opc.pastas?.length);
  try {
    if (ehContaAPI(conta) && precisaCli) throw new Error('Esta API não oferece ferramentas locais neste fluxo.');
    const texto = ehContaAPI(conta) ? (await chamarModeloAPI(conta, {
      sistema: opc.sistema ?? SISTEMA, mensagens: [{ role: 'user', content: prompt }],
      modelo: modeloDaContaAPI(conta),
    })).texto : await rodarClaudeCom(prompt, opc, conta);
    marcarConta(conta.id, 'ultimoUso');
    return texto;
  } catch (e) { if (LIMITE_CONTA.test(String(e))) marcarConta(conta.id, 'ultimoLimite'); throw e; }
}

/** Executa o Claude CLI em modo stream-json quando disponível, com fallback automático para rodarClaudeCom. */
export async function rodarClaudeStream(
  prompt: string,
  opc: OpcClaude = {},
  onDelta?: (texto: string) => void,
  conta?: Conta,
): Promise<string> {
  conta ??= contaDaExecucao(contasParaAgente());
  if (conta.provedor !== 'claude') throw new Error('O modo CLI requer a conta Claude selecionada.');
  const env = ambienteClaude(conta.pasta);
  // Ferramentas longas podem ultrapassar o timeout padrão do MCP.
  env.MCP_TOOL_TIMEOUT ??= String(2 * 60 * 60_000);
  const modelo = (opc.papel === 'chat' ? conta?.modeloChat || conta?.modelo : conta?.modelo || conta?.modeloChat) || opc.modelo || (opc.papel === 'chat' ? MODELO_CHAT : MODELO_CLAUDE);
  const args = [
    '-p', '--output-format', 'stream-json', '--verbose', '--include-partial-messages',
    '--tools', opc.ferramentas ?? (opc.ler ? 'Read' : ''),
    ...(opc.sessao ? (opc.sessao.retomar ? ['--resume', opc.sessao.id] : ['--session-id', opc.sessao.id]) : ['--no-session-persistence']),
    ...(opc.conectores ? [] : ['--strict-mcp-config']), ...(opc.mcp ? ['--mcp-config', opc.mcp] : []),
    ...(opc.mcp || opc.permitir ? ['--allowedTools', opc.permitir ?? 'mcp__pluginos__*'] : []),
    ...(opc.pastas ?? []).flatMap((d) => ['--add-dir', d]),
    '--disable-slash-commands', ...(opc.conectores ? [] : ['--setting-sources', 'local']),
    '--system-prompt', opc.sistema ?? SISTEMA,
    '--model', modelo,
    ...(opc.pasta ? ['--add-dir', opc.pasta] : []),
  ];

  const limite = opc.limite ?? LIMITE_MS;
  return new Promise<string>((resolve, reject) => {
    const filho = spawn(resolverClaude(), args, { cwd: opc.sessao?.pasta || opc.pasta || os.tmpdir(), windowsHide: true, env });
    opc.signal?.addEventListener('abort', () => { filho.kill(); reject(new Error('cancelado')); }, { once: true });
    let buf = '';
    let err = '';
    let acumulado = '';
    let resultadoFinal = '';
    let erroResultado = '';
    let emitiuDelta = false;
    const timer = setTimeout(() => {
      filho.kill();
      reject(new Error(`O motor demorou demais (${Math.round(limite / 60000)} min).`));
    }, limite);

    const processarLinha = (linha: string) => {
      if (!linha.trim()) return;
      let ev: any;
      try { ev = JSON.parse(linha); } catch { return; }
      if (ev?.type === 'stream_event' && ev.event?.type === 'content_block_delta' && ev.event?.delta?.type === 'text_delta') {
        const d = String(ev.event.delta.text ?? '');
        if (d) {
          emitiuDelta = true;
          acumulado += d;
          onDelta?.(d);
        }
      } else if (ev?.type === 'assistant' && !ev.error && Array.isArray(ev.message?.content)) {
        const txt = ev.message.content.filter((b: any) => b?.type === 'text').map((b: any) => String(b.text ?? '')).join('');
        if (txt && txt.length > acumulado.length) {
          const novo = txt.slice(acumulado.length);
          acumulado = txt;
          if (novo) {
            emitiuDelta = true;
            onDelta?.(novo);
          }
        }
      } else if (ev?.type === 'result') {
        if (ev.is_error) {
          erroResultado = ev.result || (Array.isArray(ev.errors) ? ev.errors.join('\n') : '') || 'O Claude Code informou um erro.';
        } else if (typeof ev.result === 'string') {
          resultadoFinal = ev.result;
        }
      }
    };

    filho.stdout.on('data', (chunk) => {
      buf += String(chunk);
      let idx: number;
      while ((idx = buf.indexOf('\n')) >= 0) {
        const l = buf.slice(0, idx);
        buf = buf.slice(idx + 1);
        processarLinha(l);
      }
    });
    filho.stderr.on('data', (chunk) => (err += String(chunk)));
    filho.on('error', (e) => { clearTimeout(timer); reject(e); });
    filho.on('close', async (code) => {
      clearTimeout(timer);
      if (buf.trim()) processarLinha(buf);
      if (erroResultado) return reject(new Error(erroResultado.slice(0, 1200)));
      const final = resultadoFinal || acumulado;
      if (code === 0 && final) {
        if (!emitiuDelta && onDelta) onDelta(final);
        return resolve(final);
      }
      if (!emitiuDelta && !LIMITE_CONTA.test(err) && !INDISPONIVEL.test(err) && /unknown option.{0,40}(?:stream-json|include-partial-messages)/i.test(err)) {
        try {
          const fallback = await rodarClaudeCom(prompt, opc, conta);
          onDelta?.(fallback);
          return resolve(fallback);
        } catch (e) { return reject(e); }
      }
      reject(new Error((err.trim() || `Claude saiu com código ${code}`).slice(0, 1200)));
    });
    filho.stdin.on('error', (e: NodeJS.ErrnoException) => {
      if (e.code !== 'EPIPE' && e.code !== 'ERR_STREAM_DESTROYED') reject(e);
    });
    filho.stdin.end(prompt);
  });
}

/** Criativos e planos usam o mesmo pedido em cada motor disponível para o agente. */
/** pesquisa: libera WebSearch/WebFetch. pastas: o agente pode abrir arquivos dali (ex.: cofre do cliente). */
/**
 * Opus pensa, Sonnet entrega: para trabalho mais simples (documento, plano de mídia, calendário),
 * o Opus monta o plano (estrutura, decisões, números) e o Sonnet escreve a entrega seguindo o plano.
 */
export async function rodarComPlanoOpus(
  prompt: string,
  bot: string,
  opc: { pesquisa?: boolean; pastas?: string[]; sistema?: string; limite?: number } = {},
) {
  // A cadeira define o sistema/prompt. Ela não pode impor outro plano/modelo.
  return rodarTexto(prompt, bot, [], { ...opc, papel: 'execucao' });
}

/** Os níveis descrevem a complexidade solicitada; não autorizam uma segunda cobrança. */
export const NIVEIS = { leve: 'claude-haiku-5-5', medio: 'claude-sonnet-5-5', pesado: 'claude-opus-5-5' } as const;
export type Nivel = keyof typeof NIVEIS;
const temJSON = (t: string) => { const i = t.indexOf('{'); const f = t.lastIndexOf('}'); if (i < 0 || f <= i) return false; try { JSON.parse(t.slice(i, f + 1)); return true; } catch { return false; } };

export async function rodarTextoEscada(
  prompt: string,
  bot: string,
  nivel: Nivel,
  opc: { pesquisa?: boolean; pastas?: string[]; papel?: 'chat' | 'execucao'; sistema?: string; limite?: number; validar?: (t: string) => boolean } = {},
) {
  const r = await rodarTexto(prompt, bot, [], opc);
  if (!(opc.validar ?? temJSON)(r.texto)) throw new Error(`Resposta inválida para a tarefa ${nivel}. Não troquei o modelo nem repeti o pedido.`);
  return r;
}

export async function rodarClaudeEscada(prompt: string, nivel: Nivel, opc: OpcClaude = {}, validar: (t: string) => boolean = temJSON): Promise<string> {
  const r = await rodarClaude(prompt, opc);
  if (!validar(r)) throw new Error(`Resposta inválida para a tarefa ${nivel}. Não troquei o modelo nem repeti o pedido.`);
  return r;
}

export async function rodarTexto(
  prompt: string,
  bot: string,
  imagens: string[] = [],
  opc: { pesquisa?: boolean; pastas?: string[]; papel?: 'chat' | 'execucao'; sistema?: string; modelo?: string; limite?: number } = {},
) {
  const conta = contaDaExecucao(contasParaAgente(bot), bot);
  const papel = opc.papel ?? 'execucao';
  const pastas = [...new Set([...imagens.map(pathname => path.dirname(pathname)), ...(opc.pastas ?? [])])];
  const limite = opc.limite ?? (opc.pesquisa ? 480_000 : papel === 'chat' ? 90_000 : undefined);
  try {
    let r: { texto: string; modelo: string };
    if (ehContaAPI(conta)) {
      if (opc.pesquisa || pastas.length || imagens.length) throw new Error('Este fluxo precisa de ferramentas locais. Não enviei seus arquivos a outro provedor.');
      const modelo = modeloDaContaAPI(conta);
      const resultado = await chamarModeloAPI(conta, { sistema: opc.sistema ?? SISTEMA, mensagens: [{ role: 'user', content: prompt }], modelo });
      r = { texto: resultado.texto, modelo };
    } else if (conta.provedor === 'claude') {
      const ferramentas = [pastas.length ? 'Read,Glob' : '', opc.pesquisa ? 'WebSearch,WebFetch' : ''].filter(Boolean).join(',');
      const modelo = (papel === 'chat' ? conta.modeloChat || conta.modelo : conta.modelo || conta.modeloChat) || (papel === 'chat' ? MODELO_CHAT : MODELO_CLAUDE);
      const extra = imagens.length ? '\nAbra com Read as referências visuais: ' + JSON.stringify(imagens) : '';
      r = { texto: await rodarClaudeCom(prompt + extra, { ...opc, ferramentas, permitir: ferramentas || undefined, pastas, modelo, papel, limite }, conta), modelo };
    } else {
      r = await rodarCliUmaVez(conta, prompt, { ...opc, sistema: opc.sistema ?? SISTEMA, imagens, pastas, papel, limite });
    }
    marcarConta(conta.id, 'ultimoUso');
    return { ...r, motor: conta.apelido, trocou: false };
  } catch (e) {
    const motivo = String(e);
    if (LIMITE_CONTA.test(motivo)) {
      marcarConta(conta.id, 'ultimoLimite');
      throw new Error('A conta escolhida sinalizou limite de uso. Aguarde ou escolha uma alternativa em outro envio. Nada foi reenviado.');
    }
    if (INDISPONIVEL.test(motivo)) throw new Error('A conta escolhida ficou indisponível. Não troquei o motor.');
    throw e;
  }
}

/** Conta que bateu limite há menos de 1 h vai para o fim da fila (não some: ainda é a última tentativa). */
export function ordenarPorFolego(contas: Conta[], janelaMs = 60 * 60_000): Conta[] {
  const agora = Date.now();
  const cansada = (c: Conta) => !!c.ultimoLimite && agora - Date.parse(c.ultimoLimite) < janelaMs;
  return [...contas.filter((c) => !cansada(c)), ...contas.filter(cansada)];
}

/** Rodada única num CLI de assinatura que não recebe ferramentas por MCP (ChatGPT/Codex, Antigravity, Gemini). */
export async function rodarCliUmaVez(
  conta: Conta,
  prompt: string,
  opc: { sistema: string; imagens?: string[]; pastas?: string[]; papel?: 'chat' | 'execucao'; limite?: number; pesquisa?: boolean },
): Promise<{ texto: string; modelo: string }> {
  const imagens = opc.imagens ?? [];
  const papel = opc.papel ?? 'chat';
  const pastas = [...new Set([...(opc.pastas ?? []), ...imagens.map((a) => path.dirname(a))])];
  if (conta.provedor === 'chatgpt') {
    return { texto: await rodarCodexCom(prompt, conta, imagens, opc.pesquisa, opc.sistema, opc.limite), modelo: conta.modelo || 'chatgpt' };
  }
  if (conta.provedor === 'antigravity') {
    const m = papel === 'chat' ? (conta.modeloChat || conta.modelo || MODELO_AGY_CHAT) : (conta.modelo || conta.modeloChat || MODELO_AGY);
    const modelo = m;
    return { texto: await rodarAgyCom(prompt, conta, imagens, pastas, opc.sistema, opc.limite, papel), modelo };
  }
  if (conta.provedor === 'gemini') {
    return { texto: await rodarGeminiCom(prompt, conta, imagens, opc.sistema, opc.limite), modelo: conta.modelo || 'gemini' };
  }
  if (conta.provedor !== 'claude') throw new Error('Esta conta não oferece um motor CLI compatível.');
  // Claude sem ponte MCP: lê as imagens com Read.
  const extra = imagens.length ? '\nAbra com Read estas imagens anexadas: ' + JSON.stringify(imagens) : '';
  const modelo = papel === 'chat' ? conta.modeloChat || conta.modelo || MODELO_CHAT : conta.modelo || conta.modeloChat || MODELO_CLAUDE;
  const texto = await rodarClaudeCom(prompt + extra, {
    sistema: opc.sistema, papel, modelo, limite: opc.limite,
    ...(pastas.length ? { ferramentas: 'Read,Glob', permitir: 'Read,Glob', pastas } : {}),
  }, conta);
  return { texto, modelo };
}


/** Usa o mesmo provedor, perfil e modelo do chat, com uma resposta curta e sem ferramentas. */
export async function testarContaIA(conta: Conta): Promise<boolean> {
  const prompt = 'Responda apenas OK.';
  const sistema = 'Confirme que consegue responder.';
  const limite = 35_000;
  if (ehContaAPI(conta)) {
    const resposta = await chamarModeloAPI(conta, {
      sistema, mensagens: [{ role: 'user', content: prompt }],
      modelo: modeloDaContaAPI(conta), maxTokens: 64,
    }, { signal: AbortSignal.timeout(limite) });
    return !!resposta.texto.trim();
  }
  if (conta.provedor === 'claude') {
    return !!(await rodarClaudeCom(prompt, { sistema, modelo: modeloDaContaClaude(conta), limite }, conta)).trim();
  }
  return !!(await rodarCliUmaVez(conta, prompt, { sistema, papel: 'chat', limite })).texto.trim();
}
