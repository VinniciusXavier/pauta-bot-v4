# Câmera 3D, luz, tracking e shake no EffectCraft: receitas por script (27/10/2026)

Fontes: três tutoriais do YouTube, assistidos com transcrição e folhas de quadros:
- **QBq_861NXvM**, "câmera 3D como profissional" (26 min, em português): grade de fundo, ícones em 3D, câmera de 50 mm presa a um nulo, percurso com F9 e Glow numa camada de ajuste.
- **mX62_gApECI**, "3D camera tracking" (6 min): rastreia uma sala, escolhe pontos **na parede**, cria um sólido, pré-compõe e troca o sólido por um quadro.
- **rGK2v7y1OI4**, "Shake Effect" (6 min): tremor por expressão `wiggle` controlada por dois Slider Controls, com Motion Tile e motion blur.

O vídeo longo é básico. Ele não fala de luz, órbita, lentes, extrusão nem per-character 3D. Essas técnicas foram tiradas da CLI 0.14 (`commands --empty`) e testadas aqui, porque os comandos existem e servem num Reel. Este arquivo complementa `camera-primeiros-testes.md`, que cobre a câmera 2,5D entre recortes e o `track.camera` básico, e não repete o que está lá.

Testes em `~/Developer/artcraft/tutoriais/camera-3d/`:
- `testes.jsx` → `testes.ecproj`, com 9 comps (uma por técnica) e as folhas `f1.png`…`f9.png`;
- `track2.jsx` → `track2.ecproj`, com a folha `ftrack.png`;
- `probe*.jsx`: sondas de nomes de propriedades.

Conferência só por `folha.py` (nada de render). Rodar com caminho absoluto:
`effectcraft-cli script "$PWD/testes.jsx" --empty --save-as "$PWD/testes.ecproj"`.

---

## Nomes que funcionam por script (descobertos nas sondas)

| O quê | Como |
|---|---|
| Efeito Grid | `addProperty("ADBE Grid")` → `Width`, `Height`, `Border`, `Color` |
| Motion Tile | `addProperty("ADBE Tile")` → `Output Width`, `Output Height`, `Mirror Edges` |
| Efeito Transform | `addProperty("ADBE Geometry2")` → `Position`, `Use Composition's Shutter Angle`, `Shutter Angle` |
| Slider Control | `addProperty("ADBE Slider Control")`; renomeie (`.name = "Quantidade"`) e leia com `effect('Quantidade')(1)` |
| Câmera com lente | `app.run("layer.newCamera", {preset:"15mm"…"200mm", type, dof, aperture, blurLevel})`. Em 1080×1920: 35 mm dá zoom 1050 e nasce em z −1500 |
| Trocar a lente | `app.run("layer.cameraSettings", {layer, preset:"135mm"})`, depois leia `ADBE Camera Zoom` |
| Luz | `app.run("layer.newLight", {kind:"Spot|Point|Parallel|Ambient|Environment", intensity, coneAngle, coneFeather, castsShadows, shadowDarkness, shadowDiffusion, position, poi})` |
| Material | `app.run("material.set", {layers:[i], castsShadows:"on", acceptsShadows:"on", acceptsLights:false})` |
| Advanced 3D | `app.run("comp.renderer", {renderer:"advanced3d"})`. A camada ganha `geometryOptions`: `extrusionDepth`, `bevelDepth`, `bevelStyle`, `holeBevelDepth` |
| Primitivas | `app.run("layer.new3dPrimitive", {kind:cube|sphere|plane|torus|cone|cylinder, width, height, depth, radius, position, baseColor, metallic, roughness, emissive})` (liga o Advanced 3D sozinho) |
| Per-character 3D | `layer.enablePerChar3D {layer, enabled:true}` + `layer.addTextAnimator {layer, properties:[...]}` → props `rotationX`, `opacity`, `position`; seletor `ADBE Text Percent Offset`, `advanced.shape/easeLow` |
| Órbita | `app.run("camera.orbitNull", {layer: cam})` cria "Cam Orbit Null" no ponto de interesse e prende a câmera |
| Foco preso a camada | `app.run("camera.linkFocusToLayer", {camera, layer})` escreve a expressão de distância ao longo do eixo da câmera |
| Tracking com orientação manual | `camera.createFromSolve {kind, target:{center, normal, size}}` (sem `points`) |

---

