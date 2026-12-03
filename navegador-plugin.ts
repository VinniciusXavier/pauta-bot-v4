/**
 * Navegador ao vivo do Pauta Bot (estilo OpenMausBot) via Chrome/Edge CDP + WebSocket nativo do Node.
 * - Perfil isolado persistente em ~/.pauta-bot/navegador-perfil (guarda cookies/logins do usuário).
 * - Por padrão inicia em headless=new para não roubar o foco da tela; "Assumir controle" abre em janela visível.
 * - Expõe rotas /api/navegador/* e funções de serviço para o agente em sessao-agente.ts.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { PASTA_NAVEGADOR_PERFIL } from './runtime-config';

const CDP_PORT = Number(process.env.PAUTA_BOT_CDP_PORT || 9224);
const VIEWPORT_W = 1280;
const VIEWPORT_H = 820;

let procNav: ChildProcess | null = null;
let modoVisivel = false;
let ultimaUrl = 'about:blank';
let ultimoTitulo = '';
let homeNavegadorUrl = 'http://127.0.0.1:5178/api/navegador/home';

const URL_INICIAL_RUIM = /^(about:blank|chrome:\/\/newtab\/?|https?:\/\/(www\.)?(iana\.org|example\.com|example\.org)(\/|$))/i;

const HOME_HTML_PT = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Navegador · Pauta Bot</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f0e12;color:#f5f5f5;font-family:'Manrope',system-ui,-apple-system,sans-serif;padding:32px}
  .wrap{width:min(680px,100%);display:flex;flex-direction:column;gap:22px;align-items:center;text-align:center}
  .badge{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:#1f1f26;border:1px solid rgba(255,255,255,.1);font-size:12px;color:#c4b5fd;font-weight:600}
  h1{margin:0;font-size:28px;font-weight:700;letter-spacing:-.02em}
  p{margin:0;color:rgba(245,245,245,.68);font-size:14px}
  form{width:100%;display:flex;gap:8px;background:#1a1920;border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:6px 6px 6px 18px}
  input{flex:1;background:transparent;border:0;outline:0;color:#f5f5f5;font:inherit;font-size:14px}
  button{border:0;border-radius:999px;padding:10px 20px;background:#8b5cf6;color:#fff;font:inherit;font-weight:600;cursor:pointer}
  .grid{width:100%;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:6px}
  a{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:14px 16px;border-radius:14px;background:#18171d;border:1px solid rgba(255,255,255,.08);color:#f5f5f5;text-decoration:none;text-align:left;transition:border-color .15s,background .15s}
  a:hover{background:#211f28;border-color:#8b5cf6}
  a b{font-size:14px}
  a small{font-size:12px;color:rgba(245,245,245,.6)}
</style>
</head>
<body>
  <div class="wrap">
    <span class="badge">Navegador do Pauta Bot · Sessão salva</span>
    <h1>Pronto para navegar e pesquisar</h1>
    <p>Digite um endereço na barra acima, pesquise no Google ou escolha um atalho abaixo.</p>
    <form onsubmit="event.preventDefault();var q=document.getElementById('q').value.trim();if(q)location.href=/^https?:\\/\\//i.test(q)?q:'https://www.google.com/search?q='+encodeURIComponent(q);">
      <input id="q" placeholder="Pesquisar no Google ou colar URL..." autofocus />
      <button type="submit">Buscar</button>
    </form>
    <div class="grid">
      <a href="https://www.google.com"><b>Google</b><small>Pesquisa na web</small></a>
      <a href="https://www.facebook.com/ads/library/"><b>Biblioteca Meta</b><small>Anúncios de concorrentes</small></a>
      <a href="https://magnific.ai"><b>Magnific AI</b><small>Geração de imagens</small></a>
      <a href="https://www.instagram.com"><b>Instagram</b><small>Perfis e referências</small></a>
      <a href="https://www.figma.com"><b>Figma</b><small>Projetos e arquivos</small></a>
      <a href="https://app.ekyte.com"><b>eKyte</b><small>Tarefas e pautas</small></a>
    </div>
  </div>
</body>
</html>`;

export function acharExecutavelNavegador(): string | undefined {
  const env = process.env.PAUTA_BOT_CHROME;
  const candidatas = [
    env,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter((p): p is string => !!p);
  return candidatas.find((p) => fs.existsSync(p));
}

async function esperarPortaCDP(ms = 10_000): Promise<boolean> {
  const ate = Date.now() + ms;
  while (Date.now() < ate) {
    try {
      const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`, { signal: AbortSignal.timeout(1000) });
      if (r.ok) return true;
    } catch { /* aguarda */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

