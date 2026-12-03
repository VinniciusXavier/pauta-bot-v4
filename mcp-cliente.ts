/**
 * Cliente MCP nativo e autocontido do Pauta Bot.
 * Conecta diretamente a servidores MCP (Streamable HTTP ou stdio local) salvos em ~/.pauta-bot/mcps.json,
 * sem depender dos conectores da conta claude.ai do autor.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import {
  COMPOSIO_MCP_URL,
  composioLogado,
  conectarAppComposio,
  verificarAppsComposio,
  desconectarComposio,
  limparTokenComposio,
  receberCodigoComposio,
  tokenComposio,
  urlDeLoginComposio,
} from './composio-login';
import { PASTA_DADOS, lerConfigRuntime, resolverPacoteCraft, salvarConfigRuntime } from './runtime-config';

export interface ServidorMcp {
  id: string;
  nome: string;
  tipo: 'http' | 'stdio';
  origem?: 'composio' | 'local' | 'externo';
  ativo: boolean;
  url?: string;
  headers?: Record<string, string>;
  comando?: string;
  args?: string[];
  env?: Record<string, string>;
}

export interface FerramentaMcp {
  servidorId: string;
  servidorNome: string;
  origem: 'composio' | 'local' | 'externo';
  nome: string;
  descricao: string;
  parametros: Record<string, unknown>;
}

function inferirOrigem(srv: Partial<ServidorMcp>): 'composio' | 'local' | 'externo' {
  if (srv.origem === 'composio' || srv.origem === 'local' || srv.origem === 'externo') return srv.origem;
  const alvo = `${srv.nome ?? ''} ${srv.url ?? ''}`.toLowerCase();
  if (alvo.includes('composio')) return 'composio';
  return srv.tipo === 'stdio' ? 'local' : 'externo';
}

const PESO_ORIGEM: Record<'composio' | 'local' | 'externo', number> = { composio: 0, local: 1, externo: 2 };

const ARQ_MCPS = path.join(PASTA_DADOS, 'mcps.json');
const CACHE_TOOLS = new Map<string, { expira: number; tools: FerramentaMcp[] }>();

export function lerServidoresMcp(): ServidorMcp[] {
  try {
    if (fs.existsSync(ARQ_MCPS)) {
      const lista = JSON.parse(fs.readFileSync(ARQ_MCPS, 'utf8'));
      return Array.isArray(lista) ? lista : [];
    }
  } catch { /* arquivo inválido */ }
  return [];
}

export function salvarServidoresMcp(lista: ServidorMcp[]) {
  fs.mkdirSync(PASTA_DADOS, { recursive: true });
  fs.writeFileSync(ARQ_MCPS, JSON.stringify(lista, null, 2));
  CACHE_TOOLS.clear();
}

function parseRespostaHttpMcp(texto: string): any {
  const limpo = texto.trim();
  if (!limpo) return {};
  if (limpo.startsWith('{') || limpo.startsWith('[')) {
    try { return JSON.parse(limpo); } catch { /* tenta SSE abaixo */ }
  }
  const linhas = limpo.split(/\r?\n/).filter((l) => l.startsWith('data:'));
  for (let i = linhas.length - 1; i >= 0; i--) {
    const payload = linhas[i].slice(5).trim();
    if (!payload || payload === '[DONE]') continue;
    try { return JSON.parse(payload); } catch { /* continua */ }
  }
  return {};
}

async function rpcHttp(
  srv: ServidorMcp,
  metodo: string,
  params: unknown,
  sessaoId?: string,
): Promise<{ resultado: any; sessaoId?: string }> {
  if (!srv.url) throw new Error(`MCP "${srv.nome}" sem URL configurada.`);
  const usaOAuthComposio =
    srv.url.startsWith('https://connect.composio.dev') &&
    !srv.headers?.Authorization &&
    !srv.headers?.authorization &&
    !srv.headers?.['x-api-key'];

  const chamar = async () => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      ...(srv.headers ?? {}),
    };
    if (usaOAuthComposio) headers.Authorization = `Bearer ${await tokenComposio()}`;
    if (sessaoId) headers['Mcp-Session-Id'] = sessaoId;

    return fetch(srv.url!, {
      method: 'POST',
      headers,
      body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method: metodo, params }),
      signal: AbortSignal.timeout(25_000),
    });
  };

  let r = await chamar();
  if (r.status === 401 && usaOAuthComposio) {
    limparTokenComposio();
    r = await chamar();
  }
  if (!r.ok) {
    const errTxt = await r.text().catch(() => '');
    throw new Error(`MCP "${srv.nome}" respondeu ${r.status}: ${errTxt.slice(0, 200)}`);
  }
  const j = parseRespostaHttpMcp(await r.text());
  if (j?.error) throw new Error(j.error.message || `Erro RPC em ${srv.nome}`);
  if (!j || !Object.hasOwn(j, 'result')) throw new Error(`MCP "${srv.nome}" não retornou uma resposta JSON-RPC válida.`);
  return { resultado: j.result, sessaoId: r.headers.get('mcp-session-id') ?? sessaoId };
}

