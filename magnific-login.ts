/**
 * Login próprio no Magnific (igual ao Pauta / Open Design: OAuth com descoberta, registro dinâmico do app e PKCE).
 * O Vinicius entra uma vez pelo navegador; o token fica em ~/.bot-design/magnific-login.json e é renovado sozinho.
 * Depois o servidor do Bot Design chama as ferramentas do MCP do Magnific direto (sem passar pelo Claude).
 *   GET /api/magnific/entrar   → abre o login do Magnific
 *   GET /api/magnific/callback → recebe o código e guarda o token
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PASTA_LEGADO } from './runtime-config';

export const MCP_URL = 'https://mcp.magnific.com/';
const PASTA = PASTA_LEGADO;
const ARQ = path.join(PASTA, 'magnific-login.json');
const LOG = path.join(PASTA, 'magnific-respostas.log');

type Sessao = {
  clientId: string;
  clientSecret?: string;
  tokenEndpoint: string;
  redirectUri: string;
  accessToken?: string;
  refreshToken?: string;
  expiraEm?: number;
};

const ler = (): Partial<Sessao> => {
  try {
    return JSON.parse(fs.readFileSync(ARQ, 'utf8'));
  } catch {
    return {};
  }
};
const gravar = (s: Partial<Sessao>) => {
  fs.mkdirSync(PASTA, { recursive: true });
  fs.writeFileSync(ARQ, JSON.stringify(s, null, 1));
};
export const logado = () => !!ler().refreshToken || !!ler().accessToken;

const b64url = (b: Buffer) => b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const pendentes = new Map<string, { verificador: string; redirectUri: string }>();

async function json(url: string, init?: RequestInit) {
  const r = await fetch(url, { ...init, headers: { accept: 'application/json', ...(init?.headers ?? {}) }, signal: AbortSignal.timeout(12_000) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${url} respondeu ${r.status}: ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

async function descobrir() {
  const base = new URL(MCP_URL);
  const prm = await json(`${base.origin}/.well-known/oauth-protected-resource`).catch(() => ({}));
  const emissor = prm.authorization_servers?.[0] ?? base.origin;
  const e = new URL(emissor);
  const caminho = e.pathname.replace(/\/+$/, '');
  for (const u of [
    `${e.origin}/.well-known/oauth-authorization-server${caminho}`,
    `${e.origin}/.well-known/openid-configuration${caminho}`,
    `${e.origin}/.well-known/oauth-authorization-server`,
    `${e.origin}/.well-known/openid-configuration`,
  ]) {
    try {
      const m = await json(u);
      if (m.authorization_endpoint && m.token_endpoint) return { as: m, escopo: prm.scopes_supported?.join(' ') ?? 'openid profile email mcp:custom-audience', recurso: prm.resource ?? MCP_URL };
    } catch {
      /* tenta o próximo */
    }
  }
  throw new Error('não achei o servidor de login do Magnific');
}

/** Monta o link de login (registra o Bot Design como app no Magnific na primeira vez). */
export async function urlDeLogin(redirectUri: string) {
  const { as, escopo, recurso } = await descobrir();
  let s = ler();
  if (!s.clientId || s.redirectUri !== redirectUri) {
    if (!as.registration_endpoint) throw new Error('o Magnific não aceita registro automático de app');
    const reg = await json(as.registration_endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ redirect_uris: [redirectUri], token_endpoint_auth_method: 'none', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], client_name: 'Bot Design', application_type: 'web' }),
    });
    s = { clientId: reg.client_id, clientSecret: reg.client_secret, redirectUri };
  }
  s.tokenEndpoint = as.token_endpoint;
  gravar(s);
  const verificador = b64url(crypto.randomBytes(32));
  const estado = b64url(crypto.randomBytes(16));
  pendentes.set(estado, { verificador, redirectUri });
  const u = new URL(as.authorization_endpoint);
  u.searchParams.set('response_type', 'code');
  u.searchParams.set('client_id', s.clientId!);
  u.searchParams.set('redirect_uri', redirectUri);
  u.searchParams.set('state', estado);
  u.searchParams.set('code_challenge', b64url(crypto.createHash('sha256').update(verificador).digest()));
  u.searchParams.set('code_challenge_method', 'S256');
  u.searchParams.set('scope', escopo);
  u.searchParams.set('resource', recurso);
  return u.toString();
}

