/**
 * Login OAuth 2.1 próprio no Composio (descoberta RFC 9728/8414 + registro dinâmico + PKCE),
 * no mesmo padrão de magnific-login.ts:
 *  - 1 clique abre o navegador para autorizar o Composio MCP (https://connect.composio.dev/mcp)
 *  - O token fica salvo localmente em ~/.pauta-bot/composio-login.json e renova sozinho
 *  - Depois permite conectar apps como Google Drive (googledrive) com 1 clique via COMPOSIO_MANAGE_CONNECTIONS
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { PASTA_DADOS } from './runtime-config';

export const COMPOSIO_MCP_URL = 'https://connect.composio.dev/mcp';
const ARQ = path.join(PASTA_DADOS, 'composio-login.json');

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
  fs.mkdirSync(PASTA_DADOS, { recursive: true });
  fs.writeFileSync(ARQ, JSON.stringify(s, null, 2));
};

export const composioLogado = () => !!ler().refreshToken || !!ler().accessToken;

export function limparTokenComposio() {
  const atual = ler();
  if (!atual.clientId) return;
  gravar({ ...atual, accessToken: undefined, expiraEm: 0 });
}

export function desconectarComposio() {
  try {
    if (fs.existsSync(ARQ)) fs.unlinkSync(ARQ);
  } catch {
    gravar({});
  }
}

const b64url = (b: Buffer) => b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const pendentes = new Map<string, { verificador: string; redirectUri: string }>();

async function jsonReq(url: string, init?: RequestInit) {
  const r = await fetch(url, { ...init, headers: { accept: 'application/json', ...(init?.headers ?? {}) }, signal: AbortSignal.timeout(20_000) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${url} respondeu ${r.status}: ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

async function descobrir() {
  const base = new URL(COMPOSIO_MCP_URL);
  let prm: any = {};
  for (const u of [
    `${base.origin}/.well-known/oauth-protected-resource${base.pathname}`,
    `${base.origin}/.well-known/oauth-protected-resource`,
  ]) {
    try {
      prm = await jsonReq(u);
      if (prm?.authorization_servers?.length) break;
    } catch {
      /* tenta próximo */
    }
  }

  if (!prm?.authorization_servers?.length) {
    try {
      const probe = await fetch(COMPOSIO_MCP_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'pauta-bot', version: '1.0.0' } } }),
        signal: AbortSignal.timeout(10_000),
      });
      const www = probe.headers.get('www-authenticate') ?? '';
      const match = www.match(/resource_metadata="([^"]+)"/i);
      if (match?.[1]) {
        prm = await jsonReq(match[1]).catch(() => prm);
      }
    } catch {
      /* segue com origin */
    }
  }

  const emissor = prm?.authorization_servers?.[0] ?? base.origin;
  const e = new URL(emissor);
  const caminho = e.pathname.replace(/\/+$/, '');
  for (const u of [
    `${e.origin}/.well-known/oauth-authorization-server${caminho}`,
    `${e.origin}/.well-known/openid-configuration${caminho}`,
    `${e.origin}/.well-known/oauth-authorization-server`,
    `${e.origin}/.well-known/openid-configuration`,
  ]) {
    try {
      const m = await jsonReq(u);
      if (m.authorization_endpoint && m.token_endpoint) {
        return {
          as: m,
          escopo: Array.isArray(prm?.scopes_supported) && prm.scopes_supported.length ? prm.scopes_supported.join(' ') : undefined,
          recurso: prm?.resource ?? COMPOSIO_MCP_URL,
        };
      }
    } catch {
      /* tenta próximo */
    }
  }
  throw new Error('Não encontrei o servidor de autenticação do Composio.');
}

/** Monta o link de login OAuth 2.1 do Composio (registra o Pauta Bot dinamicamente na primeira vez). */
export async function urlDeLoginComposio(redirectUri: string): Promise<string> {
  const { as, escopo, recurso } = await descobrir();
  let s = ler();
  if (!s.clientId || s.redirectUri !== redirectUri) {
    if (!as.registration_endpoint) throw new Error('O Composio não aceitou registro automático deste app.');
    const reg = await jsonReq(as.registration_endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        redirect_uris: [redirectUri],
        token_endpoint_auth_method: 'none',
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        client_name: 'Pauta Bot',
        application_type: 'web',
      }),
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
  if (escopo) u.searchParams.set('scope', escopo);
  if (recurso) u.searchParams.set('resource', recurso);
  return u.toString();
}

