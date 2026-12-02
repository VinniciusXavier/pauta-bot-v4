// ================= efeitos estudados no Backstage (Fly Media) e no Foco =================
// grifo à mão, seta neon, caixa que varre, apresentação de piloto, coroa que cai, traço que se desenha
var VERM = "#E00000", LIMAO = "#C6FF2E", AMARELO = "#FFD400", BRANCO = "#FFFFFF";

function ef(l, nomeFx) { return l.property("ADBE Effect Parade").addProperty(nomeFx); }
function glow(l, raio, intens, limiar) {
  var g = ef(l, "ADBE Glo2"); g.property(2).setValue(limiar || 35); g.property(3).setValue(raio); g.property(4).setValue(intens || 1); return g;
}
function pinta(l, cor) { var f = ef(l, "ADBE Fill"); f.property(3).setValue(hex(cor)); return f; }
function hex(c) { return [parseInt(c.substr(1, 2), 16) / 255, parseInt(c.substr(3, 2), 16) / 255, parseInt(c.substr(5, 2), 16) / 255]; }
function easeOut(t, d) { return "(1-Math.pow(1-Math.min(1,Math.max(0,(time-" + t + ")/" + d + ")),3))"; }
function corta(t, b) { return "(time<" + t + " ? 0 : 100)*(time>=" + (b + TDUR) + " ? 0 : 1)"; }

function caminho(pts) {
  var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
  for (var i = 1; i < pts.length; i++) d += " L" + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1);
  return d;
}
// traço SVG em pixels que se desenha (trim path) com ease-out; a camada fica em 100% (glow barato)
function traco(g, d, vw, vh, cx, cy, cor, esp, t, dur, b, o) {
  o = o || {};
  var n = nome("rabisco");
  app.run("edit.pasteSvg", { svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + vw + '" height="' + vh + '" viewBox="0 0 ' + vw + ' ' + vh + '"><path d="' + d + '" fill="none" stroke="' + cor + '" stroke-width="' + esp + '" stroke-linecap="round" stroke-linejoin="round"/></svg>', name: n });
  var l = prender(comp.layer(n)); filho(l, g);
  tr(l, "anc").setValue([vw / 2, vh / 2]); tr(l, "pos").setValue([cx, cy]);
  if (o.rot) tr(l, "rot").setValue(o.rot);
  app.run("layer.addShapeItem", { layer: n, kind: "trim" });
  var tm = l.property("ADBE Root Vectors Group").property("ADBE Vector Filter - Trim");
  var fim = o.ate || 100;
  tm.property("ADBE Vector Trim End").expression = (o.linear ? "var p=Math.min(1,Math.max(0,(time-" + t + ")/" + dur + ")); p=p<0.5?2*p*p:1-Math.pow(-2*p+2,2)/2; " : "var p=" + easeOut(t, dur) + "; ") + fim + "*p";
  tr(l, "op").expression = corta(t, b);
  if (o.glow) glow(l, o.glow, o.intens || 1.1, 20);
  vida(l, t, b + 0.05);
  return l;
}
// círculo vermelho à mão: começa às 1h, anti-horário, passa um pouco do ponto inicial (Backstage, 330 ms)
function circulo(g, cx, cy, w, h, t, b, o) {
  o = o || {};
  var vw = w * 1.25, vh = h * 1.35, pts = [], N = 70, a0 = Math.PI / 3;
  for (var i = 0; i <= N; i++) {
    var u = i / N, th = a0 + u * 2 * Math.PI * 1.1, k = 0.88 + 0.05 * Math.sin(u * 8.5) + 0.07 * u;
    pts.push([vw / 2 + Math.cos(th) * w / 2 * k, vh / 2 - Math.sin(th) * h / 2 * k]);
  }
  return traco(g, caminho(pts), vw, vh, cx, cy, o.cor || VERM, o.esp || 9, t, 0.33, b, { glow: o.glow === undefined ? 14 : o.glow, rot: o.rot === undefined ? -6 : o.rot });
}
// sublinhado de pincel, levemente inclinado pra cima (400 ms)
function sublinha(g, cx, cy, w, t, b, o) {
  o = o || {};
  var vw = w * 1.2, vh = 60, pts = [];
  for (var i = 0; i <= 30; i++) { var u = i / 30; pts.push([vw * 0.04 + u * vw * 0.92, vh * 0.65 - u * vh * 0.35 + 3 * Math.sin(u * 7)]); }
  return traco(g, caminho(pts), vw, vh, cx, cy, o.cor || LIMAO, o.esp || 13, t, 0.4, b, { glow: o.glow || 0 });
}
// risco à mão por cima da palavra, ondulado (acompanha a palavra)
function riscaMao(g, cx, cy, w, t, b, o) {
  o = o || {};
  var vw = w * 1.15, vh = 50, pts = [];
  for (var i = 0; i <= 30; i++) { var u = i / 30; pts.push([vw * 0.02 + u * vw * 0.96, vh / 2 + 3 * Math.sin(u * 6) - u * 2]); }
  return traco(g, caminho(pts), vw, vh, cx, cy, o.cor || VERM, o.esp || 24, t, 0.22, b, { glow: 6, rot: -3 });
}
// seta à mão em S com a ponta desenhada por último; de (x0,y0) até (x1,y1), relativo ao grupo
function seta(g, x0, y0, x1, y1, t, b, o) {
  o = o || {};
  var cor = o.cor || LIMAO, esp = o.esp || 10, dur = o.dur || 0.55;
  var mx = Math.min(x0, x1) - 80, my = Math.min(y0, y1) - 80, vw = Math.abs(x1 - x0) + 160, vh = Math.abs(y1 - y0) + 160;
  var P0 = [x0 - mx, y0 - my], P3 = [x1 - mx, y1 - my], dx = P3[0] - P0[0], dy = P3[1] - P0[1], cv = o.curva || 0.55;
  var P1 = [P0[0] + dx * 0.1 - dy * cv, P0[1] + dy * 0.1 + dx * cv], P2 = [P3[0] - dx * 0.1 + dy * cv, P3[1] - dy * 0.1 - dx * cv];
  var pts = [];
  for (var i = 0; i <= 40; i++) { var u = i / 40, a = (1 - u) * (1 - u) * (1 - u), bb = 3 * u * (1 - u) * (1 - u), c = 3 * u * u * (1 - u), e = u * u * u;
    pts.push([a * P0[0] + bb * P1[0] + c * P2[0] + e * P3[0], a * P0[1] + bb * P1[1] + c * P2[1] + e * P3[1]]); }
  var q = pts[pts.length - 4], P3e = pts[pts.length - 1], ang = Math.atan2(P3e[1] - q[1], P3e[0] - q[0]), L = esp * 4.2;
  var p1 = [P3e[0] - L * Math.cos(ang - 0.55), P3e[1] - L * Math.sin(ang - 0.55)], p2 = [P3e[0] - L * Math.cos(ang + 0.55), P3e[1] - L * Math.sin(ang + 0.55)];
  pts.push(p1); pts.push(P3e); pts.push(p2);
  traco(g, caminho(pts), vw, vh, mx + vw / 2, my + vh / 2, cor, esp, t, dur, b, { glow: o.glow === undefined ? 16 : o.glow });
  ENTRADAS.push(t);
}
// caixa que varre por trás da palavra, da esquerda pra direita (330 ms)
function caixaVarre(g, l, cx, cy, w, h, cor, t, b) {
  var r = forma("rect", w, h, cor, { nome: "caixa", raio: 6 }); filho(r, g);
  tr(r, "anc").setValue([-w / 2, 0]); tr(r, "pos").setValue([cx - w / 2, cy]);
  tr(r, "esc").expression = "[100*" + easeOut(t, 0.33) + ", 100]";
  tr(r, "rot").setValue(-1.5);
  tr(r, "op").expression = corta(t, b);
  r.moveAfter(l); vida(r, t, b + 0.05);
  return r;
}
// decoração pedida na palavra (uma por frase): circ, sub, risca, caixa
function deco(g, l, o, a, cx, cy, ww, hh, b) {
  if (o.circ) circulo(g, cx, cy - hh * 0.03, ww * 1.15 + 30, hh * 1.12, a + 0.14, b, { cor: o.circCor });
  if (o.sub) { var s = sublinha(g, cx, cy + hh * 0.42, ww * 1.1, a + 0.12, b, { cor: o.subCor }); s.moveAfter(l); }
  if (o.risca) riscaMao(g, cx, cy + hh * 0.13, ww * 1.0, a + 0.16, b, { cor: o.riscaCor });
  if (o.caixa) caixaVarre(g, l, cx, cy + hh * 0.02, ww + hh * 0.4, hh * 0.86, o.caixa, a + 0.1, b);
}