async function alvoPagina(): Promise<{ id: string; url: string; title: string; webSocketDebuggerUrl: string }> {
  const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`, { signal: AbortSignal.timeout(3000) });
  const lista = (await r.json()) as any[];
  const page = lista.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
  if (page) return page;
  const novo = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT', signal: AbortSignal.timeout(3000) });
  return (await novo.json()) as any;
}

async function cdpExec<T = any>(fn: (send: (method: string, params?: Record<string, unknown>) => Promise<any>) => Promise<T>): Promise<T> {
  const alvo = await alvoPagina();
  const WS = globalThis.WebSocket;
  if (!WS) throw new Error('WebSocket nativo indisponível nesta versão do Node.');

  return new Promise<T>((resolve, reject) => {
    const ws = new WS(alvo.webSocketDebuggerUrl);
    let seq = 1;
    const pendentes = new Map<number, { ok: (v: any) => void; err: (e: Error) => void }>();
    const timerGlobal = setTimeout(() => {
      try { ws.close(); } catch { /* ok */ }
      reject(new Error('Timeout na comunicação CDP com o navegador.'));
    }, 25_000);

    const send = (method: string, params: Record<string, unknown> = {}) =>
      new Promise<any>((ok, err) => {
        const id = seq++;
        const t = setTimeout(() => {
          pendentes.delete(id);
          err(new Error(`Timeout CDP em ${method}`));
        }, 20_000);
        pendentes.set(id, {
          ok: (v) => { clearTimeout(t); ok(v); },
          err: (e) => { clearTimeout(t); err(e); },
        });
        ws.send(JSON.stringify({ id, method, params }));
      });

    ws.addEventListener('message', (ev: any) => {
      let msg: any;
      try { msg = JSON.parse(String(ev.data)); } catch { return; }
      if (typeof msg?.id === 'number' && pendentes.has(msg.id)) {
        const p = pendentes.get(msg.id)!;
        pendentes.delete(msg.id);
        if (msg.error) p.err(new Error(msg.error.message || 'Erro CDP'));
        else p.ok(msg.result);
      }
    });

    ws.addEventListener('error', () => {
      clearTimeout(timerGlobal);
      reject(new Error('Falha ao conectar no WebSocket do navegador.'));
    });

    ws.addEventListener('open', async () => {
      try {
        // O tamanho emulado só vale enquanto a conexão CDP está aberta. Reaplicar em toda conexão
        // mantém quadro, leitura e clique no mesmo 1280x820 (senão o clique na tela erra o alvo).
        // No modo visível (Assumir controle) a janela real do usuário manda.
        if (!modoVisivel) {
          await send('Emulation.setDeviceMetricsOverride', { width: VIEWPORT_W, height: VIEWPORT_H, deviceScaleFactor: 1, mobile: false }).catch(() => {});
        }
        const out = await fn(send);
        clearTimeout(timerGlobal);
        try { ws.close(); } catch { /* ok */ }
        resolve(out);
      } catch (e) {
        clearTimeout(timerGlobal);
        try { ws.close(); } catch { /* ok */ }
        reject(e);
      }
    });
  });
}

async function estaAtivo(): Promise<boolean> {
  try {
    const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`, { signal: AbortSignal.timeout(800) });
    return r.ok;
  } catch {
    return false;
  }
}

export async function pararNavegador(): Promise<void> {
  if (procNav && !procNav.killed) {
    try { procNav.kill(); } catch { /* ok */ }
  }
  procNav = null;
  modoVisivel = false;
  await new Promise((r) => setTimeout(r, 300));
}