## 1. Percurso de câmera sobre uma fila de cartões, com grade de fundo e mergulho no preto (tutorial QBq_861NXvM)

**O que faz e quando usar:** a câmera desce de um cartão para o próximo sobre uma parede de grade e, no fim, atravessa o último cartão e some no preto. Serve para uma lista ("3 erros", "4 ferramentas") ou para fechar um bloco com um mergulho. No Reel a fila vai **em Y** (o tutorial fez em X, para 16:9).

**Na interface (valores do vídeo):** comp 1920×1080, 29,97 fps, 10 s, fundo preto. Depois: Sólido ▸ Effect Grid, ligar o 3D e aumentar a **escala** (não a distância) até cobrir a vista. Camera de 50 mm, dois nós. Null Object 3D trazido para perto da câmera; câmera filha do nulo. Os 7 ícones arrastados juntos, 3D ligado, todos em z ≈ −1437. Para espalhar, selecionar tudo e arrastar com **Ctrl+Alt** (move tudo junto mantendo a distância, como no After recente). No nulo, posição com cronômetro em 0 s e em 5 s, depois F9 (Easy Ease). Camada de ajuste no topo com Glow. B/N marcam a área de trabalho.

**Por script (comp "1 Corredor", testado):**
```js
var grade = comp.layers.addSolid([0.02,0.02,0.03], "Grade", W, H, 1); grade.threeDLayer = true;
var gfx = grade.property("ADBE Effect Parade").addProperty("ADBE Grid");
gfx.property("Width").setValue(120); gfx.property("Height").setValue(120); gfx.property("Border").setValue(2);
gfx.property("Color").setValue([0.35,0.35,0.4,1]);
tr(grade,"pos").setValue([W/2, H/2, 900]); tr(grade,"esc").setValue([450,450,100]);  // atrás e ampliada
// cartões: x = W/2, y = H/2 + i*900, z = 0, escala para ~620 px
app.run("layer.newCamera", {name:"Cam", type:"twoNode", preset:"50mm"});
var rig = nulo3d(comp, "Rig", [W/2, H/2, 0]);                  // âncora zerada
tr(cam,"pos").setValue([W/2,H/2,-zoom]); tr(cam,"anc").setValue([W/2,H/2,0]);
cam.parent = rig; tr(cam,"pos").setValue([0,0,-zoom]); tr(cam,"anc").setValue([0,0,0]);  // local depois de prender
// segura 0,4 s em cada cartão; voos de 0,7 s com F9 (KeyframeEase(0, 75))
chaves(P, 0.3, 1.0, [W/2,H/2,0], [W/2,H/2+900,0]); …
chaves(P, 3.6, 4.6, ultimo, [W/2, H/2+2700, 1600], 85);        // atravessa e some no preto
var aj = comp.layers.addSolid([1,1,1],"Brilho",W,H,1); aj.adjustmentLayer = true; brilho(aj, 50, 0.6);
```
**Pegadinhas:**
- Se o nulo e a câmera nascem longe um do outro, tudo gira em torno de um ponto errado. Traga o nulo para o centro do quadro (z 0) e só depois prenda.
- Depois de prender, a posição e o ponto de interesse da câmera são **locais** ao nulo: zere-os de novo, como em `pegadinhas-effectcraft.md`.
- O mergulho precisa passar **além** do último cartão em z (+1600). Se parar em z 0, o quadro final mostra o cartão gigante e cortado, não o preto.
- O Glow numa camada de ajuste pega tudo o que é branco (o cartão de texto branco virou um bloco brilhando). Para brilhar só o destaque, use o `brilho()` na camada.
- O autor reclama que a seta de eixo no visor só pega no pixel exato. Por script isso não importa.

**Folha:** `f1.png` (0 · 0,7 · 1,2 · 3,0 · 4,0 · 4,6 s).

---

## 2. Lentes: dolly zoom (efeito vertigem)

**O que faz e quando usar:** o herói (número, palavra, produto) fica do mesmo tamanho enquanto o fundo cresce e "puxa". É o efeito de revelação ou choque ("R$ 1 MI"), e funciona em 2–3 s. Os presets de lente (15–200 mm) só mudam o `zoom`, e o que dá a sensação é a relação zoom/distância.

**Na interface:** Layer ▸ New ▸ Camera com preset 15 mm; anime o Zoom até o valor do 135 mm e, ao mesmo tempo, a câmera recua de modo que a distância ao herói seja igual ao zoom.