// flash branco de 3 quadros num corte
function flash(t) {
  var f = forma("rect", W1 + 40, H1 + 40, "#FFFFFF", { nome: "flash" }); tr(f, "pos").setValue([540, 960]);
  tr(f, "op").expression = "var p=(time-" + t + ")/0.1; p<0||p>1 ? 0 : 85*(1-p)";
  vida(f, t, t + 0.12);
}
// faixas de luz vermelha desfocadas que varrem a tela (fundo das apresentações)
function faixasLuz(g, t, b, cor) { }
// pessoa recortada com contorno e brilho colorido, sobe com mola e faz push-in lento
function pessoa(g, arq, cx, cy, larg, t, b, o) {
  o = o || {};
  var cor = o.cor || VERM, e = larg / DIMS[arq][0] * 100;
  var p = nulo(0, 0); filho(p, g); tr(p, "pos").setValue([cx, cy]);
  tr(p, "pos").expression = "value + [0, 160*(1-" + expo(t, 0.45) + ")]";
  tr(p, "esc").expression = "var q=Math.min(3,Math.max(0,time-" + t + ")/0.5); var m=1-Math.exp(-6*q)*Math.cos(9*q); var s=100*(0.86+0.14*m)*(1+0.05*Math.min(1,Math.max(0,time-" + t + ")/2.5)); [s,s]";
  vida(p, t, b + 0.3);
  var camadas = [];
  // brilho largo e contorno justo: cópias pintadas e desfocadas atrás da foto
  var largo = imagem(arq); filho(largo, p); tr(largo, "esc").setValue([e, e]); tr(largo, "pos").setValue([0, 0]); pinta(largo, cor); borra(largo, [[0, 45]]);
  tr(largo, "op").expression = "(38+8*Math.sin(time*5))*Math.min(1,Math.max(0,(time-" + t + ")/0.25))*" + (o.sai ? "(time>=" + o.sai + " ? 0 : 1)" : fade(b));
  var justo = imagem(arq); filho(justo, p); tr(justo, "esc").setValue([e * 1.012, e * 1.012]); tr(justo, "pos").setValue([0, -2]); pinta(justo, cor); borra(justo, [[0, 5]]);
  tr(justo, "op").expression = "100*Math.min(1,Math.max(0,(time-" + (t + 0.12) + ")/0.2))*" + (o.sai ? "(time>=" + o.sai + " ? 0 : 1)" : fade(b));
  var foto = imagem(arq); filho(foto, p); tr(foto, "esc").setValue([e, e]); tr(foto, "pos").setValue([0, 0]);
  tr(foto, "op").expression = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.12))*" + (o.sai ? "(time>=" + o.sai + " ? 0 : 1)" : fade(b));
  vida(largo, t, (o.sai || b) + 0.3); vida(justo, t, (o.sai || b) + 0.3); vida(foto, t, (o.sai || b) + 0.3);
  var hgt = DIMS[arq][1] * e / 100;
  var dg = forma("rect", larg * 1.7, hgt * 0.62, o.fundo || "#0B0B0D", { nome: "degrade" }); filho(dg, p); tr(dg, "pos").setValue([0, hgt / 2 + hgt * 0.06]); borra(dg, [[0, Math.round(hgt * 0.12)]]);
  tr(dg, "op").expression = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.12))*" + (o.sai ? "(time>=" + o.sai + " ? 0 : 1)" : fade(b));
  vida(dg, t, (o.sai || b) + 0.3);
  var dg2 = forma("rect", larg * 1.7, hgt * 0.3, o.fundo || "#0B0B0D", { nome: "degrade2" }); filho(dg2, p); tr(dg2, "pos").setValue([0, hgt / 2 + hgt * 0.05]); borra(dg2, [[0, Math.round(hgt * 0.05)]]);
  tr(dg2, "op").expression = tr(dg, "op").expression; vida(dg2, t, (o.sai || b) + 0.3);
  ENTRADAS.push(t);
  return { nulo: p, foto: foto, largo: largo, justo: justo, esc: e, arq: arq };
}
// glitch vermelho na pessoa: pinta de vermelho, treme e separa em ciano (o Messi perde a coroa)
function glitchVermelho(P, t, d, b) {
  var verm = imagem(P.arq); filho(verm, P.nulo); tr(verm, "esc").setValue([P.esc, P.esc]); pinta(verm, VERM);
  tr(verm, "pos").expression = hsh() + "var k=Math.floor(time*24); var on=time>=" + t + "; on ? [ (h(k)-0.5)*60, (h(k+7)-0.5)*24 ] : [0,0]";
  tr(verm, "op").expression = hsh() + "var k=Math.floor(time*30); time<" + t + " ? 0 : (time<" + (t + d) + " ? (h(k+3)<0.75 ? 95 : 30) : 95)*(time>=" + b + " ? 0 : 1)";
  var cia = imagem(P.arq); filho(cia, P.nulo); tr(cia, "esc").setValue([P.esc, P.esc]); pinta(cia, "#00E5FF");
  tr(cia, "pos").expression = hsh() + "var k=Math.floor(time*24); [-26+(h(k+11)-0.5)*40, (h(k+5)-0.5)*16]";
  tr(cia, "op").expression = hsh() + "var k=Math.floor(time*24); time<" + t + " ? 0 : (h(k+2)<0.5 ? 55 : 0)*(time>=" + b + " ? 0 : 1)";
  cia.moveAfter(P.foto); verm.moveBefore(P.foto);
  vida(verm, t, b + 0.05); vida(cia, t, b + 0.05); GLITCHES.push(t);
}
// coroa que cai na cabeça com quique (~600 ms) e halo amarelo que pulsa (Foco)
function coroa(g, cx, cy, larg, t, b, o) {
  o = o || {};
  // luz quente bem fraca em volta (no Foco quem brilha é a coroa, não uma mancha)
  var halo = forma("ellipse", larg * 1.35, larg * 0.95, "#FFF1B0", { nome: "halo" }); filho(halo, g); tr(halo, "pos").setValue([cx, cy]); borra(halo, [[0, larg * 0.35]]);
  tr(halo, "op").expression = "var q=Math.max(0,time-" + (t + 0.4) + "); (time<" + (t + 0.4) + " ? 0 : Math.min(1,q/0.25)*(18+3*Math.sin(q*5)))*" + fade(b);
  vida(halo, t + 0.35, b + 0.3);
  var c = imagem("img/coroa.png"); filho(c, g); var e = larg / DIMS["img/coroa.png"][0] * 100;
  tr(c, "esc").setValue([e, e]); tr(c, "pos").setValue([cx, cy]);
  // queda com gravidade nos primeiros 0,4 s e quique amortecido depois
  tr(c, "pos").expression = "var q=time-" + t + "; var y; if (q<0.4) { var u=Math.max(0,q)/0.4; y=-" + (o.queda || 760) + "*(1-u*u); } else { var r=q-0.4; y=-46*Math.exp(-7*r)*Math.abs(Math.sin(r*11)); } value + [0, y]";
  tr(c, "rot").expression = "var q=Math.max(0,time-" + t + "); -7*Math.exp(-6*q)*Math.cos(9*q) + " + (o.rot || 0);
  tr(c, "op").expression = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.06))*" + (o.sai ? "(time>=" + o.sai + " ? 0 : 1)" : fade(b));
  glow(c, Math.round(larg * 0.11), 0.85, 40);
  vida(c, t, (o.sai || b) + 0.3); ENTRADAS.push(t + 0.4);
  if (o.sai) vida(halo, t + 0.35, o.sai);
  return c;
}
// nome de piloto: primeiro nome em assinatura que se escreve + sobrenome em caixa alta letra a letra
function nomePiloto(g, nomeTxt, sobre, cx, cy, t, t2, b, o) {
  o = o || {};
  var sb = texto(sobre, { size: o.size || 128, style: "Heavy", cor: BRANCO, tracking: 10 }); filho(sb, g); tr(sb, "pos").setValue([cx, cy]);
  var N = sobre.length, w = sb.largura;
  var m = forma("rect", w + 40, 220, "#FFFFFF", { nome: "revela" }); filho(m, g); tr(m, "anc").setValue([-(w + 40) / 2, 0]); tr(m, "pos").setValue([cx - w / 2 - 20, cy]);
  tr(m, "esc").expression = "var p=Math.min(1,Math.max(0,(time-" + t2 + ")/" + (N * 0.06) + ")); [100*Math.ceil(p*" + N + ")/" + N + ", 100]";
  app.run("layer.setTrackMatte", { layer: sb.name, matte: m.name, kind: "alpha" });
  glow(sb, 6, 0.35, 60);
  tr(sb, "op").expression = "100*" + fade(b);
  var nm = texto(nomeTxt, { size: o.nsize || 120, font: "Playfair Display", estilo: "Bold Italic", cor: o.ncor || VERM, tracking: 0 }); filho(nm, g);
  tr(nm, "pos").setValue([cx - w / 2 + nm.largura * 0.5, cy - (o.size || 128) * 0.82]);
  var m2 = forma("rect", nm.largura + 60, 260, "#FFFFFF", { nome: "revela2" }); filho(m2, g); tr(m2, "anc").setValue([-(nm.largura + 60) / 2, 0]);
  tr(m2, "pos").setValue([cx - w / 2 - 30, cy - (o.size || 128) * 0.82]);
  tr(m2, "esc").expression = "[100*" + easeOut(t, 0.42) + ", 100]";
  app.run("layer.setTrackMatte", { layer: nm.name, matte: m2.name, kind: "alpha" });
  tr(nm, "op").expression = "100*" + fade(b);
  // tudo deriva 3% pra direita, como no Backstage
  var arr = [sb, m, nm, m2];
  for (var i = 0; i < arr.length; i++) { vida(arr[i], t, b + 0.3); }
  tr(sb, "pos").expression = "value + [30*Math.min(1,Math.max(0,time-" + t2 + ")/1.2), 0]"; tr(m, "pos").expression = tr(sb, "pos").expression;
  ENTRADAS.push(t);
}
// pílula de rótulo (Malásia, Singapura)
function rotulo(g, txtR, cx, cy, cor, corT, t, b) {
  var e = nulo(0, 0); filho(e, g); tr(e, "pos").setValue([cx, cy]);
  var l = texto(txtR, { size: 52, style: "Bold", cor: corT, tracking: 0 });
  var r = forma("rect", l.largura + 70, 96, cor, { nome: "rotulo", raio: 48 }); filho(r, e); tr(r, "pos").setValue([0, 0]);
  filho(l, e); tr(l, "pos").setValue([0, 0]); l.moveBefore(r);
  tr(e, "esc").expression = "var q=Math.min(3,Math.max(0,time-" + t + ")/0.45); var m=1-Math.exp(-6*q)*Math.cos(9*q); var s=100*(0.5+0.5*m); [s,s]";
  var op = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.08))*" + fade(b);
  tr(r, "op").expression = op; tr(l, "op").expression = op;
  vida(e, t, b + 0.3); vida(r, t, b + 0.3); vida(l, t, b + 0.3); ENTRADAS.push(t);
  return e;
}

