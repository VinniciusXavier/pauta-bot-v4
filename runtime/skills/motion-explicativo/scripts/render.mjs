// Renderiza uma página com window.seek(t) em quadros JPG (Chromium headless + servidor local).
// Uso: node render.mjs <caminho-da-página-a-partir-do-ROOT> <pastaSaída> [--fps 60] [--times 0,2.5,10] [--from 0 --to 54] [--w 1080 --h 1920]
// Prévia de conferência: use --times (um quadro por momento) e olhe a folha; render completo só depois do OK.
// Variáveis: MOTION_ROOT (raiz servida; padrão C:/Users/vinni) · PLAYWRIGHT_CORE (index.mjs do playwright-core) · BROWSER_EXE (msedge/chrome)
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const PW = process.env.PLAYWRIGHT_CORE || 'file:///C:/Users/vinni/Documents/Codex/2026-11-04/produto-estudio-de-criativos-ia/work/qa/core/package/index.mjs';
const { chromium } = await import(PW);
const ROOT = (process.env.MOTION_ROOT || 'C:/Users/vinni').replace(/\\/g, '/');
const EXE = process.env.BROWSER_EXE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.json': 'application/json' };
const args = process.argv.slice(2);
const [page, outDir] = args;
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const fps = +opt('fps', 60), VW = +opt('w', 1080), VH = +opt('h', 1920);

const server = http.createServer(async (req, res) => {
  try {
    const p = normalize(join(ROOT, decodeURIComponent(req.url.split('?')[0])));
    if (!p.replace(/\\/g, '/').startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    const b = await readFile(p);
    res.writeHead(200, { 'content-type': MIME[extname(p).toLowerCase()] || 'application/octet-stream' });
    res.end(b);
  } catch { res.writeHead(404); res.end(); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const port = server.address().port;

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: EXE, args: ['--force-device-scale-factor=1', '--hide-scrollbars'] });
try {
  const pg = await browser.newPage({ viewport: { width: VW, height: VH } });
  pg.on('pageerror', (e) => console.log('[erro]', e.message));
  pg.on('console', (m) => { if (m.type() === 'error') console.log('[console]', m.text()); });
  await pg.goto(`http://127.0.0.1:${port}${page}`);
  await pg.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
  const dur = await pg.evaluate(() => window.DURATION);
  let times;
  if (opt('times')) times = opt('times').split(',').map(Number);
  else { const from = +opt('from', 0), to = +opt('to', dur); times = []; for (let f = Math.round(from * fps); f < Math.round(to * fps); f++) times.push(f / fps); }
  const t0 = Date.now();
  for (let i = 0; i < times.length; i++) {
    await pg.evaluate((t) => window.seek(t), times[i]);
    const name = opt('times') ? `t${times[i].toFixed(2)}.jpg` : `${String(Math.round(times[i] * fps)).padStart(5, '0')}.jpg`;
    await pg.screenshot({ path: join(outDir, name), type: 'jpeg', quality: 92 });
    if (i % 300 === 0) console.log(`${i}/${times.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  console.log('ok', times.length, 'quadros', ((Date.now() - t0) / 1000).toFixed(0) + 's');
} finally { await browser.close(); server.close(); }
