# Câmera 3D com o "Camera3D Toolkit Pro", refeita por script (27/10/2026)

**Vídeo:** "Camera 3D Toolkit Pro: The Easiest Way to Use After Effects Cameras" (youtube.com/watch?v=Eekm_Hf2wuU, 7min21s, em inglês).
O vídeo mostra uma **extensão paga do After Effects** (Edgard St Felix, v2.2), não o EffectCraft. O painel tem botões e sliders que montam câmera, nulo e chaves sozinhos. O EffectCraft não roda essa extensão, mas cada botão vira poucas linhas de script com as mesmas ideias. O exemplo do vídeo é um mosaico de fotos de jogadores em 3D, com a câmera voando de rosto em rosto, e um mapa-múndi com rota.

**Código completo testado:** `camera-toolkit.jsx`, nesta pasta (cópia de `~/Developer/artcraft/tutoriais/camera-toolkit/toolkit.jsx`).
Cada função corresponde a um botão do painel: `setup`, `espalhar`, `girar`/`empurrar`, `alvo` (com `rampa`), `dof`, `opacidadePorDistancia`, `autofoco`, `tremor`, `snap`, `match`, `swapFoco` e o bloco do mapa.
Projeto: `toolkit.ecproj`, com 10 comps (1080×1920, 30 fps). Folhas: `f1.png` a `f10.png` na mesma pasta. Tudo foi conferido só por quadros (`folha.py`), sem render.

Painel do vídeo e o valor padrão de cada controle:

| Seção | Controles | Padrão |
|---|---|---|
| Topo | Quick, Setup, Match, Reset | — |
| Spacing | X, Y, Z, D, Random, Random Rot | 0 |
| Animation | setas de giro (Pa/Ti/Ro = pan, tilt, roll) e setas de posição | 45° em 2 s; 1000 px |
| Movement | Px (distância), t (duração), Target, Look At / Snap, Overlap | 1000 px, 2 s |
| Focus & DOF | Apt, Blur, Op., Swap, Auto Focus | 1, 1, 0 |
| Speed & Map | Min% (rampa), Apply, S+R, In/Out, Map, 3D Trace | 50% |
| Camera Shake | Preset, Amp., Freq., Apply, Remove | 15, 1,5 |

---

## Base: "Setup" (nulo com a câmera dentro)

**Na interface:** com as camadas selecionadas, o botão Quick liga o 3D e espalha as camadas no Z. O Setup cria a câmera presa a um nulo, e o Reset desfaz tudo.

**Por script:**
```js
var rig = comp.layers.addNull(); rig.threeDLayer = true; rig.name = "Rig";
tr(rig,"anc").setValue([0,0,0]); tr(rig,"pos").setValue([W/2, H/2, 0]);
app.run("layer.newCamera", { name: "Cam", type: "oneNode", position: [W/2, H/2, -D] });
var cam = comp.layer("Cam"); cam.parent = rig; tr(cam,"pos").setValue([0,0,-D]);   // posição LOCAL, depois de prender
```
Use câmera **de um nó**: quem aponta é o giro do nulo. A câmera fica a D px atrás do nulo. Com D = 1000 e zoom 1500, uma foto de 600 px aparece com ~900 px de largura num quadro de 1080.

**Pegadinhas:** o nulo nasce com âncora (50,50). Defina a posição da câmera **depois** do `parent`, senão ela herda a compensação. Para criar a câmera use `app.run("layer.newCamera",{type:"oneNode"})`, porque `comp.layers.addCamera` sempre cria uma de dois nós.

---

## 1. Spacing: espalhar fotos no espaço (+ aleatório e giro aleatório)

**O que faz:** transforma um mosaico chapado em uma nuvem de fotos com profundidade. Qualquer movimento de câmera ganha paralaxe. Num Reel, serve de abertura com "o elenco" ou de parede de prints ou depoimentos.

