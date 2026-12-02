// Camera3D Toolkit Pro (extensão paga do After Effects) refeita por script no EffectCraft.
// Cada função equivale a um botão do painel: setup, espalhar, girar/empurrar, alvo (Target / Look At / Overlap),
// foco e opacidade por distância (Focus & DOF), autofoco sem mover a câmera, tremor (Camera Shake) e mapa (Map + 3D Trace).
var PASTA = new File($.fileName).parent.fsName + "/";
var W = 1080, H = 1920, FPS = 30;
function tr(l, p) {
  var g = l.property("ADBE Transform Group");
  return g.property({ pos: "ADBE Position", anc: "ADBE Anchor Point", esc: "ADBE Scale", op: "ADBE Opacity",
    rx: "ADBE Rotate X", ry: "ADBE Rotate Y", rz: "ADBE Rotate Z" }[p]);
}
function img(comp, arq, nome) {
  var it = app.project.importFile(new ImportOptions(new File(PASTA + "img/" + arq)));
  var l = comp.layers.add(it); l.threeDLayer = true; l.name = nome || arq; return l;
}
// ---------- "Setup": nulo 3D com a câmera de um nó dentro, a D px do plano z = 0 ----------
function setup(comp, D) {
  comp.openInViewer && comp.openInViewer();
  var rig = comp.layers.addNull(); rig.threeDLayer = true; rig.name = "Rig";
  tr(rig, "anc").setValue([0, 0, 0]);                       // nulo nasce com âncora (50,50)
  tr(rig, "pos").setValue([W / 2, H / 2, 0]);
  app.run("layer.newCamera", { name: "Cam", type: "oneNode", position: [W / 2, H / 2, -D] });
  var cam = comp.layer("Cam");
  cam.parent = rig;
  tr(cam, "pos").setValue([0, 0, -D]);                      // depois de prender: posição local
  return { rig: rig, cam: cam, D: D };
}
// ---------- "Spacing": espalha em X/Y/Z por igual + aleatório + giro aleatório ----------
function espalhar(camadas, o) {
  var n = camadas.length, s = o.semente || 1;
  function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280 * 2 - 1; }  // −1..1 determinístico
  for (var i = 0; i < n; i++) {
    var k = i - (n - 1) / 2, l = camadas[i];
    var x = (o.cx || W / 2) + k * (o.x || 0) + rnd() * (o.rnd || 0);
    var y = (o.cy || H / 2) + k * (o.y || 0) + rnd() * (o.rnd || 0);
    var z = k * (o.z || 0) + rnd() * (o.rnd || 0);
    if (o.grade) { var c = i % o.grade, r = Math.floor(i / o.grade), nl = Math.ceil(n / o.grade);
      x = W / 2 + (c - (o.grade - 1) / 2) * o.x + rnd() * (o.rnd || 0);
      y = H / 2 + (r - (nl - 1) / 2) * o.y + rnd() * (o.rnd || 0);
      z = (o.zBase || 0) + rnd() * (o.rnd || 0) + i * (o.z || 0); }
    tr(l, "pos").setValue([x, y, z]);
    if (o.rot) { tr(l, "rx").setValue(rnd() * o.rot); tr(l, "ry").setValue(rnd() * o.rot); tr(l, "rz").setValue(rnd() * o.rot * 0.5); }
  }
}
// ---------- "Animation": setas de giro (45° em 2 s) e de posição (1000 px), já suaves ----------
function chaves(prop, t0, dur, de, para) {
  prop.setValueAtTime(t0, de); prop.setValueAtTime(t0 + dur, para);
  var dim = (de instanceof Array) ? 1 : 1, e = [new KeyframeEase(0, 75)];
  var k1 = prop.nearestKeyIndex(t0), k2 = prop.nearestKeyIndex(t0 + dur);
  prop.setTemporalEaseAtKey(k1, e, e); prop.setTemporalEaseAtKey(k2, e, e);
}
function girar(rig, eixo, graus, t0, dur) { var p = tr(rig, eixo); var v = p.valueAtTime(t0, false); chaves(p, t0, dur || 2, v, v + graus); }
function empurrar(rig, d, t0, dur) { var p = tr(rig, "pos"); var v = p.valueAtTime(t0, false); chaves(p, t0, dur || 2, v, [v[0] + d[0], v[1] + d[1], v[2] + d[2]]); }
// ---------- "Speed ▸ Min%": rampa de velocidade ----------
// Sem rampa: ease in-out cúbico (para em cada foto). Com o.rampa = m (0..1): a velocidade vai de m·pico (perto da foto)
// a pico (no meio do voo) e volta, sem nunca parar: v(s) = m + (1−m)·sin²(πs); posição = ∫v normalizada.
// o.lado = "in" (só desacelera ao chegar) | "out" (só arranca devagar) | omitido = os dois (dedução dos botões In/Out).
function easeExpr(o) {
  if (o.rampa == null) return "function E(p){p=Math.min(1,Math.max(0,p)); return p<0.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;}";
  var m = o.rampa, L = o.lado || "";
  var K = { "in": "(p/2+Math.sin(Math.PI*p)/(2*Math.PI))", "out": "(p/2-Math.sin(Math.PI*p)/(2*Math.PI))" }[L];
  if (K) return "function E(p){p=Math.min(1,Math.max(0,p)); var m=" + m + "; return (m*p+(1-m)*" + K + ")/((1+m)/2);}";
  return "function E(p){p=Math.min(1,Math.max(0,p)); var m=" + m + "; return (m*p+(1-m)*(p/2-Math.sin(2*Math.PI*p)/(4*Math.PI)))/((1+m)/2);}";
}
// ---------- "Target" / "Look At" / "Overlap": a câmera visita camadas em ordem ----------
// o: {t0, voo (s), pausa (s), sobrepor 0..0,9, orientar (Target=true, Look At=false)}
// Soma de deltas: cada voo carrega (alvo_i − alvo_{i−1}) com ease in-out cúbico; com sobrepor>0 os voos se cruzam e a câmera nunca para.
function alvoExpr(nomes, o, comp_) {
  var N = "['" + nomes.join("','") + "']";
  return "var N=" + N + ", T0=" + o.t0 + ", V=" + o.voo + ", PA=" + (o.pausa || 0) + ", OV=" + (o.sobrepor || 0) + ";" +
    easeExpr(o) + "var RA=" + (o.rampa != null) + ";" +
    // último voo: começa na mesma velocidade m·pico e pousa em zero: v=(1−s)²(m+αs), α=6+2m (mesma área (1+m)/2)
    "function EF(p){p=Math.min(1,Math.max(0,p)); var m=" + (o.rampa || 0) + ", a=6+2*m;" +
    " return (m*p+(a-2*m)*p*p/2+(m-2*a)*p*p*p/3+a*p*p*p*p/4)/((1+m)/2);}" +
    "function A(i){var L=thisComp.layer(N[i]); return COMP;}" +
    "var r=A(0); for(var i=1;i<N.length;i++){var s=T0+(i-1)*(V*(1-OV)+PA); var q=(time-s)/V; var e=!RA?E(q):(N.length==2?(q<=0?0:q>=1?1:(q<0.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2)):(i==N.length-1?EF(q):(i==1?1-EF(1-q):E(q)))); var a=A(i-1), b=A(i);" +
    " for(var j=0;j<r.length;j++) r[j]+= (b[j]-a[j])*e;} r";
}
function alvo(cam, nomes, o) {
  var rig = cam.rig;
  tr(rig, "pos").expression = alvoExpr(nomes, o).replace("COMP", "L.toWorld(L.anchorPoint)");
  if (o.orientar) {
    tr(rig, "rx").expression = alvoExpr(nomes, o).replace("COMP", "[L.transform.xRotation]") + "[0]";
    tr(rig, "ry").expression = alvoExpr(nomes, o).replace("COMP", "[L.transform.yRotation]") + "[0]";
    tr(rig, "rz").expression = alvoExpr(nomes, o).replace("COMP", "[L.transform.zRotation]") + "[0]";
  }
}
// ---------- "Focus & DOF": desfoque + opacidade por distância (só o que está diante da câmera aparece) ----------
function dof(cam, o) {
  var op = cam.cam.property("ADBE Camera Options Group");
  op.property("ADBE Camera Depth of Field").setValue(1);
  op.property("ADBE Camera Focus Distance").setValue(cam.D);
  op.property("ADBE Camera Aperture").setValue(o.abertura || 60);
  op.property("ADBE Camera Blur Level").setValue(o.blur || 100);
}
function opacidadePorDistancia(camadas, D, folga, queda) {
  for (var i = 0; i < camadas.length; i++)
    tr(camadas[i], "op").expression = "var c=thisComp.layer('Cam').toWorld([0,0,0]); var d=length(c, toWorld(anchorPoint));" +
      "var p=Math.min(1,Math.max(0,(d-" + (D + folga) + ")/" + queda + ")); value*(1-p*p*(3-2*p))";
}
// ---------- "Auto Focus" sem mover a câmera: a distância de foco pula de camada em camada ----------
function autofoco(cam, nomes, tempos, dur) {
  var op = cam.cam.property("ADBE Camera Options Group").property("ADBE Camera Focus Distance");
  op.expression = "var N=['" + nomes.join("','") + "'], T=[" + tempos.join(",") + "], DU=" + dur + ";" +
    "function d(i){var L=thisComp.layer(N[i]); var c=thisLayer.toWorld([0,0,0]); return length(c, L.toWorld(L.anchorPoint));}" +
    "function E(p){p=Math.min(1,Math.max(0,p)); return p<0.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;}" +
    "var f=d(0); for(var i=1;i<N.length;i++) f+= (d(i)-d(i-1))*E((time-T[i])/DU); f";
}
// ---------- "Camera Shake": wiggle na câmera (filha), sem brigar com as chaves do nulo ----------
var TREMOR = { "mao-leve": [1.5, 15, 0.3], "caminhada": [2.5, 28, 0.8], "nervoso": [7, 12, 0.5], "terremoto": [14, 45, 2] };
function tremor(cam, preset, o) {
  var p = TREMOR[preset] || preset; o = o || {};
  var dec = o.impacto != null ? "*Math.exp(-Math.max(0,time-" + o.impacto + ")*" + (o.decai || 4) + ")*(time>=" + o.impacto + "?1:0)" : "";
  tr(cam.cam, "pos").expression = "seedRandom(" + (o.semente || 7) + ",false); value+(wiggle(" + p[0] + "," + p[1] + ")-value)" + dec;
  tr(cam.cam, "rz").expression = "seedRandom(" + ((o.semente || 7) + 1) + ",false); value+(wiggle(" + p[0] + "," + p[2] + ")-value)" + dec;
}
function semTremor(cam) { tr(cam.cam, "pos").expression = ""; tr(cam.cam, "rz").expression = ""; }