// coroa presa na foto, em coordenadas da imagem: nx = centro da cabeça, topo = alto do cabelo, cab = largura da cabeça (tudo em fração da imagem)
function coroaNa(P, nx, topo, cab, t, b, o) {
  o = o || {};
  var W = DIMS[P.arq][0], H = DIMS[P.arq][1], s = P.esc / 100;
  var hw = cab * W, cw = hw * (o.fator || 1.25), ch = cw * DIMS["img/coroa.png"][1] / DIMS["img/coroa.png"][0];
  var base = topo * H + hw * (o.afunda || 0.2);
  o.queda = 760 / s;
  return coroa(P.foto, nx * W, base - ch / 2, cw, t, b, o);
}
// cometa de luz que corre pelo traçado (o carro): trecho curto com brilho forte
function cometa(g, d, vw, vh, cx, cy, cor, esp, t, volta, b) {
  var l = traco(g, d, vw, vh, cx, cy, cor, esp, t, volta, b, { glow: 26, intens: 1.6 });
  var tm = l.property("ADBE Root Vectors Group").property("ADBE Vector Filter - Trim");
  tm.property("ADBE Vector Trim End").expression = "var p=Math.max(0,time-" + t + ")/" + volta + "; 100*(p-Math.floor(p))";
  tm.property("ADBE Vector Trim Start").expression = "var p=Math.max(0,time-" + t + ")/" + volta + "; Math.max(0, 100*(p-Math.floor(p))-9)";
  return l;
}
// uma pista de vitória: traçado apagado + linha neon que se desenha + cometa + troféu com o nome
function pistaVitoria(g, P, cor, t, dur, tWin, nomeP, entra, sai, b) {
  var n = nulo(0, 0); filho(n, g); tr(n, "pos").setValue([0, -400]);
  var ex = entra ? "1300*(1-" + expo(t, 0.3) + ")" : "0";
  var sx = sai ? "(time>" + sai + " ? -1400*Math.pow(Math.min(1,(time-" + sai + ")/0.22),2) : 0)" : "0";
  tr(n, "pos").expression = "value + [" + ex + " + " + sx + ", 0]";
  tr(n, "esc").expression = "var q=Math.max(0,time-" + tWin + "); var s=100*(1+(time>=" + tWin + " ? 0.07*Math.exp(-6*q)*Math.cos(10*q) : 0)); [s,s]";
  var fim = sai ? sai + 0.25 : b;
  var base = traco(n, P.d, P.w, P.h, 0, 0, "#FFFFFF", 9, t, 0.01, fim, {});
  tr(base, "op").expression = "(time<" + t + " ? 0 : 18)*(time>=" + fim + " ? 0 : 1)";
  traco(n, P.d, P.w, P.h, 0, 0, cor, 9, t, dur, fim, { glow: 18, intens: 1.2, linear: true });
  cometa(n, P.d, P.w, P.h, 0, 0, "#FFFFFF", 12, t, dur, fim);
  tracoVivo(n, TEMA.escuro, "trophy", 0, 10, 190, tWin, fim, { disco: cor, traco: "#0B0B0D", rotulo: nomeP, rsize: 60, rcor: "#FFFFFF" });
  vida(n, t, fim + 0.3);
  return n;
}

