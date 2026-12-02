// ================= Red Bull v3: roteiro do Leonam + gramática do Backstage/Foco =================
var NAVY = "#0B0B0D";
function op(t, b) { var f = b + TDUR; return "100*Math.min(1,Math.max(0,(time-" + t + ")/0.12))*(time>=" + f + " ? 0 : 1)"; }
function mola(t, de, d) { return "var p=Math.max(0,time-" + t + ")/" + (d || 0.55) + "; p=Math.min(p,3); var m=1-Math.exp(-6*p)*Math.cos(9*p); var s=100*(" + (de || 0.6) + "+" + (1 - (de || 0.6)) + "*m); [s,s]"; }
function textoEsq(g, s, o, x, y, t, B) {
  var l = texto(s, o); filho(l, g);
  tr(l, "anc").setValue([tr(l, "anc").value[0] - l.largura / 2, tr(l, "anc").value[1]]);
  tr(l, "pos").setValue([x, y]);
  tr(l, "pos").expression = "value+[0,18*(1-" + expo(t, 0.35) + ")]";
  tr(l, "op").expression = "100*Math.min(1,Math.max(0,(time-" + t + ")/0.15))*" + fade(B);
  vida(l, t, B + 0.3);
  return l;
}
var W_ = "#FFFFFF";
preparaNoto(["274c"]);
// sem créditos na tela (pedido do Leonam): fontes e autores das fotos vão na legenda
function credito() { }

// ===== 0 (escuro): Red Bull te dá asas. A logo já está no quadro 1 =====
var T = TEMA.escuro, A = 0, B = 1.72;
fundo("escuro", A, B);
var g0 = grupo(A, B, 960, { gigante: true });
var lg0 = peca(g0, "img/logo-branco.png", 0, -150, 820, 0, B, { de: [0, 0] });
tr(lg0, "esc").expression = "var s=" + (820 / DIMS["img/logo-branco.png"][0] * 100).toFixed(3) + "*(1+0.04*Math.min(1,time/1.7)); [s,s]";
tr(lg0, "rot").expression = "0"; tr(lg0, "pos").expression = "value"; tr(lg0, "op").expression = "100*" + fade(B);
MODO = "sobe";
linhas(g0, T, [[[["te", 0.64], ["dá", 0.86], ["asas.", 1.0, { pf: true, marca: true }]], 120]], 120, B);

// ===== 1 (claro): mas em março desse ano o carro não decolava =====
T = TEMA.claro; A = 1.78; B = 4.45;
fundo("claro", A, B, true);
var g1 = grupo(A, B, 960, { entra: "lado" });
MODO = "sobe";
linhas(g1, T, [[[["Mas", 1.78], ["em", 1.88], ["março", 2.0, { marca: true }], ["desse", 2.2], ["ano,", 2.38]], 72]], -640, B);
var carro1 = foto(g1, T, "img/china.jpg", 0, -190, 860, 480, 2.78, B, { foco: [0.42, 0.6], de: [0, 380], rot: -2 });
danoCartao(carro1, 860, 480, 3.62, B);
linhas(g1, T, [
  [[["o", 2.78], ["carro", 2.8], ["da", 2.96], ["Red", 3.06], ["Bull", 3.22]], 70],
  [[["não", 3.4], ["decolava.", 3.6, { caixa: VERM, cor: W_ }]], 130],
], 330, B);
credito(g1, T, "GP da China 2026 · foto: Liauzh, CC BY 4.0", 0, 640, 2.78, B);

// ===== 2a (escuro): e isso pesa =====
T = TEMA.escuro; A = 4.51; B = 5.76;
fundo("escuro", A, B);
var g2 = grupo(A, B, 960, { entra: "zoom" });
MODO = "escala";
linhas(g2, T, [
  [[["E", 4.51], ["isso", 4.58], ["pesa,", 4.68, { marca: true, pf: true }]], 170],
  [[["porque", 5.12], ["a", 5.32]], 84],
], 0, B);

// ===== 2b (claro): a Red Bull não patrocina a Fórmula 1 =====
T = TEMA.claro; A = 5.8; B = 7.45;
fundo("claro", A, B, true);
var g2b = grupo(A, B, 960, { entra: "lado" });
MODO = "sobe";
linhas(g2b, T, [
  [[["Red", 5.82], ["Bull", 5.94], ["não", 6.06]], 96],
  [[["patrocina", 6.18, { risca: true }]], 180],
  [[["a", 6.72], ["Fórmula", 6.86], ["1.", 7.1]], 96],
], 0, B);

