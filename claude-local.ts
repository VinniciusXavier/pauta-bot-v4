import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const executar = promisify(execFile);
const binLocal = path.join(os.homedir(), '.local', 'bin');
export const CLAUDE_OPUS_PADRAO = 'claude-opus-5-5';

export function modeloDaContaClaude(conta: { modelo?: string; modeloChat?: string }) {
  return conta.modelo || conta.modeloChat || CLAUDE_OPUS_PADRAO;
}

export function resolverClaude() {
  if (process.env.BOT_DESIGN_CLAUDE) return process.env.BOT_DESIGN_CLAUDE;
  const local = path.join(binLocal, process.platform === 'win32' ? 'claude.exe' : 'claude');
  if (process.platform !== 'darwin') return fs.existsSync(local) ? local : 'claude';
  return [local, ...(process.env.PATH ?? '').split(path.delimiter).filter(Boolean).map((dir) => path.join(dir, 'claude')), '/opt/homebrew/bin/claude', '/usr/local/bin/claude']
    .find((arquivo) => {
      try {
        fs.accessSync(arquivo, fs.constants.X_OK);
        return fs.statSync(arquivo).isFile();
      } catch {
        return false;
      }
    }) ?? 'claude';
}

export function ambienteClaude(pasta: string, chave?: string): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, CLAUDE_CONFIG_DIR: pasta };
  delete env.ANTHROPIC_API_KEY;
  delete env.ANTHROPIC_AUTH_TOKEN;
  delete env.ANTHROPIC_BASE_URL;
  for (const k of Object.keys(env)) if (/^ANTHROPIC_DEFAULT_\w+_MODEL$/.test(k)) delete env[k];
  if (chave) env.ANTHROPIC_API_KEY = chave;
  return env;
}

type Estado = { logada: boolean; aviso?: string; aguardando?: boolean };
type Login = { pasta: string; inicio: number };
const logins = new Map<string, Login>();
const mensagensLogin = new Map<string, string>();
const autenticacoes = new Map<string, { ate: number; resultado: Promise<Estado> }>();
type TesteModelo = { modelo: string; verificando: boolean; aviso?: string };
const testes = new Map<string, TesteModelo>();

function resultadoLogin(pasta: string): Estado | undefined {
  const login = logins.get(pasta);
  if (!login) return;
  const arquivo = path.join(login.pasta, 'resultado');
  if (!fs.existsSync(arquivo) && Date.now() - login.inicio < 10 * 60_000) {
    return { logada: false, aguardando: true, aviso: 'Aguarde a abertura do login e conclua no navegador.' };
  }
  let resultado = '';
  try { resultado = fs.readFileSync(arquivo, 'utf8').trim(); } catch { /* Terminal fechado ou prazo expirado. */ }
  logins.delete(pasta);
  autenticacoes.delete(pasta);
  testes.delete(pasta);
  fs.rmSync(login.pasta, { recursive: true, force: true });
  if (resultado !== '0') {
    const aviso = resultado === '20'
      ? 'A instalação do Claude Code falhou. Confira sua conexão e clique em Entrar novamente.'
      : resultado === '21'
        ? 'O caminho configurado para o Claude Code no Pauta não está disponível.'
        : 'O login do Claude não foi concluído. Clique em Entrar para tentar novamente.';
    mensagensLogin.set(pasta, aviso);
  }
}

export function forcarVerificacaoClaude(pasta: string) {
  autenticacoes.delete(pasta);
  testes.delete(pasta);
}

export function repetirTesteClaudeSeFalhou(pasta: string) {
  if (testes.get(pasta)?.aviso) testes.delete(pasta);
}