async function executarSessaoHttp<T>(
  srv: ServidorMcp,
  fn: (chamar: (m: string, p: unknown) => Promise<any>) => Promise<T>,
): Promise<T> {
  let sess: string | undefined;
  const init = await rpcHttp(srv, 'initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'pauta-bot', version: '1.0.0' },
  });
  sess = init.sessaoId;
  return fn(async (m, p) => (await rpcHttp(srv, m, p, sess)).resultado);
}

async function executarSessaoStdio<T>(
  srv: ServidorMcp,
  fn: (chamar: (m: string, p: unknown) => Promise<any>) => Promise<T>,
): Promise<T> {
  if (!srv.comando) throw new Error(`MCP "${srv.nome}" sem comando configurado.`);
  const filho = spawn(srv.comando, srv.args ?? [], {
    windowsHide: true,
    env: { ...process.env, ...(srv.env ?? {}) },
  });

  filho.stderr.resume();
  let seq = 1;
  let buf = '';
  const pendentes = new Map<number, { ok: (v: any) => void; err: (e: Error) => void }>();

  const falhar = (erro: Error) => {
    for (const p of pendentes.values()) p.err(erro);
    pendentes.clear();
  };
  filho.on('error', falhar);
  filho.stdin.on('error', falhar);
  filho.on('exit', () => falhar(new Error('O servidor MCP encerrou antes de responder.')));

  filho.stdout.on('data', (chunk) => {
    buf += String(chunk);
    let idx: number;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const linha = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!linha) continue;
      let j: any;
      try { j = JSON.parse(linha); } catch { continue; }
      if (typeof j?.id === 'number' && pendentes.has(j.id)) {
        const p = pendentes.get(j.id)!;
        pendentes.delete(j.id);
        if (j.error) p.err(new Error(j.error.message || 'Erro MCP stdio'));
        else p.ok(j.result);
      }
    }
  });

  const chamar = (method: string, params: unknown) =>
    new Promise<any>((ok, err) => {
      const id = seq++;
      const timer = setTimeout(() => {
        pendentes.delete(id);
        err(new Error(`Timeout no MCP "${srv.nome}" (${method}).`));
      }, 25_000);
      pendentes.set(id, {
        ok: (v) => { clearTimeout(timer); ok(v); },
        err: (e) => { clearTimeout(timer); err(e); },
      });
      filho.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });

  try {
    await chamar('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'pauta-bot', version: '1.0.0' },
    });
    filho.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n');
    return await fn(chamar);
  } finally {
    try { filho.kill(); } catch { /* já encerrado */ }
  }
}

async function listarDeServidor(srv: ServidorMcp): Promise<FerramentaMcp[]> {
  const agora = Date.now();
  const cached = CACHE_TOOLS.get(srv.id);
  if (cached && cached.expira > agora) return cached.tools;

  const runner = srv.tipo === 'stdio' ? executarSessaoStdio : executarSessaoHttp;
  const res = await runner(srv, (chamar) => chamar('tools/list', {}));
  if (!Array.isArray(res?.tools)) throw new Error('O servidor MCP não retornou uma lista de ferramentas válida.');
  const bruto = res.tools;
  const origem = inferirOrigem(srv);
  const tools: FerramentaMcp[] = bruto.map((t: any) => ({
    servidorId: srv.id,
    servidorNome: srv.nome,
    origem,
    nome: String(t.name ?? ''),
    descricao: String(t.description ?? ''),
    parametros: (t.inputSchema && typeof t.inputSchema === 'object') ? t.inputSchema : { type: 'object', properties: {} },
  })).filter((t: FerramentaMcp) => t.nome);

  CACHE_TOOLS.set(srv.id, { expira: agora + 120_000, tools });
  return tools;
}

const servidorResponde = async (srv: ServidorMcp) =>
  listarDeServidor(srv).then((tools) => tools.length > 0, () => false);

export async function listarFerramentasMcp(): Promise<FerramentaMcp[]> {
  const ativos = lerServidoresMcp()
    .filter((s) => s.ativo)
    .sort((a, b) => PESO_ORIGEM[inferirOrigem(a)] - PESO_ORIGEM[inferirOrigem(b)]);
  if (!ativos.length) return [];
  const listas = await Promise.all(ativos.map((s) => listarDeServidor(s).catch(() => [])));
  return listas.flat();
}