// ---------- "Snap" (DEDUÇÃO): leva a câmera de frente para a camada na hora, sem animar ----------
function snap(cam, nome) {
  var L = cam.rig.containingComp.layer(nome), p = tr(L, "pos").value;   // camada sem pai: posição = mundo
  tr(cam.rig, "pos").setValue(p);
  tr(cam.rig, "rx").setValue(tr(L, "rx").value); tr(cam.rig, "ry").setValue(tr(L, "ry").value); tr(cam.rig, "rz").setValue(tr(L, "rz").value);
}
// ---------- "Match" (DEDUÇÃO): depois de espalhar no Z, cada camada é escalada por (D+z)/D e a sua posição X/Y
// é empurrada para fora do centro na mesma proporção: na câmera parada o quadro fica igual ao 2D, mas ganha paralaxe ----------
function match(camadas, D) {
  for (var i = 0; i < camadas.length; i++) {
    var l = camadas[i], p = tr(l, "pos").value, k = (D + p[2]) / D, e = tr(l, "esc").value;
    tr(l, "esc").setValue([e[0] * k, e[1] * k, e[2] * k]);
    tr(l, "pos").setValue([W / 2 + (p[0] - W / 2) * k, H / 2 + (p[1] - H / 2) * k, p[2]]);
  }
}
// ---------- "Swap" (DEDUÇÃO): no voo, o foco salta da foto que sai para a que chega no meio do caminho ----------
// (com o foco fixo em D, a foto que chega só fica nítida no fim; com swap ela já nasce nítida e a de trás desfoca)
function swapFoco(cam, nomes, o, dur) {
  var fd = cam.cam.property("ADBE Camera Options Group").property("ADBE Camera Focus Distance");
  fd.expression = "var N=['" + nomes.join("','") + "'], T0=" + o.t0 + ", V=" + o.voo + ", PA=" + (o.pausa || 0) + ", OV=" + (o.sobrepor || 0) + ", DU=" + (dur || 0.3) + ";" +
    "function d(i){var L=thisComp.layer(N[i]); return length(thisLayer.toWorld([0,0,0]), L.toWorld(L.anchorPoint));}" +
    "function S(p){p=Math.min(1,Math.max(0,p)); return p*p*(3-2*p);}" +
    "var k=0, f=0; for(var i=1;i<N.length;i++){var m=T0+(i-1)*(V*(1-OV)+PA)+V/2; if(time>=m-DU/2) k=i;}" +
    "var m=T0+(k-1)*(V*(1-OV)+PA)+V/2; var p=k?S((time-(m-DU/2))/DU):1;" +
    "k? d(k-1)+(d(k)-d(k-1))*p : d(0)";
}
// =================== testes, uma comp por técnica ===================
var cards = [];
function nove(comp) { var a = []; for (var i = 1; i <= 9; i++) a.push(img(comp, "card" + i + ".png", "Foto " + i)); return a; }
function fundo(comp) { var f = comp.layers.addSolid([0.04, 0.04, 0.05], "Fundo", W, H, 1); return f; }   // 2D: nunca mostra borda