**Na interface:** selecione as camadas e use os sliders X, Y e Z para espalhá-las por igual (também dá para digitar o valor). Para variar, digite **500** no campo e clique em Random: cada camada se desloca até 500 px. O Random Rot gira cada camada um pouco.

**Por script (testado):**
```js
espalhar(fotos, { grade: 3, x: 330, y: 420, rnd: 500, rot: 25, semente: 3 });   // grade 3×3, ±500 px, ±25°
espalhar(fotos, { x: 900, y: -350, z: 1400, rnd: 300, rot: 30, semente: 5 });   // em fila: cada foto 900 à direita e 1400 mais fundo
```
O sorteio é determinístico (`semente`): o mesmo script monta sempre a mesma cena.

**Pegadinhas:** com rnd 500 numa comp vertical, as fotos da borda saem do quadro (veja a 9 cortada em `f1.png`). Para o 9:16, use rnd entre 200 e 300 no X/Y e deixe o Z variar mais. O fundo ficou como sólido **2D** do tamanho da comp, assim nunca aparece borda quando a câmera gira (no teste anterior, o sólido 3D com 3× o tamanho mostrava a borda).

**Teste:** comp "1 Espalhar", folha `f1.png` (0 / 2 / 3,9 s). A câmera gira 25° em Y e a paralaxe entre as camadas fica clara.

---

## 2. Animation: setas de giro e de posição, já suaves

**O que faz:** um clique gira o nulo 45° (pan, tilt ou roll) em 2 s, ou empurra a câmera 1000 px num eixo, sem precisar mexer em easing. Serve para um *push-in* lento sobre um quadro ou para um meio giro de revelação.

**Na interface:** selecione o nulo e clique numa seta. Para outra duração, digite os segundos em Movement ▸ t ou arraste as chaves. Para outra distância, use o slider Px.

**Por script:**
```js
girar(rig, "ry", 45, t0, 2);                 // "rx" = tilt, "ry" = pan, "rz" = roll
empurrar(rig, [0, 0, 1000], t0, 2);          // dolly para dentro
// por dentro: setValueAtTime nas duas pontas + KeyframeEase(0, 75) (velocidade zero, influência 75%)
```

**Pegadinha:** nunca use duas chaves **iguais** de posição para "parar" a câmera, porque a curva espacial faz barriga (ver `pegadinhas-effectcraft.md`). Para segurar a câmera, use pausa na expressão do `alvo`.

---

## 3. Movement ▸ Target e Look At: a câmera vai até cada foto e a centraliza

**O que faz:** você aponta uma camada e a câmera voa até ela, parando de frente e centralizada a Px de distância. Em sequência, vira o "tour" pelas fotos: a cada frase do roteiro a câmera visita uma prova (print, foto, logo). No modo **Target**, a câmera copia o giro da camada e chega reta diante dela. No **Look At**, só a posição muda: a câmera chega na mesma inclinação e a foto aparece em perspectiva.

**Na interface:** selecione o nulo, depois a camada (no vídeo, o Cristiano Ronaldo) e clique em Target. Repita para cada camada. Para não copiar o giro, use Look At.

**Por script (testado), sem keyframes:** uma expressão no nulo soma os deslocamentos de cada voo.
```js
alvo(rig, ["Foto 1","Foto 2","Foto 3","Foto 4"], { t0: 0.5, voo: 1.6, pausa: 0.6, sobrepor: 0, orientar: true });
// posição do nulo = alvo_0 + Σ (alvo_i − alvo_{i−1}) · E((time − início_i)/voo), com E = ease in-out cúbico
// alvo_i = L.toWorld(L.anchorPoint); se orientar, xRotation/yRotation/zRotation de cada camada no mesmo esquema
```
A expressão lê a posição das camadas ao vivo: se uma foto mudar de lugar, a câmera acompanha sem refazer nada.

