/**
 * Servidor próprio do Pauta Bot (Fase 3): roda os MESMOS plugins do `vite dev`, sem o Vite.
 * - Os plugins só usam `server.middlewares.use(...)`; aqui um adaptador mínimo no formato do
 *   connect entrega o mesmo objeto para cada `configureServer`.
 * - Serve a interface já compilada (`dist/`) e os arquivos gerados em tempo de execução (`public/`).
 * Usado pelo app Desktop (Electron) e também dá para rodar sozinho: `node dist-servidor/servidor.mjs`.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { cerebroIA } from '../cerebro-plugin';
import { contasIA } from '../contas-plugin';
import { criativoIA } from '../criativo-plugin';
import { leitorDocs } from '../docs-plugin';
import { documentosV4 } from '../documentos-v4-plugin';
import { estadoLocal } from '../estado-plugin';
import { extrasIA } from '../extras-plugin';
import { imagemIA } from '../imagem-plugin';
import { intencaoIA } from '../intencao-plugin';
import { mcpPlugin } from '../mcp-cliente';
import { motoresIA } from '../motores-plugin';
import { navegadorPlugin } from '../navegador-plugin';
import { organizadoresIA } from '../organizadores-plugin';
import { producaoIA } from '../producao-plugin';
import { sessaoAgentePlugin } from '../sessao-agente';
import { skillsVivas } from '../skills-plugin';
import { vozIA } from '../voz-plugin';

type Req = http.IncomingMessage & { originalUrl?: string };
type Res = http.ServerResponse;
type Next = (err?: unknown) => void;
type Handler = (req: Req, res: Res, next: Next) => unknown;

/** Adaptador no formato do connect: `use(fn)` ou `use('/rota', fn)`, removendo o prefixo da URL. */
function criarMiddlewares() {
  const camadas: Array<{ rota: string; fn: Handler }> = [];
  const use = (a: string | Handler, b?: Handler) => {
    if (typeof a === 'function') camadas.push({ rota: '', fn: a });
    else if (b) camadas.push({ rota: a.replace(/\/$/, ''), fn: b });
    return api;
  };
  const tratar = (req: Req, res: Res, fim: Next) => {
    const original = req.url ?? '/';
    req.originalUrl ??= original;
    let i = 0;
    const next: Next = (err) => {
      req.url = original;
      if (err) return fim(err);
      const camada = camadas[i++];
      if (!camada) return fim();
      const caminho = original.split('?')[0];
      if (camada.rota) {
        const casa = caminho === camada.rota || caminho.startsWith(`${camada.rota}/`) || caminho.startsWith(`${camada.rota}?`);
        if (!casa) return next();
        const resto = original.slice(camada.rota.length);
        req.url = resto.startsWith('/') ? resto : `/${resto}`;
      }
      try {
        const r = camada.fn(req, res, next);
        if (r && typeof (r as Promise<unknown>).catch === 'function') (r as Promise<unknown>).catch((e) => next(e));
      } catch (e) {
        next(e);
      }
    };
    next();
  };
  const api = { use, tratar };
  return api;
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.pdf': 'application/pdf',
  '.psd': 'image/vnd.adobe.photoshop', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
};

/** Entrega um arquivo de uma das pastas, sem deixar sair delas (`..`). */
function servirArquivo(pastas: string[], urlPath: string, res: Res): boolean {
  let rel: string;
  try { rel = decodeURIComponent(urlPath.split('?')[0]); } catch { return false; }
  for (const base of pastas) {
    const alvo = path.resolve(base, `.${rel}`);
    if (alvo !== base && !alvo.startsWith(base + path.sep)) continue;
    let st: fs.Stats;
    try { st = fs.statSync(alvo); } catch { continue; }
    if (!st.isFile()) continue;
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME[path.extname(alvo).toLowerCase()] ?? 'application/octet-stream');
    res.setHeader('Content-Length', st.size);
    if (base.endsWith(`${path.sep}assets`) || /[\\/]assets[\\/]/.test(alvo)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    fs.createReadStream(alvo).pipe(res);
    return true;
  }
  return false;
}

