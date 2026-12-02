// Gera os SVGs de teste das 5 direções com a silhueta REAL do app (lê src/lib/mausBody.ts).
// Uso: node exploracao-agentes/gerar.mjs  → svg/*.svg + galeria.html
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const src = fs.readFileSync(path.join(here, '../src/lib/mausBody.ts'), 'utf8');
const D = src.match(/CURSOR_PATH_D = '([^']+)'/)[1];
const FIT = src.match(/CURSOR_FIT = '([^']+)'/)[1];
const VB = '-15 -15 258.541 258.541';
const body = (attrs) => `<g transform="${FIT}"><path d="${D}" ${attrs}/></g>`;
const eyes = (f = '#fff') => `<g transform="translate(85.54 106.35) scale(0.791)"><rect x="-26" y="-14" width="16" height="28" rx="8" fill="${f}"/><rect x="10" y="-14" width="16" height="28" rx="8" fill="${f}"/></g>`;
const AG = ['web', 'design', 'motion', 'coordenacao'];
const NOME = ['Web', 'Design', 'Motion', 'Coordenação'];
const svg = (inner, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}" fill="none"><defs>${defs}</defs>${inner}</svg>`;

// Ícones de função (espaço do avatar, abaixo dos olhos)
const MARK = [
  (c) => `<g transform="translate(85.5 148)" stroke="${c}" stroke-width="5" fill="none" stroke-linejoin="round"><rect x="-17" y="-11" width="34" height="23" rx="3"/><path d="M-17 -3 H17"/></g>`,
  (c) => `<g transform="translate(85.5 148)"><rect x="-16" y="-14" width="20" height="20" rx="3" fill="${c}"/><rect x="-4" y="-2" width="20" height="20" rx="3" fill="none" stroke="${c}" stroke-width="5"/></g>`,
  (c) => `<g transform="translate(88 148)"><path d="M-11 -14 L15 0 L-11 14 Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/></g>`,
  (c) => `<g transform="translate(85.5 148)" stroke="${c}" stroke-width="4" fill="${c}"><path d="M-13 -9 L13 -9 L0 13 Z" fill="none"/><circle cx="-13" cy="-9" r="5.5"/><circle cx="13" cy="-9" r="5.5"/><circle cx="0" cy="13" r="5.5"/></g>`,
];

const DIRS = {
  A: {
    nome: 'Vidro em camadas', bg: 'radial-gradient(120% 90% at 20% 0%,#22303f 0%,#0f1216 65%)', ink: '#eef',
    pal: [['#9CC4FF', '#2F6FE0', '#0B2557'], ['#FFB3CD', '#D9467F', '#4E0E29'], ['#9AF0DD', '#109E8A', '#053630'], ['#D8CBFF', '#6E55C9', '#211649']],
    av(i) {
      const [a, b, c] = this.pal[i], id = `A${i}`;
      return svg(
        `<g transform="translate(6 14)" opacity=".7" filter="url(#${id}s)">${body(`fill="${b}"`)}</g>
         ${body(`fill="url(#${id}g)"`)}${body(`fill="url(#${id}h)"`)}
         ${body(`stroke="url(#${id}e)" stroke-width="5" vector-effect="non-scaling-stroke"`)}
         <ellipse cx="96" cy="58" rx="20" ry="9" fill="#fff" opacity=".35" transform="rotate(-38 96 58)"/>${eyes()}`,
        `<linearGradient id="${id}g" x1="0" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
         <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/></linearGradient>
         <linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient>
         <filter id="${id}s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>`);
    },
  },
  B: {
    nome: 'Pigmento', bg: '#f3eee7', ink: '#231f1c',
    pal: [['#3D6BE0', '#F2B46B'], ['#E0457B', '#F6C28B'], ['#1F9C86', '#E9D27A'], ['#6A4FC2', '#E79A86']],
    av(i) {
      const [a, b] = this.pal[i], id = `B${i}`;
      return svg(
        `<g transform="translate(4 8)" opacity=".18">${body('fill="#3a2a1c"')}</g>
         ${body(`fill="url(#${id}g)"`)}<g clip-path="url(#${id}c)"><rect x="-15" y="-15" width="260" height="260" filter="url(#${id}n)" opacity=".55"/></g>${eyes('#fff6e8')}`,
        `<radialGradient id="${id}g" cx=".3" cy=".18" r=".95"><stop offset="0" stop-color="${b}"/><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="#24170f"/></radialGradient>
         <filter id="${id}n"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="${i + 4}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .04  0 0 0 .7 0"/></filter>
         <clipPath id="${id}c">${body('')}</clipPath>`);
    },
  },
  C: {
    nome: 'Sinal técnico', bg: '#0b0d0c', grid: true, ink: '#e6e6e6',
    pal: ['#4C8DFF', '#FF5C8A', '#2BD4B4', '#B49BFF'],
    av(i) {
      const c = this.pal[i], id = `C${i}`;
      return svg(
        `<g opacity=".35" filter="url(#${id}b)">${body(`fill="${c}"`)}</g>
         ${body(`fill="#0e1110" stroke="${c}" stroke-width="12" stroke-linejoin="round"`)}${eyes(c)}${MARK[i](c)}`,
        `<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>`);
    },
  },
  D: {
    nome: 'Ateliê editorial', bg: '#ece8df', ink: '#1a1a1a',
    pal: ['#2E5BFF', '#FF4F7B', '#00A88F', '#7A4DFF'],
    av(i) {
      const c = this.pal[i], id = `D${i}`;
      return svg(
        `<g transform="translate(11 11)">${body('fill="#1a1a1a"')}</g>${body(`fill="${c}"`)}
         <g clip-path="url(#${id}c)"><path d="M-20 150 L260 40 L260 260 L-20 260Z" fill="url(#${id}p)"/></g>
         ${body('stroke="#1a1a1a" stroke-width="10" stroke-linejoin="round"')}${eyes('#f7f4ee')}`,
        `<pattern id="${id}p" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(${[15, 45, 75, 30][i]})"><circle cx="5" cy="5" r="2.4" fill="#1a1a1a" opacity=".55"/></pattern>
         <clipPath id="${id}c">${body('')}</clipPath>`);
    },
  },
  E: {
    nome: 'Aura de personalidade', bg: 'linear-gradient(180deg,#141218,#0b0a0d)', ink: '#eee',
    pal: [['#3E7BFA', '#7FD3FF'], ['#F0508A', '#FFB37A'], ['#16B39A', '#C6F26B'], ['#8A6CF0', '#F0A8E0']],
    av(i) {
      const [a, b] = this.pal[i], id = `E${i}`;
      return svg(
        `<circle cx="118" cy="125" r="118" fill="url(#${id}a)"/>
         ${body(`fill="url(#${id}b)" stroke="url(#${id}r)" stroke-width="8"`)}${eyes('#f4f2f7')}`,
        `<radialGradient id="${id}a"><stop offset="0" stop-color="${a}" stop-opacity=".85"/><stop offset=".55" stop-color="${b}" stop-opacity=".3"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>
         <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55525e"/><stop offset="1" stop-color="#1b1920"/></linearGradient>
         <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`);
    },
  },
};

