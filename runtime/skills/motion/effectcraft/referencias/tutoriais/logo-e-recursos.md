# Animação de logo e recursos do EffectCraft: dois tutoriais em português (27/10/2026)

Fontes:
- **"Animando a logo da Nike | Minicurso de EffectCraft"** (Guilherme Nau, @naumotion, 39 min): youtube.com/watch?v=MBTxIEJnZJ0
- **"O After Effects tem um novo rival?"** (28 min): o autor refaz no EffectCraft um tutorial de After Effects (astronauta no céu, palavra atrás dele, câmera sobe para o espaço): youtube.com/watch?v=aXvohyQaeng

Tudo foi testado por script em `~/Developer/artcraft/tutoriais/logo-pt/`, com uma logo própria (onda + "ONDA"; nada da Nike), e conferido só por quadros (`folha.py`). Não houve render.

| Teste | Script | Projeto | Folha |
|---|---|---|---|
| Logo inteira (técnicas 2 a 8) | `logo.jsx` | `logo.ecproj` (comps `Final`, `Logo`, `simbolo_pre`) | `folha_logo.png` |
| Do arquivo da logo até camadas separadas (técnica 1) | `vetor.jsx` + `onda.svg`, `logo_raster.png` | `vetor.ecproj` (comps `Vetor`, `Raster`) | `folha_vetor.png`, `folha_raster.png` |
| Pegadinha do feather | `feather_teste.jsx` | `feather_teste.ecproj` (A, B, C) | `folha_feather.png` |
| Câmera com pico no meio (vídeo 2) | `transicao3d.jsx` | `transicao3d.ecproj` (comp `Rival`) | `folha_transicao.png` |

Conferir: `/usr/bin/python3 ~/.claude/skills/motion-effectcraft/ferramentas/folha.py logo.ecproj Final out.png 0.3 0.8 1.2 1.5 1.7 2.0 2.3 2.7 3.9`

## O que o minicurso monta (a sequência inteira, 4 s)

1. 0 → 1 s: o símbolo entra grande e assenta (escala 190% → 100%, ease-out forte).
2. 0 → 2 s: um contorno branco de 20 px com brilho se desenha (Trim Paths) e "corre" (Offset 0 → 60°).
3. 1,33 → 2,0 s: o preenchimento aparece da esquerda para a direita por uma máscara com feather alto.
4. ~1,9 → 2,5 s: o contorno some (opacidade 100 → 0).
5. ~1,9 → 2,6 s: a palavra desce de cima com opacidade 0 → 100.
6. Comp final quadrada de 1080 com a logo pré-composta, sobre um sólido com Gradient Ramp (preto → vermelho escuro) que gira devagar até 4 s.

Na folha: 0,3–1,2 s só o traço com brilho; 1,5 s o preenchimento entra pela esquerda; 2,0 s preenchido com contorno; 2,7 s a palavra assentou; 3,9 s final.

---

## 1. Do arquivo da logo até camadas separadas

**O que faz e quando usar:** transforma a logo do cliente (SVG, PNG) em formas editáveis, uma camada por peça (símbolo e palavra), em branco. É o passo zero de qualquer animação de logo: sem as peças separadas não dá para animar uma de cada vez.

**Na interface (minicurso, 1–9 min):**
- No VectorCraft: deixe cada peça num layer, depois Ctrl+Shift+S → SVG, sem "responsivo", com Object IDs/layer names. O arquivo nativo do VectorCraft ainda **não** abre no EffectCraft.
- No EffectCraft: New Composition 1080×1080 → arrastar o SVG para o Project e para a timeline → efeito **Invert** (a logo era preta) → botão direito na camada ▸ **Create Shapes from Vector Layer**.
- Ctrl+D para duplicar → em cada cópia, abra Contents e apague o grupo que não é dela → Enter para renomear ("Nike", "símbolo").
- Um **Null** com Parent nas duas camadas serve para reduzir tudo junto. Depois de usar, o nulo pode ser apagado.

