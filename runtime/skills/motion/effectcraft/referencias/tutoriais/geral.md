# Tutoriais gerais do EffectCraft: o que é novo e como fazer por script

Estudados em 27/10/2026: "How to Use EffectCraft for Beginners" (SQNCEw0LkRk, 19 min), "GOODBYE AFTER EFFECTS? Full Tutorial"
(llfCfMtJm8s, 33 min: dock de ícones com vidro fosco e texto da Anthropic), "GOODBYE AFTER EFFECTS?" (2JKHFBZydT8, 13 min:
shape, trim, câmera e extrusão no Advanced 3D) e "I Tried the FREE After Effects Alternative" (_-xDt0Bnf4Q, 17 min: um editor
de AE refazendo uma cena 3D, com as reclamações dele).

Os vídeos são de iniciante. Ficou de fora o que já está na skill: mola, ease, Trim Path, motion blur (`comp.motionBlur` /
`l.motionBlur`), glow, câmera de dois nós, track matte, máscara. Nenhum dos quatro mostra rotoscopia, Object Matte, partículas,
displacement ou expressões prontas: isso continua sem receita dos tutoriais.

Testes em `~/Developer/artcraft/tutoriais/geral/` (um `.jsx`, um `.ecproj` e uma folha `.png` por técnica). CLI:
`EC=~/Developer/artcraft/bin/effectcraft-cli-0.14.0-macos-universal/effectcraft-cli`; rodar `"$EC" script "$PWD/x.jsx" --empty --save-as "$PWD/x.ecproj"`.
Nada foi renderizado: só `folha.py`.

---

## 1. Presets de animação de texto (8 prontos, um comando)

**O que faz / quando usar.** `layer.applyTextPreset` cria um animador de texto completo: `typewriter`, `fadeUpCharacters`,
`bounceInWords` (palavra cresce do zero com sobra, uma após a outra), `trackingIn` (espaçamento fecha), `scramble` (letras
sorteadas até assentar: bom para número/código), `blurIn` (letra entra desfocando), `jitter` (tremor contínuo por letra) e
`dropInLines` (linhas caem girando). No Reel: legenda de apoio, rótulo, título de seção, texto do fim. Para o texto principal
continua valendo a nossa `linha()` (palavra por palavra no tempo da voz, recentralizando).

**Na interface.** Selecionar o texto → Effects & Presets → digitar "typewriter" → aplicar; o animador aparece em Text ›
Animator; as chaves ficam no Range Selector (aproximar as chaves acelera; botão direito → Easy Ease suaviza).

**Por script (testado, `a_presets_texto.jsx`).**
```js
comp.time = 2.0;                                           // o preset começa no CTI
app.run("layer.newText", { text: "Marketing da Ilha", name: "t", size: 92, fill: "#FFFFFF",
  font: "SF Pro Display", style: "Bold", position: [540, 400], tracking: -25 });
app.run("layer.applyTextPreset", { layer: "t", preset: "blurIn" });   // → {animators:[uid]}
```
Lista: `"$EC" exec text.presets --empty`.

**Pegadinhas.**
- As chaves nascem **no tempo atual do comp** (`comp.time`), não no `inPoint` da camada. Em laço, ajuste `comp.time` antes de cada um.
- Duração fixa e linear: blurIn/fadeUp/dropIn 1,4–1,5 s; bounceInWords 1,2 s + 1,35 s (dois animadores); typewriter e scramble
  2,0 s (no **Start**, não no Offset). Para casar com a voz, mova as chaves (`keys.transform`/`keyTime`) ou recrie à mão (§2).
- `typewriter` e `scramble` deixam a linha "andando" se o texto estiver centralizado pela âncora: a âncora já vem do texto
  inteiro, então fica estável; mas o bloco não se recentraliza a cada letra como a nossa `linha()`.
- `jitter` não tem chave: treme o tempo todo (usar só num trecho curto, com `inPoint/outPoint`).

