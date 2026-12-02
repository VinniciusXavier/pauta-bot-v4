var PASTA = new File($.fileName).parent.fsName + "/";
var it = app.project.importFile(new ImportOptions(new File(PASTA + "img/lojista.mp4")));
var comp = app.project.items.addComp("Track", it.width, it.height, 1, Math.min(6, it.duration), 30);
comp.openInViewer && comp.openInViewer();
var v = comp.layers.add(it); v.name = "Clip";
var r = app.run("track.camera", { layer: v.index, wait: true });
writeLn("solve: " + JSON.stringify(r));
writeLn("status: " + JSON.stringify(app.run("camera.solveStatus", { layer: v.index })));
var pts = app.run("camera.points", { layer: v.index, time: 1 });
var lista = pts.points || pts;
writeLn("pontos: " + (lista.length || JSON.stringify(pts).slice(0, 300)));
if (lista.length) {
  // pega 3 pontos perto do centro da imagem e cria um texto preso a eles
  lista.sort(function (a, b) { var ca = Math.abs(a.x - it.width / 2) + Math.abs(a.y - it.height * 0.6), cb = Math.abs(b.x - it.width / 2) + Math.abs(b.y - it.height * 0.6); return ca - cb; });
  writeLn("exemplo ponto: " + JSON.stringify(lista[0]));
  var ids = [lista[0].id, lista[1].id, lista[2].id];
  var c = app.run("camera.createFromSolve", { layer: v.index, kind: "text", points: ids });
  writeLn("criou: " + JSON.stringify(c));
}
