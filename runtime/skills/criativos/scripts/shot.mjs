// Renderiza um HTML em PNG com Playwright (playwright-core do workspace) usando o Edge instalado.
// Uso: node shot.mjs <arquivo.html> <saida.png> [largura=1080] [altura=1350]
// playwright-core: defina PLAYWRIGHT_CORE (URL file:// do index.mjs) ou ajuste o padrão abaixo
const {chromium} = await import(process.env.PLAYWRIGHT_CORE || 'file:///C:/Users/vinni/Documents/Codex/2026-11-04/produto-estudio-de-criativos-ia/work/qa/core/package/index.mjs');
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const [, , html, out, w = '1080', h = '1350'] = process.argv;
const browser = await chromium.launch({executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
try {
  const page = await browser.newPage({viewport: {width: +w, height: +h}});
  const avisos = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) avisos.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => avisos.push('pageerror: ' + e.message));
  page.on('requestfailed', r => avisos.push('falhou: ' + r.url().slice(-80)));
  await page.goto(pathToFileURL(resolve(html)).href);
  await page.evaluate(() => document.fonts.ready);
  const fontes = await page.evaluate(() => [...document.fonts].map(f => f.family + ':' + f.status));
  // texto fora da tela ou cortado: reporta elementos que passam da borda
  const fora = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1) && e.children.length === 0 && e.textContent.trim();
  }).map(e => e.textContent.trim().slice(0, 30)));
  await page.screenshot({path: out});
  console.log(JSON.stringify({ok: true, out, fontes, textoForaDaTela: fora, avisos}));
} finally {
  await browser.close();
}