**Por script (comp "2 Dolly zoom", testado):**
```js
var cam = camera(comp, {preset:"15mm"}); var Z = cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom");
var z15 = Z.value; app.run("layer.cameraSettings", {layer: cam.index, preset:"135mm"}); var z135 = Z.value;
Z.setValueAtTime(0, z15); Z.setValueAtTime(2.6, z135);         // + KeyframeEase(0, 60) nas duas
tr(cam,"anc").setValue([W/2, H/2, 0]);
tr(cam,"pos").expression = "var z=thisLayer.cameraOption.zoom; [540, 960, -z]";   // herói no plano z=0 fica igual
```
Grade vermelha em z +2500 a 900% de escala como fundo (ela cresce de 140 px para algumas células gigantes).

**Pegadinhas:**
- O herói precisa estar exatamente no plano z = 0 (distância = zoom = 100%).
- Fundo em escala alta: a 15 mm o ângulo é enorme e qualquer fundo pequeno mostra a borda.
- No começo (15 mm) o herói perto da borda distorce. Mantenha-o no centro.

**Folha:** `f2.png` (0 · 1,3 · 2,6 s).

---

## 3. Rack focus (foco que passa da frente para trás)

**O que faz e quando usar:** duas camadas em profundidades diferentes e o foco passa de uma para a outra. Serve para "antes / depois", para pergunta e resposta, ou para revelar a frase de trás. A câmera fica parada.

**Na interface:** Camera com Depth of Field ligado. Botão direito na câmera ▸ Link Focus Distance to Layer (ou Set Focus Distance to Layer para um valor fixo). Para trocar, anime a Focus Distance.

**Por script (comp "3 Rack focus", testado):**
```js
var cam = camera(comp, {preset:"50mm", dof:true, abertura:150});   // dof, aperture, blurLevel 100
app.run("camera.linkFocusToLayer", {camera: cam.index, layer: frente.index});   // gera a expressão (base)
FD.expression = "function d(n){var m=thisComp.layer(n); var c=toWorld([0,0,0]);" +
  " var f=normalize(sub(toWorld([0,0,1]),c)); return dot(sub(m.toWorld(m.transform.anchorPoint),c),f);}" +
  "var p=Math.min(1,Math.max(0,(time-1.0)/0.7)); p=p<0.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;" +
  " d('Frente')+(d('Tras')-d('Frente'))*p";                       // troca em 0,7 s, ease in-out cúbico
```
Posições do teste: frente em z −500 (escala 60), trás em z +1200 (escala 90).

**Pegadinhas:**
- A expressão do `linkFocusToLayer` mede a distância **ao longo do eixo da câmera** (`dot`), não a distância reta. Use a mesma fórmula, porque com `length()` o foco erra nas camadas fora do centro.
- Abertura 150 desfoca muito (o fundo vira mancha). Para leitura, use 60–90. O desfoque do DOF pesa no render: só nos trechos curtos.

**Folha:** `f3.png` (0,5 · 1,35 · 2,5 s).

---

## 4. Órbita em volta de um grupo

**O que faz e quando usar:** a câmera gira em volta de um ponto e os objetos em z diferentes revelam a profundidade. Serve para "mostrar o produto por todos os lados" ou para dar vida a uma vitrine de cartões. Use giros curtos (±35°), porque uma volta inteira mostra o verso das camadas.

**Na interface:** selecionar a câmera ▸ Camera ▸ Create Orbit Null. O nulo nasce no ponto de interesse e a câmera fica filha dele. Anime a rotação Y (e um pouco de X) do nulo, com F9.

**Por script (comp "4 Orbita", testado):**
```js
var cam = camera(comp, {preset:"35mm"});
app.run("camera.orbitNull", {layer: cam.index});      // → {camera, null, position:[540,960,0]}
var on = comp.layer("Cam Orbit Null");
chaves(tr(on,"ry"), 0.2, 2.6, -35, 35); chaves(tr(on,"rx"), 0.2, 2.6, 10, -10);
```
**Pegadinhas:**
- O nulo vai para o ponto de interesse **no momento da criação**: posicione a câmera antes.
- Camadas 2D por natureza (PNG) mostram o verso espelhado acima de ~90°.
- Objetos espalhados demais em z ficam minúsculos (o logo a z +500 virou um ponto). Mantenha o grupo em ±300.

