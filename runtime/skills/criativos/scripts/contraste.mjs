// Mede contraste do texto contra o que está atrás dele, pixel a pixel.
// Método: renderiza a peça com o texto transparente, amostra os pixels atrás de cada caixa de texto
// e compara com a cor computada do texto. Reporta % de pixels abaixo do mínimo (4.5 corpo, 3 título grande).
// Uso: node contraste.mjs <arquivo.html> [largura=1080] [altura=1350]
// playwright-core: defina PLAYWRIGHT_CORE (URL file:// do index.mjs) ou ajuste o padrão abaixo
const {chromium} = await import(process.env.PLAYWRIGHT_CORE || 'file:///C:/Users/vinni/Documents/Codex/2026-11-04/produto-estudio-de-criativos-ia/work/qa/core/package/index.mjs');
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const [, , html, w = '1080', h = '1350'] = process.argv;
const browser = await chromium.launch({executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
try {
  const page = await browser.newPage({viewport: {width: +w, height: +h}});
  await page.goto(pathToFileURL(resolve(html)).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  // 1) coleta caixas e cores dos textos
  const itens = await page.evaluate(() => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const vistos = new Set();
    while (walker.nextNode()) {
      const n = walker.currentNode; const t = n.textContent.trim(); if (!t) continue;
      const el = n.parentElement; if (vistos.has(el)) continue; vistos.add(el);
      const r = document.createRange(); r.selectNodeContents(n);
      const b = r.getBoundingClientRect(); if (b.width < 4 || b.height < 4) continue;
      const cs = getComputedStyle(el);
      out.push({t: t.slice(0, 28), x: b.left, y: b.top, w: b.width, h: b.height, cor: cs.color, fs: parseFloat(cs.fontSize), fw: +cs.fontWeight || 400, op: parseFloat(cs.opacity), blend: cs.mixBlendMode});
    }
    return out;
  });
  // 2) esconde o texto e captura o fundo
  await page.addStyleTag({content: '*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}'});
  const buf = await page.screenshot();
  const b64 = buf.toString('base64');
  const res = await page.evaluate(async ({b64, itens}) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(img, 0, 0);
    const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const L = (r, gg, b) => 0.2126 * lin(r) + 0.7152 * lin(gg) + 0.0722 * lin(b);
    return itens.map(it => {
      const m = it.cor.match(/[\d.]+/g).map(Number); const a = (m[3] ?? 1) * (isNaN(it.op) ? 1 : it.op);
      const x = Math.max(0, Math.floor(it.x)), y = Math.max(0, Math.floor(it.y));
      const ww = Math.min(img.width - x, Math.ceil(it.w)), hh = Math.min(img.height - y, Math.ceil(it.h));
      if (ww < 1 || hh < 1) return null;
      const d = g.getImageData(x, y, ww, hh).data; let falha = 0, tot = 0; const minReq = (it.fs >= 36 || (it.fs >= 24 && it.fw >= 700)) ? 3 : 4.5;
      let pior = 99;
      for (let i = 0; i < d.length; i += 4 * 3) { // amostra 1 em 3
        const br = d[i], bg = d[i + 1], bb = d[i + 2];
        const tr = m[0] * a + br * (1 - a), tg = m[1] * a + bg * (1 - a), tb = m[2] * a + bb * (1 - a);
        const l1 = L(tr, tg, tb), l2 = L(br, bg, bb); const cr = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        tot++; if (cr < minReq) falha++; if (cr < pior) pior = cr;
      }
      return {t: it.t, fs: Math.round(it.fs), minimo: minReq, pctFalha: Math.round(100 * falha / tot), piorRazao: +pior.toFixed(2), blend: it.blend};
    }).filter(Boolean);
  }, {b64, itens});
  const ruins = res.filter(r => r.pctFalha >= 15);
  console.log(JSON.stringify({arquivo: html, textos: res.length, abaixoDoMinimo: ruins}, null, 1));
} finally { await browser.close(); }