export interface OpcoesServidor {
  /** Pasta do app (onde ficam dist/, public/, runtime/ e bin/). Vira o process.cwd() dos plugins. */
  pastaApp: string;
  porta?: number;
  host?: string;
}

export async function iniciarServidor(opc: OpcoesServidor): Promise<{ url: string; porta: number; fechar: () => Promise<void> }> {
  const pastaApp = path.resolve(opc.pastaApp);
  // Os plugins resolvem public/, runtime/ e bin/ a partir do cwd.
  process.chdir(pastaApp);
  const host = opc.host ?? '127.0.0.1';
  const pastaUi = path.join(pastaApp, 'dist');
  const pastaPublica = path.join(pastaApp, 'public');
  const indexHtml = path.join(pastaUi, 'index.html');
  if (!fs.existsSync(indexHtml)) throw new Error(`Interface não compilada: falta ${indexHtml} (rode npm run build:v4 ou build:limpo).`);

  const mw = criarMiddlewares();
  // Equivalentes vazios do que só existe no vite dev (recarregar ao vivo).
  const servidorFalso = {
    middlewares: mw,
    watcher: { add() {}, on() {} },
    ws: { send() {} },
  };
  const plugins = [
    skillsVivas(), criativoIA(), producaoIA(), imagemIA(), extrasIA(), motoresIA(), organizadoresIA(), leitorDocs(),
    contasIA(), intencaoIA(), cerebroIA(), estadoLocal(), documentosV4(), mcpPlugin(), navegadorPlugin(), sessaoAgentePlugin(), vozIA(),
  ];
  const depois: Array<() => void> = [];
  for (const p of plugins) {
    const gancho = (p as { configureServer?: unknown }).configureServer;
    const fn = typeof gancho === 'function' ? gancho : (gancho as { handler?: unknown } | undefined)?.handler;
    if (typeof fn !== 'function') continue;
    const r = await fn.call(p, servidorFalso);
    if (typeof r === 'function') depois.push(r as () => void);
  }
  depois.forEach((f) => f());

  const srv = http.createServer((req, res) => {
    mw.tratar(req, res, (err) => {
      if (res.writableEnded) return;
      if (err) {
        console.error('[servidor]', err);
        if (!res.headersSent) res.statusCode = 500;
        res.end(String(err instanceof Error ? err.message : err));
        return;
      }
      const caminho = (req.url ?? '/').split('?')[0];
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.statusCode = 404;
        res.end();
        return;
      }
      if (caminho.startsWith('/api/')) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ erro: `Rota não encontrada: ${caminho}` }));
        return;
      }
      if (caminho !== '/' && servirArquivo([pastaUi, pastaPublica], caminho, res)) return;
      // App de página única: qualquer outra rota abre a interface.
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      fs.createReadStream(indexHtml).pipe(res);
    });
  });
  // Conversas longas (SSE do agente, PhotoCraft) não podem cair por tempo do servidor.
  srv.requestTimeout = 0;
  srv.headersTimeout = 0;
  srv.keepAliveTimeout = 5_000;

  const porta = await new Promise<number>((ok, falha) => {
    srv.once('error', falha);
    srv.listen(opc.porta ?? 5178, host, () => ok((srv.address() as { port: number }).port));
  });
  return {
    url: `http://${host}:${porta}`,
    porta,
    fechar: () => new Promise<void>((ok) => srv.close(() => ok())),
  };
}

// Execução direta: node dist-servidor/servidor.mjs [--porta 5190] [--pasta <app>]
const arg = (nome: string) => {
  const i = process.argv.indexOf(nome);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const executadoDireto = process.argv[1] && /servidor\.(mjs|js|ts)$/.test(process.argv[1]);
if (executadoDireto) {
  const pastaApp = arg('--pasta') ?? process.env.PAUTA_BOT_APP_DIR ?? path.resolve(path.dirname(process.argv[1]), '..');
  iniciarServidor({ pastaApp, porta: Number(arg('--porta') ?? process.env.PORT ?? 5178) })
    .then((s) => console.log(`Pauta Bot no ar em ${s.url}`))
    .catch((e) => {
      console.error(e instanceof Error ? e.message : e);
      process.exit(1);
    });
}