// 1) Spacing: grade 3 × 3 + aleatório 500 + giro aleatório, câmera parada levemente girada para ver a paralaxe
var c1 = app.project.items.addComp("1 Espalhar", W, H, 1, 4, FPS); fundo(c1);
var f1 = nove(c1); for (var i = 0; i < 9; i++) tr(f1[i], "esc").setValue([45, 45, 45]);
espalhar(f1, { grade: 3, x: 330, y: 420, z: 0, rnd: 500, rot: 25, semente: 3 });
var k1 = setup(c1, 1500); girar(k1.rig, "ry", 25, 0, 4);               // seta de giro: 25° em 4 s

// 2) Target com pausa (sobrepor 0) — a câmera para de frente em cada foto
var c2 = app.project.items.addComp("2 Alvo", W, H, 1, 9, FPS); fundo(c2);
var f2 = nove(c2).slice(0, 4); for (var i = 4; i < 9; i++) c2.layer("Foto " + (i + 1)).remove();
espalhar(f2, { x: 900, y: -350, z: 1400, rnd: 300, rot: 30, semente: 5 });
var k2 = setup(c2, 1000);
alvo(k2, ["Foto 1", "Foto 2", "Foto 3", "Foto 4"], { t0: 0.5, voo: 1.6, pausa: 0.6, sobrepor: 0, orientar: true });