async function pedirToken(form: URLSearchParams) {
  const s = ler();
  const h: Record<string, string> = { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' };
  if (s.clientSecret) h.authorization = `Basic ${Buffer.from(`${s.clientId}:${s.clientSecret}`).toString('base64')}`;
  const j = await json(s.tokenEndpoint!, { method: 'POST', headers: h, body: form.toString() });
  gravar({ ...s, accessToken: j.access_token, refreshToken: j.refresh_token ?? s.refreshToken, expiraEm: Date.now() + (j.expires_in ?? 3600) * 1000 - 60_000 });
}

export async function receberCodigo(codigo: string, estado: string) {
  const p = pendentes.get(estado);
  if (!p) throw new Error('login expirado, tente de novo');
  pendentes.delete(estado);
  const s = ler();
  const f = new URLSearchParams({ grant_type: 'authorization_code', code: codigo, redirect_uri: p.redirectUri, client_id: s.clientId!, code_verifier: p.verificador, resource: MCP_URL });
  await pedirToken(f);
}

async function token(): Promise<string> {
  const s = ler();
  if (s.accessToken && (s.expiraEm ?? 0) > Date.now()) return s.accessToken;
  if (!s.refreshToken) throw new Error('o Bot Design ainda não entrou no Magnific (Conexões > Magnific > Entrar)');
  await pedirToken(new URLSearchParams({ grant_type: 'refresh_token', refresh_token: s.refreshToken, client_id: s.clientId!, resource: MCP_URL }));
  return ler().accessToken!;
}

/* ---------- Cliente MCP (HTTP) ---------- */

let sessaoMcp: string | undefined;
let idReq = 1;

async function rpc(metodo: string, params?: unknown, notificacao = false, limite = 120_000): Promise<any> {
  const corpo = notificacao ? { jsonrpc: '2.0', method: metodo, params } : { jsonrpc: '2.0', id: idReq++, method: metodo, params };
  const r = await fetch(MCP_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(limite),
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${await token()}`,
      ...(sessaoMcp ? { 'mcp-session-id': sessaoMcp } : {}),
      'mcp-protocol-version': '2025-06-18',
    },
    body: JSON.stringify(corpo),
  });
  if (r.status === 401) {
    gravar({ ...ler(), accessToken: undefined, expiraEm: 0 });
    throw new Error('login do Magnific expirou');
  }
  sessaoMcp = r.headers.get('mcp-session-id') ?? sessaoMcp;
  if (notificacao) return;
  const txt = await r.text();
  if (!r.ok) throw new Error(`Magnific respondeu ${r.status}: ${txt.slice(0, 200)}`);
  // Resposta pode vir em JSON puro ou em SSE ("data: {...}").
  const linhas = txt.includes('data:') ? txt.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim()) : [txt];
  for (const l of linhas.reverse()) {
    try {
      const j = JSON.parse(l);
      if (j.error) throw new Error(j.error.message ?? 'erro do Magnific');
      if ('result' in j) return j.result;
    } catch (e) {
      if (e instanceof Error && !/JSON/.test(e.message)) throw e;
    }
  }
  throw new Error('resposta do Magnific sem resultado');
}

async function iniciar(limite?: number) {
  if (sessaoMcp) return;
  await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'bot-design', version: '1.0' } }, false, limite);
  await rpc('notifications/initialized', {}, true, limite);
}

export async function verificarAcessoMagnific(): Promise<boolean> {
  if (!logado()) return false;
  await iniciar(10_000);
  const ferramentas = await rpc('tools/list', {}, false, 10_000);
  return ferramentas?.tools?.some((t: { name: string }) => t.name === 'images_generate') === true;
}

/** Chama uma ferramenta do MCP do Magnific e devolve o texto/JSON do resultado. */
export async function ferramenta(nome: string, args: Record<string, unknown>): Promise<any> {
  await iniciar();
  let res: any;
  try {
    res = await rpc('tools/call', { name: nome, arguments: args });
  } catch (e) {
    // sessão velha: reinicia uma vez
    sessaoMcp = undefined;
    await iniciar();
    res = await rpc('tools/call', { name: nome, arguments: args });
  }
  fs.appendFileSync(LOG, `\n== ${new Date().toISOString()} ${nome}\n${JSON.stringify(res).slice(0, 4000)}\n`);
  if (res?.structuredContent) return res.structuredContent;
  const texto = (res?.content ?? []).filter((c: any) => c.type === 'text').map((c: any) => c.text).join('\n');
  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

/** Acha recursivamente valores por nome de campo (ids de criação, links de imagem, status). */
export function achar(o: any, teste: (k: string, v: any) => boolean, out: any[] = []): any[] {
  if (o && typeof o === 'object') {
    for (const [k, v] of Object.entries(o)) {
      if (teste(k, v)) out.push(v);
      achar(v, teste, out);
    }
  }
  return out;
}