**Folha:** `f4.png` (0,2 · 1,4 · 2,6 s).

---

## 5. Texto com per-character 3D (letras que caem no lugar)

**O que faz e quando usar:** cada letra gira em X, vem de trás e assenta, uma depois da outra, com a câmera chegando de lado. É a entrada de uma palavra-chave num corte de cena (no Reel, uma por vídeo, para não cansar).

**Na interface:** camada de texto 3D ▸ Animate ▸ Enable Per-character 3D ▸ Animate: Rotation, Opacity e Position. No animador: X Rotation −90, Opacity 0, Position z −300. Range Selector com Shape "Ramp Up" e Ease Low 60, e o Offset animado de −100 a 100.

**Por script (comp "5 Letras 3D", testado):**
```js
app.run("layer.enablePerChar3D", {layer: t.index, enabled: true});
app.run("layer.addTextAnimator", {layer: t.index, properties: ["rotation","opacity","position"]});
var an = t.property("ADBE Text Properties").property("ADBE Text Animators").property(1);
var pr = an.property("ADBE Text Animator Properties");
pr.property("rotationX").setValue(-90); pr.property("opacity").setValue(0); pr.property("position").setValue([0,0,-300]);
var sel = an.property("ADBE Text Selectors").property(1);
sel.property("advanced").property("shape").setValue(2);        // rampa
sel.property("advanced").property("easeLow").setValue(60);
chaves(sel.property("ADBE Text Percent Offset"), 0.2, 1.4, -100, 100, 70);
chaves(tr(cam,"pos"), 0, 2.4, [W/2-700, H/2-300, -zoom*0.8], [W/2-150, H/2, -zoom]);   // câmera chega de lado
```
**Pegadinhas:**
- Com a rotação `rotation` o animador cria X, Y e Z: `rotationX` é o nome interno, e "Z Rotation" é `rotation`.
- O sentido do Offset decide se as letras entram ou saem: −100 → 100 com rampa para cima faz a palavra **entrar**.
- A âncora do texto precisa estar no centro (`sourceRectAtTime`), senão a câmera mira o canto da palavra.

**Folha:** `f5.png` (0,3 · 0,7 · 1,0 · 1,5 · 2,5 s).

---

## 6. Luz e sombra (Classic 3D)

**O que faz e quando usar:** uma palavra em pé sobre um chão, com um spot que passa e faz a sombra girar. Dá peso de objeto real a um título ou número, num estilo "estúdio escuro". Combina com peça séria (sem mola).

**Na interface:** chão = sólido 4000×4000 com X Rotation 90; parede atrás. No texto, Material Options ▸ Casts Shadows On. No chão e na parede, Accepts Shadows On. Layer ▸ New ▸ Light: Spot com cone 70, feather 60, Casts Shadows, Darkness 80 e Diffusion 25. Acrescente uma Ambient a 25 para o preto não engolir tudo.

**Por script (comp "6 Luz e sombra", testado):**
```js
tr(chao,"pos").setValue([540, 1250, 600]); tr(chao,"rx").setValue(90);
// texto com âncora na BASE (top+height do sourceRect) e posição y = 1250: ele "pisa" no chão
app.run("material.set", {layers:[t.index], castsShadows:"on"});
app.run("material.set", {layers:[chao.index, parede.index], acceptsShadows:"on"});
app.run("layer.newLight", {kind:"Spot", name:"Spot", intensity:160, coneAngle:70, coneFeather:60,
  castsShadows:true, shadowDarkness:80, shadowDiffusion:25, position:[-360,300,-700], poi:[540,1150,400]});
app.run("layer.newLight", {kind:"Ambient", name:"Ambiente", intensity:25});
chaves(tr(comp.layer("Spot"),"pos"), 0, 2.8, [-360,300,-700], [1440,300,-700]);   // a sombra gira
```
**Pegadinhas:**
- Sem a luz ambiente, tudo fora do cone fica preto puro.
- Sombra só aparece se a camada que projeta **e** a que recebe estiverem em 3D, e a luz com `castsShadows`.
- A âncora na base evita o texto "flutuando" acima da própria sombra.
- O Spot é animado só na posição; o `poi` fica fixo, então a luz sempre mira o texto.

**Folha:** `f6.png` (0 · 1,4 · 2,8 s).