// ===== 3a (escuro): ela é dona da equipe =====
T = TEMA.escuro; A = 7.51; B = 8.52;
fundo("escuro", A, B);
var g3a = grupo(A, B, 960, { entra: "zoom" });
MODO = "escala";
linhas(g3a, T, [
  [[["Ela", 7.51], ["é", 7.6], ["dona", 7.76, { circ: true, marca: true }]], 170],
  [[["da", 8.04], ["equipe,", 8.2]], 96],
], 0, B);

// ===== 3b (claro): o carro é a propaganda dela =====
T = TEMA.claro; A = 8.56; B = 10.68;
fundo("claro", A, B, true);
var g3 = grupo(A, B, 960, { entra: "lado" });
foto(g3, T, "img/rb22.jpg", 0, -190, 860, 470, 8.58, B, { foco: [0.5, 0.55], de: [380, 300], rot: 2 });
MODO = "sobe";
linhas(g3, T, [
  [[["e", 8.58], ["o", 8.8], ["carro", 8.9], ["é", 9.2], ["a", 9.4]], 80],
  [[["propaganda", 9.54, { pf: true, marca: true }], ["dela.", 10.02]], 124],
], 200, B);
seta(g3, -470, 260, -350, 30, 9.62, B, { cor: VERM, esp: 9, curva: 0.4 });

// ===== 4 (escuro): 2026, o primeiro motor próprio =====
T = TEMA.escuro; A = 10.75; B = 13.1;
fundo("escuro", A, B);
var g4 = grupo(A, B, 960, { entra: "zoom", sai: "zoom" });
MODO = "escala";
linhas(g4, T, [[[["Em", 10.75], ["2026,", 10.8, { g: true, marca: true }]], 230]], -170, B);
MODO = "sobe";
linhas(g4, T, [
  [[["com", 11.64], ["o", 11.82], ["primeiro", 11.94]], 84],
  [[["motor", 12.28], ["próprio,", 12.54, { caixa: LIMAO, cor: NAVY }]], 130],
], 110, B);
tracoVivo(g4, T, "settings", 0, 350, 150, 12.28, B, {});

// ===== 5 (claro): só 12 pontos =====
T = TEMA.claro; A = 13.16; B = 16.02;
fundo("claro", A, B, true);
var g5 = grupo(A, B, 960, { entra: "lado" });
MODO = "lado";
linhas(g5, T, [
  [[["a", 13.16], ["equipe", 13.32], ["fez", 13.54], ["só", 13.76]], 90],
  [[["12", 13.9, { g: true, marca: true, conta: [0, 12], sub: true, subCor: VERM }], ["pontos", 14.28, { g: true, marca: true }]], 220],
  [[["nas", 14.64], ["duas", 14.84], ["primeiras", 15.02], ["corridas.", 15.42, { pf: true }]], 72],
], -40, B);
estalo(g5, 13.9, 0.22);

// ===== 6 (escuro, luz vermelha): o pior começo desde 2015 =====
T = TEMA.escuro; A = 16.08; B = 18.17;
fundo("escuro", A, B);
var g6 = grupo(A, B, 960, { entra: "zoom", sai: "zoom" });
faixasLuz(g6, A, B);
MODO = "escala";
linhas(g6, T, [
  [[["O", 16.08], ["pior", 16.18, { g: true, marca: true }], ["começo", 16.44], ["desde", 16.84]], 92],
  [[["2015.", 17.16, { g: true, marca: true }]], 330],
], 0, B);
estalo(g6, 17.16, 0.25);
letterbox(16.08, 18.17);

// ===== 7 (escuro): outubro, a pista da Malásia se desenha e o Verstappen ganha a coroa =====
T = TEMA.escuro; A = 18.23; B = 22.42;
fundo("escuro", A, B);
var g7 = grupo(A, B, 960, { entra: "zoom" });
faixasLuz(g7, A, B);
MODO = "sobe";
linhas(g7, T, [[[["Em", 18.23], ["outubro,", 18.3, { pf: true, marca: true }]], 60]], -810, B);
// Max apresentado; a coroa desce flutuando em "venceu"; as pistas estalam com nome e seta (como Mônaco no Backstage)
overlay("OV/Particulas/1 (2).mp4", 19.6, 2.0, 55, { loop: true, fadeIn: 0.3, fadeOut: 0.3 });
var pm = pessoa(g7, "img/max2_recorte.png", 0, 300, 920, 18.95, B, { cor: VERM });
coroa3D(pm, 0.53, 0.035, 0.37, 19.62, B, { rot: -2, fator: 1.25 });
nomePiloto(g7, "Max", "VERSTAPPEN", 0, 690, 19.0, 19.18, B, { size: 158, nsize: 128 });
pistaEstalo(g7, PISTA, VERM, -170, -650, 0.5, 20.08, 20.76, "Malásia", 300, -520);
seta(g7, 230, -565, 45, -640, 20.16, 20.76, { cor: "#FFFFFF", esp: 7, curva: -0.45, dur: 0.3, glow: 5 });
pistaEstalo(g7, MARINA, AMARELO, -170, -650, 0.5, 20.78, B, "Singapura", 300, -520);
seta(g7, 225, -565, 45, -640, 20.86, B, { cor: "#FFFFFF", esp: 7, curva: -0.45, dur: 0.3, glow: 5 });
credito(g7, T, "Grande Prêmio, 22/10/2026 · foto: Steffen Prößdorf, CC BY-SA 4.0", 0, 940, 19.0, B);
overlay("OV/Light/1 (1).mov", 22.1, 0.9, 90, { fadeIn: 0.1, fadeOut: 0.3 });