// 3) Overlap: os mesmos voos 45% sobrepostos — fluxo contínuo; + DOF e opacidade por distância (troca de cena)
var c3 = app.project.items.addComp("3 Sobreposto", W, H, 1, 7, FPS); fundo(c3);
var f3 = nove(c3).slice(0, 4); for (var i = 4; i < 9; i++) c3.layer("Foto " + (i + 1)).remove();
espalhar(f3, { x: 900, y: -350, z: 1400, rnd: 300, rot: 30, semente: 5 });
var k3 = setup(c3, 1000);
alvo(k3, ["Foto 1", "Foto 2", "Foto 3", "Foto 4"], { t0: 0.3, voo: 1.8, pausa: 0, sobrepor: 0.45, orientar: true });
dof(k3, { abertura: 80, blur: 100 });
opacidadePorDistancia(f3, 1000, 700, 1300);   // folga curta (250/900) deixou quadro vazio no meio do voo

// 4) Autofoco sem mover a câmera: três fotos em profundidades diferentes, o foco pula de uma para outra
var c4 = app.project.items.addComp("4 Autofoco", W, H, 1, 5, FPS); fundo(c4);
var f4 = [img(c4, "card1.png", "Perto"), img(c4, "card2.png", "Meio"), img(c4, "card3.png", "Longe")];
tr(f4[0], "pos").setValue([300, 1350, -500]); tr(f4[1], "pos").setValue([620, 900, 400]); tr(f4[2], "pos").setValue([330, 420, 1600]);
var k4 = setup(c4, 1500); dof(k4, { abertura: 120, blur: 100 });
autofoco(k4, ["Perto", "Meio", "Longe"], [0, 1.5, 3.2], 0.6);