export async function verificarLoginClaude(pasta: string): Promise<Estado> {
  const andamento = resultadoLogin(pasta);
  if (andamento) return andamento;
  const agora = Date.now();
  const cache = autenticacoes.get(pasta);
  if (cache && cache.ate > agora) return cache.resultado;
  const resultado = executar(resolverClaude(), ['auth', 'status'], {
    cwd: os.tmpdir(), env: ambienteClaude(pasta), timeout: 6_000,
  }).then(({ stdout }) => {
    const dados = JSON.parse(stdout);
    if (dados.loggedIn === true && !['none', 'api_key', 'api_key_helper', 'third_party'].includes(dados.authMethod)) {
      return { logada: true };
    }
    return { logada: false, aviso: 'Entre com sua assinatura do Claude.' };
  }).catch((erro: NodeJS.ErrnoException) => ({
    logada: false,
    aviso: erro.code === 'ENOENT' ? 'O Pauta instala o Claude Code ao clicar em Entrar.' : 'Entre com sua assinatura do Claude.',
  })).then((estado) => {
    if (estado.logada) mensagensLogin.delete(pasta);
    else testes.delete(pasta);
    return { ...estado, aviso: mensagensLogin.get(pasta) ?? estado.aviso };
  });
  autenticacoes.set(pasta, { ate: agora + 4_000, resultado });
  return resultado;
}

export function testarModeloClaude(pasta: string, modelo: string): TesteModelo {
  const atual = testes.get(pasta);
  if (atual?.modelo === modelo) return atual;
  const teste: TesteModelo = { modelo, verificando: true };
  testes.set(pasta, teste);
  void executar(resolverClaude(), [
    '-p', 'Responda apenas OK.', '--model', modelo, '--output-format', 'json',
    '--no-session-persistence', '--tools', '', '--strict-mcp-config', '--setting-sources', 'local',
  ], { cwd: os.tmpdir(), env: ambienteClaude(pasta), timeout: 30_000 })
    .then(({ stdout }) => {
      const resposta = JSON.parse(stdout);
      if (resposta.is_error || typeof resposta.result !== 'string' || !resposta.result.trim()) throw new Error();
    }).catch(() => {
      teste.aviso = 'Login confirmado. O modelo não respondeu ao teste.';
    }).finally(() => { teste.verificando = false; });
  return teste;
}

const citarShell = (valor: string) => "'" + valor.replaceAll("'", "'\\''") + "'";

export async function iniciarLoginClaudeMac(pasta: string) {
  if (resultadoLogin(pasta)?.aguardando) return;
  fs.mkdirSync(pasta, { recursive: true });
  const temporaria = fs.mkdtempSync(path.join(os.tmpdir(), 'pauta-claude-'));
  const comando = path.join(temporaria, 'Conectar Claude.command');
  const executavel = resolverClaude();
  const linhas = [
    '#!/bin/bash',
    'trap \'pauta_status=$?; printf "%s\\n" "$pauta_status" > "$1/resultado.tmp"; /bin/mv "$1/resultado.tmp" "$1/resultado"\' EXIT',
    'trap \'exit 1\' HUP INT TERM',
    `set -- ${citarShell(temporaria)}`,
    `export CLAUDE_CONFIG_DIR=${citarShell(pasta)}`,
    `export PATH=${citarShell([binLocal, '/opt/homebrew/bin', '/usr/local/bin', process.env.PATH, '/usr/bin', '/bin'].filter(Boolean).join(':'))}`,
    'unset ANTHROPIC_API_KEY ANTHROPIC_AUTH_TOKEN ANTHROPIC_BASE_URL',
    `pauta_claude=${citarShell(executavel)}`,
    'if ! command -v "$pauta_claude" >/dev/null 2>&1; then',
    ...(process.env.BOT_DESIGN_CLAUDE ? ['  exit 21'] : []),
    '  echo "Preparando Claude Code para o Pauta Bot..."',
    '  /usr/bin/curl -fsSL https://claude.ai/install.sh -o "$1/instalar.sh" && /bin/bash "$1/instalar.sh" || exit 20',
    `  pauta_claude=${citarShell(path.join(binLocal, 'claude'))}`,
    'fi',
    'echo "Conclua o login do Claude no navegador e volte ao Pauta Bot."',
    '"$pauta_claude" auth login',
  ];
  try {
    fs.writeFileSync(comando, linhas.join('\n') + '\n', { mode: 0o700 });
    logins.set(pasta, { pasta: temporaria, inicio: Date.now() });
    mensagensLogin.delete(pasta);
    forcarVerificacaoClaude(pasta);
    await executar('/usr/bin/open', ['-a', 'Terminal', comando], { timeout: 10_000 });
  } catch {
    logins.delete(pasta);
    fs.rmSync(temporaria, { recursive: true, force: true });
    throw new Error('Não consegui abrir o login do Claude. Clique em Entrar para tentar novamente.');
  }
}