**Pegadinhas:** a expressão soma ângulos de Euler, o que funciona bem até uns ±40° por foto. Com giros maiores, o caminho entorta: nesse caso use Look At (`orientar:false`). O alvo é o **ponto de ancoragem** da camada; se você mexer na âncora, a foto deixa de ficar centralizada.

**Teste:** comp "2 Alvo", folha `f2.png`. Em 0,3, 2,4 e 7,8 s a foto 1, a 2 e a 4 estão de frente e centralizadas. Em 1,3 e 5,5 s a câmera está no meio do voo, com a foto girando para ficar de frente.

---

## 4. Overlap: a câmera nunca para (o "segredo" dos Reels)

**O que faz:** no vídeo, o autor diz que é isso que deixa as animações bonitas nas redes: sobrepor os voos para a câmera emendar um no outro, sem parar em cada foto. É um fluxo contínuo de foto em foto.

**Na interface:** com o nulo selecionado, clique em Overlap. A extensão divide as chaves em vários nulos encadeados e sobrepõe os voos no tempo.

**Por script (testado):** é o mesmo `alvo` com `sobrepor`. Cada voo começa antes do anterior terminar, e como a expressão soma os deslocamentos, as velocidades se emendam sozinhas, sem nulos encadeados.
```js
alvo(rig, nomes, { t0: 0.3, voo: 1.8, pausa: 0, sobrepor: 0.45, orientar: true });   // 45% de sobreposição
```

**Pegadinha:** com sobreposição, a câmera só fica de frente na **última** foto. As do meio passam um pouco de lado (`f3.png`, 2,5 s). Se uma foto precisa ser lida, use `sobrepor` ≤ 0,3 ou pausa nela.
Para o Leonam, lembre a regra 3 do SKILL.md: na troca de cena a câmera faz voo de 0,6 s com a cena parada. O Overlap serve para uma **sequência-montagem** (galeria, "olha quanta gente"), não para as cenas com texto.

---

## 5. Focus & DOF + Op.: desfoque e "só aparece o que está diante da câmera"

**O que faz:** o Apt e o Blur desfocam o que está fora do plano da foto-alvo. O **Op.** apaga as camadas longe da câmera e acende a próxima quando a câmera chega. O autor sugere usar isso como **transição de cena** em Reels 3D: a foto que sai some e a próxima surge do escuro.

**Na interface:** aumente o Apt. Se nada desfocar, o Blur não pode estar em 0. Para o efeito de transição, selecione todas as camadas e aumente o Op.

**Por script (testado):**
```js
dof(cam, { abertura: 80, blur: 100 });               // foco fixo em D: a câmera chega sempre a D da foto-alvo
opacidadePorDistancia(fotos, 1000, 700, 1300);       // 100% até D+700, some (smoothstep) nos 1300 px seguintes
// por camada: d = length(thisComp.layer('Cam').toWorld([0,0,0]), toWorld(anchorPoint)); value*(1−smooth((d−D−folga)/queda))
```

**Pegadinhas:** com folga 250 e queda 900, o meio do voo ficou **vazio e preto** (as duas fotos longe ao mesmo tempo). Com 700/1300, sempre tem algo na tela (`f3.png`, 1,2 s mostra a 2 surgindo desfocada). Ajuste pela distância entre as fotos: a folga tem de ser de ~metade do maior salto.
`toWorld([0,0,0])` funciona na câmera presa ao nulo. Dentro de uma expressão, um erro **não avisa nada**: a propriedade vira 0. Teste cada expressão com `prop.valueAtTime(t,false)` e `writeLn` antes de montar a cena.

---

## 6. Auto Focus: trocar o foco sem mover a câmera (rack focus)

**O que faz:** a câmera fica parada e o foco pula de uma camada para outra (frente → meio → fundo). Num Reel, serve para mudar a atenção sem corte: "o problema" desfoca e "a solução", lá atrás, fica nítida.

**Na interface:** selecione as camadas a focar, na ordem, e clique em Auto Focus.

