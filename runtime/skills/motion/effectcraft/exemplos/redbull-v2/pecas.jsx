// ---------------- peças deste vídeo ----------------
// DIMS (largura e altura de cada imagem) vem de dims.jsx, gerado pelo dims.py
function pilula(g, T, txt, cx, cy, w, h, cor, corTxt, t, b, o) {
  o = o || {};
  var e = nulo(0, 0); filho(e, g); tr(e, "pos").setValue([cx, cy]);
  var r = forma("rect", w, h, cor, { nome: "pilula", raio: h / 2 }); filho(r, e); tr(r, "pos").setValue([0, 0]);
  var l = texto(txt, { size: o.size || h * 0.5, style: "Bold", cor: corTxt, tracking: 0 }); filho(l, e); tr(l, "pos").setValue([o.dx || 0, 0]);
  tr(e, "esc").expression = "var s=100*(0.5+0.5*" + expo(t, 0.45) + ")" + (o.pulsa ? "*(1+0.035*Math.sin(Math.max(0,time-" + (t + 0.5) + ")*6))" : "") + "; [s,s]";
  tr(e, "rot").expression = (o.rot || 0) + "-10*(1-" + expo(t, 0.6) + ")";
  var op = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.08))*" + fade(o.sai || b);
  tr(r, "op").expression = op; tr(l, "op").expression = op;
  var fimP = (o.sai || b) + 0.3; vida(e, t, fimP); vida(r, t, fimP); vida(l, t, fimP);
  ENTRADAS.push(t);
  return e;
}
function carimbo(g, txt, cx, cy, t, b, w) {
  var e = nulo(0, 0); filho(e, g); tr(e, "pos").setValue([cx, cy]);
  var vermelho = "#E5483A";
  var aro = forma("rect", w || 620, 150, vermelho, { nome: "aro", stroke: vermelho, strokeWidth: 12, raio: 18 }); filho(aro, e); tr(aro, "pos").setValue([0, 0]);
  var l = texto(txt, { size: 96, style: "Bold", cor: vermelho, tracking: 30 }); filho(l, e); tr(l, "pos").setValue([0, 6]);
  tr(e, "rot").setValue(-10);
  tr(e, "esc").expression = "var p=Math.min(1,Math.max(0,(time-" + t + ")/0.16)); p=p*p; var s=170-70*p; [s,s]";
  var op = "(time<" + t + " ? 0 : 100)*" + fade(b);
  tr(aro, "op").expression = op; tr(l, "op").expression = op;
  vida(e, t, b + 0.3); vida(aro, t, b + 0.3); vida(l, t, b + 0.3);
  GLITCHES.push(t);
  return e;
}
// logo do Nubank (PNG), grande e com mola; o.glitch faz piscar de tempos em tempos (o nome em risco)
function logoNu(g, arq, cx, cy, larg, t, b, o) {
  o = o || {};
  var l = imagem(arq); filho(l, g); var e = larg / DIMS[arq][0] * 100;
  tr(l, "pos").setValue([cx, cy]);
  tr(l, "esc").expression = "var s=" + e.toFixed(3) + "*(0.6+0.4*" + expo(t, 0.5) + ")" + (o.pulsa ? "*(1+0.03*Math.sin(Math.max(0,time-" + (t + 0.4) + ")*5))" : "") + "; [s,s]";
  var op = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.1))*" + fade(o.sai || b);
  if (o.glitch) {
    tr(l, "op").expression = hsh() + "var k=Math.floor(time*24), v=1; if (time>" + o.glitch + " && h(k)<0.28) v=0.15; " + op + "*v";
    tr(l, "pos").expression = hsh() + "var k=Math.floor(time*24); value + ((time>" + o.glitch + " && h(k+7)<0.25) ? [(h(k+1)-0.5)*60, 0] : [0,0])";
    GLITCHES.push(o.glitch);
  } else tr(l, "op").expression = op;
  vida(l, t, (o.sai || b) + 0.3);
  ENTRADAS.push(t);
  return l;
}
// crédito pequeno embaixo da foto
function credito(g, T, txt, cx, cy, t, b) {
  var l = texto(txt, { size: 30, style: "Medium", cor: T.tinta, tracking: 0 }); filho(l, g); tr(l, "pos").setValue([cx, cy]);
  tr(l, "op").expression = "65*Math.min(1,Math.max(0,(time-" + (t + 0.3) + ")/0.2))*" + fade(b);
  vida(l, t, b + 0.3);
}
function foto(g, T, arq, cx, cy, w, h, t, b, o) { return cartao(g, T, arq, DIMS[arq][0], DIMS[arq][1], cx, cy, w, h, t, b, o); }
// risco vermelho que passa por cima de uma palavra (cresce da esquerda pra direita)
function risco(g, cx, cy, w, t, b) {
  var r = forma("rect", w, 14, "#E5483A", { nome: "risco", raio: 7 }); filho(r, g);
  tr(r, "anc").setValue([-w / 2, 0]); tr(r, "pos").setValue([cx - w / 2, cy]);
  tr(r, "esc").expression = "[100*" + expo(t, 0.35) + ", 100]";
  tr(r, "op").expression = "(time<" + t + " ? 0 : 100)*" + fade(b);
  vida(r, t, b + 0.3); GLITCHES.push(t);
}