---

## 7. Advanced 3D: texto extrudado e primitivas

**O que faz e quando usar:** um número de verdade em 3D (com espessura e bisel), mais cubos e esferas com material PBR (metálico, rugosidade) que refletem a luz. Serve para número de case ("99") girando, ou para objetos simples sem modelar nada fora.

**Na interface:** Composition Settings ▸ Renderer: Advanced 3D. No texto 3D, Geometry Options ▸ Extrusion Depth 120 e Bevel Depth 6. Layer ▸ New ▸ 3D Primitive (cube, sphere…), com Base Color, Metallic e Roughness. Luz Point + Ambient.

**Por script (comp "7 Advanced 3D", testado):**
```js
app.run("comp.renderer", {renderer:"advanced3d"});
var go = t.property("geometryOptions");
go.property("extrusionDepth").setValue(120); go.property("bevelDepth").setValue(6);
chaves(tr(t,"ry"), 0, 2.6, -40, 25);                           // girar mostra a espessura
app.run("layer.new3dPrimitive", {kind:"cube", name:"Cubo", width:260, height:260, depth:260,
  position:[300,1400,200], baseColor:[0.9,0.9,0.92], metallic:0, roughness:0.35});
app.run("layer.new3dPrimitive", {kind:"sphere", name:"Esfera", radius:170,
  position:[780,1420,100], baseColor:[0.85,0.03,0.07], metallic:1, roughness:0.2});
app.run("layer.newLight", {kind:"Point", intensity:140, position:[200,300,-700]});
app.run("layer.newLight", {kind:"Ambient", intensity:30});
```
**Pegadinhas:**
- `geometryOptions` só existe depois de trocar o renderer. Em Classic 3D a propriedade não está lá (a sonda devolve `null`).
- `layer.addShapeItem {kind:"sideColor"}` **não** funciona em texto ("not a shape layer"). Para colorir os lados de um texto extrudado, use um animador de texto com `sideColor`/`bevelColor` (`layer.addTextAnimator`). Para shape, use `addShapeItem`.
- Texto de frente não mostra a extrusão. Gire em Y (−40 → 25°) ou mova a câmera.
- Pense no custo: Advanced 3D com várias luzes pesa no render 4K. Use-o num plano só, não no vídeo inteiro.

**Folha:** `f7.png` (0 · 1,3 · 2,6 s).

---

## 8. Shake de impacto no corte (tutorial rGK2v7y1OI4)

**O que faz e quando usar:** o quadro treme forte no começo de um clipe e o tremor some em ~0,7 s, com borrão de movimento. Vai no corte de batida, no impacto de um número ou numa revelação. Ele **não** é um tremor constante: o autor diz que constante "é bem irritante".

**Na interface (valores do vídeo):** comp 1080×1080, 60 fps. Em cada clipe (pré-comp):
1. Effect ▸ Distort ▸ **Transform**.
2. Dois **Slider Control** (o segundo com Ctrl+D).
3. Alt no cronômetro da Position **do efeito Transform** e a expressão `freq = effect("Slider Control")("Slider"); amount = effect("Slider Control 2")("Slider"); wiggle(freq, amount);`.
4. Frequência **200** (sem chave). Quantidade **150 → 0** de 00:00 a 00:44 (0,73 s a 60 fps), com F9 e a curva ajustada no Graph Editor (cai rápido e assenta).
5. **Motion Tile** acima de tudo: Output Width/Height 200, Mirror Edges ligado. Assim a borda preta some.
6. Motion blur da camada ligado.
7. Copiar os efeitos (Ctrl+C) e colar (Ctrl+V) no início dos outros clipes. Em clipe mais curto, arrastar as chaves com **Alt** para manter a curva.

Valores: 150–200 de quantidade. Mais que isso, o quadro sai demais para os lados.