**Por script (testado):**
```js
dof(cam, { abertura: 120, blur: 100 });
autofoco(cam, ["Perto","Meio","Longe"], [0, 1.5, 3.2], 0.6);   // cada troca leva 0,6 s, ease in-out
// Focus Distance = d(0) + Σ (d(i) − d(i−1))·E((time − T_i)/0,6), com d(i) = distância câmera → camada, ao vivo
```

**Pegadinha:** a distância usada é a **radial** (`length`), não a projetada no eixo da câmera. Para camadas longe do centro do quadro, o foco fica alguns px longo. Na prática não se nota com abertura ≤ 120. Use abertura alta (100–150) para o foco ser percebido no celular.

**Teste:** comp "4 Autofoco", folha `f4.png`: em 0,2 s o "1" vermelho está nítido; em 1,8 s o "2" azul; em 3,9 s o verde ao fundo, com os outros dois borrados.

---

## 7. Camera Shake: câmera na mão, caminhada e impacto

**O que faz:** um tremor que deixa a cena "filmada". Com presets por situação, amplitude e frequência. O Remove apaga a expressão.

**Na interface:** escolha o preset e clique em Apply. Ajuste Amp. (quanto treme) e Freq. (lento ou rápido) e clique em Apply de novo.

**Por script (testado):** o `wiggle` vai na **câmera** (filha). Assim ele soma às chaves e expressões do nulo sem brigar com elas.
```js
var TREMOR = { "mao-leve": [1.5, 15, 0.3], "caminhada": [2.5, 28, 0.8], "nervoso": [7, 12, 0.5], "terremoto": [14, 45, 2] };  // [freq, amp px, giro °]
tremor(cam, "mao-leve");                                  // contínuo
tremor(cam, "terremoto", { impacto: 1, decai: 3 });       // só a partir de 1 s, decaindo em e^(−3t): batida de um número/logo
semTremor(cam);                                           // "Remove"
```

**Pegadinhas:** use `seedRandom(n,false)` para o tremor ser igual a cada abertura do projeto. Com "terremoto", ~45 px de amplitude já bastam numa comp de 1080; mais que isso mostra a borda do fundo se ele for 3D.

**Teste:** comp "5 Tremor", folha `f5.png`: parada em 0,9 s, saltos visíveis em 1,05, 1,15 e 1,3 s, e de volta ao repouso em 2 e 3,5 s.

---

## 8. Map + S+R + 3D Trace: rota animada sobre um mapa

**O que faz:** a câmera viaja de cidade em cidade sobre um mapa grande, inclinada como um drone. Uma linha vermelha se desenha atrás dela. Serve para "abrimos em Belém, depois São Luís…", expansão de lojas ou uma rota de entrega.

**Na interface:** comp nova com o mapa em 4K → Setup → clique em **Map** (cria um nulo) e arraste o nulo até o ponto de partida → vá até o próximo local e clique em Target de novo (repita) → com o primeiro nulo selecionado, clique em **S+R** para girar a câmera e use o DOF para destacar o centro → com o nulo selecionado, clique em **3D Trace** para gerar a linha (troque a cor) → ligue o motion blur.

**Por script (testado):**
```js
var ME = 1.6; mapa (4000×2400) no centro, escala 160%;  noMapa(p) = [W/2 + (px−2000)·ME, H/2 + (py−1200)·ME, 0]
// um nulo 3D por cidade em noMapa(p) → alvo(rig, nomes, {t0:0.6, voo:1.7, pausa:0.4, orientar:false})   // Look At
chaves(tr(rig,"rx"), 0, 2.2, 0, -38);  chaves(tr(rig,"rz"), 0.6, 7.4, -8, 12);   // S+R: deita o mapa e gira devagar
dof(cam, { abertura: 70 });
// 3D Trace: shape 3D com posição e âncora em 0, vértices = os mesmos pontos (em coordenadas da comp), z = −2
// Trim End = Σ (% do comprimento do trecho i) · E((time − início_i)/voo)   → a ponta da linha anda junto com a câmera
```