async function pedirToken(form: URLSearchParams) {
  const s = ler();
  const h: Record<string, string> = { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' };
  if (s.clientSecret) h.authorization = `Basic ${Buffer.from(`${s.clientId}:${s.clientSecret}`).toString('base64')}`;
  const j = await jsonReq(s.tokenEndpoint!, { method: 'POST', headers: h, body: form.toString() });
  gravar({
    ...s,
    accessToken: j.access_token,
    refreshToken: j.refresh_token ?? s.refreshToken,
    expiraEm: Date.now() + (j.expires_in ?? 3600) * 1000 - 60_000,
  });
}

export async function receberCodigoComposio(codigo: string, estado: string): Promise<void> {
  const p = pendentes.get(estado);
  if (!p) throw new Error('Sessão de login expirada, tente conectar novamente.');
  pendentes.delete(estado);
  const s = ler();
  const f = new URLSearchParams({
    grant_type: 'authorization_code',
    code: codigo,
    redirect_uri: p.redirectUri,
    client_id: s.clientId!,
    code_verifier: p.verificador,
    resource: COMPOSIO_MCP_URL,
  });
  await pedirToken(f);
}

export async function tokenComposio(): Promise<string> {
  const s = ler();
  if (s.accessToken && (s.expiraEm ?? 0) > Date.now()) return s.accessToken;
  if (!s.refreshToken) throw new Error('Composio ainda não foi conectado pelo navegador.');
  await pedirToken(
    new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: s.refreshToken,
      client_id: s.clientId!,
      resource: COMPOSIO_MCP_URL,
    }),
  );
  return ler().accessToken!;
}

function parseRespostaMcp(texto: string): any {
  const limpo = texto.trim();
  if (!limpo) return {};
  if (limpo.startsWith('{') || limpo.startsWith('[')) {
    try { return JSON.parse(limpo); } catch { /* tenta SSE */ }
  }
  const linhas = limpo.split(/\r?\n/).filter((l) => l.startsWith('data:'));
  for (let i = linhas.length - 1; i >= 0; i--) {
    const payload = linhas[i].slice(5).trim();
    if (!payload || payload === '[DONE]') continue;
    try { return JSON.parse(payload); } catch { /* continua */ }
  }
  return {};
}

async function rpcComposio(metodo: string, params: unknown, sessaoId?: string): Promise<{ resultado: any; sessaoId?: string }> {
  const tok = await tokenComposio();
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
    authorization: `Bearer ${tok}`,
  };
  if (sessaoId) headers['mcp-session-id'] = sessaoId;
  const r = await fetch(COMPOSIO_MCP_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method: metodo, params }),
    signal: AbortSignal.timeout(25_000),
  });
  if (r.status === 401) {
    limparTokenComposio();
    throw new Error('Sessão do Composio expirou. Clique em Conectar Composio novamente.');
  }
  if (!r.ok) {
    const txt = await r.text().catch(() => '');
    throw new Error(`Composio respondeu ${r.status}: ${txt.slice(0, 200)}`);
  }
  const j = parseRespostaMcp(await r.text());
  if (j?.error) throw new Error(j.error.message ?? 'Erro ao falar com Composio.');
  return { resultado: j?.result ?? j, sessaoId: r.headers.get('mcp-session-id') ?? sessaoId };
}