// ===== 8 (claro): uma pesquisa de Harvard =====
T = TEMA.claro; A = 22.51; B = 24.52;
fundo("claro", A, B, true);
var g8 = grupo(A, B, 960, { entra: "lado" });
MODO = "sobe";
linhas(g8, T, [
  [[["Uma", 22.51], ["pesquisa", 22.62], ["de", 22.96]], 84],
  [[["Harvard", 23.08, { caixa: VERM, cor: W_ }]], 190],
  [[["mostra", 23.36], ["que", 23.72], ["a", 23.86], ["gente", 23.94]], 76],
  [[["compra", 24.08], ["mais", 24.3, { sub: true, subCor: VERM, marca: true }]], 140],
], 0, B);
estalo(g8, 23.08, 0.22);

// ===== 9a (escuro): quando conhecemos a história =====
T = TEMA.escuro; A = 24.56; B = 25.78;
fundo("escuro", A, B);
var g9 = grupo(A, B, 960, { entra: "zoom" });
MODO = "desfoque";
linhas(g9, T, [
  [[["quando", 24.58], ["conhecemos", 24.74], ["a", 25.14]], 80],
  [[["história", 25.28, { pf: true, marca: true }]], 190],
], 0, B);

// ===== 9b (claro): a marca em desvantagem que lutou pra virar + o post real da virada =====
T = TEMA.claro; A = 25.82; B = 27.95;
fundo("claro", A, B, true);
var g9b = grupo(A, B, 960, { entra: "lado" });
MODO = "sobe";
linhas(g9b, T, [
  [[["daquela", 25.82], ["marca", 25.9], ["que", 26.1], ["estava", 26.24], ["em", 26.36]], 64],
  [[["desvantagem", 26.5, { caixa: LIMAO, cor: NAVY }]], 140],
  [[["e", 27.12], ["lutou", 27.34], ["pra", 27.62], ["virar.", 27.72, { marca: true, pf: true }]], 100],
], -560, B);
postInsta(g9b, 0, 130, 520, 27.12, B, { rot: -6, circ: 0.4 });

// ===== 10 (escuro): na Copa, o Messi perde a coroa pro Vozinha =====
T = TEMA.escuro; A = 28; B = 32.37;
fundo("escuro", A, B);
var g10 = grupo(A, B, 960, { entra: "zoom" });
faixasLuz(g10, 28.86, B);
MODO = "sobe";
linhas(g10, T, [
  [[["É", 28], ["por", 28.46], ["isso", 28.58], ["que,", 28.68], ["na", 28.86]], 66],
  [[["Copa", 28.92, { marca: true }], ["do", 29.18], ["Mundo,", 29.24]], 110],
], -600, B);
var pmessi = pessoa(g10, "img/messi_recorte.png", 0, 170, 820, 28.92, B, { cor: "#6EC6FF", sai: 30.42 });
coroa3D(pmessi, 0.535, 0.012, 0.25, 29.1, B, { sai: 30, folga: -0.12 });
danoMinecraft(pmessi, 29.98, 30.42);
var pvoz = pessoa(g10, "img/vozinha_recorte.png", 0, 210, 600, 30.44, B, { cor: AMARELO });
coroa3D(pvoz, 0.45, 0.01, 0.36, 30.6, B, { rot: -4, folga: -0.12 });
linhas(g10, T, [
  [[["todo", 29.62], ["mundo", 29.76], ["torcia", 29.96], ["pra", 30.3]], 64],
  [[["Cabo", 30.44, { g: true, cor: AMARELO }], ["Verde", 30.8, { g: true, cor: AMARELO }]], 130],
  [[["e", 31.1], ["não", 31.3], ["pra", 31.42], ["Argentina.", 31.58, { risca: true }]], 72],
], 690, B);
credito(g10, T, "fotos: Hossein Zohrevand, CC BY 4.0 · Petsbikes, CC BY 4.0", 0, 905, 28.92, B);