export async function iniciarNavegador(visivel = false, urlInicial?: string) {
  const exe = acharExecutavelNavegador();
  if (!exe) throw new Error('Chrome ou Edge não encontrado neste PC. Defina PAUTA_BOT_CHROME se necessário.');

  const jaAtivo = await estaAtivo();
  if (jaAtivo && modoVisivel === visivel) {
    if (urlInicial) return navegadorAbrir(urlInicial);
    return statusNavegador();
  }
  if (jaAtivo) {
    // Guarda URL atual antes de reiniciar no novo modo (headless ↔ visível para assumir controle).
    try {
      const a = await alvoPagina();
      if (a.url && a.url !== 'about:blank') ultimaUrl = a.url;
    } catch { /* ok */ }
    await pararNavegador();
  }

  fs.mkdirSync(PASTA_NAVEGADOR_PERFIL, { recursive: true });
  const alvoInicial = urlInicial && !URL_INICIAL_RUIM.test(urlInicial)
    ? urlInicial
    : (!URL_INICIAL_RUIM.test(ultimaUrl) ? ultimaUrl : homeNavegadorUrl);

  const args = [
    `--remote-debugging-port=${CDP_PORT}`,
    '--remote-allow-origins=*',
    `--user-data-dir=${PASTA_NAVEGADOR_PERFIL}`,
    '--no-first-run',
    '--no-default-browser-check',
    `--window-size=${VIEWPORT_W},${VIEWPORT_H}`,
    ...(visivel ? [] : ['--headless=new']),
    alvoInicial,
  ];

  procNav = spawn(exe, args, { detached: false, stdio: 'ignore', windowsHide: !visivel });
  const navegador = procNav;
  const saiu = () => { if (procNav === navegador) procNav = null; };
  navegador.on('exit', saiu);
  navegador.on('error', saiu);
  modoVisivel = visivel;

  const ok = await esperarPortaCDP(10_000);
  if (!ok) {
    await pararNavegador();
    throw new Error('O navegador não abriu a porta de controle CDP a tempo.');
  }
  return statusNavegador();
}

export async function statusNavegador() {
  const exe = acharExecutavelNavegador();
  let ativo = false;
  if (await estaAtivo()) {
    try {
      const resposta = await cdpExec((send) => send('Runtime.evaluate', {
        expression: '({ url: location.href, titulo: document.title })', returnByValue: true,
      }));
      const pagina = resposta?.result?.value;
      ativo = typeof pagina?.url === 'string';
      if (ativo) {
        ultimaUrl = pagina.url;
        ultimoTitulo = pagina.titulo || '';
      }
    } catch { /* A porta pode responder sem disponibilizar o navegador. */ }
  }
  return { ativo, visivel: ativo && modoVisivel, executavel: exe, url: ativo ? ultimaUrl : '', titulo: ativo ? ultimoTitulo : '' };
}

export async function navegadorAbrir(urlRaw: string) {
  const limpa = urlRaw.trim();
  const url = !limpa || URL_INICIAL_RUIM.test(limpa)
    ? homeNavegadorUrl
    : /^https?:\/\/|^data:/i.test(limpa) ? limpa : `https://${limpa}`;
  if (!(await estaAtivo())) await iniciarNavegador(false, url);

  return cdpExec(async (send) => {
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: VIEWPORT_W, height: VIEWPORT_H, deviceScaleFactor: 1, mobile: false }).catch(() => {});
    await send('Page.navigate', { url });

    const ate = Date.now() + 8000;
    while (Date.now() < ate) {
      const st = await send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }).catch(() => null);
      if (st?.result?.value === 'complete') break;
      await new Promise((r) => setTimeout(r, 250));
    }

    const meta = await send('Runtime.evaluate', {
      expression: '({ url: location.href, titulo: document.title, resumo: (document.body?.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 500) })',
      returnByValue: true,
    });
    const v = meta?.result?.value ?? { url, titulo: '', resumo: '' };
    ultimaUrl = String(v.url || url);
    ultimoTitulo = String(v.titulo || '');
    return v;
  });
}

export async function navegadorLer() {
  if (!(await estaAtivo())) throw new Error('Navegador não está aberto. Use navegador_abrir primeiro.');
  return cdpExec(async (send) => {
    await send('Runtime.enable');
    const res = await send('Runtime.evaluate', {
      expression: `(() => {
        const texto = (document.body?.innerText || '').replace(/\\n{3,}/g, '\\n\\n').trim().slice(0, 6000);
        const els = [...document.querySelectorAll('a,button,input,textarea,select,[role="button"]')].slice(0, 40).map((el, idx) => {
          const r = el.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) return null;
          const tag = el.tagName.toLowerCase();
          const t = (el.innerText || el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('name') || '').replace(/\\s+/g, ' ').trim().slice(0, 80);
          let seletor = tag;
          if (el.id) seletor = '#' + el.id;
          else if (el.getAttribute('name')) seletor = tag + '[name="' + el.getAttribute('name') + '"]';
          return { idx, tag, texto: t, seletor, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), href: el.getAttribute('href') || undefined };
        }).filter(Boolean);
        return { url: location.href, titulo: document.title, texto, elementos: els };
      })()`,
      returnByValue: true,
    });
    const v = res?.result?.value ?? { url: ultimaUrl, titulo: ultimoTitulo, texto: '', elementos: [] };
    ultimaUrl = String(v.url || ultimaUrl);
    ultimoTitulo = String(v.titulo || ultimoTitulo);
    return v;
  });
}