**Pegadinhas:**
- Com o mapa inclinado a −38°, a **borda de baixo do mapa apareceu** (faixa preta) com o mapa em 100%. Em 160% sumiu. O mapa precisa sobrar bastante em volta de toda a rota.
- O Trim Path anda pelo **comprimento** da linha, não pelos vértices. Pondere cada voo pelo % do comprimento do trecho, senão a linha chega antes ou depois da câmera.
- A linha fica 2 px **na frente** do mapa (z = −2), senão briga com ele (z-fighting).
- Os nomes das cidades vêm do PNG: se precisarem de leitura, escreva-os em texto 3D por cima.

**Teste:** comp "6 Mapa", folha `f6.png`: Belém em 0,2 s; linha a caminho de São Luís em 1,5 s; chegada em São Luís em 2,6 s e em Recife em 4 s; rota até Salvador em 6,2 e 8,5 s, com o mapa inclinado e girando.

---

## 9. Speed ▸ Min%: rampa de velocidade (testado)

**O que faz:** a câmera desacelera ao passar por cada foto e acelera entre elas, mas **não para**. Min% é a velocidade mínima, perto da foto, em % da velocidade de pico. O padrão do painel é 50. O resultado é um ritmo de "respira, corre, respira", entre o Target com pausa (para em cada foto) e o Overlap (fluxo liso). O vídeo só mostra o painel. A explicação de In/Out abaixo é dedução pelo nome: In = só desacelera ao chegar; Out = só arranca devagar.

**Por script:** é o `alvo` com `rampa` (e, se quiser, `lado`).
```js
alvo(rig, ["Foto 1",…,"Foto 5"], { t0: 0.5, voo: 1.5, pausa: 0, orientar: false, rampa: 0.5 });   // lado: "in" | "out"
// por voo: v(s) = m + (1−m)·sin²(πs)  →  posição = [m·s + (1−m)(s/2 − sin(2πs)/(4π))] / ((1+m)/2)
// 1º voo arranca do zero e o último pousa em zero: v = (1−s)²(m + αs), α = 6 + 2m (mesma área, emenda na velocidade m)
```

**Medido** (velocidade do nulo em px/s, com 5 fotos a 1000 px uma da outra no X e 600 no Z):
`0,30: 0 → 1,55: 1322 → 2,05: 529 → 2,80: 1026 → 3,55: 529 → 4,30: 1026 → 5,05: 767 → 6,55: 0`.
Nas fotos do meio a velocidade cai para 529 e no pico vai a 1026: 52%, como pedido. O arranque e o pouso saem do zero e voltam ao zero.

**Pegadinhas:**
- A emenda só é lisa se os saltos tiverem **comprimento parecido**, porque cada voo tem a mesma duração. Com um salto de 500 px seguido de um de 2000 px, a velocidade dá um degrau na foto. Nesse caso, espace as fotos por igual ou dê a cada voo uma duração proporcional à distância.
- Com Min% 50, a foto passa a ~500 px/s: dá para reconhecer, mas não para ler texto. Para leitura, use pausa (Target) ou Min% ≤ 20.
- Não misture `rampa` com `sobrepor`, porque a soma dos voos sobrepostos dobra a velocidade na emenda.

**Teste:** comp "7 Rampa", folha `f7.png`. A foto 1 está parada em 0,4 s, sai em 1,25 s, e a foto 2 está centralizada em 2,0 s. Em 2,75 e 3,5 s a câmera passa já pela foto 3, sem parar. Em 6,6 s ela pousa na foto 5.

---

## 10. Snap, Match e Swap (DEDUÇÃO: o vídeo não usa nem explica esses botões)

Revi o vídeo inteiro e cada quadro onde o painel aparece em close (versão 2.2). O narrador nunca clica nesses três botões. O que segue foi deduzido pelo nome, pelo ícone e pelo lugar no painel, e refeito pelo que seria útil. **Não é a função oficial da extensão.**