fs.mkdirSync(path.join(here, 'svg'), { recursive: true });
let html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Bot Design · teste das 5 direções</title><style>
@font-face{font-family:Manrope;src:url('../public/fonts/Manrope-var.ttf');font-weight:200 800}
*{box-sizing:border-box;margin:0}body{font-family:Manrope,system-ui;background:#0a0a0b;color:#eee;padding:40px}
h1{font-size:30px;letter-spacing:-.02em}.sub{color:#999;margin:6px 0 28px}
.dir{border-radius:24px;padding:36px;margin-bottom:28px}
.dir h2{font-size:22px;letter-spacing:-.01em;display:flex;gap:12px;align-items:baseline}.dir h2 span{font-size:13px;opacity:.55;font-weight:500}
.hero{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;margin:26px 0}
.hero figure{display:flex;flex-direction:column;align-items:center;gap:10px;font-size:14px;font-weight:600}
.hero svg{width:170px;height:170px;overflow:visible}
.small{display:flex;gap:28px;align-items:center;font-size:12px;opacity:.9}
.small div{display:flex;gap:8px;align-items:center}.small svg{overflow:visible}
.gray{filter:grayscale(1)}
</style></head><body><h1>Bot Design · teste das 5 direções</h1>
<p class="sub">Vetor (SVG) com a silhueta real do app. Linha de baixo: 40 · 22 · 14 px, e 22 px em escala de cinza (teste de daltonismo). Arquivos soltos em svg/.</p>`;

for (const [k, d] of Object.entries(DIRS)) {
  const avs = AG.map((_, i) => d.av(i));
  avs.forEach((s, i) => fs.writeFileSync(path.join(here, 'svg', `${k}-${AG[i]}.svg`), s));
  const grid = d.grid ? ';background-image:linear-gradient(#ffffff0a 1px,transparent 1px),linear-gradient(90deg,#ffffff0a 1px,transparent 1px);background-size:28px 28px' : '';
  const sized = (s, z) => s.replace('<svg ', `<svg width="${z}" height="${z}" `);
  html += `<section class="dir" style="background:${d.bg};color:${d.ink}${grid}"><h2>${k} · ${d.nome}<span>teste</span></h2>
  <div class="hero">${avs.map((s, i) => `<figure>${s}<figcaption>${NOME[i]}</figcaption></figure>`).join('')}</div>
  <div class="small"><div>${avs.map((s) => sized(s, 40)).join('')}</div><div>${avs.map((s) => sized(s, 22)).join('')}</div><div>${avs.map((s) => sized(s, 14)).join('')}</div><div class="gray">${avs.map((s) => sized(s, 22)).join('')}</div></div></section>`;
}
fs.writeFileSync(path.join(here, 'galeria.html'), html + '</body></html>');
console.log('ok');