**Por script (funcionou):**
```js
var it = app.project.importFile(new ImportOptions(new File(PASTA + "onda.svg")));   // os <g id> viram grupos
var l = comp.layers.add(it);
app.run("layer.create", { op: "shapesFromVector", layers: [l.index] });   // camada "onda.svg Outlines", grupos "palavra" e "simbolo"
var sh = comp.layer(1); comp.layer(2).enabled = false;
var dup = sh.duplicate(); dup.name = "palavra"; sh.name = "simbolo";
sh.property("ADBE Root Vectors Group").property("palavra").remove();
dup.property("ADBE Root Vectors Group").property("simbolo").remove();
// as formas vêm na cor original: pinte cada Fill (o Invert ficou na camada do SVG)
function pinta(g){ for (var i=1;i<=g.numProperties;i++){ var q=g.property(i);
  if (q.matchName=="ADBE Vector Graphic - Fill") q.property("ADBE Vector Fill Color").setValue([1,1,1,1]); else if (q.numProperties) pinta(q); } }
// Só existe PNG? Auto-trace gera uma camada nova com uma máscara por contorno (8 na logo de teste):
app.run("layer.autoTrace", { layer: lr.index, channel: "luminance", invert: true, tolerance: 1, threshold: 50, applyToNewLayer: true });
```
No nosso fluxo o mais curto continua sendo `edit.pasteSvg` com o `<path>` embutido no `.jsx`: a forma já nasce com a cor do SVG.

**Pegadinhas:**
- O **Invert não passa para as formas** criadas por `shapesFromVector`: elas saem pretas. Troque a cor do Fill.
- `shape.fillStroke` por script falha com "select a shape layer". Mude a cor pela propriedade.
- `layer.centerAnchor` por script deixou a âncora em 540,540 (o meio da comp), não no meio do desenho. Calcule a âncora com `sourceRectAtTime` (técnica 3).
- O SVG importado com `width/height` em px veio em px (1080 → 1080). A regra dos ×4/3 vale para SVG em pt: confira sempre `sourceRectAtTime`.

**Teste:** `vetor.jsx` → `folha_vetor.png` (símbolo e palavra separados, em branco), `folha_raster.png` (auto-trace do PNG).

## 2. Escala de entrada com gráfico de velocidade (o "tranco" da logo)

**O que faz e quando usar:** a peça chega rápido e freia devagar até parar. É o ease-out exponencial que faz a animação parecer de motion designer. Use em toda entrada de logo e de peça grande. Para peça séria, fica no lugar da mola (veja GUIA, reveal do NRR Day).

**Na interface:** S abre a escala → relógio (keyframe) em 1 s no valor final → volte a 0 e aumente "até sobrar um pixel nas bordas" (Ctrl/Cmd + arrastar para ajuste fino); depois ele exagera para ~190%. Selecione as chaves → slider de easing em **90%**. No **Graph Editor** (Fit/auto-zoom): **primeira chave com influência 0, última com 100**. Isso dá o pico de velocidade logo no começo e uma chegada longa. Shift + arrastar a alça amarela edita a curva à mão.

**Por script (testado):**
```js
// [tempo, valor, influênciaEntrada, influênciaSaída]; 0 não é aceito (mínimo 0,1)
function KV(prop, chaves) {
  for (var i=0;i<chaves.length;i++) prop.setValueAtTime(chaves[i][0], chaves[i][1]);
  for (var i=0;i<chaves.length;i++) {
    var v=prop.value, n=(v instanceof Array)?v.length:1;
    if (prop.propertyValueType==PropertyValueType.TwoD_SPATIAL||prop.propertyValueType==PropertyValueType.ThreeD_SPATIAL) n=1;
    var a=[],b=[]; for (var d=0;d<n;d++){ a.push(new KeyframeEase(0,Math.max(0.1,chaves[i][2]))); b.push(new KeyframeEase(0,Math.max(0.1,chaves[i][3]))); }
    prop.setTemporalEaseAtKey(i+1,a,b);
  }
}
KV(tr(simbolo,"esc"), [[0,[190,190],0,0.1],[1.0,[100,100],100,0]]);
```
Curva medida (posição 100 → 900 em 1 s, uma amostra a cada 0,1 s): influência 90/90 = 100, 104, 117, 148, 215, **500**, 785, 852, 883, 896, 900 (pico no meio). Com 95 na saída da 1ª chave e 5 na entrada da 2ª: 100, 103, 113, 131, 159, 199, 255, 333, 445, 618, 900 (acelera até o fim). **Para frear no fim, a influência alta vai na chave de chegada.**