// ===== 11 (claro): se o seu negócio teve um começo difícil =====
T = TEMA.claro; A = 32.43; B = 35.24;
fundo("claro", A, B, true);
var g11 = grupo(A, B, 960, { entra: "lado" });
MODO = "sobe";
linhas(g11, T, [
  [[["Se", 32.43], ["o", 32.49], ["seu", 32.59], ["negócio", 32.65, { marca: true }], ["teve", 32.95], ["um", 33.19]], 66],
  [[["começo", 33.33], ["difícil", 33.55, { pf: true }]], 120],
  [[["ou", 33.93], ["ruim,", 34.11]], 84],
  [[["não", 34.45], ["esconda.", 34.57, { caixa: VERM, cor: W_ }]], 140],
], 0, B);

// ===== 12 (escuro): conte a sua reviravolta =====
T = TEMA.escuro; A = 35.3; B = 37.1;
fundo("escuro", A, B);
var g12 = grupo(A, B, 960, { entra: "zoom", sai: "zoom" });
MODO = "escala";
linhas(g12, T, [
  [[["Você", 35.3], ["precisa", 35.41], ["contar", 35.81]], 90],
  [[["a", 36.09], ["sua", 36.21]], 80],
  [[["reviravolta.", 36.29, { pf: true, cor: LIMAO, sub: true, subCor: W_ }]], 170],
], 0, B);
tracoVivo(g12, T, "refresh", 0, -560, 200, 36.29, B, { disco: LIMAO, traco: NAVY });

// ===== 13a (claro): eu fiz esse vídeo ao vivo =====
T = TEMA.claro; A = 37.15; B = 39.2;
fundo("claro", A, B, true);
var g13a = grupo(A, B, 960, { entra: "lado" });
MODO = "sobe";
linhas(g13a, T, [
  [[["Eu", 37.38], ["fiz", 37.43], ["esse", 37.61], ["vídeo", 37.75]], 84],
  [[["ao", 37.97, { marca: true }], ["vivo,", 38.13, { marca: true, sub: true, subCor: VERM }]], 190],
  [[["na", 38.39], ["minha", 38.57], ["live.", 38.73, { pf: true }]], 84],
], 0, B);
overlay("OV/Light/1 (10).mov", 37.05, 1.0, 70, { fadeIn: 0.08, fadeOut: 0.35 });

// ===== 13b (escuro): comenta LIVE (um bloco só) =====
T = TEMA.escuro; A = 39.25; B = 42.75;
fundo("escuro", A, B);
var g13 = grupo(A, B, 960, { entra: "zoom" });
MODO = "sobe";
linhas(g13, T, [[[["Comenta", 39.27]], 110]], -330, B);
pilula(g13, T, "LIVE", 0, -140, 600, 230, T.marca, W_, 39.55, B, { size: 165, pulsa: true });
GLITCHES.push(39.55);
linhas(g13, T, [
  [[["que", 39.83], ["eu", 39.99], ["te", 40.05], ["mando", 40.13], ["as", 40.31], ["skills", 40.43]], 66],
  [[["que", 40.69], ["usei", 40.87], ["e", 41.15], ["o", 41.37], ["link", 41.45]], 66],
  [[["da", 41.61], ["aula", 41.75], ["gratuita.", 41.89]], 66],
], 150, B);
seta(g13, -40, 330, 30, 560, 42, B, { cor: W_, curva: 0.5 });