// imagem com mola simples (peça gerada: prontuário, dossiê, transcrição, marca)
function peca(g, arq, cx, cy, larg, t, b, o) {
  o = o || {};
  var l = imagem(arq); filho(l, g); var e = larg / DIMS[arq][0] * 100;
  tr(l, "pos").setValue([cx, cy]);
  var de = o.de || [0, 160];
  tr(l, "pos").expression = "value + [" + de[0] + "*(1-" + expo(t, 0.5) + "), " + de[1] + "*(1-" + expo(t, 0.5) + ")]";
  tr(l, "esc").expression = "var p=Math.min(1,Math.max(0,(time-" + t + ")/0.5)); var m=1-Math.exp(-6*p)*Math.cos(9*p); var s=" + e.toFixed(3) + "*(0.6+0.4*m)" + (o.pulsa ? "*(1+0.03*Math.sin(Math.max(0,time-" + (t + 0.5) + ")*5))" : "") + "; [s,s]";
  tr(l, "rot").expression = (o.rot || 0) + " - 12*(1-" + expo(t, 0.6) + ")";
  var op = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.1))*" + fade(o.sai || b);
  tr(l, "op").expression = op;
  vida(l, t, (o.sai || b) + 0.3); ENTRADAS.push(t);
  return l;
}
// balão de fala do cliente (a mesma história contada de novo)
function balao(g, T, txt, cx, cy, t, b, o) {
  o = o || {};
  var e = nulo(0, 0); filho(e, g); tr(e, "pos").setValue([cx, cy]);
  var l = texto(txt, { size: o.size || 44, style: "Semibold", cor: o.corTxt || T.tinta, tracking: 0 });
  var w = l.largura + 80, h = (o.size || 44) * 2.1;
  var r = forma("rect", w, h, o.cor || T.cartaoBorda, { nome: "balao", raio: h / 2 }); filho(r, e); tr(r, "pos").setValue([0, 0]);
  var bico = forma("rect", 34, 34, o.cor || T.cartaoBorda, { nome: "bico", raio: 6 }); filho(bico, e); tr(bico, "pos").setValue([-w / 2 + 70, h / 2 - 6]); tr(bico, "rot").setValue(45);
  filho(l, e); tr(l, "pos").setValue([0, 0]); r.moveAfter(l); bico.moveAfter(r);
  tr(e, "esc").expression = "var p=Math.min(1,Math.max(0,(time-" + t + ")/0.45)); var m=1-Math.exp(-6*p)*Math.cos(9*p); var s=100*(0.5+0.5*m); [s,s]";
  tr(e, "rot").expression = (o.rot || 0) + "";
  var op = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.08))*" + fade(o.sai || b);
  tr(r, "op").expression = op; tr(bico, "op").expression = op; tr(l, "op").expression = op;
  var fimB = (o.sai || b) + 0.3; vida(e, t, fimB); vida(r, t, fimB); vida(bico, t, fimB); vida(l, t, fimB);
  ENTRADAS.push(t);
  return e;
}