export async function navegadorClicar(opts: { seletor?: string; texto?: string; x?: number; y?: number }) {
  if (!(await estaAtivo())) throw new Error('Navegador não está aberto.');
  return cdpExec(async (send) => {
    await send('Runtime.enable');
    let cx = typeof opts.x === 'number' ? opts.x : undefined;
    let cy = typeof opts.y === 'number' ? opts.y : undefined;

    if (cx == null || cy == null) {
      const expr = opts.seletor
        ? `(() => { const el = document.querySelector(${JSON.stringify(opts.seletor)}); if (!el) return null; el.scrollIntoView({block:'center'}); const r = el.getBoundingClientRect(); return { x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2) }; })()`
        : `(() => { const alvo = ${JSON.stringify(String(opts.texto ?? '').toLowerCase())}; const el = [...document.querySelectorAll('a,button,[role="button"],input[type="submit"]')].find(e => (e.innerText || e.getAttribute('aria-label') || '').toLowerCase().includes(alvo)); if (!el) return null; el.scrollIntoView({block:'center'}); const r = el.getBoundingClientRect(); return { x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2) }; })()`;
      const pos = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
      const p = pos?.result?.value;
      if (!p) throw new Error(`Elemento não encontrado para clique (${opts.seletor || opts.texto}).`);
      cx = p.x;
      cy = p.y;
    }

    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cx, y: cy, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cx, y: cy, button: 'left', clickCount: 1 });
    await new Promise((r) => setTimeout(r, 400));
    const meta = await send('Runtime.evaluate', { expression: '({ url: location.href, titulo: document.title })', returnByValue: true });
    ultimaUrl = String(meta?.result?.value?.url || ultimaUrl);
    ultimoTitulo = String(meta?.result?.value?.titulo || ultimoTitulo);
    return { ok: true, x: cx, y: cy, url: ultimaUrl, titulo: ultimoTitulo };
  });
}

export async function navegadorDigitar(opts: { seletor?: string; texto: string; enter?: boolean }) {
  if (!(await estaAtivo())) throw new Error('Navegador não está aberto.');
  return cdpExec(async (send) => {
    await send('Runtime.enable');
    if (opts.seletor) {
      await send('Runtime.evaluate', {
        expression: `(() => { const el = document.querySelector(${JSON.stringify(opts.seletor)}); if (!el) throw new Error('Campo não encontrado'); el.focus(); })()`,
      });
    }
    await send('Input.insertText', { text: String(opts.texto ?? '') });
    if (opts.enter) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    }
    return { ok: true };
  });
}

export async function navegadorRolar(opts: { direcao?: 'baixo' | 'cima'; pixels?: number }) {
  if (!(await estaAtivo())) throw new Error('Navegador não está aberto.');
  const dy = (opts.direcao === 'cima' ? -1 : 1) * (Number(opts.pixels) || 550);
  return cdpExec(async (send) => {
    await send('Runtime.evaluate', { expression: `window.scrollBy(0, ${dy})` });
    return { ok: true, dy };
  });
}

export async function navegadorVoltar() {
  if (!(await estaAtivo())) throw new Error('Navegador não está aberto.');
  return cdpExec(async (send) => {
    await send('Runtime.evaluate', { expression: 'history.back()' });
    return { ok: true };
  });
}

export async function navegadorAvancar() {
  if (!(await estaAtivo())) throw new Error('Navegador não está aberto.');
  return cdpExec(async (send) => {
    await send('Runtime.evaluate', { expression: 'history.forward()' });
    return { ok: true };
  });
}

export async function navegadorRecarregar() {
  if (!(await estaAtivo())) throw new Error('Navegador não está aberto.');
  return cdpExec(async (send) => {
    await send('Page.reload', {});
    return { ok: true };
  });
}

