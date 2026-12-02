# Câmera 3D no EffectCraft: os dois primeiros tutoriais (27/10/2026)

Testado por script em `~/Developer/artcraft/camera3d/` (`cena.jsx` e `track.jsx`, cópias nesta pasta). Conferência só por quadros (`folha.py`), sem render.

## 1. Câmera 2,5D entre recortes ("Easy 3D Camera Animation", misterrasheed)

**O que faz:** recortes em PNG (fundo de jornal, pessoas, objetos) viram camadas 3D em profundidades diferentes; a câmera passa entre eles e a profundidade de campo desfoca o que está fora do foco. Dá a sensação de câmera real num Reel feito só com imagens paradas.

**Na interface:** importar os PNG → ligar o 3D de cada camada → afastar no Z (vista Custom para enxergar) → Layer ▸ New ▸ Camera com Depth of Field → New ▸ Null Object → pai da câmera = nulo → keyframes de posição e rotação no nulo → F9 (Easy Ease) → Graph Editor para a curva.

**Por script (funcionou):**
```js
var l = comp.layers.add(item); l.threeDLayer = true;
l.property("ADBE Transform Group").property("ADBE Position").setValue([x, y, z]);   // fundo +1500, frente −450
var cam = comp.layers.addCamera("Cam", [540, 960]);              // dois nós; zoom padrão 1500 em 1080×1920
var op = cam.property("ADBE Camera Options Group");
op.property("ADBE Camera Depth of Field").setValue(1);
op.property("ADBE Camera Focus Distance").setValue(zoom);       // foco no plano z = 0
op.property("ADBE Camera Aperture").setValue(90);               // 90 já desfoca muito; 30–50 é mais sutil
op.property("ADBE Camera Blur Level").setValue(100);
var nl = comp.layers.addNull(); nl.threeDLayer = true; cam.parent = nl;
P.setValueAtTime(0, [540,960,-300]); P.setValueAtTime(DUR, [540,960,900]);   // P = posição do nulo
RY.setValueAtTime(0, -22); RY.setValueAtTime(DUR, 18);          // "ADBE Rotate Y"
var e = [new KeyframeEase(0, 70)]; P.setTemporalEaseAtKey(k, e, e);   // F9 = velocidade 0, influência ~70%
```
**Pegadinhas:** o fundo sólido precisa ser bem maior que o quadro (3× não bastou com a rotação de 22°: a borda aparece). O foco fixo na distância do zoom acompanha a câmera; para "rack focus" anime a Focus Distance. Quadro exatamente no fim da comp sai vazio.

## 2. Rastreamento de câmera em vídeo filmado ("3D Camera Tracking on Low-Budget PCs", Simpu)

**O que faz:** analisa um vídeo com a câmera se mexendo e cria uma câmera 3D igual; texto, logo ou sólido presos a pontos da cena ficam "colados" no chão ou na parede.

**Na interface:** selecionar o vídeo → Janela ▸ Tracker ▸ Track Camera (segundos; o After Effects demora bem mais) → escolher pontos → botão direito ▸ Create Solid and Camera → Pre-compose (Ctrl+Shift+C, leave all attributes) → esconder o sólido e pôr a logo dentro → Layer ▸ Transform ▸ centralizar o ponto de ancoragem.

**Por script (funcionou, 8 s para 126 quadros, erro médio 0,39 px):**
```js
app.run("track.camera", { layer: v.index, wait: true });          // shotType, solveMethod, lensDistortion opcionais
var pts = app.run("camera.points", { layer: v.index, time: 1 }).points;   // {id, comp:[x,y], world:[x,y,z], depth, error}
app.run("camera.createFromSolve", { layer: v.index, kind: "text", points: [id1, id2, id3] });  // text|solid|null|shadowCatcher|camera
app.run("camera.setGroundPlane", { layer: v.index, points: [...] });
```
**Pegadinha:** o alvo criado assume o plano dos pontos. Pontos do tampo da mesa deitam o texto no plano horizontal e ele fica quase de lado (ilegível). Para texto legível, escolha pontos numa parede ou gire o texto 90° no X depois de criado. Os pontos vêm com `comp` (posição no quadro) e `world`; ordene por `comp` para achar a região.