// ===== 14 (escuro): ficha técnica curta =====
var FICHA = [
  ["sparkle", "Pauta, roteiro e motion", "Claude Opus 5.5"],
  ["cpu", "Motion design", "EffectCraft (open source)"],
  ["microphone", "Narração", "Gemini TTS, voz Charon"],
  ["scan", "Fotos", "Wikimedia Commons"],
  ["pen-nib", "O roteiro", "escrito por mim, ao vivo"],
];
T = TEMA.escuro; A = 42.75; B = 46.75;
fundo("escuro", A, B, true);
var gF = grupo(A, B, 960);
var painel = forma("rect", 980, 1060, "#18181C", { nome: "ficha", raio: 44 }); filho(painel, gF); tr(painel, "pos").setValue([0, 30]);
tr(painel, "op").expression = "100*" + fade(B); vida(painel, A, B + 0.3);
var cab = texto("FICHA TÉCNICA", { size: 34, style: "Bold", cor: T.marca, tracking: 300 }); filho(cab, gF); tr(cab, "pos").setValue([0, -400]);
tr(cab, "op").expression = "100*Math.min(1,Math.max(0,(time-" + (A + 0.1) + ")/0.15))*" + fade(B); vida(cab, A, B + 0.3);
var cab2 = texto("Feito ao vivo com o Claude", { size: 76, style: "Bold", cor: T.tinta }); filho(cab2, gF); tr(cab2, "pos").setValue([0, -305]);
tr(cab2, "op").expression = "100*Math.min(1,Math.max(0,(time-" + (A + 0.18) + ")/0.15))*" + fade(B); vida(cab2, A, B + 0.3);
for (var fi = 0; fi < FICHA.length; fi++) {
  var fy = -160 + fi * 122, tf = A + 0.3 + fi * 0.08;
  var bo2 = forma("ellipse", 80, 80, T.marca, { nome: "bolaFicha" }); filho(bo2, gF); tr(bo2, "pos").setValue([-380, fy]);
  var nf = nome("icf"); app.run("edit.pasteSvg", { svg: ICONES_V2[FICHA[fi][0]].replace('fill="currentColor"', 'fill="#0B0B0D"'), name: nf });
  var gf = prender(comp.layer(nf)); filho(gf, gF); tr(gf, "anc").setValue([128, 128]); tr(gf, "esc").setValue([42 / 256 * 100, 42 / 256 * 100]); tr(gf, "pos").setValue([-380, fy]);
  var opf = "100*Math.min(1,Math.max(0,(time-" + tf + ")/0.15))*" + fade(B);
  tr(bo2, "op").expression = opf; tr(gf, "op").expression = opf; vida(bo2, tf, B + 0.3); vida(gf, tf, B + 0.3);
  textoEsq(gF, FICHA[fi][1], { size: 36, style: "Medium", cor: "#8A8A93", tracking: 0 }, -300, fy - 26, tf, B);
  textoEsq(gF, FICHA[fi][2], { size: 50, style: "Bold", cor: fi >= 4 ? T.marca : T.tinta, tracking: 0 }, -300, fy + 24, tf + 0.04, B);
}

// ===== a logo dele, escrita à mão no fim =====
fundo("escuro", 46.75, FIM);
CENA_ATUAL = null;
vinhetaLogo(46.9, W1 / 2, 940, 820);

vinheta(16.08, 18.17, 70); vinheta(18.23, 22.42, 80); vinheta(28, 32.37, 80); vinheta(39.2, 42.75, 70);


camerasTransicao();

// composição final: a base inteira 12% mais rápida (o áudio vem acelerado do ffmpeg, sem mudar o tom)
var VEL = 1.06, base = comp;
var fin = app.project.items.addComp("RedBull", W1, H1, 1, FIM / VEL, 60); fin.bgColor = base.bgColor; fin.openInViewer();
// lente RGB leve no vídeo inteiro: a base em três cópias (só vermelho, só verde, só azul) somadas,
// com vermelho e azul levemente ampliado/reduzido: franja quase nula no centro e um pouco maior nas bordas
function canalRGB(nomeL, r, gC, bC, escL, dx, modo) {
  var l = fin.layers.add(base); l.startTime = 0; l.name = nomeL;
  app.run("layer.enableTimeRemap", { layer: nomeL });
  l.property("ADBE Time Remapping").expression = "Math.min(" + (FIM - 1 / 60).toFixed(3) + ", time*" + VEL + ")";
  tr(l, "pos").setValue([540 + dx, 960]); tr(l, "esc").setValue([escL, escL]);
  var fx = l.property("ADBE Effect Parade").addProperty("Shift Channels");
  fx.property(2).setValue(r); fx.property(3).setValue(gC); fx.property(4).setValue(bC);
  if (modo) app.run("layer.setBlendMode", { layers: [nomeL], mode: modo });
  l.inPoint = 0; l.outPoint = FIM / VEL;
  return l;
}
canalRGB("base_B", 11, 11, 4, 101.0, 1.5, null);
canalRGB("base_G", 11, 3, 11, 101.35, 0, "Add");
canalRGB("base_R", 2, 11, 11, 101.7, -1.5, "Add");
var somIt = app.project.importFile(new ImportOptions(new File(PASTA + "mix_rapido.wav")));
var som = fin.layers.add(somIt); som.startTime = 0;
app.project.save(new File(PASTA + "redbull.ecproj"));
writeLn("camadas " + comp.numLayers);
writeLn("glitches " + GLITCHES.join(","));
writeLn("entradas " + ENTRADAS.join(","));
writeLn("saidas " + SAIDAS.join(","));
