// v2: formatos próprios do Bot Design (sem o cursor). Alinhado ao logo A · Módulo de branding/.
// Uso: node exploracao-agentes/gerar-v2.mjs → svg-v2/*.svg + galeria-v2.html
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));

const INK = '#14110F', CREAM = '#F3EFE8', SIGNAL = '#FF5A1F';
// Acentos por agente (sem roxo de IA). Design herda o laranja-sinal do logo.
const ACC = { web: '#3D6BFF', design: SIGNAL, motion: '#1FB873', coordenacao: '#F2B705' };
const AG = ['web', 'design', 'motion', 'coordenacao'];
const NOME = { web: 'Web', design: 'Design', motion: 'Motion', coordenacao: 'Coordenação' };
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">${inner}</svg>`;
const eyes = (cx, cy, f = CREAM, gap = 13, w = 8, h = 15) =>
  `<rect x="${cx - gap / 2 - w}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${w / 2}" fill="${f}"/><rect x="${cx + gap / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${w / 2}" fill="${f}"/>`;
const handle = (x, y, c, s = 9) => `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="1.5" fill="${CREAM}" stroke="${c}" stroke-width="2.5"/>`;

const FAM = {
  F1: {
    nome: 'Ferramentas',
    ideia: 'Cada agente é a ferramenta que ele usa: Web é um frame (prancheta), Design é a pena, Motion é um keyframe e Coordenação é um nó de fluxo. Dá para saber a função só pela forma.',
    web: (c) => `<rect x="20" y="28" width="80" height="66" rx="12" fill="${INK}"/><rect x="20" y="28" width="80" height="16" rx="12" fill="${c}"/><rect x="20" y="36" width="80" height="8" fill="${c}"/>
      <circle cx="31" cy="36" r="2.6" fill="${INK}"/><circle cx="40" cy="36" r="2.6" fill="${INK}"/>${eyes(60, 68)}<text x="20" y="22" font-family="Manrope,sans-serif" font-size="10" font-weight="700" fill="${c}">#</text>`,
    design: (c) => `<path d="M60 12 L94 58 C96 78 82 98 60 108 C38 98 24 78 26 58 Z" fill="${INK}"/><path d="M60 12 L60 44" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="47" r="6" fill="${c}"/>${eyes(60, 76)}`,
    motion: (c) => `<path d="M16 50 H34 M10 64 H30 M18 78 H34" stroke="${c}" stroke-width="5" stroke-linecap="round"/><rect x="40" y="22" width="64" height="64" rx="14" transform="rotate(45 72 54)" fill="${INK}"/><circle cx="72" cy="22" r="0"/>${eyes(72, 64)}<circle cx="72" cy="30" r="5" fill="${c}"/>`,
    coordenacao: (c) => `<path d="M60 58 L22 26 M60 58 L98 26 M60 58 L60 104" stroke="${c}" stroke-width="4"/><circle cx="22" cy="26" r="8" fill="${c}"/><circle cx="98" cy="26" r="8" fill="${c}"/><circle cx="60" cy="104" r="8" fill="${c}"/><circle cx="60" cy="58" r="30" fill="${INK}"/>${eyes(60, 58)}`,
  },
  F2: {
    nome: 'Módulo',
    ideia: 'Herda o logo: cada agente é um bloco do 2×2 com rosto, e ganha um "módulo" próprio encaixado (quadrado, círculo, losango ou trio de pontos). É a família mais coerente com a marca.',
    base: (c, mod) => `<rect x="14" y="30" width="72" height="72" rx="16" fill="${INK}"/>${eyes(50, 68)}${mod(c)}`,
    web: (c) => FAM.F2.base(c, (c) => `<rect x="70" y="14" width="36" height="36" rx="9" fill="${c}" stroke="${CREAM}" stroke-width="4"/>`),
    design: (c) => FAM.F2.base(c, (c) => `<circle cx="88" cy="32" r="19" fill="${c}" stroke="${CREAM}" stroke-width="4"/>`),
    motion: (c) => FAM.F2.base(c, (c) => `<rect x="74" y="16" width="28" height="28" rx="6" transform="rotate(45 88 30)" fill="${c}" stroke="${CREAM}" stroke-width="4"/>`),
    coordenacao: (c) => FAM.F2.base(c, (c) => `<g stroke="${CREAM}" stroke-width="3.5" fill="${c}"><circle cx="78" cy="22" r="9"/><circle cx="100" cy="22" r="9"/><circle cx="89" cy="41" r="9"/></g>`),
  },
  F3: {
    nome: 'Seleção',
    ideia: 'O agente está sempre "selecionado" como num software de design: caixa com alças na cor do agente em volta de uma forma primitiva (quadrado, círculo, triângulo, hexágono). Fala direto com quem é designer.',
    sel: (c, shape) => `<rect x="14" y="14" width="92" height="92" stroke="${c}" stroke-width="2.5"/>${shape}${handle(14, 14, c)}${handle(106, 14, c)}${handle(14, 106, c)}${handle(106, 106, c)}`,
    web: (c) => FAM.F3.sel(c, `<rect x="28" y="28" width="64" height="64" rx="10" fill="${INK}"/>${eyes(60, 60)}`),
    design: (c) => FAM.F3.sel(c, `<circle cx="60" cy="60" r="34" fill="${INK}"/>${eyes(60, 60)}`),
    motion: (c) => FAM.F3.sel(c, `<path d="M60 24 L96 92 H24 Z" fill="${INK}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>${eyes(60, 70, CREAM, 11, 7, 13)}`),
    coordenacao: (c) => FAM.F3.sel(c, `<path d="M60 24 L92 42 V78 L60 96 L28 78 V42 Z" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${eyes(60, 60)}`),
  },
  F4: {
    nome: 'Bézier',
    ideia: 'Corpo orgânico desenhado com a ferramenta caneta, com pontos de âncora e alças à mostra. Cada agente tem uma silhueta própria. É a mais "viva" e a que mais lembra processo de criação.',
    bz: (c, d, pts) => `<path d="${d}" fill="${INK}"/>${pts.map(([x, y, hx, hy]) => `<path d="M${x - hx} ${y - hy} L${x + hx} ${y + hy}" stroke="${c}" stroke-width="2"/><circle cx="${x - hx}" cy="${y - hy}" r="3.5" fill="${c}"/><circle cx="${x + hx}" cy="${y + hy}" r="3.5" fill="${c}"/><rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" fill="${CREAM}" stroke="${c}" stroke-width="2.5"/>`).join('')}`,
    web: (c) => FAM.F4.bz(c, 'M22 40 C22 24 98 24 98 40 L98 84 C98 100 22 100 22 84 Z', [[60, 28, 22, 0]]) + eyes(60, 62),
    design: (c) => FAM.F4.bz(c, 'M60 16 C92 16 104 50 96 74 C88 98 32 104 22 78 C12 52 28 16 60 16 Z', [[96, 74, 6, -16]]) + eyes(60, 60),
    motion: (c) => FAM.F4.bz(c, 'M20 60 C20 30 50 22 70 30 C92 38 106 54 100 70 C94 90 62 98 42 92 C26 86 20 76 20 60 Z', [[20, 60, 0, -14]]) + eyes(64, 60),
    coordenacao: (c) => FAM.F4.bz(c, 'M60 18 C82 18 100 36 100 58 C100 80 86 100 60 100 C34 100 20 80 20 58 C20 36 38 18 60 18 Z', [[100, 58, 0, 14], [20, 58, 0, -14]]) + eyes(60, 58),
  },
};