**Teste.** `a.ecproj`, comp `presets`; folha `a_folha.png` (0,2 / 0,5 / 0,8 / 1,2 / 2,0 / 3,0 s): os oito funcionam.

---

## 2. Animador de texto à mão (Range Selector: posição, opacidade, cor, 3D por letra, tremor)

**O que faz / quando usar.** É a técnica central do tutorial de 33 min: um animador com posição Y + opacidade e um Range
Selector cujo **Offset vai de −100 a 100** faz as letras subirem uma após a outra, em rampa. Variações úteis no Reel:
- **Cor que corre pela frase** (Fill Color): o destaque "acende" da esquerda para a direita, sem caixa atrás (regra 4 da skill).
- **3D por letra** (Per-character 3D + Rotation Y): as letras viram como cartas.
- **Wiggly Selector**: tremor por letra só onde se quer (palavra de impacto).

**Na interface (valores do tutorial).** Texto › Animate › Position; Add › Property › Opacity. Position Y ~+140 (o vídeo
usou 30 na tela 1080), Opacity 0. Range Selector: Offset −100 (chave) → +100 em ~20 quadros; Advanced: Ease High 80, Shape
**Ramp Up**. Segundo título: Fill Color animado de laranja para branco, Shape **Square**, Smoothness 100 e Offset de **0 a 100**
("com Square, se começar em −100 a ação repete duas vezes").

**Por script (testado, `b_animador.jsx`).**
```js
var B = "text/animators/animator/";
app.run("layer.addTextAnimator", { layer: "a", properties: ["position", "opacity"] });   // já traz um Range Selector
app.run("prop.set", { layer: "a", path: B + "properties/position", value: [0, 140] });
app.run("prop.set", { layer: "a", path: B + "properties/opacity",  value: 0 });
app.run("prop.set", { layer: "a", path: B + "selectors/rangeSelector/advanced/shape",    value: 1 });  // Ramp Up
app.run("prop.set", { layer: "a", path: B + "selectors/rangeSelector/advanced/easeHigh", value: 80 });
app.run("prop.addKey", { layer: "a", path: B + "selectors/rangeSelector/offset", time: 0.5,  value: -100 });
app.run("prop.addKey", { layer: "a", path: B + "selectors/rangeSelector/offset", time: 1.17, value: 100 });

// cor que corre: End de 0 a 100 (Start 0)
app.run("layer.addTextAnimator", { layer: "b", properties: ["fillColor"] });
app.run("prop.set", { layer: "b", path: B + "properties/fillColor", value: "#C8352B" });
app.run("prop.set", { layer: "b", path: B + "selectors/rangeSelector/end", value: 0 });
app.run("prop.addKey", { layer: "b", path: B + "selectors/rangeSelector/end", time: 1.5, value: 0 });
app.run("prop.addKey", { layer: "b", path: B + "selectors/rangeSelector/end", time: 2.2, value: 100 });

// letras virando em 3D
app.run("layer.enablePerChar3D", { layer: "e", enabled: true });
app.run("layer.addTextAnimator", { layer: "e", properties: ["rotation", "opacity"] }); // cria rotationX/rotationY/rotation
app.run("prop.set", { layer: "e", path: B + "properties/rotationY", value: -90 });     // + opacity 0, shape 1, offset −100→100

// tremor só nesta palavra
app.run("layer.addTextAnimator", { layer: "d", properties: ["position", "rotation"] });
app.run("prop.set", { layer: "d", path: B + "properties/position", value: [0, 22] });
app.run("prop.set", { layer: "d", path: B + "properties/rotation", value: 12 });
app.run("layer.addTextSelector", { layer: "d", animator: 1, kind: "wiggly" });  // wigglySelector/wigglesPerSecond, maxAmount…
```
Propriedades possíveis (`"$EC" exec text.animatorProperties --empty`): position, scale, rotation, opacity, blur, tracking,
fillColor/Hue/Brightness, strokeColor/Width, characterOffset, lineSpacing, sideColor (lado da extrusão, §6) e outras.