**Por script (comp "8 Shake", testado):**
```js
var fx = clip.property("ADBE Effect Parade");
var mt = fx.addProperty("ADBE Tile");                          // Motion Tile primeiro (acima do Transform)
mt.property("Output Width").setValue(200); mt.property("Output Height").setValue(200); mt.property("Mirror Edges").setValue(1);
var tf = fx.addProperty("ADBE Geometry2");                     // efeito Transform
var s1 = fx.addProperty("ADBE Slider Control"); s1.name = "Frequencia"; s1.property(1).setValue(20);
var s2 = fx.addProperty("ADBE Slider Control"); s2.name = "Quantidade";
chaves(s2.property(1), 0.3, 1.03, 150, 0, 70);                 // 0,73 s com easy ease
tf.property("Position").expression = "var f=effect('Frequencia')(1), a=effect('Quantidade')(1); wiggle(f, a)";
tf.property("Use Composition's Shutter Angle").setValue(0); tf.property("Shutter Angle").setValue(180);
clip.motionBlur = true;
```
Valores lidos no teste: quantidade 150 → 147,7 (0,4 s) → 112,9 (0,6) → 17,4 (0,8) → 0 (1,1).

**Pegadinhas:**
- **Frequência 200 a 30 fps** é um valor novo por quadro (passa do Nyquist): o tremor vira ruído chapado. A 60 fps ainda é "cada quadro". Para tremor com direção, use 15–25. O 200 do vídeo dá o look "câmera batendo", mas fica sujo em 30 fps.
- Antes da primeira chave a quantidade fica em 150 (o quadro 0,2 já treme). Ponha a chave de 150 **no corte**.
- O Motion Tile tem de ficar **acima** do Transform na pilha, senão o espelho não cobre o que o Transform desloca.
- O borrão vem do Shutter Angle do **efeito** Transform (180°). O `motionBlur` da camada sozinho não borra deslocamento feito por efeito.
- Use a expressão no **efeito** Transform, não na posição da camada, para poder copiar e colar o shake entre clipes sem brigar com as chaves de posição.

**Folha:** `f8.png` (0,2 · 0,4 · 0,55 · 0,75 · 1,0 · 1,5 s).

### 8b. Shake só por expressão, disparado em cada corte (sem chaves, sem sliders)
Para muitos cortes num motion feito por script é melhor uma lista de tempos e uma amplitude que decai:
```js
tr(l,"pos").expression = "var C=[0.3,1.6]; var t0=-99; for(var i=0;i<C.length;i++) if(time>=C[i]) t0=C[i];" +
  "var a=120*Math.exp(-(time-t0)*5); seedRandom(Math.round(t0*100),true); value+(wiggle(18,a)-value)";
tr(l,"rz").expression  = "… var a=4*Math.exp(-(time-t0)*5); seedRandom(Math.round(t0*100)+1,true); wiggle(18,a)";
tr(l,"esc").setValue([112,112]);  l.motionBlur = true; comp.motionBlur = true;
```
Valores lidos: no corte 1,6 s → deslocamento de 52 px e 3,35°; em 1,9 s cai para 4 px; em 2,4 s para 2 px. A semente muda a cada corte, então cada tremor é diferente.

**Pegadinhas:**
- `exp(−5t)` some em ~0,6 s (igual ao tutorial).
- 12% de escala quase basta. Com 3–4° de giro aparece uma lasca de borda no canto, então use 115% ou o Motion Tile.
- Num comp com câmera 3D, ponha esta expressão na **câmera filha** (como o `tremor()` do toolkit), não nas camadas.

**Folha:** `f9.png` (0,25 · 0,3 · 0,4 · 0,5 · 1,6 · 2,4 s).

---

## 9. Tracking avançado: parede, shadow catcher e texto em pé (tutorial mX62_gApECI + testes)

**O que faz e quando usar:** colar um quadro, logo ou print **na parede** de um vídeo filmado; pôr texto **em pé** sobre a mesa, legível; e deixar o chão receber sombra. É o "mockup no ambiente" do Reel (o print do resultado aparece na parede do escritório).

**Na interface (vídeo):** comp nova com a filmagem ▸ Track Camera (barra "Analyzing in background", depois aparecem as linhas e os pontos). Clicar entre 3 pontos **na parede** até o alvo vermelho deitar no plano dela. Botão direito ▸ **Create Solid and Camera**. O mesmo menu tem Set Ground Plane and Origin, Create Text, Create Null e **Create Shadow Catcher, Camera and Light**. Depois: selecionar o sólido ▸ Pre-compose ("Leave all attributes"), entrar na pré-comp, esconder o sólido, arrastar a imagem para dentro e ajustar a escala (S). Repetir para cada objeto (dois quadros na sala).

