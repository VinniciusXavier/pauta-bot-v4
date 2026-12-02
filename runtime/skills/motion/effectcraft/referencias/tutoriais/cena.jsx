// Teste da câmera 2,5D (tutorial "Easy 3D Camera Animation"): recortes em profundidades diferentes,
// câmera de dois nós com profundidade de campo, presa a um nulo que voa com easy ease.
var PASTA = new File($.fileName).parent.fsName + "/";
var W = 1080, H = 1920, DUR = 5;
var comp = app.project.items.addComp("Camera3D", W, H, 1, DUR, 60);
comp.openInViewer && comp.openInViewer();
function img(arq, z, larg, x, y) {
  var it = app.project.importFile(new ImportOptions(new File(PASTA + "img/" + arq)));
  var l = comp.layers.add(it); l.threeDLayer = true;
  var s = larg / it.width * 100; l.property("ADBE Transform Group").property("ADBE Scale").setValue([s, s, s]);
  l.property("ADBE Transform Group").property("ADBE Position").setValue([x, y, z]);
  return l;
}
var fundo = comp.layers.addSolid([0.04, 0.04, 0.05], "Fundo", W * 3, H * 3, 1); fundo.threeDLayer = true;
fundo.property("ADBE Transform Group").property("ADBE Position").setValue([540, 960, 2600]);
// do fundo para a frente: print do comunicado, logos, cartão, caixa
img("print_frase.png", 1500, 2200, 540, 760);
img("mp_logo_nome_branco.png", 700, 520, 820, 620);
img("logo_ml_oficial.png", 350, 420, 260, 1180);
img("cartao.png", 0, 640, 600, 1000);
img("caixa_corte.png", -450, 520, 300, 1500);
// câmera de dois nós com profundidade de campo
var cam = comp.layers.addCamera("Cam", [540, 960]);
var op = cam.property("ADBE Camera Options Group");
var zoom = op.property("ADBE Camera Zoom").value;
op.property("ADBE Camera Depth of Field").setValue(1);
op.property("ADBE Camera Focus Distance").setValue(zoom);
op.property("ADBE Camera Aperture").setValue(90);
op.property("ADBE Camera Blur Level").setValue(100);
cam.property("ADBE Transform Group").property("ADBE Position").setValue([540, 960, -zoom]);
cam.property("ADBE Transform Group").property("ADBE Anchor Point") && 0;
// nulo 3D que carrega a câmera (o "voo")
var nl = comp.layers.addNull(); nl.name = "Voo"; nl.threeDLayer = true; nl.property("ADBE Transform Group").property("ADBE Position").setValue([540, 960, 0]);
cam.parent = nl;
var P = nl.property("ADBE Transform Group").property("ADBE Position"), RY = nl.property("ADBE Transform Group").property("ADBE Rotate Y"), RX = nl.property("ADBE Transform Group").property("ADBE Rotate X");
P.setValueAtTime(0, [540, 960, -300]); P.setValueAtTime(DUR, [540, 960, 900]);
RY.setValueAtTime(0, -22); RY.setValueAtTime(DUR, 18);
RX.setValueAtTime(0, 8); RX.setValueAtTime(DUR, -6);
// easy ease (F9): velocidade zero nas pontas, influência 70%
var ease = [new KeyframeEase(0, 70)], ease3 = [new KeyframeEase(0, 70)];
for (var k = 1; k <= 2; k++) { P.setTemporalEaseAtKey(k, ease3, ease3); RY.setTemporalEaseAtKey(k, ease, ease); RX.setTemporalEaseAtKey(k, ease, ease); }
writeLn("zoom " + zoom);