// ===== cópia da referência (Backstage) =====
// coroa que desce flutuando de cima, girando em 3D como moeda e balançando, e paira acima da cabeça
function coroaFlutua(P, nx, topo, cab, t, b, o) {
  o = o || {};
  var W = DIMS[P.arq][0], H = DIMS[P.arq][1], s = P.esc / 100;
  var hw = cab * W, cw = hw * (o.fator || 1.2), ch = cw * DIMS["img/coroa.png"][1] / DIMS["img/coroa.png"][0];
  var cx = nx * W, cy = topo * H - hw * (o.folga || 0.1) - ch / 2;
  var c = imagem("img/coroa.png"); filho(c, P.foto); var e = cw / DIMS["img/coroa.png"][0] * 100;
  tr(c, "pos").setValue([cx, cy]);
  var alto = (o.alto || 380) / s, D = o.dur || 0.7;
  // desce com ease-out cúbico e depois flutua (sobe e desce 6 px)
  tr(c, "pos").expression = "var q=Math.max(0,time-" + t + "); var u=Math.min(1,q/" + D + "); var y=-" + alto.toFixed(1) + "*Math.pow(1-u,3) + (q>" + D + " ? " + (4 / s).toFixed(1) + "*Math.sin((q-" + D + ")*2.6) : 0); value + [0, y]";
  // desce girando como moeda (1,5 volta) e assenta de frente
  tr(c, "esc").expression = "var q=Math.max(0,time-" + t + "); var u=Math.min(1,q/" + D + "); var k=1-Math.pow(1-u,3); [" + e.toFixed(2) + "*Math.cos(2*Math.PI*1.5*(1-k)), " + e.toFixed(2) + "]";
  tr(c, "rot").setValue(o.rot || 0);
  tr(c, "op").expression = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.22))*" + (o.sai ? "(time>=" + o.sai + " ? 0 : 1)" : "(time>=" + b + " ? 0 : 1)");
  glow(c, Math.round(cw * 0.16), 1.35, 35);
  var hl = forma("ellipse", cw * 1.15, ch * 1.1, "#FFE98A", { nome: "luzCoroa" }); filho(hl, P.foto); tr(hl, "pos").setValue([cx, cy]); borra(hl, [[0, Math.round(cw * 0.3)]]);
  tr(hl, "pos").expression = tr(c, "pos").expression; tr(hl, "op").expression = "28*Math.min(1,Math.max(0,(time-" + t + ")/0.3))*" + (o.sai ? "(time>=" + o.sai + " ? 0 : 1)" : "(time>=" + b + " ? 0 : 1)");
  hl.moveAfter(c); vida(hl, t, (o.sai || b) + 0.05);
  vida(c, t, (o.sai || b) + 0.05);
  return c;
}
// pista que aparece num estalo com brilho, nome ao lado e seta branca em caracol apontando (Mônaco no Backstage)
function pistaEstalo(g, P, cor, cx, cy, esc, t, b, nomeTxt, lx, ly) {
  var n = nulo(0, 0); filho(n, g); tr(n, "pos").setValue([cx, cy]);
  tr(n, "esc").expression = "var q=Math.min(3,Math.max(0,time-" + t + ")/0.3); var m=1-Math.exp(-7*q)*Math.cos(10*q); var s=" + (esc * 100) + "*(0.82+0.18*m); [s,s]";
  vida(n, t, b + 0.05);
  // brilho colorido largo + núcleo branco: estala em 130 ms
  var lc = traco(n, P.d, P.w, P.h, 0, 0, cor, 16, t, 0.13, b, { glow: 30, intens: 1.6 });
  var lb = traco(n, P.d, P.w, P.h, 0, 0, "#FFFFFF", 5, t, 0.13, b, {});
  var nm = texto(nomeTxt, { size: 62, style: "Heavy", cor: "#FFFFFF", tracking: -10 }); filho(nm, g); tr(nm, "pos").setValue([lx, ly]);
  tr(nm, "pos").expression = "value + [0, 14*(1-" + expo(t + 0.06, 0.25) + ")]";
  tr(nm, "op").expression = "(time<" + (t + 0.06) + " ? 0 : 100)*(time>=" + b + " ? 0 : 1)";
  vida(nm, t, b + 0.05);
  ENTRADAS.push(t);
  return n;
}
// seta branca em caracol (laço no meio), como a do mapa de Mônaco
function setaCaracol(g, x0, y0, x1, y1, t, b, o) {
  o = o || {};
  var mx = Math.min(x0, x1) - 120, my = Math.min(y0, y1) - 120, vw = Math.abs(x1 - x0) + 240, vh = Math.abs(y1 - y0) + 240, pts = [];
  var A = [x0 - mx, y0 - my], Bp = [x1 - mx, y1 - my], N = 60, r = o.laco || 38;
  for (var i = 0; i <= N; i++) {
    var u = i / N, px = A[0] + (Bp[0] - A[0]) * u, py = A[1] + (Bp[1] - A[1]) * u;
    var lw = Math.max(0, 1 - Math.abs(u - 0.45) / 0.22), ang = (u - 0.23) / 0.44 * 2 * Math.PI;   // um laço no meio do caminho
    if (lw > 0) { px += Math.sin(ang) * r * lw; py += (1 - Math.cos(ang)) * r * 0.9 * lw; }
    pts.push([px, py]);
  }
  var cor = o.cor || "#FFFFFF", esp = o.esp || 7, dur = o.dur || 0.4;
  var q = pts[N - 3], P3 = pts[N], ang2 = Math.atan2(P3[1] - q[1], P3[0] - q[0]), L = esp * 4.5;
  var p1 = [P3[0] - L * Math.cos(ang2 - 0.6), P3[1] - L * Math.sin(ang2 - 0.6)], p2 = [P3[0] - L * Math.cos(ang2 + 0.6), P3[1] - L * Math.sin(ang2 + 0.6)];
  pts.push(p1); pts.push(P3); pts.push(p2);
  traco(g, caminho(pts), vw, vh, mx + vw / 2, my + vh / 2, cor, esp, t, dur, b, { glow: 6, intens: 0.6 });
}