**Pegadinhas.**
- **Shape é 0-based:** 0 Square, 1 Ramp Up, 2 Ramp Down (o 3 é o Triangle; o bounceInWords usa 1 e 3). No AE é 1-based.
- `prop.addKey` cria chave **linear**. Suavizar depois com `setTemporalEaseAtKey` (como o `suaviza()` da base) ou `keys.setEase`.
- O caminho do segundo animador é `animator#2`; o seletor wiggly fica em `selectors/wigglySelector/...` e entra em modo
  Intersect (2) com o Range: se o Range estiver em 0–100, treme a palavra inteira.
- Com Ramp Up a linha fica "inclinada" no meio da animação (as letras de trás ainda embaixo): é o visual do tutorial; para
  palavra por palavra no tempo da voz, a nossa `linha()` continua sendo a certa.

**Teste.** `b.ecproj`, comp `animador`; folha `b_folha.png` (0,6–4,5 s): sobe em rampa, cor corre, blurIn começa em 2 s,
TREMOR treme, VIRA vira letra a letra.

---

## 3. Vidro fosco (desfoque só atrás de um cartão)

**O que faz / quando usar.** O fundo fica desfocado **só dentro** de um cartão arredondado, com uma película branca por cima:
o "dock" do macOS/iOS. Num Reel: cartão de dado, pílula de legenda ou balão sobre foto/vídeo sem escurecer a imagem.

**Na interface (tutorial de 33 min).** Retângulo arredondado → Layer › New › Adjustment Layer acima do fundo → Gaussian Blur
alto → Track Matte do ajuste = o retângulo (Alpha). Duplicar o retângulo, tirar o efeito, Opacity **24%** (película).
Para mexer nos três ao mesmo tempo, ligar Size e Roundness das cópias ao de cima (pick whip).

**Por script (testado, `c_vidro_brilho.jsx`).**
```js
var aj = comp.layers.addSolid([1,1,1], "vidro_blur", 1080, 1920, 1); aj.adjustmentLayer = true;
var gb = aj.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
gb.property(1).setValue(60); gb.property(3).setValue(1);            // Repeat Edge Pixels
var m = ret("vidro_matte", 860, 300, 60, [1,1,1], [540,560]);       // retângulo arredondado (shape)
app.run("layer.setTrackMatte", { layer: aj.name, matte: m.name, kind: "alpha" });
var pel = ret("pelicula", 860, 300, 60, [1,1,1], [540,560]); pel.opacity = 24;  // película (via tr(...,"op"))
```
Para o cartão andar, anime o matte e a película juntos (mesma expressão de posição) ou prenda os dois a um nulo.

**Pegadinhas.** O ajuste desfoca **tudo** o que está abaixo dele, inclusive textos de outras cenas: ponha-o logo acima do fundo
que deve borrar. Sem "Repeat Edge Pixels" a borda da imagem escurece no desfoque. Em comp 3D, matte e ajuste em 2D (ver as
pegadinhas da skill).

**Teste.** `c.ecproj`, comp `vidro`; `c_folha.png`: cartão "Vidro fosco" com o fundo borrado só dentro.

---

## 4. Reflexo que atravessa (CC Light Sweep)

**O que faz / quando usar.** Uma faixa de luz passa pelo objeto, dentro do formato dele. Em Reel: "brilho" de cartão, selo,
botão, logo ou número de resultado no momento do destaque (alternativa ao glow, mais "premium").

**Na interface (tutorial).** Effects › CC Light Sweep no retângulo; Light Reception **Cutout** (só a luz, no formato da
camada), Width ~200, Edge Thickness alto, Edge Intensity 100, Sweep Intensity 0 (só as bordas da faixa); animar o Center
de fora a fora.

