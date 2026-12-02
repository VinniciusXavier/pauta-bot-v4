// Parallax 2.5D com N CAMADAS REAIS (testado em 25/10/2026, EffectCraft 0.16, MCP run_script).
// Fluxo: foto -> mapa de profundidade (Magnific images_depth_map) -> `ferramentas/parallax_camadas.py` -> camadas.json + PNGs -> este script.
// Cole o conteudo de camadas.json em `meta` (arquivo + z + escalaPct) e ajuste DIR, FOTO_W, DUR e DOLLY.
var meta = {"camDist":1500,"camadas":[ /* {"arquivo":"layer_00_longe.png","z":1394,"escalaPct":193.0}, ... da mais longe para a mais perto */ ]};
var DIR = "C:/pasta/das/camadas/";
var W = 1080, H = 1920, FOTO_W = 1152, DUR = 4, DOLLY = 300;      // DOLLY = deslocamento total da camera em px
var c = app.project.items.addComp("parallax", W, H, 1, DUR, 30);
// Escala base: a camada MAIS PERTO anda DOLLY/2 para cada lado; sem folga aparecem barras pretas nas bordas (visto no 1o teste).
var base = (W + DOLLY) / FOTO_W;
for (var i = 0; i < meta.camadas.length; i++) {                  // adiciona da mais longe para a mais perto (a ultima fica no topo)
  var m = meta.camadas[i];
  var it = app.project.importFile(new ImportOptions(new File(DIR + m.arquivo)));
  var l = c.layers.add(it);
  l.threeDLayer = true;
  var tg = l.property("ADBE Transform Group");
  tg.property("ADBE Position").setValue([W / 2, H / 2, m.z]);
  var s = m.escalaPct * base;                                    // escalaPct = (camDist+z)/camDist*100 compensa a perspectiva
  tg.property("ADBE Scale").setValue([s, s, s]);
}
var cam = c.layers.addCamera("cam", [W / 2, H / 2]);
var ct = cam.property("ADBE Transform Group");
// ease() = curva suave (nunca linear). Point of Interest ("ADBE Anchor Point" na camera) anda junto com a posicao: camera sem inclinar.
ct.property("ADBE Position").expression    = "[ease(time,0," + DUR + "," + (W/2 - DOLLY/2) + "," + (W/2 + DOLLY/2) + "), " + (H/2) + ", -" + meta.camDist + "]";
ct.property("ADBE Anchor Point").expression = "[ease(time,0," + DUR + "," + (W/2 - DOLLY/2) + "," + (W/2 + DOLLY/2) + "), " + (H/2) + ", 0]";
// Loop (regra do Vinicius): use ease de ida e volta: ease(time,0,DUR/2,a,b) na 1a metade e ease(time,DUR/2,DUR,b,a) na 2a, com if(time<DUR/2).
c.numLayers