// dano estilo Minecraft: pisca vermelho, treme, a foto fica preta e cinza e entra o ❌ animado
function danoMinecraft(P, t, b, g) {
  var verm = imagem(P.arq); filho(verm, P.nulo); tr(verm, "esc").setValue([P.esc, P.esc]); tr(verm, "pos").setValue([0, 0]); pinta(verm, VERM);
  tr(verm, "op").expression = "var q=time-" + t + "; (q<0||q>0.28) ? 0 : 62*(1-q/0.28)";
  verm.moveBefore(P.foto); vida(verm, t, t + 0.3);
  var cinza = imagem(P.arq); filho(cinza, P.nulo); tr(cinza, "esc").setValue([P.esc, P.esc]); tr(cinza, "pos").setValue([0, 0]);
  var tn = ef(cinza, "ADBE Tint"); tn.property(3).setValue(100);
  tr(cinza, "op").expression = "(time<" + (t + 0.1) + " ? 0 : 100)*(time>=" + b + " ? 0 : 1)";
  cinza.moveBefore(P.foto); verm.moveBefore(cinza); vida(cinza, t + 0.1, b + 0.05);
  var esc = imagem(P.arq); filho(esc, P.nulo); tr(esc, "esc").setValue([P.esc, P.esc]); tr(esc, "pos").setValue([0, 0]); pinta(esc, "#000000");
  tr(esc, "op").expression = "(time<" + (t + 0.1) + " ? 0 : 38)*(time>=" + b + " ? 0 : 1)";
  esc.moveBefore(cinza); vida(esc, t + 0.1, b + 0.05);
  // tremida curta (o tranco do dano) em tudo da pessoa
  var sh = hsh() + "var q=time-" + t + "; var k=Math.floor(time*40); (q>0&&q<0.3) ? [ (h(k)-0.5)*44*(1-q/0.3), (h(k+9)-0.5)*20*(1-q/0.3) ] : [0,0]";
  tr(P.nulo, "pos").expression = tr(P.nulo, "pos").expression + " + (function(){" + sh.replace(/var /g, "var ").replace("(q>0&&q<0.3) ?", "return (q>0&&q<0.3) ?") + "})()";
  // apaga o contorno colorido no dano
  tr(P.largo, "op").expression = "(time>=" + t + " ? 0 : 1)*(" + tr(P.largo, "op").expression + ")";
  tr(P.justo, "op").expression = "(time>=" + t + " ? 0 : 1)*(" + tr(P.justo, "op").expression + ")";
  var x = notoVivo(P.nulo, "274c", 0, -40, 1000, t + 0.08, b, { giro: true });
  tr(x, "op").expression = "100*Math.min(1,Math.max(0,(time-" + (t + 0.08) + ")/0.08))*(time>=" + b + " ? 0 : 1)"; x.outPoint = Math.min(FIM, b + 0.02);
  GLITCHES.push(t);
  return x;
}
// dano estilo Minecraft num cartão de foto: tranco + a foto fica vermelha
function danoCartao(c, w, h, t, b) {
  var r = forma("rect", w, h, VERM, { nome: "danoVermelho", raio: 36 }); filho(r, c); tr(r, "pos").setValue([0, 0]);
  tr(r, "op").expression = "var q=time-" + t + "; q<0 ? 0 : (q<0.12 ? 85 : 58)*(time>=" + b + " ? 0 : 1)";
  vida(r, t, b + 0.05);
  var sh = hsh() + "var q=time-" + t + "; var k=Math.floor(time*40); return (q>0&&q<0.32) ? [ (h(k)-0.5)*50*(1-q/0.32), (h(k+9)-0.5)*24*(1-q/0.32) ] : [0,0];";
  tr(c, "pos").expression = tr(c, "pos").expression + " + (function(){" + sh + "})()";
  tr(c, "rot").expression = tr(c, "rot").expression + " + (time>" + t + " && time<" + (t + 0.32) + " ? -4*Math.sin((time-" + t + ")*60)*(1-(time-" + t + ")/0.32) : 0)";
  GLITCHES.push(t);
}