**Por script (testado).**
```js
var ls = card.property("ADBE Effect Parade").addProperty("CC Light Sweep");
// 1 Center, 2 Direction, 3 Shape (1 linear, 2 smooth, 3 sharp), 4 Width, 5 Sweep Intensity,
// 6 Edge Intensity, 7 Edge Thickness, 8 Light Color, 9 Light Reception (1 Add, 2 Composite, 3 Cutout)
ls.property(2).setValue(-25); ls.property(3).setValue(2); ls.property(4).setValue(90);
ls.property(5).setValue(80); ls.property(6).setValue(0); ls.property(9).setValue(1);
ls.property(1).setValueAtTime(0.5, [-200, 1000]); ls.property(1).setValueAtTime(1.5, [1300, 1000]); // 1 s de passada
```
**Pegadinhas.** O texto do cartão por cima não recebe o reflexo (está em outra camada): para passar também no texto, aplique o
mesmo efeito nele com o mesmo Center (expressão ligando um ao outro) ou faça precomp. Suavize as chaves do Center.

**Teste.** `c_folha.png` (0,8 / 1,0 / 1,2 s): a faixa atravessa o cartão "Reflexo", cortada na borda arredondada.

---

## 5. Transições e fundos embutidos (46 presets)

**O que faz / quando usar.** `anim.applyBuiltinPreset` aplica efeito + chaves prontos. **23 transições** (fadeIn/Out,
wipeInFromLeft/Right/Top/Bottom, diagonalSweepIn, clockReveal, fanOpen, blindsOpen, slatsDown, pixelDissolveIn,
mosaicFadeIn, cardFlipIn/Out, gridDoorsIn, **lensPopIn** (cresce de um círculo esticando a imagem), lineSweepIn, jawsCloseIn…)
e **23 fundos animados** (softGradientDrift, auroraVeil, darkSmoke, bokehDrift, blueprintGrid, sweepingLight, grainyWash,
waterCaustics, pulseRings…). No Reel: entrada de foto/print (lensPopIn, cardFlipIn, wipe) e fundo vivo atrás do texto
(o "nada fica parado" do Neto Editor) sem gerar vídeo. Lista: `"$EC" exec anim.builtinPresets --empty --json`.

**Por script (testado, `e_presets_embutidos.jsx`).**
```js
app.run("layer.newSolid", { name: "fundo", color: "#222222" });
app.run("anim.applyBuiltinPreset", { preset: "softGradientDrift", layers: ["fundo"] });  // vira um 4-Color Gradient animado
comp.time = 0.5;                                                                          // chaves nascem no CTI
app.run("anim.applyBuiltinPreset", { preset: "lensPopIn", layers: ["foto0"] });           // CC Radial ScaleWipe 0,5→1,5 s
```
Efeitos por trás: lensPopIn = CC Radial ScaleWipe (1 s); cardFlipIn = Card Wipe (1,4 s); wipeInFromLeft = Linear Wipe (1 s).

**Pegadinhas.**
- Como os presets de texto, começam em `comp.time`.
- **cardFlipIn fica vazio na primeira metade** (as cartas ainda de lado até ~0,7 s): comece ~0,6 s antes de quando a foto
  deve aparecer.
- As transições são de entrada da camada, não "troca de cena": a nossa câmera com borrão continua sendo a transição entre cenas.
- Os fundos usam as cores do preset (o softGradientDrift vem azul/verde/roxo/laranja): troque as cores do 4-Color Gradient
  para as da marca.

**Teste.** `e.ecproj`, comp `embutidos`; `e_folha.png` e `e2_folha.png` (card flip quadro a quadro).

---

## 6. Advanced 3D: extrusão de texto e forma, com luz

**O que faz / quando usar.** No renderizador Advanced 3D, texto e shape ganham **profundidade de verdade** (Geometry Options ›
Extrusion Depth, Bevel), com cor de lateral e sombreado por luz. No Reel: número de impacto ("3x"), logo ou ícone girando
em 3D sem gerar vídeo de IA.