export async function executarFerramentaMcp(
  servidorId: string,
  ferramenta: string,
  args: Record<string, unknown> = {},
): Promise<string> {
  const ativos = lerServidoresMcp().filter((s) => s.ativo);
  const srv = ativos.find((s) => s.id === servidorId || s.nome.toLowerCase() === servidorId.toLowerCase());
  if (!srv) throw new Error(`Servidor MCP "${servidorId}" não encontrado ou inativo.`);

  const runner = srv.tipo === 'stdio' ? executarSessaoStdio : executarSessaoHttp;
  const res = await runner(srv, (chamar) => chamar('tools/call', { name: ferramenta, arguments: args }));
  if (Array.isArray(res?.content)) {
    return res.content
      .map((c: any) => (c?.type === 'text' ? String(c.text ?? '') : JSON.stringify(c)))
      .filter(Boolean)
      .join('\n');
  }
  return typeof res === 'string' ? res : JSON.stringify(res ?? {});
}

function corpo(req: any): Promise<any> {
  return new Promise((ok) => {
    let s = '';
    req.on('data', (c: Buffer) => (s += c));
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { ok({}); } });
  });
}

export function mcpPlugin(): Plugin {
  return {
    name: 'pauta-bot-mcp',
    configureServer(server) {
      server.middlewares.use('/api/runtime/crafts', (_req, res) => {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ crafts: resolverPacoteCraft(), pastaBin: path.join(process.cwd(), 'bin') }));
      });
      server.middlewares.use('/api/runtime/perfil', async (req, res, next) => {
        const json = (code: number, d: unknown) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(d));
        };
        if (req.method === 'GET') {
          return json(200, { perfil: lerConfigRuntime().perfil ?? {} });
        }
        if (req.method === 'POST') {
          const b = await corpo(req);
          const atual = lerConfigRuntime().perfil ?? {};
          const novo = salvarConfigRuntime({ perfil: { ...atual, ...(b.perfil ?? b) } });
          return json(200, { ok: true, perfil: novo.perfil });
        }
        return next();
      });
      server.middlewares.use('/api/runtime/preferencias', async (req, res, next) => {
        const json = (code: number, d: unknown) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(d));
        };
        if (req.method === 'GET') {
          const cfg = lerConfigRuntime();
          return json(200, {
            navegadorPermitido: cfg.navegadorPermitido !== false,
            modoTrabalho: cfg.modoTrabalho ?? 'auto',
          });
        }
        if (req.method === 'POST') {
          const b = await corpo(req);
          const patch: Record<string, unknown> = {};
          if (typeof b.navegadorPermitido === 'boolean') patch.navegadorPermitido = b.navegadorPermitido;
          if (['auto', 'computador', 'navegador', 'desligado'].includes(String(b.modoTrabalho))) {
            patch.modoTrabalho = b.modoTrabalho;
          }
          const novo = salvarConfigRuntime(patch);
          return json(200, {
            ok: true,
            navegadorPermitido: novo.navegadorPermitido !== false,
            modoTrabalho: novo.modoTrabalho ?? 'auto',
          });
        }
        return next();
      });
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/composio')) return next();
        const url = req.url.split('?')[0];
        const json = (code: number, d: unknown) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(d));
        };
        const html = (code: number, titulo: string, msg: string) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(
            `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${titulo}</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f0e12;color:#f5f5f5;font-family:system-ui,-apple-system,sans-serif;padding:24px}.box{max-width:440px;padding:26px;border-radius:16px;background:#18171d;border:1px solid rgba(255,255,255,.12);text-align:center}h1{margin:0 0 10px;font-size:20px}p{margin:0;color:rgba(245,245,245,.75);line-height:1.5;font-size:14px}</style></head><body><div class="box"><h1>${titulo}</h1><p>${msg}</p></div></body></html>`,
          );
        };

        if (req.method === 'GET' && url === '/api/composio/status') {
          const servidores = lerServidoresMcp().filter((s) => s.ativo && inferirOrigem(s) === 'composio');
          const oauth = servidores.find((s) => s.url === COMPOSIO_MCP_URL && !Object.keys(s.headers ?? {}).length);
          const confirmados = await Promise.all(servidores.map(async (s) => ({ id: s.id, ok: await servidorResponde(s) })));
          const viaOAuth = !!oauth && composioLogado() && confirmados.some((s) => s.id === oauth.id && s.ok);
          const consulta = new URL(req.url, 'http://localhost');
          const apps = [...new Set((consulta.searchParams.get('apps') ?? '').split(','))].filter((app) => /^[a-z0-9_]{1,40}$/.test(app)).slice(0, 25);
          return json(200, {
            conectado: confirmados.some((s) => s.ok),
            viaOAuth,
            apps: viaOAuth && apps.length ? await verificarAppsComposio(apps).catch(() => ({})) : {},
            url: COMPOSIO_MCP_URL,
          });
        }
        if (req.method === 'GET' && url === '/api/composio/entrar') {
          try {
            const callback = `http://${req.headers.host ?? '127.0.0.1:5178'}/api/composio/callback`;
            const destino = await urlDeLoginComposio(callback);
            res.statusCode = 302;
            res.setHeader('Location', destino);
            res.end();
          } catch (e) {
            html(502, 'Não foi possível abrir o login do Composio', e instanceof Error ? e.message : String(e));
          }
          return;
        }
        if (req.method === 'GET' && url === '/api/composio/callback') {
          try {
            const qs = new URL(req.url, `http://${req.headers.host ?? '127.0.0.1:5178'}`).searchParams;
            const err = qs.get('error_description') || qs.get('error');
            if (err) throw new Error(err);
            const code = qs.get('code');
            const state = qs.get('state');
            if (!code || !state) throw new Error('Resposta de login incompleta.');
            await receberCodigoComposio(code, state);

            const lista = lerServidoresMcp();
            const existe = lista.find((s) => s.url === COMPOSIO_MCP_URL);
            if (existe) {
              existe.ativo = true;
              existe.origem = 'composio';
            } else {
              lista.push({
                id: 'composio-oauth',
                nome: 'Composio (Drive, Docs, Sheets, Gmail, Apps)',
                tipo: 'http',
                origem: 'composio',
                ativo: true,
                url: COMPOSIO_MCP_URL,
              });
            }
            salvarServidoresMcp(lista);
            html(200, 'Autorização concluída', 'Volte ao Pauta Bot para verificar o acesso ao Composio.');
          } catch (e) {
            html(400, 'Falha ao conectar Composio', e instanceof Error ? e.message : String(e));
          }
          return;
        }
        if (req.method === 'POST' && url === '/api/composio/conectar-app') {
          const b = await corpo(req);
          if (!composioLogado()) {
            return json(200, { ok: false, precisaLoginComposio: true, erro: 'Conecte o Composio primeiro.' });
          }
          try {
            const r = await conectarAppComposio(String(b.app || 'googledrive'));
            return json(200, { ok: true, ...r });
          } catch (e) {
            return json(502, { ok: false, erro: e instanceof Error ? e.message : String(e) });
          }
        }
        if (req.method === 'POST' && url === '/api/composio/desconectar') {
          desconectarComposio();
          const lista = lerServidoresMcp().filter((s) => s.url !== COMPOSIO_MCP_URL);
          salvarServidoresMcp(lista);
          return json(200, { ok: true });
        }
        return next();
      });

      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/mcps')) return next();
        const json = (code: number, d: unknown) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(d));
        };
        const url = req.url.split('?')[0];
        if (req.method === 'GET' && url === '/api/mcps') {
          return json(200, { servidores: await Promise.all(lerServidoresMcp().map(async (s) => ({
            ...s, conectado: s.ativo && await servidorResponde(s),
          }))) });
        }
        if (req.method !== 'POST') return next();
        const b = await corpo(req);
        if (url === '/api/mcps') {
          const srv = b.servidor as Partial<ServidorMcp>;
          if (!srv?.nome || !srv?.tipo) return json(400, { erro: 'Informe nome e tipo (http ou stdio).' });
          const lista = lerServidoresMcp();
          const existe = srv.id ? lista.find((x) => x.id === srv.id) : undefined;
          if (existe) {
            Object.assign(existe, srv, { id: existe.id });
          } else {
            lista.push({
              id: `mcp-${Date.now().toString(36)}`,
              nome: String(srv.nome),
              tipo: srv.tipo === 'stdio' ? 'stdio' : 'http',
              origem: inferirOrigem(srv),
              ativo: srv.ativo !== false,
              url: srv.url,
              headers: srv.headers,
              comando: srv.comando,
              args: srv.args,
              env: srv.env,
            });
          }
          salvarServidoresMcp(lista);
          return json(200, { ok: true, servidores: lista });
        }
        if (url === '/api/mcps/remover') {
          const lista = lerServidoresMcp().filter((x) => x.id !== b.id);
          salvarServidoresMcp(lista);
          return json(200, { ok: true, servidores: lista });
        }
        if (url === '/api/mcps/testar') {
          const srv = b.servidor ?? lerServidoresMcp().find((x) => x.id === b.id);
          if (!srv) return json(404, { erro: 'Servidor não encontrado.' });
          try {
            CACHE_TOOLS.delete(srv.id);
            const tools = await listarDeServidor(srv);
            if (!tools.length) return json(502, { ok: false, erro: 'O MCP respondeu, mas não disponibilizou ferramentas.' });
            return json(200, { ok: true, total: tools.length, ferramentas: tools.map((t) => t.nome) });
          } catch (e) {
            return json(502, { ok: false, erro: e instanceof Error ? e.message : String(e) });
          }
        }
        return next();
      });
    },
  };
}