### Snap (em Movement, ao lado de Target e Overlap)
- **Dedução:** na v2.1 o mesmo lugar, com o mesmo ícone de olho, era "Look At". Na v2.2 o Look At (que o narrador cita) virou Snap ou ficou dentro dele. O nome sugere "encaixar": pôr a câmera de frente para a camada **na hora, sem voo**. Serve para enquadrar antes de animar ou para um corte seco entre fotos.
- **Script:** `snap(cam, "Foto 3")` copia a posição e o giro da camada para o nulo, sem chaves. Para usar como corte seco, chame `snap` e depois `setValueAtTime` com as chaves em HOLD.
- **Teste:** comp "10 Snap", `f10.png`: a foto 3 aparece de frente e centralizada em 0 e 1 s.

### Match (no topo, ícone de corrente, entre Setup e Reset)
- **Dedução:** a corrente sugere "casar" o 3D com o layout 2D. Depois de mandar as camadas para o fundo, o quadro muda (as fotos do fundo encolhem e vão para o centro). O Match compensa: escala cada camada por (D+z)/D e afasta o X/Y do centro na mesma proporção. Com a câmera parada, o quadro volta a ser **idêntico ao 2D**, mas qualquer movimento revela a profundidade. É o truque clássico de "transformar um layout plano em 3D sem perder a diagramação".
- **Script:** `match(camadas, D)`, com o mesmo D da câmera (no zoom padrão de 1080×1920, D = 1500).
- **Teste:** comp "8 SnapMatchSwap", `f8.png`. As fotos estão espalhadas entre z = −300 e 2400. Em 0 s a grade 3×3 aparece igual ao 2D; em 2 s começa o giro; em 4 s, com 18° em Y, a paralaxe é clara (a 5 cruza a 6, a 7 cruza a 8).
- **Pegadinha:** a escala sobe muito nas camadas de fundo (z = 2400 → ×2,6). Uma foto de baixa resolução fica mole quando a câmera chega perto dela.

### Swap (em Focus & DOF, uma caixa de marcar ao lado de Auto Focus)
- **Dedução:** é uma opção, não uma ação. Ao lado do DOF, o mais provável é "trocar o foco" durante o voo. Com o foco fixo em D (item 5), a foto que chega só fica nítida no fim do voo. Com Swap, o foco **salta** para a foto que chega no meio do caminho: ela entra nítida e a que fica para trás desfoca. Isso reforça a sensação de troca de assunto.
- **Script:** `swapFoco(cam, nomes, o, 0.3)` (use o mesmo `o` do `alvo`). Até o meio do voo i, a Focus Distance acompanha a distância ao vivo até a foto i−1. Depois, em 0,3 s (smoothstep), passa a acompanhar a distância até a foto i.
- **Teste:** comp "9 Swap", `f9.png`. Em 1,05 s a foto 2 ainda está desfocada (o foco segue na 1). Em 1,2 s, já longe, a 2 está nítida e a 1 sumiu. Em 2,0 s a câmera chega com a 2 nítida.
- **Pegadinha:** use abertura alta (≥ 100), senão a troca nem aparece. Com `sobrepor`, o meio de cada voo muda; a função já calcula isso pelo mesmo `o`.

## Como reaproveitar num motion

1. Copie as funções do topo de `camera-toolkit.jsx` (`tr`, `setup`, `espalhar`, `alvo`, `dof`, `opacidadePorDistancia`, `autofoco`, `tremor`).
2. Nas cenas com texto, continue com a câmera parada e voo só na troca (receita "Câmera: parada exata + voo só na troca").
3. Use `alvo` com `sobrepor` para uma galeria de provas, `rampa` para um tour que "respira" sem parar, `match` para dar profundidade a um layout pronto, `autofoco` para a virada "problema → solução", o mapa para rota ou expansão, e `tremor` com `impacto` no número de destaque.