**Na interface (tutorial de 13 min).** Composition Settings › 3D Renderer › **Advanced 3D** (ou o botão do renderizador no
visor). Ligar o cubo 3D da camada; abrir Geometry Options; Extrusion Depth 100; animar Rotation Y; trocar a cor para ver o
sombreado.

**Por script (testado, `g_seq_3d.jsx`).**
```js
app.run("comp.renderer", { renderer: "advanced3d" });
x.threeDLayer = true;                                         // texto "3D", SF Pro Heavy 420
app.run("prop.set", { layer: "x3d", path: "geometryOptions/extrusionDepth", value: 140 });
app.run("prop.set", { layer: "x3d", path: "geometryOptions/bevelStyle", value: 1 });
app.run("prop.set", { layer: "x3d", path: "geometryOptions/bevelDepth", value: 6 });
app.run("layer.addTextAnimator", { layer: "x3d", properties: ["sideColor"] });             // cor da lateral
app.run("prop.set", { layer: "x3d", path: "text/animators/animator/properties/sideColor", value: "#5A100B" });
var lu = comp.layers.addLight("luz", [540,960]); lu.lightType = LightType.POINT;            // + uma AMBIENT a 45%
// shape: estrela com geometryOptions/extrusionDepth 80 e Rotate Y 0→360
```
**Pegadinhas.** Sem luz a extrusão fica chapada (a lateral não se distingue): use uma luz pontual + uma ambiente ~45%.
`materialOptions` (specular, metal…) também fica em caminho de `prop.set`. O tutorial de 17 min disse que a profundidade de
campo da câmera "não funcionou" no preview: para fundo desfocado, use Gaussian Blur na camada de fundo.

**Teste.** `g.ecproj`, comp `seq3d`; `g_folha.png`: "3D" vermelho com lateral escura e bisel; estrela extrudada girando.

---

## 7. Sequence Layers (camadas em fila, com dissolve)

**O que faz / quando usar.** Põe camadas uma depois da outra, com sobreposição opcional e dissolve: lista de itens que
se trocam no mesmo lugar ("UM, DOIS, TRÊS…"), galeria de fotos em corte seco ou sequência de quadros de 4 em 4.
O tutorial de 33 min usou isso (com o plugin dele, "steps" = 4 quadros) para trocar fotos dentro de um cartão.

**Por script (testado).**
```js
for (var i = 0; i < 4; i++) comp.layer("s" + i).outPoint = 0.6;   // apara ANTES
app.run("layer.sequence", { layers: ["s0","s1","s2","s3"], overlap: true, duration: 0.1, transition: "dissolveFront" });
// resultado: s0 0–0,6 · s1 0,5–1,1 · s2 1,0–1,6 · s3 1,5–2,1
```
**Pegadinhas.** O comando usa a duração de cada camada: sem aparar antes, a 2ª começa no fim do comp (3,9 s, 7,8 s…).
Retorna `null` (confira os `inPoint`). `duration` é a sobreposição, não a duração de cada item.

**Teste.** `g_folha.png` (0,3 / 0,55 / 0,8 / 1,3 s): UM → (dissolve) DOIS → TRÊS.

---

## 8. Pequenos achados

- **Ease-out pelo gráfico de velocidade** (iniciante: "arrastar as alças para a esquerda" = começa rápido e assenta devagar):
  por script é influência **baixa** na 1ª chave e **alta** na 2ª. Testado (`h_ease.jsx`): de 100 a 980 px em 1 s passa por
  318 px em 0,1 s e 856 px em 0,5 s.
  ```js
  p.setTemporalEaseAtKey(1, [new KeyframeEase(0,10)], [new KeyframeEase(0,10)]);
  p.setTemporalEaseAtKey(2, [new KeyframeEase(0,90)], [new KeyframeEase(0,90)]);
  ```