fs.mkdirSync(path.join(here, 'svg-v2'), { recursive: true });
let html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Bot Design · agentes v2</title><style>
@font-face{font-family:Manrope;src:url('../public/fonts/Manrope-var.ttf');font-weight:200 800}
*{box-sizing:border-box;margin:0}body{font-family:Manrope,system-ui;background:#E8E5DF;color:${INK};padding:40px}
h1{font-size:30px;letter-spacing:-.02em}.sub{color:#5c5650;margin:6px 0 28px;max-width:820px}
.fam{background:#fff;border-radius:24px;padding:32px;margin-bottom:24px;display:grid;grid-template-columns:220px minmax(0,1fr);gap:28px}
.fam h2{font-size:22px}.fam p{font-size:13px;color:#5c5650;margin-top:8px;line-height:1.5}
.boards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.b{border-radius:16px;padding:22px}.b.l{background:${CREAM}}.b.d{background:${INK};color:${CREAM}}
.hero{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;font-size:12px;font-weight:600}
.hero svg{width:100%;max-width:120px;height:auto}
.small{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:14px}.small div{display:flex;gap:6px;align-items:center}
.gray{filter:grayscale(1)}
.chat{display:flex;gap:10px;align-items:center;margin-top:16px;font-size:13px}.chat .bub{padding:9px 12px;border-radius:12px;background:#0000000d}.d .chat .bub{background:#ffffff12}
</style></head><body><h1>Bot Design · agentes v2 — formato próprio</h1>
<p class="sub">Saiu o cursor. 4 famílias de formato, todas com a paleta do logo A · Módulo (grafite ${INK}, creme ${CREAM}, laranja-sinal ${SIGNAL}) e um acento por agente: Web azul, Design laranja, Motion verde, Coordenação mostarda. Fundo claro e escuro; linha de baixo: 32 · 22 · 14 px e 22 px em cinza.</p>`;

for (const [k, f] of Object.entries(FAM)) {
  const avs = AG.map((a) => svg(f[a](ACC[a])));
  avs.forEach((s, i) => fs.writeFileSync(path.join(here, 'svg-v2', `${k}-${AG[i]}.svg`), s));
  // versão para fundo escuro: troca grafite por creme e creme por grafite
  const dark = avs.map((s) => s.replaceAll(INK, '#__I').replaceAll(CREAM, INK).replaceAll('#__I', CREAM));
  const sz = (s, z) => s.replace('<svg ', `<svg width="${z}" height="${z}" `);
  const board = (set, cls) => `<div class="b ${cls}"><div class="hero">${set.map((s, i) => `<figure>${s}<figcaption>${NOME[AG[i]]}</figcaption></figure>`).join('')}</div>
    <div class="small"><div>${set.map((s) => sz(s, 32)).join('')}</div><div>${set.map((s) => sz(s, 22)).join('')}</div><div>${set.map((s) => sz(s, 14)).join('')}</div><div class="gray">${set.map((s) => sz(s, 22)).join('')}</div></div>
    <div class="chat">${sz(set[2], 26)}<span class="bub"><b style="color:${ACC.motion}">Motion</b> · roteiro do Reel pronto, 5 cenas.</span></div></div>`;
  html += `<section class="fam"><div><h2>${k.replace('F', '')} · ${f.nome}</h2><p>${f.ideia}</p></div><div class="boards">${board(avs, 'l')}${board(dark, 'd')}</div></section>`;
}
fs.writeFileSync(path.join(here, 'galeria-v2.html'), html + '</body></html>');
console.log('ok');