// ===== v2 dopaminérgico: efeitos pedidos em 24/10 =====
// coroa 3D (sequência renderizada no Blender) que desce e gira sem parar até o fim da cena
var COROA3D = null, C3W = 442, C3H = 265;
function coroa3D(P, nx, topo, cab, t, b, o) {
  o = o || {};
  if (!COROA3D) { var r = app.run("file.import", { paths: [PASTA + "img/coroa3d/c_0000.png"], sequence: true, frameRate: 60 }); COROA3D = app.project.itemByID(r.items[0]); comp.openInViewer(); }
  var W = DIMS[P.arq][0], H = DIMS[P.arq][1], s = P.esc / 100;
  var hw = cab * W, cw = hw * (o.fator || 1.3), ch = cw * C3H / C3W;
  var cx = nx * W, cy = topo * H - hw * (o.folga === undefined ? -0.02 : o.folga) - ch / 2;
  var c = comp.layers.add(COROA3D); prender(c); filho(c, P.foto); var e = cw / C3W * 100;
  tr(c, "esc").setValue([e, e]); tr(c, "pos").setValue([cx, cy]); tr(c, "rot").setValue(o.rot || 0);
  var alto = (o.alto || 380) / s, D = o.dur || 0.7;
  tr(c, "pos").expression = "var q=Math.max(0,time-" + t + "); var u=Math.min(1,q/" + D + "); value + [0, -" + alto.toFixed(1) + "*Math.pow(1-u,3) + (q>" + D + " ? " + (4 / s).toFixed(1) + "*Math.sin((q-" + D + ")*2.6) : 0)]";
  app.run("layer.enableTimeRemap", { layer: c.name });
  // gira mais rápido enquanto desce e assenta numa volta a cada 1,6 s
  c.property("ADBE Time Remapping").expression = "var q=Math.max(0,time-" + t + "); var d=1.2-1/60; var v=q<" + D + " ? q*2.2 : " + D + "*2.2 + (q-" + D + ")*0.75; v % d";
  var sai = o.sai || (b + TDUR);
  tr(c, "op").expression = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.2))*(time>=" + sai + " ? 0 : 1)";
  c.inPoint = Math.max(0, t); c.outPoint = Math.min(FIM, sai + 0.05);
  glow(c, Math.round(cw * 0.14), 1.2, 40);
  var hl = forma("ellipse", cw * 1.2, ch * 1.3, "#FFE98A", { nome: "luzCoroa3d" }); filho(hl, P.foto); tr(hl, "pos").setValue([cx, cy]); borra(hl, [[0, Math.round(cw * 0.3)]]);
  tr(hl, "pos").expression = tr(c, "pos").expression;
  tr(hl, "op").expression = "26*Math.min(1,Math.max(0,(time-" + t + ")/0.3))*(time>=" + sai + " ? 0 : 1)";
  hl.moveAfter(c); vida(hl, t, sai + 0.05);
  ENTRADAS.push(t);
  return c;
}
// zoom de estalo: o grupo dá um soco de escala em 2 quadros e assenta um pouco mais perto; com borrão radial
function estalo(gr, t, k) {
  k = k || 0.45;
  tr(gr, "esc").expression = tr(gr, "esc").expression.replace("; [s,s]", "; var qe=time-" + t + "; if (qe>0) { s = s*(1 + " + k + "*(qe<0.035 ? qe/0.035 : 0.3 + 0.7*Math.exp(-(qe-0.035)/0.22))); } [s,s]");
  var n = nome("estaloBlur"); app.run("layer.newAdjustment", { name: n });
  var a = comp.layer(n), fx = a.property("ADBE Effect Parade").addProperty("CC Radial Fast Blur");
  fx.property(1).setValue([540, 960]);
  fx.property(2).expression = "var q=time-" + t + "; (q<0||q>0.16) ? 0 : 55*(1-q/0.16)";
  a.inPoint = Math.max(0, t - 0.02); a.outPoint = Math.min(FIM, t + 0.2);
  GLITCHES.push(t);
}
// separação de cor RGB no destaque: cópia ciano e vermelha deslocadas atrás da palavra, tremendo de leve
function rgbSplit(g, txt, o, sz, fit, cx, cy, a, bw, l) {
  var cores = ["#00E5FF", "#FF1744"], dx = [-7, 7];
  for (var i = 0; i < 2; i++) {
    var c = texto(txt, fonteDe(o, sz, cores[i])); filho(c, g); tr(c, "esc").setValue([fit * 100, fit * 100]); tr(c, "pos").setValue([cx, cy]);
    tr(c, "pos").expression = hsh() + "var k=Math.floor(time*20); value + [" + dx[i] + "*(0.6+0.8*h(k+" + i + ")), " + (i ? 2 : -2) + "*h(k+5)]";
    tr(c, "op").expression = "(time<" + a + " ? 0 : 70)*" + fade(bw);
    c.moveAfter(l); vida(c, a, bw + 0.25);
  }
}
// barras de cinema (letterbox) que fecham na tensão
function letterbox(t, b) {
  for (var i = 0; i < 2; i++) {
    var r = forma("rect", W1 + 40, 190, "#000000", { nome: "letterbox" }); tr(r, "pos").setValue([540, i ? 1920 + 95 : -95]);
    tr(r, "pos").expression = "var p=" + easeOut(t, 0.25) + "; var q=time>" + b + " ? Math.min(1,(time-" + b + ")/0.15) : 0; value + [0, " + (i ? -1 : 1) + "*190*(p-q)]";
    vida(r, t, b + 0.2);
  }
}
// light leak laranja que atravessa a tela (~0,25 s)
function lightLeak(t) {
  var l = forma("ellipse", 1500, 2400, "#FF8A1F", { nome: "lightLeak" }); tr(l, "pos").setValue([540, 960]); borra(l, [[0, 220]]);
  tr(l, "pos").expression = "var p=Math.min(1,Math.max(0,(time-" + t + ")/0.28)); [ -700 + 2500*p, 960 ]";
  tr(l, "op").expression = "var p=(time-" + t + ")/0.28; (p<0||p>1) ? 0 : 85*Math.sin(Math.PI*p)";
  vida(l, t, t + 0.3);
  var l2 = forma("ellipse", 900, 1600, "#FFE26A", { nome: "lightLeak2" }); tr(l2, "pos").setValue([540, 960]); borra(l2, [[0, 160]]);
  tr(l2, "pos").expression = "var p=Math.min(1,Math.max(0,(time-" + (t + 0.04) + ")/0.24)); [ -500 + 2100*p, 900 ]";
  tr(l2, "op").expression = "var p=(time-" + (t + 0.04) + ")/0.24; (p<0||p>1) ? 0 : 70*Math.sin(Math.PI*p)";
  vida(l2, t, t + 0.3);
}
// vinheta pra puxar o olho pro centro (só em fundo escuro)
function vinheta(t, b, k) {
  var n = nome("vinheta"); app.run("layer.newAdjustment", { name: n });
  var a = comp.layer(n), fx = a.property("ADBE Effect Parade").addProperty("CC Vignette");
  fx.property(1).setValue(k || 75);
  tr(a, "op").expression = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.25))*(time>=" + b + " ? 0 : 1)";
  a.inPoint = Math.max(0, t); a.outPoint = Math.min(FIM, b + 0.02);
}
// post real do Instagram num cartão inclinado, com círculo neon nas curtidas
function postInsta(g, cx, cy, w, t, b, o) {
  var e = nulo(0, 0); filho(e, g); tr(e, "pos").setValue([cx, cy]);
  tr(e, "pos").expression = "value + [0, 520*(1-" + expo(t, 0.5) + ")]";
  tr(e, "rot").expression = (o.rot || -6) + " - 10*(1-" + expo(t, 0.6) + ")";
  tr(e, "esc").expression = mola(t, 0.7, 0.55);
  vida(e, t, b + 0.3);
  var ih = w * 1.25, hh = 96, fh = 170, H = ih + hh + fh, top = -H / 2;
  var sd = forma("rect", w, H, "#000000", { nome: "sombraPost", raio: 28 }); filho(sd, e); tr(sd, "pos").setValue([0, 26]); borra(sd, [[0, 40]]); tr(sd, "op").expression = "30*" + op(t, b);
  var bg = forma("rect", w, H, "#FFFFFF", { nome: "post", raio: 28 }); filho(bg, e); tr(bg, "pos").setValue([0, 0]); tr(bg, "op").expression = op(t, b);
  var av = forma("ellipse", 58, 58, "#0B1736", { nome: "avatar" }); filho(av, e); tr(av, "pos").setValue([-w / 2 + 50, top + hh / 2]); tr(av, "op").expression = op(t, b);
  var lgo = imagem("img/logo-vermelho.png"); filho(lgo, e); var le = 44 / DIMS["img/logo-vermelho.png"][0] * 100; tr(lgo, "esc").setValue([le, le]); tr(lgo, "pos").setValue([-w / 2 + 50, top + hh / 2]); tr(lgo, "op").expression = op(t, b);
  var hd = texto("redbullracing", { size: 34, style: "Bold", cor: "#111111", tracking: 0 }); filho(hd, e);
  tr(hd, "anc").setValue([tr(hd, "anc").value[0] - hd.largura / 2, tr(hd, "anc").value[1]]); tr(hd, "pos").setValue([-w / 2 + 96, top + hh / 2]); tr(hd, "op").expression = op(t, b);
  var vf = forma("ellipse", 26, 26, "#3897F0", { nome: "verificado" }); filho(vf, e); tr(vf, "pos").setValue([-w / 2 + 96 + hd.largura + 22, top + hh / 2]); tr(vf, "op").expression = op(t, b);
  var fotoP = fotoRecorte(e, "img/post_b2b.jpg", w, ih, 0, top + hh + ih / 2, 0, t, b, [0.5, 0.4]);
  var likes = texto("294.229 curtidas", { size: 36, style: "Bold", cor: "#111111", tracking: 0 }); filho(likes, e);
  var ly = top + hh + ih + 50;
  tr(likes, "anc").setValue([tr(likes, "anc").value[0] - likes.largura / 2, tr(likes, "anc").value[1]]); tr(likes, "pos").setValue([-w / 2 + 30, ly]); tr(likes, "op").expression = op(t, b);
  var cap = texto("IT'S BACK-TO-BACK WINS FOR MAX", { size: 30, style: "Semibold", cor: "#111111", tracking: 0 }); filho(cap, e);
  tr(cap, "anc").setValue([tr(cap, "anc").value[0] - cap.largura / 2, tr(cap, "anc").value[1]]); tr(cap, "pos").setValue([-w / 2 + 30, ly + 52]); tr(cap, "op").expression = op(t, b);
  var arr = [sd, bg, av, lgo, hd, vf, likes, cap]; for (var i = 0; i < arr.length; i++) vida(arr[i], t, b + 0.3);
  circulo(e, -w / 2 + 30 + likes.largura / 2, ly - 4, likes.largura * 1.25 + 30, 90, t + (o.circ || 0.6), b, { cor: o.cor || VERM, esp: 8, glow: 14 });
  ENTRADAS.push(t);
  return e;
}