// 5) Camera Shake: mesma cena da 2, voo + "caminhada"; e um impacto que decai
var c5 = app.project.items.addComp("5 Tremor", W, H, 1, 4, FPS); fundo(c5);
var f5 = nove(c5); for (var i = 0; i < 9; i++) tr(f5[i], "esc").setValue([45, 45, 45]);
espalhar(f5, { grade: 3, x: 330, y: 420, rnd: 200, semente: 3 });
var k5 = setup(c5, 1500); tremor(k5, "terremoto", { impacto: 1, decai: 3 });

// 6) Map + S+R + 3D Trace: nulos nos pontos do mapa, câmera visita (Look At), inclina e gira; linha que se desenha
var c6 = app.project.items.addComp("6 Mapa", W, H, 1, 9, FPS); fundo(c6);
var ME = 1.6;   // mapa ampliado: com a inclinação de 38° a borda de baixo aparecia
var mapa = img(c6, "mapa.png", "Mapa"); tr(mapa, "pos").setValue([W / 2, H / 2, 0]); tr(mapa, "esc").setValue([ME * 100, ME * 100, 100]);   // 4000×2400, centro no centro da comp
var PTS = [[700, 1700], [1500, 900], [2600, 1300], [3300, 600]], nomesM = [];
function noMapa(p) { return [W / 2 + (p[0] - 2000) * ME, H / 2 + (p[1] - 1200) * ME, 0]; }
for (var i = 0; i < PTS.length; i++) { var nl = c6.layers.addNull(); nl.threeDLayer = true; nl.name = "Ponto " + (i + 1);
  tr(nl, "anc").setValue([0, 0, 0]); tr(nl, "pos").setValue(noMapa(PTS[i])); nomesM.push(nl.name); }
var k6 = setup(c6, 1100);
var oM = { t0: 0.6, voo: 1.7, pausa: 0.4, sobrepor: 0, orientar: false };
alvo(k6, nomesM, oM);
// S+R: inclina (X) e gira (Z) o nulo ao longo do percurso — perspectiva de mapa "deitado"
chaves(tr(k6.rig, "rx"), 0, 2.2, 0, -38); chaves(tr(k6.rig, "rz"), 0.6, 7.4, -8, 12);
dof(k6, { abertura: 70, blur: 100 });
// 3D Trace: shape 3D com os mesmos pontos; Trim End segue a soma dos voos ponderada pelo comprimento de cada trecho
var sh = c6.layers.addShape(); sh.threeDLayer = true; sh.name = "Trace";
tr(sh, "pos").setValue([0, 0, -2]); tr(sh, "anc").setValue([0, 0, 0]);
var gr = sh.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
var pa = gr.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Group");
var shp = new Shape(), vv = [], LS = [], tot = 0;
for (var i = 0; i < PTS.length; i++) { var q = noMapa(PTS[i]); vv.push([q[0], q[1]]);
  if (i) { var dl = Math.sqrt(Math.pow(vv[i][0] - vv[i - 1][0], 2) + Math.pow(vv[i][1] - vv[i - 1][1], 2)); LS.push(dl); tot += dl; } }