**Pegadinhas:** `KeyframeEase(0, 0)` dá erro ("influence must be between 0.1 and 100"). Em posição espacial o ease é um só (n = 1), não um por eixo.

**Teste:** `logo.jsx`, camada `simbolo` (comp `Logo`).

## 3. Ponto de ancoragem no lugar certo

**O que faz:** a escala e o giro partem do ponto de ancoragem. Fora do lugar, a logo "escorrega" ao crescer.

**Na interface:** tecla **Y** (Pan Behind) e arrastar o alvo branco; ou o script **FastWork Lite** do autor (File ▸ Script ▸ Run Script File), que reposiciona a âncora e aplica easing. A versão completa é paga e roda no After Effects.

**Por script:**
```js
var R = camada.sourceRectAtTime(0, false);
tr(camada,"anc").setValue([R.left + R.width/2, R.top + R.height/2]);   // e a posição vai onde a peça deve ficar
```
**Teste:** `logo.jsx` (âncora do símbolo e da palavra no centro do desenho).

## 4. Contorno que se desenha (Trim Paths) com brilho

**O que faz e quando usar:** uma linha percorre o contorno da logo antes do preenchimento. É o efeito de "assinatura" ou de "neon" de vinheta.

**Na interface:** Ctrl+D no símbolo → renomear "símbolo outline" → S e tirar a animação de escala (o relógio) → voltar ao começo → **Parent no símbolo** → Fill: nenhum (o quadrado com risco vermelho) → Stroke sólido branco → Contents ▸ Add ▸ **Trim Paths** → End: chave em 2 s com 100, em 0 s com 0 → **Offset**: chave 0 → **0x+60°** → easing **30%** nas duas chaves → Stroke **20 px** → efeito **Glow** (não o VR Glow), **Glow Radius ~30**. Ele salva logo depois de pôr o efeito ("pode crashar").

**Por script (testado):**
```js
app.run("edit.pasteSvg", { svg: ONDA_SVG, name: "simbolo_outline" });
var c = logo.layer("simbolo_outline");
c.parent = simbolo;                                    // ver pegadinha: zere escala e posição depois de prender
tr(c,"esc").setValue([100,100]); tr(c,"pos").setValue([CX,CY]);   // CX,CY = âncora do pai
var g = c.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
g.property("ADBE Vector Graphic - Fill").enabled = false;
app.run("layer.addShapeItem", { layer: "simbolo_outline", kind: "stroke", group: "contents/path" });
app.run("layer.addShapeItem", { layer: "simbolo_outline", kind: "trim",   group: "contents/path" });
var st = g.property("ADBE Vector Graphic - Stroke"), trim = g.property("ADBE Vector Filter - Trim");
st.property("ADBE Vector Stroke Width").setValue(20); st.property("ADBE Vector Stroke Color").setValue([1,1,1,1]);
st.property("ADBE Vector Stroke Line Cap").setValue(2);                       // ponta redonda
KV(trim.property("ADBE Vector Trim End"),    [[0,0,30,30],[2.0,100,30,30]]);
KV(trim.property("ADBE Vector Trim Offset"), [[0,0,30,30],[2.0,60,30,30]]); // em graus
c.property("ADBE Effect Parade").addProperty("ADBE Glo2").property(3).setValue(30);
KV(tr(c,"op"), [[1.9,100,50,50],[2.5,0,50,50]]);                             // some depois da revelação
```
Variante que ele mostra no meio do vídeo: traço grosso e vermelho (111 px) para enxergar o trim. Ela funciona como transição: animar `Stroke Width` de grosso para fino junto com a cor.

**Pegadinhas:**
- **Prender (parent) compensa a escala do pai no instante 0.** Com o pai a 190%, o filho virou 52,6% e saiu do lugar. Depois de `parent`, zere a escala (100) e ponha a posição na âncora do pai. É a mesma regra do `filho()` do Diverno.
- O trim e o stroke entram no grupo `contents/path` (nome do grupo do `pasteSvg`), não na raiz.
- No início o símbolo está a 190% e o contorno, preso a ele, nasce fora do quadro à esquerda. É o comportamento do tutorial. Se quiser o traço inteiro na tela, comece a escala menor.

**Teste:** `logo.jsx` → `folha_logo.png` (0,3 / 0,8 / 1,2 s).

