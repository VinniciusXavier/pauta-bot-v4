// Motor 2.5D por código (função pura do tempo). Derivado do motor do Reel "Motion feito com IA" (27/11/2026),
// sem nenhuma identidade visual: cores, fontes e imagens vêm do projeto, não daqui.
// Contrato: window.seek(t) pinta o quadro t (segundos) e sempre sai igual. window.DURATION e window.READY avisam o render.
// Proibido: CSS transition/animation, setTimeout/rAF para animar, Math.random (use rand(seed)), estado entre quadros.

export const cfg = { W: 1080, H: 1920 };
export const setSize = (w, h) => { cfg.W = w; cfg.H = h; };

// ---------- matemática e curvas ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eo = (p) => 1 - Math.pow(1 - clamp(p), 3);                 // entrada: ease-out
export const ei = (p) => Math.pow(clamp(p), 3);                          // saída: ease-in
export const eio = (p) => { p = clamp(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };   // câmera calma
export const eio5 = (p) => { p = clamp(p); return p < .5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2; };   // voo forte (troca de cena)
// mola amortecida: z=.7 texto (passa ~5% e assenta) · z=.5 objeto mais elástico · z=.9 quase sem sobra (tutorial)
export function spring(p, z = 0.7) { if (p <= 0) return 0; if (p >= 1) return 1; const w = 10, wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * p) * (Math.cos(wd * p) + (z * w / wd) * Math.sin(wd * p)); }
export const sp = (t, t0, d = 0.5, z = 0.7) => spring((t - t0) / d, z);   // mola que começa em t0 e dura d
export const seg = (t, a, b) => clamp((t - a) / (b - a));                  // progresso 0→1 entre a e b
export function rand(seed) { return function () { let t = (seed += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const shake = (t, t0, amp = 26, f = 22, dec = 7) => { const u = t - t0; return u > 0 ? amp * Math.sin(f * u) * Math.exp(-dec * u) : 0; };   // tremor que decai (só em impacto)

// ---------- DOM ----------
export function el(parent, tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; parent.appendChild(e); return e; }

// ---------- cena com câmera 2.5D ----------
// Cada cena tem camadas em profundidade d (1 = plano de foco). Câmera: {x,y,z,zoom,f,ap,roll}
//   x,y  = deslocamento (truck/pedestal)        z = dolly (avança em direção às camadas; z<d sempre)
//   zoom = zoom óptico                          f = profundidade em foco   ap = abertura (quanto desfoca fora do foco)
const SCENES = [];
let fid = 0;
let stage, defs;
export function mount(stageEl, defsEl) { stage = stageEl; defs = defsEl; }

export function Scene(a, b, draw) {
  const root = el(stage, 'div', 'scene');
  const id = 'mb' + (fid++);
  const f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
  f.setAttribute('id', id); f.setAttribute('x', '-10%'); f.setAttribute('y', '-10%'); f.setAttribute('width', '120%'); f.setAttribute('height', '120%');
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur'); g.setAttribute('stdDeviation', '0 0'); f.appendChild(g); defs.appendChild(f);
  const S = { a, b, root, layers: [], draw, blurNode: g, fid: id };
  SCENES.push(S);
  return S;
}
// sx, sy = posição em repouso (centro, relativa ao centro do quadro) · sw, sh = tamanho · d = profundidade
// o.img (imagem) ou o.html (texto/elementos) · o.fit = contain (recorte) · o.cls = classe CSS
export function Lay(S, o) {
  const e = el(S.root, 'div', 'L ' + (o.cls || ''), o.html || '');
  if (o.img) { const i = el(e, 'img', o.fit ? 'fit' : 'fill'); i.src = o.img; }
  e.style.width = o.sw + 'px'; e.style.height = o.sh + 'px';
  const L = { e, sx: o.sx || 0, sy: o.sy || 0, sw: o.sw, sh: o.sh, d: o.d || 1, a: {} };
  S.layers.push(L);
  return L;
}
// L.a (animação da camada, reescrito a cada quadro): dx,dy deslocamento · dd muda a profundidade · s escala · r giro (graus)
//   op opacidade · blur desfoque extra · dof multiplicador do desfoque de profundidade · fil filtro CSS extra
export function project(S, cam) {
  const CX = cfg.W / 2, CY = cfg.H / 2;
  const zs = [...S.layers].sort((p, q) => (q.d + (q.a.dd || 0)) - (p.d + (p.a.dd || 0)));
  zs.forEach((L, i) => { L.e.style.zIndex = i + 1; });
  for (const L of S.layers) {
    const a = L.a; const d = L.d + (a.dd || 0);
    const dz = d - cam.z;
    if (dz <= 0.04 || a.op === 0) { L.e.style.display = 'none'; continue; }          // atrás da câmera
    const k = 1 / dz;
    const X = CX + ((L.sx + (a.dx || 0)) * d - cam.x) * k * cam.zoom;
    const Y = CY + ((L.sy + (a.dy || 0)) * d - cam.y) * k * cam.zoom;
    const s = d * k * cam.zoom * (a.s == null ? 1 : a.s);
    let op = a.op == null ? 1 : a.op;
    op *= clamp((dz - 0.06) / 0.28);                                                   // some ao passar rente à câmera
    if (op <= 0.002) { L.e.style.display = 'none'; continue; }
    L.e.style.display = 'block';
    L.e.style.opacity = op.toFixed(3);
    L.e.style.transform = `translate(${(X - L.sw / 2).toFixed(1)}px, ${(Y - L.sh / 2).toFixed(1)}px) scale(${s.toFixed(4)}) rotate(${(a.r || 0).toFixed(2)}deg)`;
    const bl = Math.min(26, Math.abs(d - cam.f) * cam.ap * (a.dof == null ? 1 : a.dof) + (a.blur || 0));
    L.e.style.filter = (bl > 0.25 ? `blur(${bl.toFixed(2)}px)` : '') + (a.fil ? ' ' + a.fil : '') || 'none';
  }
}
export const CAM = (o = {}) => Object.assign({ x: 0, y: 0, z: 0, zoom: 1, f: 1, ap: 7, roll: 0 }, o);

// ---------- texto que entra no tempo da fala ----------
// html: w('palavra', tempoDaFala) → <span class="w" data-t>. data-t = -1 já visível. words(L,t) anima cada span.
export const w = (txt, t, cls = '') => `<span class="w ${cls}" data-t="${t}">${txt}</span>`;
export function words(L, t, o = {}) {
  for (const s of L.e.querySelectorAll('.w')) {
    const t0 = +s.dataset.t;
    if (t0 < 0) { s.style.opacity = 1; s.style.transform = 'none'; s.style.filter = 'none'; continue; }
    const k = sp(t, t0, o.d || 0.48, o.z || 0.68);
    const lin = clamp((t - t0) / 0.18);
    const bl = (1 - clamp((t - t0) / 0.34)) * (o.blur == null ? 14 : o.blur);
    s.style.opacity = t < t0 ? 0 : lin;
    s.style.transform = `translateY(${((1 - k) * (o.y == null ? 46 : o.y)).toFixed(1)}px) scale(${lerp(o.s0 || 0.92, 1, k).toFixed(3)})`;
    s.style.filter = bl > 0.2 ? `blur(${bl.toFixed(1)}px)` : 'none';
  }
}

// ---------- executor ----------
// start({duration, flashes:[t..], grain:true, vignette:true, overlay:fn(t)}) monta window.seek/DURATION/READY.
// A troca de cena é de câmera (a cena que entra já está em movimento); o fade de 0,12 s/0,18 s só esconde a emenda.
export async function start(o) {
  const DUR = o.duration, FPS = o.fps || 60;
  const fx = el(stage, 'div', ''); fx.id = 'fx';
  const vig = o.vignette === false ? null : el(stage, 'div', ''); if (vig) vig.id = 'vig';
  const flash = el(stage, 'div', ''); flash.id = 'flash';
  const grains = [];
  if (o.grain !== false) for (let g = 0; g < 6; g++) {
    const c = document.createElement('canvas'); c.width = cfg.W / 2; c.height = cfg.H / 2; const x = c.getContext('2d');
    const im = x.createImageData(c.width, c.height); const r = rand(100 + g);
    for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - .5) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0); c.className = 'grain'; stage.appendChild(c); grains.push(c);
  }
  const FLASHES = o.flashes || [];
  window.seek = (t) => {
    for (const S of SCENES) {
      const on = t >= S.a && t < S.b;
      if (!on) { S.root.style.display = 'none'; continue; }
      S.root.style.display = 'block';
      // borrão de movimento pela velocidade da câmera (determinístico: amostra ±1/120 s)
      const h = 1 / 120;
      const c0 = S.draw(clamp(t - h, S.a, S.b - 1e-4)), c1 = S.draw(clamp(t + h, S.a, S.b - 1e-4));
      const cam = S.draw(t);
      const vx = (c1.x - c0.x) / (2 * h), vy = (c1.y - c0.y) / (2 * h), vz = (c1.z - c0.z) / (2 * h);
      const bx = Math.min(40, Math.abs(vx) / 60 * 0.45 + Math.abs(vz) * 9), by = Math.min(60, Math.abs(vy) / 60 * 0.45 + Math.abs(vz) * 9);
      S.blurNode.setAttribute('stdDeviation', `${bx.toFixed(2)} ${by.toFixed(2)}`);
      S.root.style.filter = bx + by > 0.6 ? `url(#${S.fid})` : 'none';
      project(S, cam);
      S.root.style.transform = `rotate(${(cam.roll || 0).toFixed(2)}deg)`;
      const fin = clamp((t - S.a) / 0.12), fout = clamp((S.b - t) / 0.18);
      S.root.style.opacity = (S.a === 0 ? 1 : fin) * (S.b >= DUR ? 1 : fout);
    }
    if (grains.length) { const fi = Math.floor(t * FPS) % grains.length; grains.forEach((g, i) => { g.style.display = i === fi ? 'block' : 'none'; }); }
    let fl = 0; FLASHES.forEach((f) => { const u = t - f; if (u >= 0 && u < 0.25) fl = Math.max(fl, (1 - u / 0.25) * 0.22); });
    flash.style.opacity = fl.toFixed(3);
    if (o.overlay) o.overlay(t);
  };
  window.DURATION = DUR;
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  for (let tt = 0; tt < DUR; tt += 0.5) { window.seek(tt); await new Promise((r) => setTimeout(r, 30)); }   // aquece: decodifica imagens e fontes
  window.seek(0);
  await new Promise((r) => setTimeout(r, 200));
  window.READY = true;
}
