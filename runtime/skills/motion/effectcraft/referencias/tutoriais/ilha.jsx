// Tutorial "Apple Style Shape Morph" (H4khWUxFFTk), na ordem da fala:
// círculo 200×200 (roundness 100) entra por ESCALA 0→100 em 5 quadros → depois o SIZE do retângulo vira pílula em 5 quadros
// → imagem entra por escala no centro e desliza para a esquerda → textos com animator + expression selector,
// presos à pílula por track matte → anel verde (só traço) entra por escala. Tudo com o mesmo bounce e motion blur.
var W = 1080, H = 1920, FPS = 60, Q = 1 / FPS;
var comp = app.project.items.addComp("Ilha", W, H, 1, 4, FPS); comp.bgColor = [0.93, 0.93, 0.94];
comp.openInViewer && comp.openInViewer();
function tr(l, n) { return l.property("ADBE Transform Group").property({ pos: "ADBE Position", esc: "ADBE Scale", op: "ADBE Opacity", anc: "ADBE Anchor Point" }[n]); }
function ease(prop, k, i, o) { var n = (prop.value instanceof Array) ? prop.value.length : 1, a = [], b = [];
  for (var d = 0; d < n; d++) { a.push(new KeyframeEase(0, i)); b.push(new KeyframeEase(0, o)); }
  try { prop.setTemporalEaseAtKey(k, a, b); } catch (e) { prop.setTemporalEaseAtKey(k, [a[0]], [b[0]]); } }
function achar(g, mn) { for (var i = 1; i <= g.numProperties; i++) { var p = g.property(i); if (p.matchName == mn) return p;
  if (p.numProperties) { var r = achar(p, mn); if (r) return r; } } return null; }
var BOUNCE = "amp=.05;freq=2.4;decay=7;n=0;if(numKeys>0){n=nearestKey(time).index;if(key(n).time>time)n--;}\n" +
  "t=(n==0)?0:time-key(n).time;\nif(n>0&&t<1.2){v=velocityAtTime(key(n).time-thisComp.frameDuration/10);value+v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t);}else value";
// "5 quadros" do tutorial (Cmd+→ cinco vezes) é a 24/30 fps; a 60 fps dobramos para 10
var F5 = 10 * Q;
function pop(prop, t, de, para, rapidoNoFim) { // dois keyframes + easy ease + gráfico para a esquerda (ou direita) + bounce
  prop.setValueAtTime(t, de); prop.setValueAtTime(t + F5, para);
  if (rapidoNoFim) { ease(prop, 1, 33, 75); ease(prop, 2, 15, 33); } else { ease(prop, 1, 33, 8); ease(prop, 2, 90, 33); }
  prop.expression = BOUNCE; }
var Y = 360, X = W / 2;
// 1. círculo que entra por escala
app.run("layer.newShape", { kind: "rounded", name: "Ilha", size: [200, 200], fill: "#000000", position: [X, Y] });
var ilha = comp.layer("Ilha"), rect = achar(ilha.property("ADBE Root Vectors Group"), "ADBE Vector Shape - Rect");
var SZ = rect.property("ADBE Vector Rect Size"); rect.property("ADBE Vector Rect Roundness").setValue(100);
pop(tr(ilha, "esc"), 0.3, [0, 0], [100, 100]);
// 2. morph: o Size (não a escala) estica para a pílula; a fala diz "gráfico para a DIREITA" aqui
var tM = 0.3 + F5 + 0.12; pop(SZ, tM, [200, 200], [940, 200], true);
ilha.motionBlur = true;
// 3. imagem (aqui um círculo branco no lugar da foto do AirPods): escala no centro, depois desliza para a esquerda
app.run("layer.newShape", { kind: "ellipse", name: "Imagem", size: [120, 120], fill: "#FFFFFF", position: [X, Y] });
var im = comp.layer("Imagem"); var tI = tM + F5 * 0.6;
pop(tr(im, "esc"), tI, [0, 0], [100, 100]); pop(tr(im, "pos"), tI + F5 + 0.05, [X, Y], [X - 360, Y]); im.motionBlur = true;
// 4. textos: animator de posição + expression selector (letra a letra, vindo de baixo), recortados pela pílula (track matte)
function txt(s, size, cor, x, y, st, t0) { var nm = "t" + Math.floor(Math.random() * 1e6);
  app.run("layer.newText", { text: s, name: nm, size: size, fill: cor, font: "SF Pro Display", style: st, position: [x, y], tracking: -10 });
  var l = comp.layer(nm), r = l.sourceRectAtTime(0, false);
  tr(l, "anc").setValue([r.left, r.top + r.height / 2]); tr(l, "pos").setValue([x, y]);
  var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
  var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
  var ap = an.property("ADBE Text Animator Properties").addProperty("ADBE Text Position 3D");
  try { ap.setValue([0, 140, 0]); } catch (e) { ap.setValue([0, 140]); }
  sel.property("amount").expression = "delay=.02;dur=.2;freq=2.2;decay=7;t=time-" + t0.toFixed(3) + "-(textIndex-1)*delay;\n" +
    "if(t<0){100}else if(t<dur){100*Math.pow(1-t/dur,2)}else{a=-100/dur*.6;w=freq*Math.PI*2;a*Math.sin((t-dur)*w)/Math.exp(decay*(t-dur))/w}";
  app.run("layer.setTrackMatte", { layer: nm, matte: "Ilha", kind: "alpha" });
  l.motionBlur = true; return l; }
var tT = tI + F5 + 0.12;
txt("Connected", 34, "#9A9AA0", X - 280, Y - 28, "Medium", tT);
txt("Leonam AirPods", 48, "#FFFFFF", X - 280, Y + 24, "Bold", tT + 0.08); // o de baixo entra um pouco depois
// 5. anel verde: elipse sem preenchimento, traço verde, entra por escala
app.run("layer.newShape", { kind: "ellipse", name: "Anel", size: [72, 72], stroke: "#34C759", strokeWidth: 8, fillOpacity: 0, position: [X + 375, Y] });
var an = comp.layer("Anel"); pop(tr(an, "esc"), tT + 0.15, [0, 0], [100, 100]); an.motionBlur = true;
ilha.enabled = true; // usar como matte esconde a camada (como no vídeo): religar o olho
writeLn("ilha visível: " + ilha.enabled);