shp.vertices = vv; shp.closed = false; pa.property("ADBE Vector Shape").setValue(shp);
var st = gr.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Stroke");
st.property("ADBE Vector Stroke Width").setValue(14); st.property("ADBE Vector Stroke Color").setValue([0.85, 0.03, 0.07, 1]);
var tm = gr.property("ADBE Vectors Group").addProperty("ADBE Vector Filter - Trim");
for (var i = 0; i < LS.length; i++) LS[i] = Math.round(LS[i] / tot * 1000) / 10;
tm.property("ADBE Vector Trim End").expression = "var LS=[" + LS.join(",") + "], T0=" + oM.t0 + ", V=" + oM.voo + ", PA=" + oM.pausa + ";" +
  "function E(p){p=Math.min(1,Math.max(0,p)); return p<0.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;}" +
  "var r=0; for(var i=0;i<LS.length;i++) r+=LS[i]*E((time-(T0+i*(V+PA)))/V); r";

// 7) Rampa (Min% 50): 5 fotos em fila, mesmos saltos; a câmera desacelera perto de cada uma e acelera entre elas, sem parar
var c7 = app.project.items.addComp("7 Rampa", W, H, 1, 8, FPS); fundo(c7);
var f7 = nove(c7).slice(0, 5); for (var i = 5; i < 9; i++) c7.layer("Foto " + (i + 1)).remove();
espalhar(f7, { x: 1000, y: 0, z: 600, semente: 2 });
var k7 = setup(c7, 1000); dof(k7, { abertura: 50 });
var o7 = { t0: 0.5, voo: 1.5, pausa: 0, sobrepor: 0, orientar: false, rampa: 0.5 };
alvo(k7, ["Foto 1", "Foto 2", "Foto 3", "Foto 4", "Foto 5"], o7);
var vel = [], P7 = tr(k7.rig, "pos");
for (var t = 0.3; t <= 7.0; t += 0.25) { var a = P7.valueAtTime(t, false), b = P7.valueAtTime(t + 1 / FPS, false);
  vel.push(t.toFixed(2) + ":" + Math.round(Math.sqrt(Math.pow(b[0]-a[0],2)+Math.pow(b[1]-a[1],2)+Math.pow(b[2]-a[2],2)) * FPS)); }
writeLn("vel px/s " + vel.join(" "));

// 8) Snap + Match + Swap
var c8 = app.project.items.addComp("8 SnapMatchSwap", W, H, 1, 5, FPS); fundo(c8);
var f8 = nove(c8); for (var i = 0; i < 9; i++) tr(f8[i], "esc").setValue([45, 45, 45]);
espalhar(f8, { grade: 3, x: 330, y: 420, semente: 3 });                       // grade chapada
for (var i = 0; i < 9; i++) { var p = tr(f8[i], "pos").value; tr(f8[i], "pos").setValue([p[0], p[1], [0, 1800, 700, 1200, -300, 2400, 400, 1500, 900][i]]); }
match(f8, 1500);                                                               // volta a parecer a grade 2D
var k8 = setup(c8, 1500); girar(k8.rig, "ry", 18, 1, 3);                      // e gira para mostrar a paralaxe
var c9 = app.project.items.addComp("9 Swap", W, H, 1, 7, FPS); fundo(c9);
var f9 = nove(c9).slice(0, 4); for (var i = 4; i < 9; i++) c9.layer("Foto " + (i + 1)).remove();
espalhar(f9, { x: 700, y: -300, z: 1400, rnd: 200, rot: 20, semente: 5 });
var k9 = setup(c9, 1000); dof(k9, { abertura: 110 });
var o9 = { t0: 0.3, voo: 1.6, pausa: 0.4, sobrepor: 0, orientar: true };
alvo(k9, ["Foto 1", "Foto 2", "Foto 3", "Foto 4"], o9); swapFoco(k9, ["Foto 1", "Foto 2", "Foto 3", "Foto 4"], o9, 0.3);
var c10 = app.project.items.addComp("10 Snap", W, H, 1, 2, FPS); fundo(c10);
var f10 = nove(c10).slice(0, 4); for (var i = 4; i < 9; i++) c10.layer("Foto " + (i + 1)).remove();
espalhar(f10, { x: 700, y: -300, z: 1400, rnd: 200, rot: 20, semente: 5 });
var k10 = setup(c10, 1000); snap(k10, "Foto 3");
writeLn("ok");