function fotoRecorte(pai, arq, w, h, x, y, raio, t, b, foco, zoom) {
  var im = imagem(arq); filho(im, pai);
  var iw = DIMS[arq][0], ih = DIMS[arq][1], s = Math.max(w / iw, h / ih) * (zoom || 1), f = foco || [0.5, 0.5];
  if (zoom) tr(im, "pos").setValue([x + (0.5 - f[0]) * iw * s, y + (0.5 - f[1]) * ih * s]);
  else tr(im, "pos").setValue([x + (0.5 - f[0]) * Math.max(0, iw * s - w), y + (0.5 - f[1]) * Math.max(0, ih * s - h)]);
  tr(im, "esc").setValue([s * 100, s * 100]);
  var m = raio >= w / 2 ? forma("ellipse", w, h, "#FFFFFF", { nome: "recorte" }) : forma("rect", w, h, "#FFFFFF", { nome: "recorte", raio: raio }); filho(m, pai); tr(m, "pos").setValue([x, y]);
  app.run("layer.setTrackMatte", { layer: im.name, matte: m.name, kind: "alpha" });
  tr(im, "op").expression = op(t, b); vida(im, t, b + 0.3); vida(m, t, b + 0.3);
  return im;
}

// ===== grifos a pincel (sequências PNG) e assets de vídeo do Box/Infynity =====
var SEQ = {}, GDIM = { circulo: [1000, 460], sub: [1000, 200], risco: [1000, 160] };
function seqItem(rel, fps) {
  if (!SEQ[rel]) { var r = app.run("file.import", { paths: [PASTA + rel], sequence: true, frameRate: fps || 60 }); SEQ[rel] = app.project.itemByID(r.items[0]); comp.openInViewer(); }
  return SEQ[rel];
}
// grifo pintado: desenha em 0,3 s e depois treme em loop (3 quadros a 12 por segundo)
function grifoSeq(g, tipo, cx, cy, sx, sy, cor, t, b, o) {
  o = o || {};
  var it = seqItem("img/grifos/" + tipo + "/g_0000.png", 60);
  var l = comp.layers.add(it); prender(l); filho(l, g);
  tr(l, "pos").setValue([cx, cy]); tr(l, "esc").setValue([sx, sy]); tr(l, "rot").setValue(o.rot || 0);
  pinta(l, cor);
  if (o.glow) glow(l, o.glow, 0.7, 30);
  app.run("layer.enableTimeRemap", { layer: l.name });
  l.property("ADBE Time Remapping").expression = "var q=Math.max(0,time-" + t + "); var i = q<0.3 ? Math.min(17,Math.floor(q*60)) : 18 + Math.floor((q-0.3)*12)%3; i/60";
  tr(l, "op").expression = corta(t, b);
  l.inPoint = Math.max(0, t); l.outPoint = Math.min(FIM, b + TDUR + 0.02);
  return l;
}
function circulo(g, cx, cy, w, h, t, b, o) {
  o = o || {};
  return grifoSeq(g, "circulo", cx, cy, w / 860 * 100, h / 350 * 100, o.cor || VERM, t, b, { rot: o.rot === undefined ? -4 : o.rot, glow: o.glow === 0 ? 0 : 6 });
}
function sublinha(g, cx, cy, w, t, b, o) {
  o = o || {}; var s = w / 935 * 100;
  return grifoSeq(g, "sub", cx, cy + 10, s, s * 0.85, o.cor || LIMAO, t, b, {});
}
function riscaMao(g, cx, cy, w, t, b, o) {
  o = o || {}; var s = w / 960 * 100;
  return grifoSeq(g, "risco", cx, cy, s, s * 0.8, o.cor || VERM, t, b, { rot: -3 });
}
// seta de giz animada (Doodles): o desenho vai da esquerda pra direita no quadro; giramos e escalamos pra ir de (x0,y0) a (x1,y1)
var SETA_ARQ = "../assets_box/infynity/doodles/Arrow_14.mov", SETA_IT = null, SETA_X0 = 0.051, SETA_X1 = 0.95, SETA_Y = 0.674;
function seta(g, x0, y0, x1, y1, t, b, o) {
  o = o || {};
  if (!SETA_IT) SETA_IT = app.project.importFile(new ImportOptions(new File(PASTA + SETA_ARQ)));
  var l = comp.layers.add(SETA_IT); prender(l); filho(l, g);
  var W = SETA_IT.width, H = SETA_IT.height, dist = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0));
  var s = dist / ((SETA_X1 - SETA_X0) * W) * 100, ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
  tr(l, "anc").setValue([SETA_X0 * W, SETA_Y * H]); tr(l, "pos").setValue([x0, y0]);
  tr(l, "esc").setValue([s, (o.curva < 0 ? -1 : 1) * s]); tr(l, "rot").setValue(ang);
  if (o.cor && o.cor != "#FFFFFF") pinta(l, o.cor);
  if (SETA_ALFA === false) app.run("layer.setBlendMode", { layers: [l.name], mode: "Screen" });
  app.run("layer.enableTimeRemap", { layer: l.name });
  // o desenho original leva ~1,7 s: tocamos 3,5x mais rápido e seguramos o último quadro
  l.property("ADBE Time Remapping").expression = "Math.min(" + (SETA_IT.duration - 0.05).toFixed(3) + ", Math.max(0,time-" + t + ")*3.5)";
  tr(l, "op").expression = corta(t, b);
  l.inPoint = Math.max(0, t); l.outPoint = Math.min(FIM, b + TDUR + 0.02);
  ENTRADAS.push(t);
  return l;
}
var SETA_ALFA = true;
// símbolo pintado do Box (! ou aspas), branco sobre preto: Screen + tinta na cor
var SIMB = {};
function simbolo(g, nomeArq, cx, cy, d, cor, t, b, o) {
  o = o || {};
  if (!SIMB[nomeArq]) SIMB[nomeArq] = app.project.importFile(new ImportOptions(new File(PASTA + "../assets_box/OV/Simbolos/" + nomeArq)));
  var it = SIMB[nomeArq], l = comp.layers.add(it); prender(l); filho(l, g);
  var e = d / it.width * 100; tr(l, "pos").setValue([cx, cy]);
  tr(l, "esc").expression = "var q=Math.min(3,Math.max(0,time-" + t + ")/0.4); var m=1-Math.exp(-6*q)*Math.cos(10*q); var s=" + e.toFixed(2) + "*(0.5+0.5*m); [s,s]";
  tr(l, "rot").setValue(o.rot || 0);
  var tn = ef(l, "ADBE Tint");
  if (o.claro) { tn.property(1).setValue([1, 1, 1]); tn.property(2).setValue(hex(cor)); app.run("layer.setBlendMode", { layers: [l.name], mode: "Multiply" }); }
  else { tn.property(1).setValue([0, 0, 0]); tn.property(2).setValue(hex(cor)); app.run("layer.setBlendMode", { layers: [l.name], mode: "Screen" }); }
  app.run("layer.enableTimeRemap", { layer: l.name });
  l.property("ADBE Time Remapping").expression = "Math.max(0,time-" + t + ") % " + (it.duration - 0.1).toFixed(2);
  tr(l, "op").expression = corta(t, b);
  l.inPoint = Math.max(0, t); l.outPoint = Math.min(FIM, b + TDUR + 0.02);
  ENTRADAS.push(t);
  return l;
}
// overlay de vídeo em tela cheia (light leak, film burn, grunge), em Screen
var OVI = {};
function overlay(rel, t, dur, opac, o) {
  o = o || {};
  if (!OVI[rel]) OVI[rel] = app.project.importFile(new ImportOptions(new File(PASTA + "../assets_box/" + rel)));
  var it = OVI[rel], l = comp.layers.add(it); prender(l);
  var s = Math.max(W1 / it.width, H1 / it.height) * 100 * (o.zoom || 1.02);
  tr(l, "pos").setValue([540, 960]); tr(l, "esc").setValue([s, s]); if (o.rot) tr(l, "rot").setValue(o.rot);
  app.run("layer.setBlendMode", { layers: [l.name], mode: o.modo || "Screen" });
  l.startTime = t - (o.ini || 0);
  if (o.loop) { app.run("layer.enableTimeRemap", { layer: l.name }); l.property("ADBE Time Remapping").expression = "(time-" + t + ") % " + (it.duration - 0.1).toFixed(2); l.startTime = 0; }
  tr(l, "op").expression = "var q=time-" + t + "; " + opac + "*Math.min(1,Math.max(0,q/" + (o.fadeIn || 0.08) + "))*Math.min(1,Math.max(0,(" + dur + "-q)/" + (o.fadeOut || 0.15) + "))";
  l.inPoint = Math.max(0, t); l.outPoint = Math.min(FIM, t + dur);
  return l;
}