export async function navegadorPrint(nomeBase?: string) {
  if (!(await estaAtivo())) throw new Error('Navegador não está aberto.');
  return cdpExec(async (send) => {
    const cap = await send('Page.captureScreenshot', { format: 'png' });
    const dir = path.join(process.cwd(), 'public', 'navegador');
    fs.mkdirSync(dir, { recursive: true });
    const nome = `${(nomeBase || 'print').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase()}-${Date.now().toString(36)}.png`;
    const caminho = path.join(dir, nome);
    fs.writeFileSync(caminho, Buffer.from(cap.data, 'base64'));
    return { urlPublica: `/navegador/${nome}`, caminho, urlPagina: ultimaUrl, titulo: ultimoTitulo };
  });
}

export async function navegadorFrameJpeg(): Promise<{ ativo: boolean; visivel: boolean; url: string; titulo: string; imagemDataUrl?: string }> {
  const st = await statusNavegador();
  if (!st.ativo) return { ...st };
  try {
    const data = await cdpExec(async (send) => {
      const cap = await send('Page.captureScreenshot', { format: 'jpeg', quality: 65 });
      return `data:image/jpeg;base64,${cap.data}`;
    });
    return { ...st, imagemDataUrl: data };
  } catch {
    return { ...st };
  }
}

function corpo(req: any): Promise<any> {
  return new Promise((ok) => {
    let s = '';
    req.on('data', (c: Buffer) => (s += c));
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { ok({}); } });
  });
}

export function navegadorPlugin(): Plugin {
  return {
    name: 'pauta-bot-navegador',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/navegador/')) return next();
        const host = req.headers.host || '127.0.0.1:5178';
        homeNavegadorUrl = `http://${host}/api/navegador/home`;
        const url = req.url.split('?')[0];
        const json = (code: number, d: unknown) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(d));
        };

        try {
          if (req.method === 'GET' && url === '/api/navegador/home') {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(HOME_HTML_PT);
            return;
          }
          if (req.method === 'GET' && url === '/api/navegador/status') {
            return json(200, await statusNavegador());
          }
          if (req.method === 'GET' && url === '/api/navegador/frame') {
            return json(200, { ok: true, ...(await navegadorFrameJpeg()) });
          }
          if (req.method === 'GET' && url === '/api/navegador/stream') {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache, no-transform');
            res.setHeader('Connection', 'keep-alive');
            let fechado = false;
            req.on('close', () => { fechado = true; });
            const enviar = async () => {
              if (fechado || res.writableEnded) return;
              const frame = await navegadorFrameJpeg();
              if (!fechado && !res.writableEnded) {
                res.write(`data: ${JSON.stringify(frame)}\n\n`);
              }
            };
            await enviar();
            const timer = setInterval(() => { void enviar(); }, 1200);
            req.on('close', () => clearInterval(timer));
            return;
          }
          if (req.method !== 'POST') return next();
          const b = await corpo(req);
          if (url === '/api/navegador/iniciar') return json(200, await iniciarNavegador(!!b.visivel, b.url));
          if (url === '/api/navegador/parar') { await pararNavegador(); return json(200, { ok: true }); }
          if (url === '/api/navegador/abrir') return json(200, await navegadorAbrir(String(b.url ?? '')));
          if (url === '/api/navegador/acao') {
            const t = String(b.tipo ?? '');
            if (t === 'clicar') return json(200, await navegadorClicar(b));
            if (t === 'digitar') return json(200, await navegadorDigitar(b));
            if (t === 'rolar') return json(200, await navegadorRolar(b));
            if (t === 'voltar') return json(200, await navegadorVoltar());
            if (t === 'avancar') return json(200, await navegadorAvancar());
            if (t === 'recarregar') return json(200, await navegadorRecarregar());
            if (t === 'ler') return json(200, await navegadorLer());
            if (t === 'print') return json(200, await navegadorPrint(b.nome));
            if (t === 'home') return json(200, await navegadorAbrir(homeNavegadorUrl));
            if (t === 'assumir_controle') return json(200, await iniciarNavegador(true, b.url));
            return json(400, { erro: `Ação desconhecida: ${t}` });
          }
          return next();
        } catch (e) {
          return json(500, { erro: e instanceof Error ? e.message : String(e) });
        }
      });
    },
  };
}