**Por script (`track2.jsx`, testado em `lojista.mp4`, 126 quadros, erro 0,39 px, 84 pontos):**
```js
app.run("track.camera", {layer: v.index, wait: true});
var pts = app.run("camera.points", {layer: v.index, time: 0.5}).points;   // {id, comp:[x,y], world:[x,y,z], error}
// (a) PAREDE: a média dos pontos da região + normal explícita (de frente para a câmera)
var a = app.run("camera.createFromSolve", {layer: v.index, kind:"solid",
  target: {center:[wx,wy,wz], normal:[0,0,-1], size:380}});
// trocar o sólido pela imagem sem pré-compor: copiar Position, Orientation e X/Y/Z Rotation do sólido;
// escala = escala_do_sólido × largura_do_sólido / largura_da_imagem × 0,9; sólido.enabled = false
// (b) MESA: só os pontos do plano (world y 600–720 e |z| < 500), normal para cima
app.run("camera.createFromSolve", {layer: v.index, kind:"shadowCatcher",
  target: {center:[cx,cy,cz], normal:[0,-1,0], size:1600}});   // cria "Shadow Catcher 1" + "Light 1"
// (c) TEXTO EM PÉ: normal horizontal apontando para a câmera, centro levantado meio tamanho
var cp = comp.layer("3D Tracker Camera").transform.position.valueAtTime(0, false);
var nx = cp[0]-cx, nz = cp[2]-cz, nn = Math.sqrt(nx*nx+nz*nz);
app.run("camera.createFromSolve", {layer: v.index, kind:"text",
  target: {center:[cx, cy-110, cz], normal:[nx/nn, 0, nz/nn], size:220}});
app.run("material.set", {layers:[texto.index], castsShadows:"on", acceptsLights:false});
```
Resultado: o cartão fica preso na parede ao lado do abajur nos 4 s, e "VENDA" fica em pé, de frente, legível e preso à mesa. Isso resolve o texto deitado do `track.jsx`.

**Pegadinhas:**
- **O ajuste automático de plano erra com poucos pontos.** Os 11 pontos da parede (lisa, poucos detalhes) deram normal [0,53, −0,78, −0,33]: o sólido saiu inclinado. Com `target` e normal [0,0,−1], a parede ficou certa. Para paredes e superfícies lisas, sempre use `target` explícito.
- **A região de baixo do quadro pega pontos do fundo pela janela**, com z de 3 000 a 29 000. A média deles jogou o shadow catcher a z 7 490 com tamanho 19 058. Filtre pelo `world` (agrupe por y e z parecidos) antes da média, e não só pela posição no quadro.
- O nome da câmera criada é **"3D Tracker Camera"**. O texto criado se chama "Text" e **não** fica no topo da pilha (o primeiro objeto criado continua em cima). Ache a camada pelo nome ou por `property("ADBE Text Properties")`.
- O shadow catcher cria uma "Light 1" bem acima (y −2533). Ela escurece tudo que aceita luz: o texto branco virou preto. Desligue `acceptsLights` no texto e nas imagens coladas.
- A imagem colada na parede fica **na frente** do abajur, que está mais perto. O tracking não sabe oclusão. Escolha um trecho de parede sem nada na frente, ou recorte o objeto da frente com máscara ou roto.
- `camera.createFromSolve` aceita `multiple: true` (um objeto por ponto), que serve para encher a cena de etiquetas.

**Folha:** `ftrack.png` (0 · 2 · 4 s).

---

## Quando usar cada uma num Reel (resumo)

| Técnica | Momento | Duração |
|---|---|---|
| Percurso sobre fila + mergulho | lista de itens, fecho de bloco | 0,7 s por item, 1 s no mergulho |
| Dolly zoom | número ou frase de choque | 2–3 s |
| Rack focus | antes/depois, pergunta → resposta | troca em 0,7 s |
| Órbita | produto ou vitrine | ±35° em ~2,4 s |
| Letras 3D | palavra-chave na troca de cena | 1,2 s de onda |
| Luz e sombra | título sério, peça cinematográfica | luz atravessa em ~3 s |
| Advanced 3D | número do case girando | 2,5 s |
| Shake | batida do corte, impacto | 0,6–0,7 s de decaimento |
| Tracking na parede | print ou logo no ambiente filmado | o clipe inteiro |

Lembrete da regra da skill: câmera que **anda** é para a troca de cena. Durante a leitura, a câmera fica parada (o dolly zoom e a órbita são o próprio "momento", não um fundo que passeia).