## 5. Preenchimento revelado por máscara com feather (wipe)

**O que faz e quando usar:** o branco "lava" a logo da esquerda para a direita, com borda macia. É a passagem do contorno para a logo cheia.

**Na interface:** no símbolo (branco), por volta de 1:20 → **Q** (ferramenta retângulo) **com a camada selecionada**: tem de criar máscara, não shape. Se tudo ficar branco, você criou uma forma: Ctrl+Z. → M abre Mask 1 → chave do Mask Path → avance e crie outra → volte à primeira e arraste a máscara toda para fora, à esquerda → easing 50% (depois ele usa 19% e aproxima as chaves, porque "aqui funciona um pouquinho diferente do After") → **Mask Feather** alto.

**Por script (testado):**
```js
// o preenchimento vai numa PRECOMP (ver pegadinha)
var pre = app.project.items.addComp("simbolo_pre", W, H, 1, DUR, FPS); pre.openInViewer();
app.run("edit.pasteSvg", { svg: ONDA_SVG, name: "onda" });
logo.openInViewer(); var p = logo.layers.add(pre);
app.run("layer.addMask", { layer: p.index, shape: "rect", rect: [-2600, -1500, 2600, H + 3000] });
var mk = p.property("ADBE Mask Parade").property(1);
mk.property("ADBE Mask Feather").setValue([220, 220]);
var f0 = mk.property("ADBE Mask Shape").value, f1 = new Shape();
f1.vertices = [[-2600,-1500],[3300,-1500],[3300,H+1500],[-2600,H+1500]]; f1.closed = true;
var sh = mk.property("ADBE Mask Shape"); sh.setValueAtTime(1.33, f0); sh.setValueAtTime(2.0, f1);
sh.setTemporalEaseAtKey(1,[new KeyframeEase(0,50)],[new KeyframeEase(0,50)]);
sh.setTemporalEaseAtKey(2,[new KeyframeEase(0,50)],[new KeyframeEase(0,50)]);
```

**Pegadinha grande (descoberta no teste):** **máscara com feather direto numa shape layer escurece o desenho perto da caixa dele**, mesmo com a borda da máscara a 2.000 px de distância. A onda ficou em degradê cinza (141 de 255 na parte grossa). Um retângulo invisível para aumentar a caixa não resolveu. **Pré-compor o desenho resolveu** (255 puro). Teste A × C em `folha_feather.png`. Regra: máscara com feather vai numa camada de precomp (a caixa é o quadro inteiro), não na shape.

**Teste:** `logo.jsx` (camada `simbolo` = precomp `simbolo_pre`) → `folha_logo.png` 1,5 / 1,7 / 2,0 s; `feather_teste.jsx` → `folha_feather.png`.

## 6. Palavra que desce com opacidade (e a tecla [)

**O que faz:** a palavra entra quando o símbolo termina, descendo alguns pixels e acendendo.

