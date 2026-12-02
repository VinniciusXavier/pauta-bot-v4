// Tutoriais "Apple style" e "SaaS" (27/10/2026) reproduzidos por script. Conferência só por folha.py.
var W = 1080, H = 1920, FPS = 60;
function tr(l, n) { return l.property("ADBE Transform Group").property({ pos: "ADBE Position", esc: "ADBE Scale", op: "ADBE Opacity" }[n]); }
function ease(prop, k, inIn, outIn) { // influência de entrada/saída (graph editor "puxado para a esquerda" = saída curta, chegada longa)
  var n = (prop.value instanceof Array) ? prop.value.length : 1, a = [], b = [];
  for (var d = 0; d < n; d++) { a.push(new KeyframeEase(0, inIn)); b.push(new KeyframeEase(0, outIn)); }
  try { prop.setTemporalEaseAtKey(k, a, b); } catch (e) { prop.setTemporalEaseAtKey(k, [a[0]], [b[0]]); }
}
function txt(comp, s, size, cor, style) {
  var nm = "t" + Math.floor(Math.random() * 1e6);
  app.run("layer.newText", { text: s, name: nm, size: size, fill: cor, font: "SF Pro Display", style: style || "Medium", position: [W / 2, H / 2], tracking: -20 });
  var l = comp.layer(nm); var r = l.sourceRectAtTime(0, false);
  l.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
  tr(l, "pos").setValue([W / 2, H / 2]); return l;
}
// expressão de "inertial bounce" (a dos comentários dos dois vídeos é desta família)
var BOUNCE = "amp=.06;freq=2.6;decay=7;n=0;if(numKeys>0){n=nearestKey(time).index;if(key(n).time>time)n--;}\n" +
  "t=(n==0)?0:time-key(n).time;\nif(n>0&&t<1.2){v=velocityAtTime(key(n).time-thisComp.frameDuration/10);value+v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t);}else value";

// 1. Apple: Animate Text ▸ Position + Expression Selector com quique por letra
var c1 = app.project.items.addComp("Bounce", W, H, 1, 3, FPS); c1.openInViewer && c1.openInViewer();
c1.bgColor = [1, 1, 1];
var t1 = txt(c1, "Apple Style", 150, "#000000", "Semibold");
var an = t1.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
var ap = an.property("ADBE Text Animator Properties").addProperty("ADBE Text Position 3D");
try { ap.setValue([0, -260, 0]); } catch (e) { ap.setValue([0, -260]); }
sel.property("amount").expression =
  "delay=.045;dur=.22;freq=2.2;decay=6;t=time-inPoint-(textIndex-1)*delay;\n" +
  "if(t<0){100}else if(t<dur){100*(1-t/dur)}else{a=-100/dur;w=freq*Math.PI*2;a*Math.sin((t-dur)*w)/Math.exp(decay*(t-dur))/w}";
t1.motionBlur = true;

// 2. SaaS: fundo em degradê = 3 formas (escuro, médio, branco) + camada de ajuste com Gaussian Blur alto
var c2 = app.project.items.addComp("Gradiente", W, H, 1, 3, FPS); c2.openInViewer && c2.openInViewer();
var cores = [["#0B1E5B", 0], ["#3D6BFF", 520], ["#FFFFFF", 1040]];
for (var i = 0; i < cores.length; i++) {
  app.run("layer.newShape", { kind: "ellipse", name: "f" + i, size: [2200, 1500], fill: cores[i][0], position: [W / 2 + (i - 1) * 180, 300 + cores[i][1]] });
}
var aj = c2.layers.addSolid([1, 1, 1], "Ajuste", W, H, 1); aj.adjustmentLayer = true;
var gb = aj.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); gb.property(1).setValue(260);
try { gb.property("ADBE Gaussian Blur 2-0003").setValue(1); } catch (e) {} // repeat edge pixels, se existir
var bg2 = c2.layers.addSolid([0.04, 0.12, 0.36], "Base", W, H, 1); bg2.moveToEnd();

// 3. SaaS: palavra por palavra, 5 quadros, ease "puxado para a esquerda", bounce, escalonado, motion blur
var c3 = app.project.items.addComp("Palavras", W, H, 1, 3, FPS); c3.openInViewer && c3.openInViewer();
c3.bgColor = [1, 1, 1];
var pal = ["Made", "by", "Leonam"], xs = [], tot = 0, ls = [];
for (var i = 0; i < pal.length; i++) { var l = txt(c3, pal[i], 130, "#0B0B0F", "Medium"); ls.push(l); xs.push(l.sourceRectAtTime(0, false).width); tot += xs[i]; }
var gap = 34, x = W / 2 - (tot + gap * (pal.length - 1)) / 2;
for (var i = 0; i < ls.length; i++) {
  var cx = x + xs[i] / 2, t0 = 0.2 + i * 0.07, P = tr(ls[i], "pos");
  P.setValueAtTime(t0, [cx, H / 2 - 220]); P.setValueAtTime(t0 + 5 / FPS * 2, [cx, H / 2]);
  ease(P, 1, 33, 8); ease(P, 2, 92, 33);
  P.expression = BOUNCE;
  var O = tr(ls[i], "op"); O.setValueAtTime(t0, 0); O.setValueAtTime(t0 + 0.08, 100);
  ls[i].motionBlur = true; x += xs[i] + gap;
}

// 4. SaaS: zoom de dentro + desfoque que some + deriva lenta que não para
var c4 = app.project.items.addComp("ZoomBlur", W, H, 1, 3, FPS); c4.openInViewer && c4.openInViewer();
c4.bgColor = [1, 1, 1];
var t4 = txt(c4, "Shipping in", 140, "#000000", "Bold");
var S = tr(t4, "esc");
S.setValueAtTime(0.2, [320, 320]); S.setValueAtTime(0.55, [104, 104]); S.setValueAtTime(2.8, [96, 96]);
ease(S, 1, 33, 6); ease(S, 2, 90, 0.1); ease(S, 3, 33, 33);
var O4 = tr(t4, "op"); O4.setValueAtTime(0.2, 0); O4.setValueAtTime(0.32, 100);
var b4 = t4.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2").property(1);
b4.setValueAtTime(0.2, 60); b4.setValueAtTime(0.55, 0); ease(b4, 1, 33, 10); ease(b4, 2, 85, 33);
t4.motionBlur = true;