function extrairUrlConexao(obj: unknown): string | undefined {
  if (!obj) return undefined;
  if (typeof obj === 'string') {
    const m = obj.match(/https?:\/\/[^\s"'<>)]+/i);
    if (m) return m[0];
    return undefined;
  }
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const u = extrairUrlConexao(item);
      if (u) return u;
    }
    return undefined;
  }
  if (typeof obj === 'object') {
    const rec = obj as Record<string, unknown>;
    for (const k of ['redirect_url', 'redirectUrl', 'auth_url', 'authUrl', 'connection_url', 'url', 'link']) {
      if (typeof rec[k] === 'string' && /^https?:\/\//i.test(String(rec[k]))) return String(rec[k]);
    }
    for (const val of Object.values(rec)) {
      const u = extrairUrlConexao(val);
      if (u) return u;
    }
  }
  return undefined;
}

/** Pede ao Composio MCP o link de autorização 1-clique de um app (ex.: googledrive). */
export async function conectarAppComposio(app: string): Promise<{ conectado: boolean; redirectUrl?: string; mensagem?: string }> {
  const init = await rpcComposio('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'pauta-bot', version: '1.0.0' },
  });
  const listaRes = await rpcComposio('tools/list', {}, init.sessaoId);
  const tools = Array.isArray(listaRes.resultado?.tools) ? listaRes.resultado.tools : [];
  const toolManage = tools.find((t: any) => /manage_connections|initiate_connection/i.test(String(t?.name || '')));
  if (!toolManage) {
    return {
      conectado: false,
      redirectUrl: 'https://app.composio.dev',
      mensagem: 'Abrindo Composio para autorizar o aplicativo.',
    };
  }

  const props = (toolManage.inputSchema?.properties ?? {}) as Record<string, any>;
  let args: Record<string, unknown>;
  if ('toolkits' in props) args = { toolkits: [app] };
  else if ('toolkit' in props) args = { toolkit: app };
  else if ('app_names' in props) args = { app_names: [app] };
  else if ('app_name' in props) args = { app_name: app };
  else args = { toolkits: [app] };

  const callRes = await rpcComposio('tools/call', { name: toolManage.name, arguments: args }, init.sessaoId);
  const textoBruto = Array.isArray(callRes.resultado?.content)
    ? callRes.resultado.content.map((c: any) => c?.text ?? '').join('\n')
    : JSON.stringify(callRes.resultado ?? {});

  let parsed: any = textoBruto;
  try { parsed = JSON.parse(textoBruto); } catch { /* usa texto */ }

  const redirectUrl = extrairUrlConexao(parsed) ?? extrairUrlConexao(callRes.resultado);
  const jaAtivo = !redirectUrl && (await verificarAppsComposio([app]).catch((): Record<string, boolean> => ({})))[app] === true;

  return {
    conectado: jaAtivo,
    redirectUrl: redirectUrl ?? (jaAtivo ? undefined : 'https://app.composio.dev'),
    mensagem: jaAtivo ? `${app} já está conectado no seu Composio.` : 'Abrindo autorização no navegador.',
  };
}


function resultadoEstruturadoMcp(resultado: any) {
  if (resultado?.isError) throw new Error('O Composio não confirmou a operação.');
  const bruto = resultado?.structuredContent ?? resultado?.content?.find((x: any) => x.type === 'text')?.text;
  const dados = typeof bruto === 'string' ? JSON.parse(bruto) : bruto;
  if (dados?.successful === false && !Array.isArray(dados.data?.toolkit_connection_statuses)) {
    throw new Error('O Composio recusou a verificação.');
  }
  return dados?.data ?? dados;
}

/** Consulta o estado informado pelo Composio sem iniciar autorizações. */
export async function verificarAppsComposio(apps: string[]): Promise<Record<string, boolean>> {
  const init = await rpcComposio('initialize', {
    protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'pauta-bot', version: '1.0.0' },
  });
  const { resultado } = await rpcComposio('tools/list', {}, init.sessaoId);
  const busca = resultado?.tools?.find((t: any) => /^COMPOSIO_SEARCH_TOOLS$/i.test(t.name));
  if (!busca) return {};
  const { resultado: resposta } = await rpcComposio('tools/call', {
    name: busca.name,
    arguments: {
      queries: apps.map((app) => ({ use_case: `Read account resources using ${app}`, known_fields: `toolkit: ${app}` })),
      session: { generate_id: true },
    },
  }, init.sessaoId);
  const status = resultadoEstruturadoMcp(resposta)?.toolkit_connection_statuses;
  if (!Array.isArray(status)) return {};
  return Object.fromEntries(apps.map((app) => [app, status.some((item) =>
    item?.toolkit?.toLowerCase() === app && item.has_active_connection === true,
  )]));
}
