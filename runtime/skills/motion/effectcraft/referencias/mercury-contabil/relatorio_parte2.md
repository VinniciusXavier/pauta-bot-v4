# Relatório da referência DeKwBe-KlfG (Mercury), parte 2: 8,2 s a 18,6 s

Trechos 06 (branco e logo), 07 (ícone 3D), 08 (chevrons e ciclo), 09 (pílulas de vidro) e 10 (texto borrado).
Convenções: quadro **qN** = `quadros30/q_NNNN.jpg`, com t = (N−1)/30. "W" é a largura da tela (1440 px no vídeo, 1080 na nossa comp) e "H" a altura.
As posições foram medidas com Python nos quadros de 480 px (caixa dos pixels azul-marinho, dourados e brancos). As cores vêm do quadro em resolução cheia.

## Mapa do trecho

| t (s) | quadros | o que acontece |
|---|---|---|
| 8,20–8,47 | q247–q255 | **E20** troca azul→branco (zoom + desfoque + clarão), corte seco para branco puro em q255 |
| 8,47–8,70 | q255–q262 | **E21** fundo branco com retícula de pontos entra desfocado e ganha foco |
| 8,50–9,60 | q256–q289 | **E22** logo MERCURY + anel que se desenha + disco dourado, saída para cima |
| 9,60–9,73 | q289–q293 | branco vazio por ~130 ms (4 quadros) |
| 9,73–11,55 | q293–q347 | **E23** ícone 3D + "analisamos / suas / atividades" em 3D; **E24** cópias do ícone desfocadas (bokeh); **E25** anéis concêntricos |
| 11,63–12,83 | q350–q386 | **E26** chevrons ˅ ˄ + "regime tributário" com gangorra; **E27** saída para cima em cascata com aberração cromática |
| 12,87–13,57 | q387–q408 | **E28** anéis do ciclo girando em sentidos opostos; **E29** "e toda operação" palavra por palavra, câmera aproximando |
| 13,57–13,80 | q408–q415 | **E30** troca branco→azul (o espelho do E20), corte seco para azul liso em q415 |
| 13,80–14,30 | q415–q430 | **E31** fundo azul (degradê diagonal + feixes + pontos) entra desfocado e ganha foco |
| 13,93–16,53 | q419–q497 | **E32** pílulas de vidro (Ilha Dinâmica + texto letra a letra + pilha que sobe) |
| 16,53–16,90 | q497–q508 | **E33** pilha de pílulas sai para a esquerda com desfoque |
| 16,90–17,77 | q508–q534 | **E34** frase gigante borrada correndo da direita para a esquerda, a câmera seguindo o cursor |
| 17,67–18,60 | q531–q559 | **E35** corte com afastamento: a frase fica pequena e nítida e continua digitando; **E36** checks dourados 3D com profundidade de campo |

Padrão que amarra tudo: **cada cena entra desfocada e ganha foco (rack focus) e sai acelerando** (ease-in) com desfoque de movimento, quase sempre **para cima**. As duas trocas de cor (E20/E30) usam o mesmo pacote: zoom-in + desfoque + virada para a cor nova, ~270 ms, e corte seco no último quadro.

---

## E20. Troca azul→branco (zoom + desfoque + clarão)