**Na interface:** âncora no meio → tecla **[** (colchete) com a camada selecionada: o início da camada vai para a agulha (onde a máscara termina) → **T** (opacidade) e **P** (posição) com chave no começo → **U** mostra só o que tem chave → avance, crie as chaves finais → **slider 100%** nas duas → volte à primeira, opacidade 0 e o Y menor (arrastar o 2º número para a esquerda = sobe).

**Por script (testado):**
```js
KV(tr(t,"pos"), [[1.9,[560,200],0.1,100],[2.6,[560,330],100,0.1]]);
KV(tr(t,"op"),  [[1.9,0,0.1,100],[2.6,100,100,0.1]]);
t.inPoint = 1.9;                      // o "[" do teclado
```
Para a palavra **subir de trás de uma linha** (sem aparecer fora dela), use uma máscara de trilha parada: `layer.newShape` retângulo + `layer.setTrackMatte` (alpha) e anime só o texto. O script rodou sem erro, mas essa variante **não foi conferida por quadro**: confira antes de usar.

**Teste:** `logo.jsx` → `folha_logo.png` 2,0 / 2,3 / 2,7 s.

## 7. Fundo com Gradient Ramp girando

**O que faz:** o fundo não fica chapado. Um degradê preto → vermelho escuro gira devagar atrás da logo.

**Na interface:** comp final 1080×1080 → arrastar a comp da logo (ele fez a comp da logo com 3.800 px e reduziu a 50% na final, para a escala de entrada ter folga) → New ▸ **Solid** abaixo → efeito **Gradient Ramp** ("Ramp") → End Color vermelho escuro → **S** aumenta bem o sólido → **R** (rotação) com chave em 0 e em 4 s → Easy Ease.

**Por script (testado):**
```js
var bg = fin.layers.addSolid([0,0,0], "fundo", W, H, 1);
var ramp = bg.property("ADBE Effect Parade").addProperty("ADBE Ramp");   // pontos em px da camada (no CLI eles aparecem em 0..1)
ramp.property(1).setValue([0,0]);        ramp.property(2).setValue([0,0,0,1]);
ramp.property(3).setValue([W*0.8,H]);    ramp.property(4).setValue([0.33,0.02,0.02,1]);
tr(bg,"esc").setValue([300,300]);        // maior que o quadro para girar sem mostrar borda
KV(tr(bg,"rot"), [[0,0,33,33],[4,90,33,33]]);
```
**Pegadinha:** no `effect.list` o Start/End of Ramp aparece normalizado (0,5; 0). Pelo modelo do AE (`addProperty("ADBE Ramp")`) os valores são em px (540,0 → 540,1080).

## 8. Motion blur

**Na interface:** a chave de motion blur da camada e a da comp. O minicurso não mexe em valores. **Por script:** `comp.motionBlur = true; comp.shutterAngle = 180; camada.motionBlur = true;` em todas as camadas que se movem (na precomp também). Na transição de câmera (técnica 9), o borrão aparece no quadro do pico de velocidade (`folha_transicao.png`, 2,1 s).

## 9. Câmera 3D com o pico de velocidade no meio da transição (vídeo 2)

**O que faz e quando usar:** duas cenas montadas uma acima da outra no espaço 3D. A câmera fica quase parada na primeira, dispara para cima e assenta na segunda. O pico de velocidade fica no meio, onde o borrão esconde a emenda. É a mesma lógica da regra 3 da SKILL (câmera só na troca de cena).

**Na interface (vídeo 2):** importar PNGs (astronauta, nuvens, céu, Terra, espaço) → ligar 3D → nuvens em Z diferentes (uma atrás, uma na frente do astronauta, duplicadas) → texto 3D **atrás** do astronauta → câmera presa a um **Null** → chaves de posição no nulo (3 s para a cena 1, um leve avanço) → Graph Editor: **"pico de velocidade bem grande no meio"** da subida → **transparência** no céu durante a troca → para a próxima transição, **duplicar o nulo, apagar a última chave e prender o primeiro no segundo** (encadeia as transições sem mexer na anterior).

**Por script (testado):**
```js
var cam = comp.layers.addCamera("Cam", [960,540]);
var nl = comp.layers.addNull(); nl.threeDLayer = true;
T(nl).property("ADBE Anchor Point").setValue([0,0,0]); T(nl).property("ADBE Position").setValue([960,540,0]);
cam.parent = nl;
var P = T(nl).property("ADBE Position");
P.setValueAtTime(0,[960,540,60]); P.setValueAtTime(1.5,[960,540,0]);         // avanço lento na cena 1
P.setValueAtTime(2.7,[960,-1300,0]); P.setValueAtTime(5,[960,-1300,120]);     // voo e assentada na cena 2
var e0=[new KeyframeEase(0,33)], eF=[new KeyframeEase(0,85)];
P.setTemporalEaseAtKey(1,e0,e0); P.setTemporalEaseAtKey(2,eF,eF); P.setTemporalEaseAtKey(3,eF,eF); P.setTemporalEaseAtKey(4,e0,e0);
P.setSpatialTangentsAtKey(2,[0,0,0],[0,0,0]); P.setSpatialTangentsAtKey(3,[0,0,0],[0,0,0]);  // sem "barriga" espacial
// o céu some no meio do voo
var O = T(ceu).property("ADBE Opacity"); O.setValueAtTime(1.95,100); O.setValueAtTime(2.35,0);
```
Curva medida do Y (a cada 0,15 s): 540, 524, 463, 300, −380, −1060, −1223, −1284, −1300. O salto maior fica no meio, como no vídeo.

**Pegadinhas:**
- O fundo da cena 2 tem de ficar **atrás de tudo e enorme** (z 1700, escala 600%). Sem isso, a borda do céu da cena 1 aparece em cima da cena 2 (primeira folha do teste). O vídeo resolve o mesmo problema com a transparência no céu; use as duas coisas.
- No 3D a ordem é a do Z, não a da pilha. A palavra entre o fundo e o astronauta precisa de um Z entre os dois (600, entre 1500 e 200).
- Ligar 3D por script **não** fez a camada pular (960,540,0 antes e depois). O pulo que o autor viu é da interface (ver abaixo).
- As pegadinhas de câmera de `camera-primeiros-testes.md` continuam valendo (fundo maior que o quadro, quadro exatamente no fim da comp sai vazio).

**Teste:** `transicao3d.jsx` → `folha_transicao.png` (0,5 a 1,9 s cena 1 com a palavra atrás do "astronauta"; 2,1 s borrão do pico; 2,3 s em diante cena 2).

---

## Recursos e limites do EffectCraft citados

**Recursos que usamos ou podemos usar:**
- Interface e atalhos do After Effects: S, P, T, R, M, U, [ e ], Y (Pan Behind), Q (retângulo/máscara), V, H, Ctrl+D, N (fim da área de trabalho), Graph Editor com Fit, slider de easing por porcentagem. Dá para trocar o idioma em Settings ▸ General ▸ Language. O autor usa em inglês para os nomes baterem com os tutoriais.
- **Create Shapes from Vector Layer** (`layer.create` op `shapesFromVector`; também `shapesFromText` e `masksFromText`) e **Auto-trace** (`layer.autoTrace`): de SVG ou PNG para formas e máscaras.
- **Scripts .jsx do After Effects rodam** (File ▸ Script ▸ Run Script File). O autor distribui o FastWork Lite: âncora e easing.
- Trim Paths com Offset, Stroke Taper/Wave, Glow e VR Glow, Gradient Ramp, Invert, máscaras com feather e path animado, Parent, Null, Solid, precomp com snap, câmera de dois nós, camadas 3D, texto 3D.
- Render Queue: H.264 com preset de 40 Mbps, trecho pela área de trabalho (N leva o fim até a agulha). **Para nós vale a regra 10 da SKILL: quem renderiza é o Leonam, no app.**

**Limites e defeitos apontados:**
- O arquivo do **VectorCraft não abre no EffectCraft** (ainda). Exporte SVG.
- **Efeito pode travar o app**: o autor salva (Ctrl+Shift+S) logo depois de aplicar o Glow e conta com o autosave.
- Comp de 3.800 px pesa: ele trabalha com a prévia em **Quarter**. O render sai em resolução cheia.
- **Máscara funciona "um pouquinho diferente" do After**: ele aproxima as chaves e baixa o easing para 19% para o wipe ficar fluido. No nosso teste a diferença real foi o **feather escurecendo a shape layer** (técnica 5: pré-compor).
- Composition Settings só aparece clicando na comp (no Project ou na aba). Na camada de imagem não aparece.
- Q sem camada selecionada cria **forma**, não máscara: tudo fica branco. Ctrl+Z e repita com a camada selecionada (por script use `layer.addMask`; `shape.toolOptions {createsMask:true}` muda o padrão da ferramenta).
- Vídeo 2: o app **demora a abrir**; ao ligar o **3D, as camadas pulam de lugar** ("sempre vão lá pra cá", na interface; por script não aconteceu); "tem alguns bugs, alguns defeitos", mas "tudo que faz no After Effects dá pra fazer nele".

## Como isto entra no nosso motor

- A vinheta de logo (`vinhetaLogo` em `lib/base.jsx`) já faz traço com Trim → preenchimento acende → traço some, com opacidade. O minicurso acrescenta duas coisas que valem testar quando ele pedir uma logo nova: o **wipe com feather** no lugar do fade do preenchimento (sempre em precomp) e o **Offset 0 → 60°** no trim, que faz a linha "correr".
- A escala de entrada com **0,1/100 de influência** é um ease-out exponencial sem mola, o tipo de movimento que ele aprovou no reveal do NRR Day.
- Não houve render. Antes de qualquer uso em vídeo dele, abrir o projeto no EffectCraft para o preview (regra 10).
