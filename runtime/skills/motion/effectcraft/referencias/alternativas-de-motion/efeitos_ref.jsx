// Alternativas de motion aprendidas na referência Dfdc4fRSg9O (08/11/2026). Elementos próprios, só formas e texto genéricos.
#include "/Users/leonamalves/.claude/skills/motion-effectcraft/lib/base.jsx"
W1 = 1080; H1 = 1920; FIM = 3.4;
var ROSA = "#E8553A", VERM = "#E11D2A", INK = "#17171A", BRANCO = "#FAFAFA", CINZA = "#9A9AA2";
function nova(nm) { var c = app.project.items.addComp(nm, W1, H1, 1, FIM, 30); c.openInViewer && c.openInViewer(); comp = c; return c; }
function fundo(cor) { var s = comp.layers.addSolid(cor, "fundo", W1, H1, 1); s.moveToEnd(); return s; }
function achaBlur(l) { var fx = l.property("ADBE Effect Parade"); for (var q = 1; q <= fx.numProperties; q++) if (fx.property(q).matchName == "ADBE Gaussian Blur 2") return fx.property(q); return fx.addProperty("ADBE Gaussian Blur 2"); }
function ease(prop, inf) { suaviza(prop, inf); }
function posiciona(l, x, y) { tr(l, "pos").setValue([x, y]); }
function sombra(l, d, soft, op) { try { var s = l.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow"); s.property(1).setValue([0, 0, 0]); s.property(2).setValue(op || 70); s.property(3).setValue(90); s.property(4).setValue(d || 26); s.property(5).setValue(soft || 60); } catch (e) { writeLn("sombra: " + e); } }
function cartao(cx, cy, w, h) { var c = forma("rect", w, h, "#202024", { raio: 40, nome: "cartao" }); posiciona(c, cx, cy); sombra(c, 30, 70, 55); return c; }
function pilula(txt, cx, cy) {
  var p = forma("rect", 190, 54, "#111114", { raio: 100, nome: "pil" }); posiciona(p, cx, cy);
  var d = forma("ellipse", 16, 16, VERM, { nome: "pd" }); posiciona(d, cx - 52, cy);
  var t = texto(txt, { size: 28, style: "Semibold", cor: BRANCO, nome: "pt" }); posiciona(t, cx + 14, cy);
  return [p, d, t];
}
// ---------- A: estouro branco da cena cheia -> cartão de celular que nasce desfocado ----------
function A() {
  nova("A_estouro_cartao"); fundo([0.98, 0.98, 0.98]);
  // cena cheia (escura quente) que desfoca e estoura para branco
  var v = comp.layers.addSolid([0.30, 0.22, 0.18], "cheia", W1, H1, 1);
  var vv = forma("ellipse", 420, 520, "#0f0e10", { nome: "sujeito" }); posiciona(vv, 540, 1080);
  var bl1 = borra(v, [[0.60, 0], [0.80, 46], [0.95, 70]]); var bl2 = borra(vv, [[0.60, 0], [0.80, 46], [0.95, 70]]);
  var br = comp.layers.addSolid([1, 1, 1], "estouro", W1, H1, 1);
  K(tr(br, "op"), [[0.55, 0], [0.85, 70], [0.97, 100]], 70);
  vida(v, 0, 0.97); vida(vv, 0, 0.97); br.inPoint = 0.5; br.outPoint = 1.0;
  var t0 = 0.95;
  var logo = texto("Marca", { size: 64, style: "Semibold", cor: INK, nome: "logo" }); posiciona(logo, 540, 330);
  var cart = cartao(540, 1000, 560, 1000);
  var conteudo = forma("rect", 480, 800, "#2a2a30", { raio: 28, nome: "conteudo" }); posiciona(conteudo, 540, 980);
  var pil = pilula("Editado", 540, 1440);
  var g = [logo, cart, conteudo].concat(pil);
  for (var i = 0; i < g.length; i++) {
    var l = g[i]; vida(l, t0, FIM);
    K(tr(l, "op"), [[t0, 0], [t0 + 0.12, 100]], 55);
    borra(l, [[t0, 38], [t0 + 0.34, 0]]);
  }
  // o cartão cresce de 86% a 100% com mola leve e sobe 24 px; o conteúdo vai junto
  var nuc = nulo(540, 1000); for (i = 0; i < g.length; i++) { if (g[i] !== logo) { g[i].parent = nuc; } }
  nuc.threeDLayer = false;
  mola(tr(nuc, "esc"), t0, [86, 86], [100, 100], { z: 0.78, w: 17 });
  mola(tr(nuc, "pos"), t0, [540, 1030], [540, 1000], { z: 0.78, w: 17 });
}
// ---------- C: texto fantasma (cinza pequeno -> vermelho) com número que sai borrado esticado ----------
function C() {
  nova("C_texto_fantasma"); fundo([0.98, 0.98, 0.98]);
  var n = texto("+30", { size: 330, style: "Bold", font: "SF Pro Display", cor: VERM, nome: "num", tracking: -40 }); posiciona(n, 540, 880);
  var lab = texto("marcas han", { size: 34, style: "Medium", cor: CINZA, nome: "lab" }); posiciona(lab, 540, 1090);
  var fr = texto("confiado en mí", { size: 52, style: "Semibold", cor: VERM, nome: "fr" }); posiciona(fr, 540, 1160);
  // entrada: sobe 40 px e desfoca 30 -> 0 em 0,35 s; o rótulo cinza chega 0,12 s antes; a frase entra 0,25 s depois
  var ent = [[n, 0.2], [lab, 0.45], [fr, 0.75]];
  for (var i = 0; i < ent.length; i++) { var l = ent[i][0], t = ent[i][1]; var y = tr(l, "pos").value[1]; K(tr(l, "pos"), [[t, [540, y + 40]], [t + 0.38, [540, y]]], 70); K(tr(l, "op"), [[t, 0], [t + 0.2, 100]], 50); borra(l, [[t, 30], [t + 0.36, 0]]); }
  // saída: borrão forte + esticada horizontal 100 -> 118% + apaga em 0,4 s (número 0,08 s depois do resto)
  var sai_ = [[n, 2.2], [lab, 2.14], [fr, 2.14]];
  for (i = 0; i < sai_.length; i++) {
    l = sai_[i][0]; t = sai_[i][1];
    K(tr(l, "esc"), [[t, [100, 100]], [t + 0.4, [118, 96]]], 70);
    K(tr(l, "op"), [[t, 100], [t + 0.4, 0]], 70);
    var b = achaBlur(l);
    b.property(1).setValueAtTime(t, 0); b.property(1).setValueAtTime(t + 0.4, 34);
  }
  // segunda frase: mesmo padrão, depois da saída
  var l2 = texto("de edición", { size: 58, style: "Semibold", cor: VERM, nome: "f2" }); posiciona(l2, 540, 1000);
  var lab2 = texto("en mi criterio", { size: 34, style: "Medium", cor: CINZA, nome: "lab2" }); posiciona(lab2, 540, 930);
  var e2 = [[lab2, 2.65], [l2, 2.8]];
  for (i = 0; i < e2.length; i++) { l = e2[i][0]; t = e2[i][1]; y = tr(l, "pos").value[1]; vida(l, t, FIM); K(tr(l, "pos"), [[t, [540, y + 40]], [t + 0.38, [540, y]]], 70); K(tr(l, "op"), [[t, 0], [t + 0.2, 100]], 50); borra(l, [[t, 30], [t + 0.36, 0]]); }
  vida(n, 0, 2.7); vida(lab, 0, 2.7); vida(fr, 0, 2.7);
}
// ---------- D: dois ícones ligados por linha vermelha; o grupo escorrega e some borrado ----------
function icone(cx, cy, rot) {
  var b = forma("rect", 170, 170, INK, { raio: 38, nome: "ic" }); posiciona(b, cx, cy); sombra(b, 14, 30, 45);
  var a = forma("rect", 90, 14, BRANCO, { raio: 100, nome: "ia" }); posiciona(a, cx, cy); tr(a, "rot").setValue(rot);
  var c = forma("rect", 90, 14, BRANCO, { raio: 100, nome: "ib" }); posiciona(c, cx, cy); tr(c, "rot").setValue(-rot);
  var ch = forma("rect", 128, 36, INK, { raio: 100, nome: "ch" }); posiciona(ch, cx, cy + 128);
  return [b, a, c, ch];
}
function D() {
  nova("D_icones_ligados"); fundo([0.98, 0.98, 0.98]);
  var xa = 330, xb = 750, y = 960;
  var A_ = icone(xa, y, 35), B_ = icone(xb, y, 0);
  var lin = forma("rect", 420 - 170, 8, VERM, { nome: "linha" }); posiciona(lin, (xa + xb) / 2, y); tr(lin, "anc").setValue([(420 - 170) / 2 * 1, 4]);
  tr(lin, "pos").setValue([xa + 85, y]); tr(lin, "anc").setValue([0, 4]); // âncora na ponta esquerda
  var tit = texto("y comunicación", { size: 36, style: "Medium", cor: CINZA, nome: "t1" }); posiciona(tit, 540, 760);
  var tit2 = texto("audiovisual", { size: 62, style: "Bold", cor: VERM, nome: "t2" }); posiciona(tit2, 540, 840);
  var gr = nulo(0, 0);
  var todos = A_.concat(B_).concat([lin, tit, tit2]); for (var i = 0; i < todos.length; i++) todos[i].parent = gr;
  tr(gr, "pos").setValue([0, 0]);
  // A pop (t=0.2): 55->100 com mola 0.5 + desfoque 24->0 em 0,3 s
  for (i = 0; i < A_.length; i++) { vida(A_[i], 0.2, FIM); K(tr(A_[i], "op"), [[0.2, 0], [0.3, 100]], 50); borra(A_[i], [[0.2, 24], [0.5, 0]]); }
  var cA = [xa, y]; var sc = nulo(xa, y); // pop em torno do centro: escala o próprio ícone pela âncora padrão (centro da forma)
  for (i = 0; i < A_.length; i++) mola(tr(A_[i], "esc"), 0.2, [55, 55], [100, 100], { z: 0.5, w: 15 });
  // B pop em t=1.2; linha desenha 1.35 -> 1.75 (escala x 0 -> 100, ease in-out)
  for (i = 0; i < B_.length; i++) { vida(B_[i], 1.2, FIM); K(tr(B_[i], "op"), [[1.2, 0], [1.3, 100]], 50); borra(B_[i], [[1.2, 24], [1.5, 0]]); mola(tr(B_[i], "esc"), 1.2, [55, 55], [100, 100], { z: 0.5, w: 15 }); }
  vida(lin, 1.35, FIM); K(tr(lin, "esc"), [[1.35, [0, 100]], [1.8, [100, 100]]], 80);
  // texto de cima: fantasma cinza em 0,6; troca por "audiovisual" vermelho em 1,5
  vida(tit, 0.6, FIM); K(tr(tit, "op"), [[0.6, 0], [0.9, 100]], 50); borra(tit, [[0.6, 16], [0.9, 0]]);
  vida(tit2, 1.5, FIM); K(tr(tit2, "op"), [[1.5, 0], [1.75, 100]], 50); borra(tit2, [[1.5, 22], [1.85, 0]]);
  // o grupo todo escorrega 560 px para a esquerda e some borrado entre 2,5 e 3,0 s (ease in-out forte)
  K(tr(gr, "pos"), [[2.5, [0, 0]], [3.0, [-560, 0]]], 88);
  for (i = 0; i < todos.length; i++) { var b = achaBlur(todos[i]); if (b) { b.property(1).setValueAtTime(2.5, 0); b.property(1).setValueAtTime(3.0, 30); } K(tr(todos[i], "op"), [[2.55, 100], [3.0, 0]], 60); }
}
// ---------- E: cartão de perfil que entra desfocado e conta seguidores rolando ----------
function E() {
  nova("E_perfil_contador"); fundo([0.98, 0.98, 0.98]);
  var cx = 540, cy = 960;
  var av = forma("ellipse", 120, 120, VERM, { nome: "av" }); posiciona(av, 270, cy);
  var cab = forma("ellipse", 44, 44, BRANCO, { nome: "cab" }); posiciona(cab, 270, cy - 12);
  var omb = forma("ellipse", 80, 50, BRANCO, { nome: "omb" }); posiciona(omb, 270, cy + 34);
  var nm = texto("Tu negocio", { size: 40, style: "Semibold", cor: INK, nome: "nm" }); tr(nm, "anc").setValue([0, tr(nm, "anc").value[1]]); posiciona(nm, 360, cy - 36);
  var sg = texto("10k", { size: 44, style: "Bold", cor: INK, nome: "sg" }); posiciona(sg, 640, cy + 20);
  var sgl = texto("seguidores", { size: 26, style: "Medium", cor: CINZA, nome: "sgl" }); posiciona(sgl, 640, cy + 62);
  var st = texto("45", { size: 44, style: "Bold", cor: INK, nome: "st" }); posiciona(st, 430, cy + 20);
  var stl = texto("posts", { size: 26, style: "Medium", cor: CINZA, nome: "stl" }); posiciona(stl, 430, cy + 62);
  var b1 = forma("rect", 330, 64, "#2AA3F0", { raio: 12, nome: "b1" }); posiciona(b1, 395, cy + 150);
  var b2 = forma("rect", 330, 64, "#8D8D93", { raio: 12, nome: "b2" }); posiciona(b2, 745, cy + 150);
  var tl = texto("pero la verdad es", { size: 34, style: "Medium", cor: CINZA, nome: "tl" }); posiciona(tl, 540, cy - 190);
  var gr = [av, cab, omb, nm, sg, sgl, st, stl, b1, b2];
  var nuc = nulo(540, cy);
  for (var i = 0; i < gr.length; i++) { vida(gr[i], 0.4, FIM); gr[i].parent = nuc; K(tr(gr[i], "op"), [[0.4, 0], [0.55, 100]], 50); borra(gr[i], [[0.4, 36], [0.75, 0]]); }
  mola(tr(nuc, "esc"), 0.4, [92, 92], [100, 100], { z: 0.85, w: 15 });
  vida(tl, 0.8, FIM); K(tr(tl, "op"), [[0.8, 0], [1.0, 100]], 50); borra(tl, [[0.8, 18], [1.1, 0]]);
  // contador: 10k -> 50k em 1,8 s, ease out cúbico; expressão no texto
  sg.property("ADBE Text Properties").property("ADBE Text Document").expression =
    "var p=Math.min(1,Math.max(0,(time-0.6)/1.8)); p=1-Math.pow(1-p,3); Math.round(10+40*p)+'k'";
}
// ---------- F: título empilhado; a 2ª linha fica ATRÁS da cabeça da pessoa ----------
function F() {
  nova("F_titulo_atras_da_pessoa"); fundo([0.78, 0.62, 0.48]);
  var l2 = texto("EDICIÓN", { size: 190, style: "Bold", cor: ROSA, nome: "l2", tracking: -45 }); posiciona(l2, 540, 560);
  var corpo = forma("rect", 760, 900, "#16120f", { raio: 260, nome: "corpo" }); posiciona(corpo, 540, 1560);
  var cabeca = forma("ellipse", 330, 420, "#8a5a3d", { nome: "cabeca" }); posiciona(cabeca, 540, 640);
  var l1 = texto("ESTILO", { size: 190, style: "Bold", cor: BRANCO, nome: "l1", tracking: -45 }); posiciona(l1, 540, 400);
  var estr = forma("star", 120, 120, ROSA, { nome: "estr" }); posiciona(estr, 900, 410);
  var ls = [[l1, 0.3, 400], [l2, 0.62, 560]];
  for (var i = 0; i < ls.length; i++) { var l = ls[i][0], t = ls[i][1], y = ls[i][2]; vida(l, t, FIM);
    K(tr(l, "op"), [[t, 0], [t + 0.07, 100]], 40);
    mola(tr(l, "esc"), t, [84, 84], [100, 100], { z: 0.62, w: 17 });
    mola(tr(l, "pos"), t, [540, y + 30], [540, y], { z: 0.7, w: 16 });
    borra(l, [[t, 8], [t + 0.12, 0]]);
    K(tr(l, "op"), [[2.6, 100], [3.1, 0]], 60); }
  vida(estr, 1.2, FIM); mola(tr(estr, "esc"), 1.2, [0, 0], [100, 100], { z: 0.5, w: 14 });
  tr(estr, "rot").expression = "time*90"; // gira sem parar, 90 graus por segundo
  K(tr(estr, "op"), [[2.6, 100], [3.1, 0]], 60);
}
// ---------- G: palavra gigante que estala sobre a pessoa + legenda de uma palavra trocando ----------
function G() {
  nova("G_palavra_estalo"); fundo([0.40, 0.30, 0.22]);
  var corpo = forma("rect", 800, 1000, "#13100e", { raio: 280, nome: "corpo" }); posiciona(corpo, 540, 1500);
  var cab = forma("ellipse", 330, 420, "#8a5a3d", { nome: "cab" }); posiciona(cab, 540, 800);
  var big = texto("CLAUDE", { size: 250, style: "Bold", cor: ROSA, nome: "big", tracking: -45 }); posiciona(big, 540, 1330);
  vida(big, 0.5, FIM);
  K(tr(big, "esc"), [[0.5, [106, 106]], [0.6, [100, 100]]], 70); K(tr(big, "op"), [[0.5, 100], [2.8, 100], [3.0, 0]], 40);
  borra(big, [[0.5, 6], [0.6, 0]]);
  var pals = ["code", "para", "crear", "este", "estilo"]; // legenda de uma palavra, corte seco a cada 0,3 s
  for (var i = 0; i < pals.length; i++) { var w = texto(pals[i], { size: 40, style: "Bold", cor: BRANCO, nome: "w" + i, tracking: 0 }); posiciona(w, 540, 1330); vida(w, 0.5 + i * 0.3, 0.5 + (i + 1) * 0.3); }
}
A(); C(); D(); E(); F(); G();
app.project.save(new File("/tmp/ref-dfdc4-teste.ecproj"));