- **Tempo:** 8,20–8,47 s (q247–q255): 8 quadros, **~270 ms**. Branco puro (#fbfbfb) em q255.
- **O que é:** a cena azul anterior (texto "e o pior, ele achava que era normal" com checks e órbitas) aproxima, desfoca e clareia até virar branco. Não é dissolve linear: a diferença entre quadros cresce 2,7 → 4,8 → 7,2 → 10 → 14 → 20 → 28 → 36 → 44, ou seja, **curva ease-in (exponencial), acelerando até o fim**.
- **Medidas:**
  - Cor média do quadro: #1e3a88 (q246) → #24408c (q248) → #3a5398 (q250) → #6e81b2 (q252) → #c9d2e2 (q254) → #fbfbfb (q255). O clareamento é uma camada branca subindo de 0 a ~85% em ease-in, com corte para 100% no último quadro.
  - Nitidez (gradiente médio): 1,24 → 0,95 → 0,53 → 0,27 → 0,15 → 0,08. É um **desfoque gaussiano** crescendo até ~40 px (em 1440) junto com o branco.
  - Escala: o check do canto superior esquerdo vai de (0,24W; 0,23H) para (0,15W; 0,15H). É um **zoom-in de ~100 → 112%** a partir do centro, também em ease-in.
- **Sem flash colorido nem empurrão.** Não há borrão radial forte: o desfoque é quase isotrópico (gaussiano) e só um pouco radial.
- **Assets:** nenhum.
- **Como fazer no EffectCraft:** é a receita "A cena que sai apaga", com a saída por clareamento em vez de opacidade:
  1. Nulo pai da cena com escala 100 → 112 entre a borda −0,27 s e a borda, ease-in cúbico (`p*p*p`).
  2. Camada de ajuste `ADBE Gaussian Blur 2` (Repeat Edge Pixels ligado) de 0 → 40 px, ease-in.
  3. Sólido branco por cima com opacidade 0 → 85% (ease-in) e 100% no último quadro. Na mesma borda, o fundo branco da cena nova (E21) entra por corte.
  Se quiser, some `CC Radial Fast Blur` baixo (amount 15–20) no pico, como na receita "Borrão de velocidade". Não use voo de câmera aqui.
- **Motor recomendado: EffectCraft — porque** é escala + blur + sólido em ease-in, coisa que a lib já faz (`K`, `borra`, `suaviza`), e a cena anterior já vai estar lá.

## E21. Fundo branco com retícula de pontos (rack focus de entrada)

- **Tempo:** a partir de 8,47 s (q255). O fundo e o anel ganham foco entre q255 e q262 (nitidez 0,08 → 0,69, ~230 ms, ease-out). O fundo segue em todas as cenas brancas até 13,57 s.
- **Visual:**
  - Base quase branca, **#fbfbfb–#fdfdfd**, sem degradê perceptível. Leve vinheta: as bordas ficam ~1% mais escuras.
  - **Retícula de pontos:** pontos cinza-claros (#e6e8ec a #ecedf1, contraste muito baixo, ~4–6% sobre o branco), espaçados ~28 px em 1440 (≈0,02W), dispostos em **ondas/curvas concêntricas** (moiré de meio-tom). Em algumas áreas os pontos somem num degradê suave. Ver `full_12.2.png` recortado: a malha é diagonal e curva.
  - A cena inteira tem uma leve aberração cromática nas bordas dos traços (franja azul-ciano/rosa de 1–2 px). Parece "lente".
- **Assets:** um PNG 1080×1920 da retícula (gerado por Python/PIL: grade de pontos com raio modulado por `sin` de uma distância radial, para dar as ondas).
- **Como fazer no EffectCraft:** imagem de fundo (`imagem()` + `fundoTopo`). Rack focus = `ADBE Gaussian Blur 2` na cena toda, de 30 → 0 px em 230 ms, ease-out (a receita "Zoom de dentro com desfoque" do `apple-saas.md` §2c, sem a escala grande). Movimento lento opcional: escala do fundo 100 → 103% ao longo da cena.
- **Motor recomendado: EffectCraft (fundo gerado em Python) — porque** é uma imagem parada, e o desfoque de entrada tem de ser o mesmo da cena por cima.

## E22. Logo MERCURY com anel que se desenha, disco dourado e saída para cima

- **Tempo:** 8,50–9,60 s (q256–q289). Entrada 8,50–8,80; o anel fecha em 9,10; o dourado cresce 9,13–9,43; a saída vai de 9,23 a 9,60.
- **Entrada do logo** (q256–q266, ~330 ms):
  - Surge **desfocado e transparente** (q256 quase invisível), ganhando nitidez e opacidade em ~200 ms.
  - Escala: a largura do logo vai de 230 px (q260) → 260 (q263) → 272 (q266) → 283 (q274) → 288 (q281), em quadros de 480. A largura final é **0,60W**. A escala sai de ~75% e assenta em 100% num **ease-out exponencial longo** (90% do caminho em ~300 ms, depois deriva lenta até ~800 ms). Sem mola nem overshoot.
  - Posição vertical: centro do logo em 0,49H (q260) → 0,52H (q265), e depois sobe devagar para 0,48H (q272). Uma pequena descida de ~2% da tela na entrada, depois flutuação para cima que emenda na saída.
- **Anel** (q256–q274, **600 ms**): círculo de traço fino (~6 px em 1440; cor #3a5aa8 com franja ciano/rosa de aberração cromática), diâmetro ≈ **0,80W**, centrado no logo.
  - Desenha-se como **Trim Path**: começa em ~6 h (embaixo, levemente à esquerda) e cresce **no sentido horário** (esquerda → topo → direita), fechando de volta embaixo em q274.
  - Ritmo quase constante, com leve ease-out: ~90° a cada 4 quadros. Ponta reta, sem brilho.
  - O anel também começa desfocado e ganha foco junto com o logo.
- **Disco dourado** (q275–q284, ~300 ms): atrás do logo, dentro do anel, crescem **dois discos concêntricos de borda bem suave** (feather alto): o externo #f3e6c8 (~0,62W) e o interno #e9d3a3 (~0,48W). Crescem de 0 com ease-out e opacidade 0 → 100%. Parecem um brilho radial dourado, não um sólido.
- **Saída** (q278–q289, ~370 ms): tudo sobe **acelerando** (ease-in). O topo do logo vai de y = 373 → 168 (de 853) entre q278 e q287, e a velocidade dobra a cada 2 quadros. Há **paralaxe**: o logo sobe mais rápido que o disco dourado (em 9,40 o disco já está abaixo do logo, ver `full_9.4.png`), e o anel sobe junto com o disco. Nos últimos 3 quadros: desfoque de movimento vertical + opacidade 100 → 0. Some em q289.
- **Visual:**
  - Logo: escudo com check e seta (azul-marinho com degradê metálico, #1d2f6b → #3550a0) + "MERCURY" em **serifada romana de alto contraste** (tipo Cinzel/Trajan, caixa-alta, tracking aberto) + régua com "ASSESSORIA CONTÁBIL EMPRESARIAL" em sans caixa-alta pequena, letterspacing +200, ladeada por dois fios.
  - Sem sombra.
- **Assets:** logo em vetor (SVG) do cliente. Para nós: a marca que formos usar, em SVG separado em escudo / nome / tagline. Anel e discos são formas.
- **Como fazer no EffectCraft:**
  - Logo: `vinhetaLogo()` da `lib/base.jsx` ou o "Logo que se desenha" (`logo-e-recursos.md` §2: escala com gráfico de velocidade de 75 → 100 sem quique, e §4: Trim Path).
  - Anel: `layer.newShape` elipse sem fill + stroke 4 px (1080) + `layer.addShapeItem` trim, End 0 → 100 em 0,6 s, Offset/Start de modo que comece em ~190° (6 h).
  - Discos: duas elipses com `ADBE Gaussian Blur 2` de ~40 px (ou Feather de máscara), escala 0 → 100 ease-out 0,3 s.
  - Rack focus de entrada: blur 25 → 0.
  - Saída: posição Y por expressão ease-in (`p*p*p`), com o logo subindo 1,0× e anel/discos 0,7× (paralaxe), mais blur vertical (`ADBE Motion Blur`/Directional, ou motion blur da camada) nos últimos 100 ms.
  - Aberração cromática do anel: duas cópias do traço (ciano a −1,5 px, rosa a +1,5 px) com 40% de opacidade em modo Add, ou um efeito de canal se existir. É detalhe: dá para pular.
- **Motor recomendado: EffectCraft — porque** Trim Path, escala com gráfico de velocidade e paralaxe na saída já estão testados (`logo-e-recursos.md`), e o motion blur nativo resolve a saída.

## E23. Ícone 3D + texto em 3D ("analisamos / suas / atividades")

- **Tempo:** 9,73–11,55 s (q293–q347). Entrada 9,73–10,10, permanência 10,10–11,00, saída 11,00–11,55.
- **Composição:** grupo à esquerda do centro. O ícone fica com centro em (0,33W; 0,51H) e largura **0,33W** (~157 px de 480). O texto vem à direita dele, em três linhas alinhadas à esquerda, numa **base inclinada** que sobe para a direita.
- **Entrada:**
  - O ícone **sobe de baixo**: centro em 0,69H (q295) → 0,61H (q297) → 0,55H (q299) → 0,52H (q301) → 0,52H (q303). Isso é **~230 ms com ease-out forte** (expo).
  - Ao mesmo tempo, desfoque 20 → 0 px e opacidade 0 → 100 em ~150 ms. A escala é praticamente constante (já entra no tamanho, e o desfoque disfarça).
  - Depois há uma ondulação lenta: desce até 0,54H (q307) e volta para 0,50H (q315). É uma **mola muito amortecida/flutuação** de ~±2% da tela, período ~0,5 s.
  - Em x deriva devagar para a direita: 0,27W → 0,35W entre 9,73 e 10,47.
- **Linhas de texto:**
  - Entram **em cascata de 2 quadros (~67 ms)**: "analisamos" em q295, "suas" em q297, "atividades" em q299. Cada uma entra com fade + desfoque, subindo um pouco.
  - Entre q300 e q309 as linhas **se comprimem** (o entrelinha cai até "suas" encostar em "analisamos") e voltam ao normal em q312–q315. Cada linha tem uma **mola com overshoot** (passa do alvo para cima e volta). O efeito lembra um acordeão e fica muito orgânico.
  - Entrelinha final ~1,0× o corpo (bem apertado).
- **Rotação/3D:**
  - O grupo inteiro está num plano girado: **Z ≈ −10°** (sobe para a direita), **Y ≈ −20°** (o lado direito afasta) e **X ≈ +8°**. O texto acompanha a perspectiva do ícone.
  - Durante a permanência o plano **se endireita devagar**: Z −12° → −5° e Y diminuindo entre 10,3 e 11,2 s. Junto, a câmera faz um push-in lento (escala ~100 → 108%).
- **Saída** (11,00–11,55, ~550 ms, ease-in): o grupo vai **para a esquerda e para cima, crescendo** (ícone: x 77 → 0 px, largura 157 → 185 px de 480, ou seja, ~118% e passando da borda). Nos últimos ~200 ms, desfoque de profundidade/movimento forte e fade. Some em q347. É como se a câmera passasse por ele.
- **Visual:**
  - **Ícone** (ver `crop_icon.png`): squircle com canto ~25%, **extrudado** (espessura visível na borda inferior direita). Face com degradê **#2f6fe0 (topo) → #1d3fa8 (base)**, bisel claro, **borda/rim com brilho ciano #3fa9ff** (luz de recorte) e glow azul suave fora (~10 px). Glifo dourado **#f2b544** (moeda com "$" e duas setas circulares), levemente em relevo.
  - **Texto:** sans grotesca neo (SF Pro Display / Inter Display) **Medium**, caixa-baixa, tracking bem fechado (≈ −40). Corpo ≈ **0,095W** (x-height ~0,05W). "analisamos" e "suas" em azul-marinho **#1b2d6b**; "atividades" em dourado **#d9a640** (a palavra-chave em ouro, padrão do vídeo inteiro).
  - Sem sombra projetada no fundo.
- **Assets:**
  - **3D renderizado:** ícone do app em PNG com alfa, idealmente em 2–3 ângulos (ou uma sequência girando de 5°), luz de recorte ciano e extrusão. Gerar no **Google Flow com Nano Banana**, com fundo verde para recortar (chroma key) ou já transparente, em 2–3 ângulos (variando "three-quarter view tilted 20°" / "front view tilted 10°" / "steep angle 35°"). Prompt: "3D app icon, rounded blue squircle with thick extruded edge and cyan rim light, glossy gradient #2f6fe0 to #1d3fa8, gold coin with dollar sign and two circular arrows on the face, three-quarter view tilted 20°, soft studio light, centered, solid pure green #00FF00 background, no shadow". Se quiser o ícone girando em vez de PNG parado: **Veo** no Flow, partindo dessa imagem, com o prompt "the icon slowly rotates 15° on its vertical axis, static camera, green background stays flat".
  - **Texto:** vetor/texto normal.
- **Como fazer no EffectCraft:**
  - Grupo num nulo 3D (`nulo()` com `threeDLayer`), ícone PNG e textos como camadas 3D filhas, rotações X/Y/Z no nulo.
  - Câmera com DOF (`camera-3d.md`: rack focus, `camera.linkFocusToLayer` no ícone).
  - Entrada: `mola(tr(nulo,"pos"), t, [x, y+0.18H], [x, y], {z:0.75, w:12})` + `borra(l, [[t,20],[t+0.15,0]])`.
  - Linhas: `mola` na posição Y de cada uma, com ζ≈0,45 (para passar do alvo) e atraso de 0,067 s.
  - Endireitar: rotação Z −12 → −5 e Y −20 → −8 em 1 s, ease in-out.
  - Saída: posição/escala ease-in + motion blur + blur.
- **Motor recomendado: EffectCraft — porque** a cena precisa de profundidade de campo de verdade (as cópias do E24 ficam em Z diferentes, desfocadas pela câmera) e de motion blur na saída, e o EffectCraft tem câmera com DOF e motion blur nativos. O Hyperframes faz o 3D CSS do texto bem, mas não tem DOF nem motion blur (teria de simular com `filter: blur()` à mão). O ícone 3D vem do **Flow** (Nano Banana, fundo verde).

## E24. Cópias do ícone desfocadas em primeiro plano (bokeh / profundidade)

- **Tempo:** 9,77–11,55 s. A do canto superior direito entra pela direita em ~9,8 s (q295); a do canto inferior esquerdo sobe por baixo em ~10,0 s (q301).
- **O que é:** duas cópias do mesmo ícone 3D, **maiores** (~0,45W e ~0,30W) e **mais próximas da câmera**, cortadas pelas bordas da tela:
  - inferior esquerda, centro ~(0,15W; 0,95H), desfocada ~8–12 px;
  - superior direita, centro ~(0,95W; 0,22H), desfoque leve.
  Elas derivam com paralaxe maior que o ícone principal: a de baixo sobe ~5% da tela durante a cena, e a de cima desce/entra para a esquerda.
- **Visual:** mesmo ícone e mesma luz, com **aberração cromática nas bordas** (franja rosa/amarela nas setas douradas, ciano na borda azul). Rim ciano mais forte.
- **Saída:** junto com o grupo, mais rápida (paralaxe), desfocando mais.
- **Assets:** o mesmo PNG/render do E23, de preferência em ângulos diferentes (a de baixo está mais girada).
- **Como fazer no EffectCraft:** as mesmas camadas PNG em Z negativo (perto da câmera). O DOF da câmera desfoca sozinho. Aberração: duas cópias tingidas (ciano/rosa) deslocadas ±3 px em Add, ou deixar sem. Paralaxe sai de graça quando a câmera se move.
- **Motor recomendado: EffectCraft — porque** é a mesma câmera com DOF do E23, e fora dela teria de ser simulado.

## E25. Anéis concêntricos finos atrás do ícone

- **Tempo:** aparecem em ~10,2 s (q307) e ficam até a saída (11,5 s).
- **Visual:** 2–3 círculos de traço finíssimo (1–2 px), cinza-azulado muito claro (**#e4e7ee**, quase sumindo no branco), centrados no grupo, com diâmetros ~0,75W e ~1,0W. Ficam no mesmo plano inclinado (aparecem levemente elípticos).
- **Entrada:** fade 0 → 100% em ~300 ms e escala 90 → 100%, ease-out. Acompanham a rotação/push-in do grupo.
- **Assets:** formas.
- **Como fazer no EffectCraft:** elipses stroke 1,5 px, filhas do nulo 3D do grupo, com `K` de opacidade e escala.
- **Motor recomendado: EffectCraft — porque** fazem parte do mesmo grupo 3D.

## E26. Chevrons ˅ ˄ com "regime tributário" (e a gangorra das palavras)

- **Tempo:** 11,63–12,43 s (q350–q373) de entrada e permanência. A saída é o E27.
- **Composição** (vertical, centrada em x = 0,5W):
  - ˅ em cima: centro ~0,23H, largura **~0,38W**;
  - linha de texto no meio, ~0,48H;
  - ˄ embaixo: ~0,73H.
  Os chevrons apontam **para o texto** (convergem): é o "foco" no termo.
- **Chevrons:**
  - **Entrada** (q351–q365, ~470 ms): surgem quase invisíveis, pequenos (~70%) e desfocados (~15 px). Crescem para 100% com ease-out, ganham nitidez e opacidade, e a cor vai de **azul-lavanda claro #9fb0e0** para o **azul profundo final**.
  - Durante a permanência se aproximam devagar do texto (~2% da tela) e escurecem, como uma respiração para dentro.
  - Traço grosso (~5% de W), **pontas redondas**, ângulo ~100° entre as hastes.
  - Degradê ao longo do traço: **#2547b5 → #4a72dc**, mais claro na ponta/vértice. Glow/rim ciano fino (#5fb8ff) na borda, visível no recorte em 12,2 s.
- **Texto "regime tributário":**
  - **Montagem em cascata:** o ícone (documento dourado num squircle azul 3D, ~0,06W) aparece em q350; "regime" em q353 (+100 ms); "tributário" em q355 (+67 ms). Todos com fade + desfoque.
  - **Gangorra:** "tributário" entra **mais alto** (~0,6 do corpo acima da linha de base), desce, **passa para baixo** da linha (q365) e volta a subir de leve (q372). O ícone faz o movimento oposto.
  - Na prática é uma **rotação Z do grupo oscilando e amortecendo**, com pivô no meio da linha: amplitude inicial ~±5°, período ~0,5 s, ζ≈0,3. Mais um leve tilt 3D em Y.
  - Corpo ≈ **0,06W**, sans Medium caixa-baixa, tracking fechado. "regime" em azul-marinho **#24356e**, "tributário" em dourado **#d4a54a**.
- **Assets:**
  - 3D: o mini-ícone de documento (squircle azul com doc dourado), no mesmo estilo do E23, gerado no **Flow** (Nano Banana). Prompt: "tiny 3D app icon, blue rounded squircle with cyan rim light, flat gold document with lines on the face, three-quarter view, glossy, centered, solid pure green #00FF00 background, no shadow".
  - Chevrons e texto: vetor.
- **Como fazer no EffectCraft:**
  - Chevrons: `layer.newShape` com path de 3 pontos, stroke grosso com cap round, gradient stroke se o EffectCraft aceitar (senão, `ADBE Ramp`/4-Color Gradient com o traço como matte). Entrada: `K` de escala 70 → 100 + `borra` 15 → 0 + opacidade, ease-out 0,47 s. O ˄ entra 1 quadro depois do ˅.
  - Texto: palavras em camadas separadas com atraso de 0,07–0,1 s (a receita "Frase palavra por palavra" do `apple-saas.md` §2b).
  - Gangorra: expressão de rotação no nulo da linha, `A*exp(-ζωt)*sin(ωt)` com A = 5°, ω = 12,5 rad/s, ζ = 0,3 (a mesma família do "inertial bounce" do `apple-saas.md`).
- **Motor recomendado: EffectCraft — porque** são formas, texto e uma expressão de mola, tudo com receita pronta; e a saída (E27) quer motion blur nativo.

## E27. Saída para cima em cascata com aberração cromática

- **Tempo:** 12,43–12,83 s (q374–q386), **~400 ms**, ease-in (acelera). Some em q386. Depois, branco vazio por ~2 quadros.
- **O que é:** todo o conjunto sobe e sai pelo topo, mas **em cascata**: o ˅ lidera (sai primeiro e mais rápido), o texto vem ~1 quadro depois e o ˄ por último. Lembra uma cortina puxada para cima.
- Nos quadros rápidos (q380–q384) aparecem **franjas cromáticas** (vermelho/rosa em cima, ciano embaixo) e **desfoque de movimento vertical**. A opacidade cai nos últimos ~130 ms.
- **Como fazer no EffectCraft:** expressão de posição Y ease-in com atraso por camada (0 / 0,03 / 0,06 s), motion blur ligado e, no pico, duas cópias RGB deslocadas na vertical (como o `glitch()` do exemplo, com a cópia ciano, mas na direção do movimento e sem tremor).
- **Motor recomendado: EffectCraft — porque** a receita do glitch já tem a cópia ciano deslocada, e o motion blur é nativo.

## E28. Anéis do ciclo girando em sentidos opostos

- **Tempo:** 12,87–13,57 s (q387–q408). A saída é o E30.
- **Entrada** (q387–q395, ~270 ms): os anéis **sobem de baixo** (centro em ~0,75H → 0,5H), já com o tamanho quase final, ganhando opacidade e nitidez com ease-out. O anel externo chega um pouco antes do interno.
- **Desenho:**
  - Dois círculos concêntricos de traço fino (~3 px em 1440), cinza-azulado claro **#c3cbe0**: o interno com diâmetro ~**0,75W**, o externo **~1,15W** (vaza pelas laterais).
  - Cada anel está **interrompido em 3–4 trechos**, e em cada interrupção há uma **pontinha de seta (chevron pequeno ">")** indicando o sentido.
  - Leve aberração cromática nos traços (franja rosa embaixo).
- **Movimento:** o externo gira **no sentido horário** e o interno **no anti-horário**, a ~90–130°/s, desacelerando de leve. Junto há um **push-in contínuo**: a escala de tudo cresce ~100 → 112% entre 13,1 e 13,57 e acelera para dentro do E30.
- **Assets:** formas (vetor).
- **Como fazer no EffectCraft:** elipse stroke + `layer.addShapeItem` com Trim Paths repetido (ou dashes, se houver), mais setas como paths pequenos dentro do mesmo grupo. Rotação por expressão: `time*110` no externo e `-time*110` no interno, com um ease-out multiplicando. Push-in: escala do nulo pai.
- **Motor recomendado: EffectCraft — porque** são formas com rotação por expressão (trivial), dentro de uma cena que precisa da mesma câmera/blur da troca E30.

## E29. "e toda operação" palavra por palavra

- **Tempo:** "e" em q389 (12,93), "toda" em q391 (13,00), "operação" em q393 (13,07). Assentado em ~13,30.
- **Entrada:** cada palavra entra com fade + desfoque, cerca de **67 ms** depois da anterior. "operação" (dourado) entra **mais baixo** e sobe para a linha de base (mesma gangorra do E26, com amplitude menor, ~0,4 do corpo). A linha fica centralizada (recentraliza a cada palavra, como na receita da linha).
- **Visual:** corpo ≈ **0,065W**, sans Medium, tracking fechado; "e toda" em azul-marinho **#1c2f5e**, "operação" em dourado **#d4a64a**. Centralizado em (0,5W; 0,5H), dentro do anel interno.
- Cresce com o push-in do E28 (largura do texto de 125 → 150 px, em 480, entre 13,2 e 13,6).
- **Como fazer no EffectCraft:** receita "Linha centralizada que se recentraliza a cada palavra" + `mola` vertical na palavra dourada (ζ≈0,5).
- **Motor recomendado: EffectCraft — porque** é a receita da linha, já aprovada.

## E30. Troca branco→azul (espelho do E20)

- **Tempo:** 13,57–13,80 s (q408–q415): 7 quadros, **~230 ms**. Azul liso (#133386) em q415.
- **Medidas:**
  - A diferença entre quadros cresce 16 → 24 → 35 → 48 → 60: **ease-in**.
  - Cor média #e5eaee (q410) → #b8c2d8 (q412) → #8ea0c5 (q413) → #5770aa (q414) → #133386 (q415, corte).
  - O texto e os anéis **crescem** (push-in que acelera, ~112 → 125%) e **desfocam** (até ~30 px). A cena ganha um tom lavanda, porque o azul entra por cima em opacidade crescente.
  - O azul que chega em q415 já está **desfocado** (nitidez 0,11) e só ganha foco depois (E31).
- **Como fazer no EffectCraft:** o mesmo pacote do E20, trocando o sólido branco por um sólido/precomp do fundo azul (o fundo do E31 já desfocado), com opacidade 0 → 85% em ease-in e corte para 100%.
- **Motor recomendado: EffectCraft — porque** é o mesmo pacote do E20, e vale fazer uma função `trocaFlash(cor, borda)` e usar nas duas.

## E31. Fundo azul (degradê diagonal + feixes de luz + pontos) com rack focus

- **Tempo:** 13,80 s em diante (vale também para 14–18,6 s e para a cena azul antes de 8,2 s). Foco: nitidez 0,11 (q415) → 0,24 (q427) → normal em ~14,3 s, **~500 ms**, ease-out.
- **Visual** (amostras em resolução cheia, 14,5 s):
  - **Degradê diagonal:** canto superior direito **#2152c0** (o mais claro) → centro **#264a98** → canto inferior esquerdo **#021a55** (quase marinho-preto). Canto superior esquerdo e inferior direito **#10338b**.
  - **Feixes de luz:** faixas diagonais claras e largas, a ~60° (do topo direito para baixo à esquerda), com borda suave e +5–8% de brilho. Derivam devagar para o lado.
  - **Retícula de pontos** sutil, igual à do branco (pontos ~3% mais claros), visível sobretudo nas áreas mais claras.
- **Assets:** um PNG/precomp do fundo (degradê + 3–4 faixas de luz borradas + retícula), maior que o quadro para poder derivar.
- **Como fazer no EffectCraft:** "Fundo degradê vivo estilo SaaS" (`apple-saas.md` §2a: manchas + desfoque alto) ou `ADBE Ramp` diagonal + retângulos brancos a 6% com blur de 120 px girados 30°, animados em posição. Retícula em PNG por cima, em Overlay a 30%. Rack focus = blur 30 → 0 em 0,5 s.
- **Motor recomendado: EffectCraft (retícula gerada em Python) — porque** o fundo tem de ser contínuo entre várias cenas azuis da comp.

## E32. Pílulas de vidro: Ilha Dinâmica, texto letra a letra e pilha que sobe

- **Tempo:** 13,93–16,53 s (q419–q497).
- **Pílula 1, "tecnologia":**
  - **Casca** (q419–q431): surge em 13,93 como um retângulo arredondado **apagado** (só película translúcida, sem borda viva), centrado em (0,5W; 0,5H), com ~0,33W de largura. Cresce em **largura e altura** (morph de Size, não escala): a parte brilhante mede 92 px (q424) → 166 (q426) → 207 (q428) → 250 (q430) → 260 (q433) → 268 px (q440) de 480. Isso é **ease-out exponencial**, 80% em ~200 ms, assentando em ~500 ms. Tamanho final **~0,56W × 0,22W** (≈ 600×240 px em 1080), raio = metade da altura (pílula completa).
  - **Ícone** (q424–q426): mini-squircle branco translúcido (~0,13W, branco a 15%) com o ícone branco (engrenagem/cérebro de "tecnologia") que surge pequeno e cresce.
  - **Texto letra a letra** (q424–q435): "t", "te", "tec", "tecn", "tecno"… "tecnologia", **~1 letra por quadro (33–40 ms)**. Cada letra nova nasce **pequena (~50%) e baixa**, como subscrito, e cresce/sobe até o lugar em ~100 ms. A pílula cresce junto com o texto.
  - **Borda viva:** quando o texto está montado, a borda acende num **traço branco de 1,5–2 px com degradê** (mais forte no canto superior esquerdo e no inferior direito, quase sumindo nos outros lados), como vidro com luz de recorte. Entre q441 e q444 o brilho da borda **corre** pelo contorno (a área brilhante "encolhe" de 268 para 193 px e volta), ou seja, há um **reflexo passando pela borda**.
- **Pilha:**
  - **Sobe 1** (14,87–15,10): a pílula 1 sobe ~0,07H (meio passo) com ease-out ~250 ms e **desfoque de movimento** visível em 15,0.
  - **Pílula 2, "inteligência artificial"** (duas linhas): casca em 15,07 logo abaixo, ícone "IA" com brilho em 15,27, texto letra a letra 15,27–15,60 (as duas linhas são digitadas em paralelo).
  - **Sobe 2** (15,47–15,60, com blur).
  - **Pílula 3, "análise contábil"** (ícone de banco/moeda): casca em 15,60, texto 15,80–16,10.
  - Passo entre pílulas ≈ 0,27W (altura 0,22W + vão 0,05W). A pilha sempre se **recentraliza na vertical** (sobe meio passo a cada pílula nova).
  - Pilha final: x 0,17–0,76W, y 0,28–0,72H. A pílula de cima recebe um realce na borda quando a de baixo chega.
- **Permanência e deriva:** 16,0–16,5. A pilha desliza devagar para a esquerda (x de 0,17W → 0,08W) e ganha leve perspectiva (lado esquerdo maior), como se a câmera girasse em Y.
- **Visual do vidro:**
  - Preenchimento branco a **~8–12%**. Desfoque de fundo baixo (o fundo atrás é só degradê, então o backdrop-blur quase não aparece; vale pôr 20 px mesmo assim).
  - Borda em degradê branco (100% → 0% → 100%) e sombra interna clara no topo.
  - Glow externo muito suave (branco a 10%, 20 px).
  - Texto **branco #ffffff**, sans Medium, corpo **~0,045W**, caixa-baixa, tracking fechado. Nas pílulas de 2 linhas, entrelinha ~1,0. Ícones de traço branco, estilo glyph.
- **Assets:** 3 ícones brancos em vetor (tecnologia, IA, análise contábil/banco), que podem ser Tabler (`cpu`/`brain`, `ai`, `building-bank`). O resto é forma e texto.
- **Como fazer no EffectCraft:**
  - **Casca:** `ilha.jsx` (`apple-saas.md` §3), com morph pelo **Rectangle Size**, gráfico para a esquerda e sem quique (aqui não há overshoot visível).
  - **Vidro:** "Vidro fosco" (`geral.md` §3: ajuste com blur + track matte + película 24%; aqui a película fica em ~10%).
  - **Borda:** stroke branco com `CC Light Sweep` Cutout passando (`geral.md` §4) para o reflexo que corre; ou duas cópias do stroke com máscaras de feather nos cantos.
  - **Texto letra a letra:** animador de texto com seletor por letra (`geral.md` §2 e §1 de `apple-saas.md`, com atraso de 0,035 s por letra, escala 50 → 100 e deslocamento Y +20 → 0). A largura da pílula segue `sourceRectAtTime` do texto.
  - **Pilha:** nulo pai com posição Y por expressão, que sobe meio passo a cada pílula (ease-out 0,25 s + motion blur).
- **Motor recomendado: Hyperframes — porque** é a cena mais "interface" do vídeo e tudo nela é nativo em HTML/CSS/GSAP: pílula com `border-radius` e largura animada (a casca segue o texto sozinha, por layout), vidro com `backdrop-filter: blur()` + `background: rgba(255,255,255,.1)`, **borda em degradê** (`border` com `linear-gradient` + máscara) e reflexo correndo (`conic-gradient` girando na borda), texto letra a letra com split + stagger do GSAP, pilha com flex que se recentraliza. A cena é fechada (entra e sai por trocas próprias, E30 e E33), então pode virar um clipe com alfa ou com o próprio fundo e entrar na comp do EffectCraft. Pontos fracos: o Hyperframes não tem motion blur nos dois "sobe" (simular com `filter: blur(4px)` de 2 quadros) nem rack focus de câmera. **Alternativa** se for para ficar num motor só: EffectCraft com `ilha.jsx` + vidro + Light Sweep, que está todo testado; o que dá mais trabalho lá é a borda em degradê e o texto que empurra a pílula.

## E33. Saída das pílulas para a esquerda

- **Tempo:** 16,53–16,90 s (q497–q508), **~370 ms**, ease-in.
- **O que é:** a pilha continua a deriva para a esquerda e **acelera**, saindo pela borda esquerda. As pílulas ficam cortadas na borda (q502–q506). Nos últimos ~130 ms (q505–q508): desfoque horizontal forte e fade.
- Ao mesmo tempo o **fundo desfoca** (nitidez 1,3 → 0,15 entre 16,63 e 16,90). É o rack focus de saída, que deixa o fundo macio para o texto gigante entrar.
- As três pílulas saem juntas, sem cascata.
- **Como fazer:** posição X ease-in + motion blur (no EffectCraft), ou `gsap.to(x, {ease:"power3.in"})` + `filter: blur()` animado (no Hyperframes). Desfoque do fundo: blur 0 → 25 px no fundo do E31.
- **Motor recomendado: o mesmo do E32 (Hyperframes), com o desfoque do fundo no EffectCraft — porque** a saída pertence à cena das pílulas; se o E32 ficar no EffectCraft, faz tudo lá.

## E34. Frase gigante borrada correndo para a esquerda ("encontramos uma…")

- **Tempo:** 16,90–17,77 s (q508–q534), **~870 ms**.
- **O que é:** a frase "encontramos uma estrutura…" aparece **enorme** (corpo ≈ **0,28W**, x-height ≈ 0,14W), branca, numa linha só em ~0,5H. Entra **pela borda direita** e corre para a esquerda. A frase é digitada no ritmo da fala, e a **câmera acompanha o cursor**: a letra mais nova fica sempre perto da borda direita, e o que já foi dito sai pela esquerda.
- **Velocidade:** ~0,08–0,1W por quadro (≈2,5–3W/s), quase constante, levemente mais rápida no começo (16,93–17,10).
- **Desfoque:** forte o tempo todo. **Desfoque de movimento horizontal** (rastro ~0,04W, lembra um Directional Blur) + desfoque de profundidade leve + brilho branco suave em volta das letras (glow ~10 px). As letras ficam legíveis, mas "fantasmas".
- **Visual:** branco **#f4f6ff**, sans Medium/Semibold, tracking fechado. Sem dourado nesta parte. Fundo azul do E31 desfocado.
- **Assets:** nenhum (texto).
- **Como fazer no EffectCraft:**
  - Uma camada de texto com a frase inteira e um animador de opacidade por letra (letras reveladas no tempo de `palavras.json`).
  - Posição X por expressão = −(largura do texto revelado até `time`), usando `sourceRectAtTime` e a mesma soma com ease da receita da linha, com a "cabeça" fixa em ~0,85W.
  - `ADBE Motion Blur` (Directional Blur), direção 90°, comprimento 40–60 px, + motion blur da camada + `ADBE Glo2` baixo (raio 20, intensidade 0,4).
- **Motor recomendado: EffectCraft — porque** é a receita da linha (posição por `sourceRectAtTime`) com câmera seguindo, e o motion blur horizontal é nativo e convincente; no Hyperframes o rastro teria de ser falsificado.

## E35. Corte com afastamento: a frase fica pequena e nítida e continua digitando

- **Tempo:** corte em **17,80 s (q535)**, mantido até 18,6 s e além.
- **O que é:** num único quadro (corte seco, sem transição), a câmera "recua":
  - a frase passa de corpo 0,28W para **~0,075W** (redução de ~3,7×);
  - fica **nítida** (nitidez 0,46 → 0,74 → 0,9);
  - aparece no mesmo lugar (~0,5H, um pouco acima, 0,47H) com o resto já dito à esquerda ("…ntramos uma estr").
- Continua correndo para a esquerda bem mais devagar (~0,02W/quadro ≈ 0,6W/s; a mesma velocidade em "mundo", escalada pela câmera), com as letras novas surgindo à direita ("estrutura mais efici…"), cada uma com fade rápido de ~2 quadros.
- Leve deriva para cima (~1% da tela em 0,8 s).
- **Visual:** branco **#ffffff**, sans Medium, tracking fechado, sem brilho.
- **Como fazer no EffectCraft:** a mesma camada do E34. No corte (17,80), a escala do nulo/câmera salta de 370% para 100% num quadro (chave HOLD) e o Directional Blur cai para 0. Assim a continuidade da digitação fica garantida.
- **Motor recomendado: EffectCraft — porque** é a mesma camada do E34, só com uma chave HOLD de escala.

## E36. Checks dourados 3D com profundidade de campo (começo da cena seguinte)

- **Tempo:** 17,67–18,6 s (q531–q559) e seguem depois (provavelmente analisados na parte 3).
- **Entrada:**
  - 17,67–17,77 (q531–q534): **um check enorme e muito desfocado** passa pelo topo da tela (primeiro plano, bem perto da câmera), descendo. É o prenúncio antes do corte.
  - No corte de 17,80 aparecem já no lugar: check médio em (0,78W; 0,20H), ~0,30W, nítido; check grande em (0,30W; 0,88H), ~0,45W, desfocado (mais perto).
  - Novos checks entram pelas bordas: pequeno em (0,47W; 0,30H) a partir de 18,1; pela borda superior direita em 18,23 (q548); pela borda direita em 18,4 (q553). Cada um aparece com fade e desfoque, já em movimento.
- **Movimento:** todos derivam devagar **para baixo e para a esquerda** (~0,03W por 0,3 s), com leve rotação. O deslocamento é maior nos que estão mais perto (paralaxe), como se a câmera subisse em diagonal.
- **Visual:**
  - Check extrudado em 3D, hastes grossas com **pontas redondas**, material **dourado metálico**: base **#e0a93c**, realce **#ffe9a0**, sombra **#a8721f**. **Rim/glow branco-amarelado** na borda (#fff4c0, glow ~8 px).
  - Profundidade de campo clara: 3 planos (perto = grande e desfocado; meio = nítido; longe = pequeno e levemente macio).
  - Sem sombra no fundo.
- **Assets:** **check 3D dourado renderizado** (PNG com alfa, 2–3 ângulos), gerado no **Flow** (Nano Banana, fundo verde para recortar). Prompt: "3D gold check mark, thick rounded strokes, extruded glossy metallic gold #e0a93c with bright #ffe9a0 highlights and warm white rim glow, three-quarter view, centered, solid pure green #00FF00 background, no shadow". Varie o ângulo ("rotated 25° clockwise", "seen slightly from below") para ter 3 checks diferentes. Se quiser os checks girando: **Veo** a partir da imagem, com o prompt "the check mark slowly tumbles and rotates, static camera, flat green background".
- **Como fazer no EffectCraft:** camadas PNG 3D em Z diferentes + câmera com DOF (`camera-3d.md`) e um leve movimento diagonal da câmera para a paralaxe. Entrada de cada check: fade + blur de 0,2 s. O check que passa antes do corte é a mesma camada em Z bem perto da câmera, com a posição animada para baixo.
- **Motor recomendado: EffectCraft (com o check gerado no Flow) — porque** o efeito todo é profundidade de campo e paralaxe de câmera, que o EffectCraft faz de verdade; o asset 3D precisa vir de fora.

---

## Observações gerais para copiar o estilo

1. **Ritmo:** cada cena dura 1,1–1,8 s, e as trocas de cena dentro do branco levam ~100–130 ms de tela vazia entre a saída de uma e a entrada da outra (E22→E23: 4 quadros; E23→E26: 2–3 quadros; E27→E28: 2 quadros).
2. **Curvas:** entradas sempre em ease-out exponencial curto (200–300 ms) + desfoque → foco; saídas sempre em ease-in (350–550 ms) com motion blur no fim. Mola de verdade só nos detalhes (linhas do E23, gangorra do E26/E29). O resto não tem overshoot.
3. **Cascata de 2–3 quadros (67–100 ms)** entre elementos do mesmo grupo (linhas, palavras, chevrons, camadas de saída).
4. **Palavra-chave em dourado #d4a64a** sobre marinho #1b2d6b (no branco) ou branca (no azul).
5. **Tipografia:** sans neo-grotesca Medium, caixa-baixa, tracking bem fechado (−30 a −40), entrelinha ~1,0. SF Pro Display Medium serve (a regra 9 da skill já usa SF Pro).
6. **Lente:** leve aberração cromática nas bordas de traços e ícones, mais forte nos movimentos rápidos.

## Tabela-resumo

| Efeito | Motor | Já temos | Falta |
|---|---|---|---|
| E20 troca azul→branco (zoom+blur+clarão) | EffectCraft | escala/blur por chave (`K`, `borra`), "cena que sai apaga" | função `trocaFlash(cor)` com ease-in e corte no último quadro |
| E21 fundo branco com retícula em ondas + rack focus | EffectCraft + PNG Python | blur de entrada (`apple-saas` §2c) | gerar a retícula de pontos em ondas (script PIL) |
| E22 logo + anel Trim Path + disco dourado + saída com paralaxe | EffectCraft | `vinhetaLogo`, Trim Path, escala com gráfico (`logo-e-recursos`) | SVG da marca separado; paralaxe na saída; aberração do anel (opcional) |
| E23 ícone 3D + texto em plano 3D, linhas com mola | EffectCraft (+ Flow para o ícone) | `mola`, nulo 3D, câmera DOF (`camera-3d`) | **ícone 3D gerado no Flow**; mola por linha com overshoot; endireitar o plano |
| E24 cópias do ícone em bokeh de primeiro plano | EffectCraft | câmera com DOF | aberração cromática nas cópias (2 cópias tingidas) |
| E25 anéis concêntricos finos | EffectCraft | formas + `K` | — |
| E26 chevrons convergindo + "regime tributário" em gangorra | EffectCraft | formas, palavra por palavra (`apple-saas` §2b), expressão de quique | traço com degradê e ponta redonda; rotação amortecida do grupo; mini-ícone 3D do documento |
| E27 saída para cima em cascata + franja RGB | EffectCraft | motion blur, cópia ciano do `glitch()` | atraso por camada na saída; franja na direção do movimento |
| E28 anéis do ciclo com setas, girando em sentidos opostos | EffectCraft | formas, rotação por expressão | anel tracejado com setas (Trim repetido ou dashes) |
| E29 "e toda operação" palavra por palavra | EffectCraft | receita da linha que se recentraliza | mola vertical na palavra dourada |
| E30 troca branco→azul | EffectCraft | igual ao E20 | a mesma `trocaFlash` |
| E31 fundo azul diagonal + feixes + pontos + rack focus | EffectCraft + PNG Python | degradê de manchas (`apple-saas` §2a) | feixes diagonais em deriva; retícula azul |
| E32 pílulas de vidro (Ilha Dinâmica, letra a letra, pilha) | **Hyperframes** (alternativa: EffectCraft) | `ilha.jsx`, vidro fosco, Light Sweep, animador por letra (no EffectCraft); no Hyperframes há os testes em `cenas/` e `leque/` | composição Hyperframes da pilha (borda em degradê, reflexo na borda, pílula que cresce com o texto) e exportar como clipe; blur falso nos "sobe" |
| E33 saída das pílulas para a esquerda + fundo desfocando | Hyperframes (pílulas) + EffectCraft (fundo) | ease-in + blur | — |
| E34 frase gigante borrada correndo, câmera seguindo o cursor | EffectCraft | receita da linha (`sourceRectAtTime`), `ADBE Glo2` | Directional Blur horizontal; texto revelado por letra no tempo da fala com a "cabeça" fixa |
| E35 corte com afastamento (×3,7) e a frase segue digitando | EffectCraft | chaves HOLD | — |
| E36 checks dourados 3D com DOF e paralaxe | EffectCraft (+ Flow para o check) | câmera com DOF, `pop` | **check 3D dourado gerado no Flow** (2–3 ângulos) |

**Assets a gerar fora (resumo):**
1. ícone 3D do app (squircle azul + moeda dourada), em 2–3 ângulos;
2. mini-ícone 3D de documento;
3. check 3D dourado, em 2–3 ângulos;
4. retícula de pontos em ondas, branca e azul (Python);
5. SVG da marca;
6. 3 ícones de traço brancos para as pílulas (Tabler).

Os itens 1 a 3 saem do **Google Flow**: Nano Banana para a imagem, com fundo verde #00FF00 (recorte por chroma key, o Keylight do EffectCraft, ou removedor de fundo) ou transparente; e Veo quando precisar de movimento (giro do ícone ou do check). Prompts curtos:
- **ícone do app:** "3D app icon, rounded blue squircle with thick extruded edge and cyan rim light, glossy gradient #2f6fe0 to #1d3fa8, gold coin with dollar sign and two circular arrows on the face, three-quarter view tilted 20°, soft studio light, centered, solid pure green #00FF00 background, no shadow"
- **mini-ícone de documento:** "tiny 3D app icon, blue rounded squircle with cyan rim light, flat gold document with lines on the face, three-quarter view, glossy, centered, solid pure green #00FF00 background, no shadow"
- **check dourado:** "3D gold check mark, thick rounded strokes, extruded glossy metallic gold #e0a93c with bright #ffe9a0 highlights and warm white rim glow, three-quarter view, centered, solid pure green #00FF00 background, no shadow"
- **Veo (opcional):** a partir da imagem, "the object slowly rotates 15° on its vertical axis, static camera, flat green background".

Gere em 2K ou mais. Os elementos ficam grandes e desfocados na tela (bokeh do E24 e do E36), mas a cópia nítida do ícone ocupa 0,33W.