// ===== câmera viva (estilo Backstage): borrão direcional + giro e zoom de câmera em cada troca, mais respiro contínuo =====
function camadaAjuste(nomeBase, a, b) { var n = nome(nomeBase); app.run("layer.newAdjustment", { name: n }); var l = comp.layer(n); l.inPoint = Math.max(0, a); l.outPoint = Math.min(FIM, b); return l; }
function propPorNome(fx, alvo) { for (var i = 1; i <= fx.numProperties; i++) if (fx.property(i).name == alvo) return fx.property(i); return null; }
function camerasTransicao() {
  // borrão de entrada de 2-3 quadros em cada corte (zoom blur), como no Backstage
  for (var i = 0; i < CORTES.length; i++) {
    var a = CORTES[i], l = camadaAjuste("entrada", a, a + 0.16);
    var rb = l.property("ADBE Effect Parade").addProperty("CC Radial Fast Blur");
    rb.property(1).setValue([540, 960]);
    rb.property(2).expression = "var q=Math.max(0,time-" + a + "); 48*Math.max(0,1-q/0.14)";
  }
  // respiro de câmera o vídeo todo (bem sutil)
  var r = camadaAjuste("respiro", 0, FIM);
  var t2 = r.property("ADBE Effect Parade").addProperty("Transform");
  propPorNome(t2, "Anchor Point").setValue([540, 960]); propPorNome(t2, "Position").expression = "[540 + 6*Math.sin(time*0.7), 960 + 5*Math.sin(time*0.53+1)]";
  propPorNome(t2, "Rotation").expression = "0.5*Math.sin(time*0.45)";
  propPorNome(t2, "Uniform Scale").setValue(true); propPorNome(t2, "Scale Height").setValue(102);
}
// lente 3D no vídeo inteiro (aberração cromática radial, mais forte nas bordas) — o mesmo look do RGB Split radial do FilmCraft
function lenteRGB(k) {
  var l = camadaAjuste("lenteRGB", 0, FIM);
  var fx = l.property("ADBE Effect Parade").addProperty("VR Chromatic Aberrations");
  propPorNome(fx, "Aberration (Red)").setValue(k || 6); propPorNome(fx, "Aberration (Blue)").setValue(-(k || 6));
  var fo = propPorNome(fx, "Falloff Distance"); if (fo) fo.setValue(55);
  return l;
}