- **Grade com lente** (Grid + CC Lens, tutorial de 13 min): fundo "tecnológico" com bojo no meio. Grid: 2 Size From = 3
  (largura e altura), 4/5 Width/Height 60, 6 Border 2, 9 Color. CC Lens: Center, Size 60, Convergence 0. **O CC Lens recorta
  em círculo** tudo fora da lente (fica transparente): aplique num sólido maior que a área visível. Testado em `c_folha.png`.
- **Desfoque direcional** (`ADBE Motion Blur` = Directional Blur: 1 Direction 90, 2 Blur Length 120→0 durante a entrada
  lateral) dá rastro de velocidade em texto que chega de lado. Testado em `c_folha.png` ("RÁPIDO").
- **Atalhos de fluxo citados** (iguais ao AE): V seleção, T texto, Q formas (segurar para retângulo/arredondado/elipse/
  polígono/estrela), G caneta, Cmd+D duplicar, Cmd+Shift+D dividir camada (`edit.splitLayer`), Cmd+Y sólido
  (`layer.newSolid`), F9 Easy Ease, P/S/R/T abrem posição/escala/rotação/opacidade, N fim da área de trabalho (B início),
  Cmd+Shift+C precompor (`layer.precompose`). Dock "Align" alinha ao comp; arrastar a área de trabalho para pré-visualizar
  em loop curto.
- **Lottie, texto em caminho, estrela de 3 pontas, trim com cap redondo**: já cobertos na skill.

---

## Limitações e bugs citados nos vídeos

(Relatos de quem gravou; a maioria é de interface, não afeta o fluxo por script. Versões da época do lançamento.)

1. **Footage importado é cortado ao tamanho do comp** ao entrar na timeline (no AE a camada mantém a duração do arquivo).
   Por script: confira `outPoint`/`source.duration` e estenda se for usar Time Remap.
2. **Áudio some no começo da prévia** até o arquivo carregar (some depois de um tempo). Irrelevante para nós: não usamos prévia.
3. **Cmd/Ctrl + setas não andam quadro a quadro** (setas cima/baixo trocam a camada). O tutorial de 13 min usou Page Up/Down para andar quadro a quadro.
4. **Edição de texto "prende" o teclado:** espaço digita espaço em vez de tocar; para sair, clicar em outra camada
   (`text.endEdit` por script).
5. **Ligar o 3D com várias camadas selecionadas** só afeta uma; mudar escala de várias ao mesmo tempo também. Por script não há
   esse problema (`layer.setSwitch` com `layers: [...]` ou laço).
6. **Prender camada 3D a nulo com câmera** fez as camadas pularem no vídeo de 17 min (compensação de pai). É o mesmo caso da
   nossa pegadinha `filho()`: depois de `parent`, zere escala/giro ou use `layer.setParent` com `compensate:false`.
7. **P/S/R às vezes precisa de dois toques** para abrir a propriedade.
8. **Profundidade de campo da câmera não apareceu** no preview (Depth of Field ligado, Focus Distance ajustado). Contorno:
   Gaussian Blur na camada de fundo.
9. **Precompor (Cmd+Shift+C) "não funcionou"** no tutorial de 33 min (ele criou um comp novo e arrastou para dentro); no de
   17 min funcionou. Por script `layer.precompose` existe; conferir o resultado.
10. **"Criar nulo e prender as selecionadas" e "cortar o excesso"** (Ctrl+Shift+D no fim) não existem como botão: o autor usa um
    plugin pago. Por script: `layer.newNull` + `parent`; `edit.splitLayer` ou `outPoint`.
11. **Sem conta-gotas** para pegar cor da referência (ele "chutou" a cor). Pegar o hex com Python/Pillow na folha.
12. **Fila de render com poucos presets** (sem QuickTime na lista do Windows). Irrelevante: render é sempre com o Leonam.
13. **Interface lenta com footage grande** ("laggy"), preview em 1/4 deixa as formas serrilhadas. Em compensação, segurou a cena
    3D sem travar onde o AE dele travava.
