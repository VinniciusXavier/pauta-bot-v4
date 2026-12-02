# Relatório parte 3: trechos 11 a 14 (19,4 s a 32 s), Reel "Mercury"

Medido quadro a quadro em `quadros30/` (quadro n = t·30 + 1). Coordenadas em fração da largura (W = 1440) e da altura (H = 2560) do vídeo original. Cores tiradas por amostragem de pixel (JPEG, ±5%).

## O que se repete no trecho inteiro (ler antes dos efeitos)

1. **Onda de palavras.** Toda frase entra palavra por palavra, escalonada em 2 a 3 quadros (67–100 ms), e cada palavra tem **a própria mola vertical, pouco amortecida (ζ≈0,3–0,45)**. A frase passa por um momento torto, em escada ou em onda, antes de alinhar (E40, E43, E52, E54, E56). É a assinatura do vídeo. Por script: `mola()` por palavra com ζ baixo e um deslocamento inicial em y diferente para cada palavra (alternando ou em escada).
2. **Duas cores de texto.** Na parte azul: palavra comum em branco #F2F4FA, peso Medium; palavra-chave em dourado #E2BF5E, peso Bold. Na parte branca: comum em marinho #24346E e chave em dourado mais escuro #D3AE59. A fonte é uma grotesca geométrica (parecida com Gilroy, Sofia Pro ou Circular), com tracking apertado (cerca de −30) e entrelinha ~1,0. Se for para manter a regra da skill, use SF Pro Semibold/Bold com tracking −25: fica próximo o bastante.
3. **Costuras.** Atravessar a câmera (E42), chicote lateral (E46), empurrão com estouro branco (E50), saída para cima (E53), diagonal (E54), recuo (E55) e rolagem vertical (E58). Entre as cenas há sempre um **respiro vazio de 2 a 3 quadros** (21,23–21,27; 22,97–23,00; 25,33–25,43; 26,50–26,57).
4. **Fundo azul** (vem das partes anteriores): degradê diagonal, claro em cima à direita (#2954BD) e escuro embaixo à esquerda (#051954), com centro em #133285 e #2A55BE, faixas de luz diagonais suaves e retícula fina de pontos.

---

## E40: "e conseguimos / reduzir essa carga" sobe de baixo em onda
- **Tempo:** 19,47–20,20 s (q585–q607); fica até 21,0 s.
- **Entrada:** o grupo (texto e elipse juntos) sobe de y≈0,85H até o centro em y≈0,51H entre 19,47 e 19,80 (330 ms), em ease-out exponencial e com desfoque de movimento vertical no início. Cada palavra sobe com 2 quadros de atraso, na ordem e, conseguimos, reduzir, essa, carga. Em 19,60 a frase está inclinada (cada palavra mais baixa que a anterior, aparentando uns +5°). Em 19,87–19,97 (q597–q600) **a linha 2 passa da posição e sobe por cima da linha 1** (as linhas se sobrepõem uns 50% da altura de linha); em 20,03 elas se separam, e a frase assenta por volta de 20,2. Mola ζ≈0,4, período ~0,3 s.
- **Permanência:** sem movimento próprio. O empurrão do E42 age sobre o grupo.
- **Visual:** duas linhas centralizadas, com "e conseguimos" um pouco à direita. "conseguimos" e "reduzir" em dourado #E2BF5E Bold; "e", "essa" e "carga" em branco Medium. A linha 2 ocupa ≈57% de W, o que dá fonte de ≈0,065W (≈95 px). Sem sombra; brilho só na elipse.
- **Assets:** só texto.
- **Como fazer:** `linha`/`texto` + `mola()` por palavra (lib/base.jsx), com ζ 0,4, w ~16, de [x, y+180] até [x, y] e escalonamento de 0,067 s. Para a linha 2 passar da posição, dê à mola da linha 2 um deslocamento inicial maior (+260 px) e ζ 0,35. Desfoque de movimento: `l.motionBlur = true` no grupo.
- **Motor recomendado: EffectCraft**, porque a mola por palavra já existe e o grupo precisa ficar preso à elipse (E41) e ao empurrão (E42) no mesmo projeto. Alternativa: Hyperframes com GSAP `stagger` + `elastic.out(1,0.4)`.

## E41: elipse dourada desenhada à mão em volta do texto
- **Tempo:** 19,47–20,17 s (q585–q606), desenho de 630 ms. Fica até 21,2 s.
- **Traço:** começa no alto (~11–12 h, x≈0,45W do grupo) e corre **no sentido anti-horário**: desce pela esquerda, passa por baixo, sobe pela direita, cruza o topo e **passa do ponto inicial** (~1,12 volta). O rabo termina por dentro, acima do texto, perto das 10 h, e forma a segunda linha curta paralela no alto. Curva em ease-out forte: ~90% da volta em 360 ms (até q596) e o rabo nos 270 ms seguintes. Como o grupo sobe ao mesmo tempo (E40), o começo do traço aparece "nascendo" de baixo.
- **Visual:** elipse de ≈0,77W × 0,33W (≈1100 × 480 px), girada uns −4°. Espessura ≈7–8 px no meio, **afinando para ~1 px nas duas pontas** (pincel). Degradê ao longo do traço: creme/branco #F4EEDC na metade esquerda e de cima, dourado #F2B53A na direita e embaixo. Brilho externo laranja-dourado (#FFB020, raio ~30 px, ~40%). Sem tremida.
- **Assets:** vetor (path), gerado por script.
- **Como fazer:** o mais fiel é uma sequência PNG com afunilamento, como no `grifos_pincel.py` (exemplos/redbull-v2), que já faz taper e tremida. Crie uma variante "elipse" com 1,12 volta, cor em degradê ao longo de u (creme → ouro) e sem tremida, 38 quadros a 60 fps. Entra com `grifoSeq()` + `glow()`. Mais barato e sem taper: `circulo()`/`traco()` de efeitos.jsx (trim path em SVG, mesmo início e sentido) com `Trim End` em ease-out de 0,63 s e glow 14. Para imitar o afunilamento, empilhe um segundo traço mais fino por cima.
- **Motor recomendado: EffectCraft** (grifoSeq com PNG do grifos_pincel.py), porque o afunilamento e o degradê ao longo do traço saem prontos do gerador Python, e o resto da cena está no EffectCraft. No Hyperframes daria com um SVG preenchido e afunilado, mascarado por um path com `stroke-dashoffset` animado.

## E42: empurrão contínuo e saída atravessando a câmera
- **Tempo:** 20,20–21,23 s (q607–q638).
- **Movimento:** escala do grupo (texto e elipse) em **ease-in exponencial único**, medida pela largura da elipse: 72% de W (20,2), 77% (20,5), 84% (20,8), 92% (20,93), 98% (21,0), ~140% (21,17). Nos últimos 6 quadros (21,03–21,23) entram desfoque gaussiano de 0 a ~40 px, opacidade de 100 a 0 (21,07–21,23, ease-in) e uma **aberração cromática leve** nas bordas da elipse (franjas magenta e ciano em q633–q636). Em 21,23–21,27 a tela fica vazia, só com o azul.
- **Assets:** nenhum.
- **Como fazer:** um nulo pai com `K(esc, [[20.2,100],[21.0,136],[21.2,195]])` em ease-in, ou expressão `100*Math.pow(1.95, p*p)`. `borra()` no fim e opacidade por expressão. Aberração: `lenteRGB(k)`/VR Chromatic Aberrations (efeitos.jsx) com k 0→8→0 só nesses 4 quadros. Pela memória ("RGB só no Reel de motion") pode, já que é Reel de motion.
- **Motor recomendado: EffectCraft**, porque são só escala, desfoque e lente, tudo com receita pronta.

## E43: "praticamente / pela metade" vindo de longe, com a linha 2 saindo de trás
- **Tempo:** 21,30–22,30 s (q640–q670).
- **Entrada da linha 1:** "praticamente" surge em 21,30 no centro (y≈0,52H) com ~60% da escala, opacidade ~15% e desfoque de ~12 px. Chega a 100%, nítida, em 21,60 (300 ms, ease-out). Parece continuação do voo do E42: a câmera atravessou e o texto seguinte vem de longe.
- **Linha 2:** "pela metade" nasce **atrás da linha 1** em 21,40 (mesmo y, ~70% da escala) e desce até ~0,9 da altura de linha em 21,67. A mola é bem solta (ζ≈0,3, período ~0,55 s): abre até 1,15 da entrelinha em 21,73–21,80, volta a 0,75 em 22,0–22,07 (o "metade" encosta no "praticamente") e assenta em ~0,95 por volta de 22,3.
- **Visual:** "praticamente" em branco Bold, ≈0,60W de largura (fonte ≈0,10W, ~145 px). "pela" com ~45% do tamanho, Regular e um pouco acima da linha de base, colado à esquerda de "metade". "metade" em Bold, do tamanho de "praticamente". Tudo branco; o dourado desta cena fica na barra.
- **Como fazer:** `texto()` + `K` de escala 60→100 + `borra()` 12→0 + opacidade. Linha 2: `mola(pos, 21.4, [x, yL1], [x, yL1+dy], {z:0.3, w:11})` junto de escala 70→100, com a camada da linha 2 **abaixo** da linha 1 na pilha.
- **Motor recomendado: EffectCraft** (mola e borra prontas).

## E44: disco de vidro duplo atrás do texto
- **Tempo:** 21,47–22,93 s (q645–q689).
- **Entrada:** nasce em 21,47 pequeno (diâmetro ≈0,25W) e cresce sem parar, mais rápido no início: o anel externo mede 0,65W em 22,0 e 0,77W em 22,4; o disco interno vai de 0,47W a 0,55W. Sai junto com o grupo no chicote (E46).
- **Visual:** dois círculos concêntricos sem borda dura, com feather de ~10 px. Anel externo em #355CBB (≈ branco a 8% sobre o fundo #2A55BE); disco interno em #4873CF (≈ branco a 16%). O centro fica um pouco acima e à direita do centro do texto. Como o fundo atrás é liso, não se vê refração: o "vidro" é só película translúcida.
- **Assets:** formas.
- **Como fazer:** `forma("ellipse", …)` branca com opacidade 8% e 16%, máscara com feather ou Gaussian Blur 10, e escala com ease-out longo. Para vidro de verdade sobre fundo com textura, use a receita "Vidro fosco" (tutoriais/geral.md §3: ajuste com blur + track matte + película 24%).
- **Motor recomendado: EffectCraft**, porque duas películas translúcidas bastam. O Hyperframes (`backdrop-filter`) só compensa se o fundo atrás tiver detalhe para borrar, o que não é o caso.

## E45: barra de progresso dourada que recua até a metade
- **Tempo:** 21,53–22,93 s (q647–q689).
- **Entrada:** aparece em 21,53 já com o comprimento inteiro, borrada e fraca; nítida em 21,63 (100 ms, fade + desfoque).
- **Ação:** de 22,10 a 22,50 (q664–q676) o preenchimento **recua da direita para ~52–55%** do comprimento, em ease-out, e revela o trilho cinza-azulado. "Pela metade" virou gráfico.
- **Visual:** barra de ≈0,41W (≈590 px) × ≈12 px, pontas redondas, em y≈0,57H, logo abaixo de "metade". Preenchimento com degradê de #E8BA35 (esquerda) a #F6E880 na ponta, que funciona como "cabeça quente" e acompanha o fim. Brilho dourado embaixo (#FFC83D, raio ~30 px). Trilho #A9B6E0 com ~45% de opacidade.
- **Como fazer:** dois retângulos arredondados (trilho e preenchimento) com âncora na ponta esquerda e **tamanho X animado** (não escala, para não achatar a ponta redonda; é a lição da Ilha Dinâmica em apple-saas.md). Por cima, um ponto claro desfocado preso à ponta por expressão. `glow()` só no preenchimento.
- **Motor recomendado: EffectCraft** (forma + tamanho por keyframe). No Hyperframes seria trivial (`width` via GSAP), mas não vale trocar de motor para isso.

## E46: chicote para a esquerda e entrada do martelo pela direita
- **Tempo:** 22,40–23,27 s (q673–q699).
- **Saída:** de 22,40 a 22,60 o grupo deriva devagar para a esquerda (−2% W). De 22,60 a 22,93 (q679–q689, 330 ms) **dispara para a esquerda** (~−0,7W) em ease-in cúbico, com desfoque horizontal e fade no fim. 22,97–23,00: vazio.
- **Entrada:** o martelo, a base e a palavra "sempre" entram em 23,03 (q692) deslocados +0,35W, com ~30% de opacidade e borrados na horizontal. Assentam em 23,27 (q699), em 230 ms de ease-out. A direção é a mesma, então lê como **um único chicote de câmera**.
- **Como fazer:** a receita de câmera com parada exata e voo só na troca (receitas.md), com x da cena B = x da cena A + 1,0W, ou `sai()`/`entra()` com a mesma direção, mais `motionBlur` alto (ângulo de obturador 360) ou CC Radial Fast Blur trocado por Directional Blur horizontal no pico.
- **Motor recomendado: EffectCraft** (câmera por expressão pronta).

## E47: martelo de juiz e base dourados com varreduras de luz
- **Tempo:** 23,03–24,37 s (q692–q732).
- **Movimento:** **não bate na tela.** Depois de entrar (E46), o martelo gira devagar de ~−8° para ~−22° (sentido horário, cabeça levantando, como uma preparação) entre 23,27 e 24,10, em ease in-out, e deriva um pouco para cima e à esquerda. A cena inteira recebe um empurrão lento (≈100→108%). O "golpe" é sugerido por luz: **varredura de luz na cabeça** em 23,33–23,60 (a cabeça estoura quase em branco, q704–q708) e depois **na base, da esquerda para a direita**, em 23,67–24,10.
- **Visual:** cabeça em (0,57W; 0,30H), cerca de 0,33W de largura; o cabo sai pela borda direita em y≈0,33H. Base com dois degraus em (0,52W; 0,68H), ≈0,45W de largura. Ouro: base #E8C04F, luz #FFF1B0, sombra #C8962A, brilho externo #FFD45A (~25 px). Aparência de ícone 3D macio (chanfro, especular), levemente fora de foco.
- **Assets:** **2 PNGs 3D renderizados com alfa: martelo e base, separados.** O movimento é quase todo no plano, então PNG basta.
- **Como fazer:** gerar os PNGs no **Google Flow (Nano Banana)**, com fundo verde chapado para recortar (ou transparente). Prompts:
  - Martelo: *"3D gold judge gavel icon, soft glossy gold with bevels, warm specular highlights, head tilted, handle pointing right, isometric-free front view, clean studio render, isolated on solid #00FF00 green background, no shadow"*.
  - Base: *"3D gold gavel sound block, two-tier rounded base, soft glossy gold, same lighting as a gold gavel icon, front view slightly from above, isolated on solid #00FF00 green background, no shadow"*.
  - Se quiserem o martelo **batendo** (a referência não bate; seria um extra), use **Veo** no Flow a partir do PNG: *"the gold gavel swings down and strikes the gold block once, small golden spark at impact, static camera, solid green background, 2 seconds"*. Recorte com chroma key e entre como clipe.

  No EffectCraft: rotação por `K` com âncora no cabo (fora da tela, à direita), `reflexo()` da lib `brilho_anime.jsx` (CC Light Sweep, direção −25°, cor #FFF6D0) duas vezes, primeiro na cabeça e depois na base, e `brilhoCamadas(l, "#FFC83D", …, {forca:0.7})` (dourado com menos força, senão vira amarelo puro).
- **Motor recomendado: EffectCraft para animar + Flow para os assets**, porque o movimento da referência é quase todo no plano (rotação, deriva, varredura de luz) e um PNG do Nano Banana basta. Se quiserem a batida ou perspectiva mudando, um clipe Veo no Flow com fundo verde.

## E48: "sempre dentro da lei", palavra por palavra e recentralizando
- **Tempo:** 23,07–23,65 s (q693–q710).
- **Entrada:** "sempre" 23,07, "dentro" 23,27, "da" 23,40, "lei" 23,60. Cada palavra entra **na própria vaga, deslocada ~40 px para a direita, translúcida e borrada**, e desliza para a esquerda em ~200 ms (ease-out). A linha inteira **se recentraliza** a cada palavra nova.
- **Visual:** y≈0,50H, entre o martelo e a base. "sempre" em branco Medium; "dentro da lei" em dourado #E7C25C Semibold/Bold. Fonte ≈0,055W (~80 px); linha final ≈0,70W.
- **Como fazer:** a receita "Linha centralizada que se recentraliza a cada palavra" (receitas.md) + `borra()` por palavra. Já temos exatamente isso.
- **Motor recomendado: EffectCraft** (receita aprovada).

## E49: linha neon azul que se desenha de baixo para cima
- **Tempo:** 23,43–23,95 s (q704–q720); fica até a transição.
- **Traço:** sai da borda de baixo em (0,28W; 1,0H), sobe em curva suave passando à esquerda da base, cruza o texto entre "dentro" e "da" e chega perto do cabo do martelo (0,75W; 0,37H). Desenho em 520 ms, ease in-out.
- **Visual:** ≈5 px, núcleo #9FC0FF, brilho #2F6BFF (raio ~20 px), ponta redonda, espessura constante. Fica atrás do texto e da base.
- **Como fazer:** `traco()` (efeitos.jsx) com path SVG de 3–4 pontos, `Trim End` 0→100 com `o.linear` (in-out) e `glow`.
- **Motor recomendado: EffectCraft** (traco + glow prontos).

## E50: transição azul → branco (empurrão acelerado, desfoque e estouro branco)
- **Tempo:** 24,10–24,37 s (q724–q732).
- **Movimento:** o empurrão do E47 acelera (a base passa de ≈0,45W para ≈0,75W), o desfoque sobe de 0 a ~30 px como **foco saindo** (tudo desfoca por igual) e um **branco entra por cima em ease-in**: 0% em 24,10, ~8% em 24,17, ~45% em 24,23, ~70% em 24,30 e 100% (#FCFCFC) em 24,37. Um quadro branco puro e a cena branca começa a surgir em 24,40.
- **Como fazer:** escala por `K` em ease-in no nulo da cena, Camera Lens Blur ou Gaussian Blur por `K`, e um sólido branco com opacidade `p*p*p` de 24,10 a 24,37.
- **Motor recomendado: EffectCraft.**

## E51: fundo branco com retícula de pontos em onda
- **Tempo:** 24,37–32,0 s.
- **Visual:** fundo #FCFCFC (meio) a #FAFAFA, com retícula fina (passo ~18 px a 1440, pontos #E6E6E6–#EDEDED) cuja densidade é modulada por ondas diagonais, quase um moiré. Bem sutil, mais visível nas bordas. Movimento lento ou nenhum.
- **Assets:** PNG gerado por script (PIL: grade de pontos com raio = f(sen de x+y)), maior que o quadro.
- **Como fazer:** `imagem()` no fundo, com deriva lenta em posição (±20 px em 8 s) para não parecer congelado.
- **Motor recomendado: EffectCraft com PNG gerado em Python.** No Hyperframes daria em CSS puro (`radial-gradient` repetido com máscara de onda).

## E52: prédio, meia-engrenagem girando e "vai abrir sua empresa?" crescendo do centro
- **Tempo:** 24,40–25,10 s (q733–q754).
- **Entrada:** o grupo nasce em 24,40 com ~45% da escala e ~30% de opacidade, chega a ~85% em 24,77 e a 100% por volta de 25,0, e continua crescendo devagar (ease-out longo). Ao mesmo tempo sobe de y≈0,48H para 0,40H. As palavras surgem nas vagas em 24,43 ("vai"), 24,53 ("abrir"), 24,57 ("sua") e 24,63 ("empresa?"), com a onda vertical de molas: em 24,77 "abrir" e "empresa?" estão mais altas que "vai" e "sua"; alinha por volta de 25,0.
- **Visual:**
  - Prédio (3 torres, janelinhas): ≈0,28W, acima do texto.
  - Engrenagem: **só a metade de baixo**, cortada reta numa linha horizontal logo abaixo do texto, com o furo central em semicírculo. ≈0,40W. **Gira no sentido horário, desacelerando** (borrada de movimento em 24,57, devagar em 25,0).
  - Ícones em degradê de marinho #15296E (esquerda/baixo) a azul #3A66E0 (direita/cima), sem contorno nem sombra.
  - Texto: "vai abrir" em marinho #24346E Medium; "sua empresa?" em dourado #CCA85A Semibold; ≈0,05W.
- **Assets:** 2 ícones planos (prédio e engrenagem cheios, estilo Font Awesome solid). Na referência são planos, então SVG é o mais fiel e permite girar a engrenagem sem perder nitidez. Se preferirem gerar no **Flow (Nano Banana)**:
  - Prédio: *"flat vector icon of three office towers with small square windows, solid fill, gradient from deep navy #15296E to royal blue #3A66E0, no outline, centered, solid #00FF00 green background"*.
  - Engrenagem: *"flat vector gear icon, 8 teeth, round center hole, solid fill, gradient from deep navy #15296E to royal blue #3A66E0, no outline, perfectly front-facing, centered, solid #00FF00 green background"* (precisa sair centralizada e simétrica para girar sem bambolear).
- **Como fazer:** `iconeFlat`/SVG colado + Gradient Ramp (ou Fill em degradê). Engrenagem: rotação por expressão `360*(1-Math.exp(-3*(time-t0)))` com motion blur, e track matte com um retângulo cuja borda de cima fica na linha de corte. Grupo: nulo com `K` de escala 45→100. Palavras: onda de molas (ver o topo).
- **Motor recomendado: EffectCraft** (ícones SVG, matte e mola já usados).

## E53: saída para cima
- **Tempo:** 25,10–25,33 s (q754–q761); vazio até 25,43.
- **Movimento:** o grupo sobe ~−0,12H com fade e leve desfoque, em ease-in. Sai na ordem prédio, texto, engrenagem, com ~2 quadros entre cada um.
- **Como fazer:** `sai(l, t, 0, -300, …)` com escalonamento.
- **Motor recomendado: EffectCraft.**

## E54: "comece do jeito certo" entra na diagonal, em escada
- **Tempo:** 25,43–25,85 s (q764–q776).
- **Entrada:** a linha vem **de baixo à esquerda**: "comece" aparece em (0,27W; 0,79H) e a linha corre na diagonal até o centro (0,50W; 0,52H), aonde chega em 25,83 (~400 ms, ease-out). Palavras em 25,43, 25,50, 25,57 e 25,63, cada uma **um degrau mais baixa** que a anterior; a escada se desfaz em mola até a linha reta.
- **Visual:** "comece do" em marinho #24346E Medium; "jeito certo" em dourado #D3AE59 Semibold. ≈0,05W; linha ≈0,55W.
- **Como fazer:** nulo da linha com `K` de posição na diagonal (ease-out) + onda de molas (escada).
- **Motor recomendado: EffectCraft.**

## E55: disco de luz dourado atrás de "jeito certo" e recuo
- **Tempo:** 25,80–26,47 s (q775–q795).
- **Ação:** atrás de "jeito" nasce um disco morno pequeno (≈0,15W) que cresce até anel externo de 0,62W e miolo de 0,42W em 26,2 (ease-out); o centro escorrega da palavra "jeito" para o meio da linha. Saída em 26,27–26,47: **texto e disco recuam juntos** (100→~80%) e somem (ease-in). Vazio até 26,57.
- **Visual:** anel #F3E9CF e miolo #EAD9B0 (bege-dourado), bordas bem suaves. É o mesmo "disco de vidro" do E44, em versão clara.
- **Como fazer:** o mesmo do E44 (dois círculos com feather), em dourado claro e opacidade ~35%/55% sobre o branco.
- **Motor recomendado: EffectCraft.**

## E56: "abra seu CNPJ com a" entra pela esquerda em onda
- **Tempo:** 26,60–27,60 s (q799–q829); fica até 27,93.
- **Entrada:** a linha surge borrada à esquerda (x≈0,10W) e desliza para a direita até centralizar. Palavras em 26,63, 26,70, 26,77, 26,83 e 26,90, em **escada subindo** (cada uma ~0,02H acima da anterior; o "a" final bem alto). Em 27,03 a escada já se inverteu ("abra" alto, "seu" baixo) e a frase assenta reta por volta de 27,6. É uma onda que atravessa a frase e amortece (ζ≈0,35).
- **Visual:** y≈0,46H, ≈0,68W. "abra" e "com a" em marinho #293968; "seu CNPJ" em dourado #D6B15B, com "CNPJ" um pouco mais pesado.
- **Como fazer:** onda de molas com deslocamento inicial em escada (dy_k = −k·50 px) e ζ 0,35, mais deslize em x com `borra()`.
- **Motor recomendado: EffectCraft.**

## E57: rabisco dourado em três passadas embaixo do texto
- **Tempo:** 26,63–27,70 s (q800–q832).
- **Traço (um único path contínuo, tipo assinatura):**
  1. Passada 1, da esquerda para a direita, logo abaixo da linha, quase reta com leve arco (x 0,08W→0,78W): 26,63–26,83, só 200 ms e muito rápida.
  2. Passada 2 volta da direita para a esquerda, mais curta e um pouco abaixo: 26,87–27,07.
  3. Passada 3 é um rabo que desce em gancho para a esquerda (termina em ~0,45W, ~0,06H abaixo): 27,20–27,60, mais lenta.
- **Visual:** ≈4–5 px, afunilado nas pontas, dourado #D9B04F → #F0CF7A. Quase sem brilho, por estar sobre branco.
- **Assets:** vetor.
- **Como fazer:** sequência PNG com afunilamento (variante "rabisco" do `grifos_pincel.py`, sem tremida) via `grifoSeq()`, com `Time Remap` dando os três tempos. Ou `traco()` com um path em zigue-zague e `Trim End` por `K` em três segmentos (0→45% em 0,2 s; 45→70% em 0,2 s; pausa; 70→100% em 0,4 s).
- **Motor recomendado: EffectCraft** (grifoSeq/traco).

## E58: rolagem vertical, o texto sai por cima e a logo sobe de baixo
- **Tempo:** 27,93–29,30 s (q839–q880).
- **Movimento:** o texto e o rabisco sobem ~−0,25H e somem entre 27,93 e 28,20 (ease-in). Em 28,33 a logo entra pela borda de baixo (y≈0,80H) e sobe: 0,69H em 28,50, 0,57H em 28,70, 0,52H em 29,30 e 0,50H em 30,1. É um **ease-out exponencial longo** (~1,7 s), com leve desfoque de movimento só na parte rápida. Lê como uma única câmera descendo.
- **Como fazer:** a câmera da receita (parada + voo), com a cena da logo 1H abaixo e ease assimétrico (saída rápida e chegada longa, como o "influência 0 → 100" de logo-e-recursos.md).
- **Motor recomendado: EffectCraft.**

## E59: logo Mercury assentando
- **Tempo:** 28,33–31,0 s.
- **Visual:** largura constante de ≈0,63W (não escala na entrada). Escudo com um check que vira seta para cima e uma estrela de 4 pontas, em degradê marinho #15326A → azul #2F6BD8. Palavra "MERCURY" em serifa clássica de caixa alta (tipo Cinzel ou Trajan), marinho. Embaixo, "ASSESSORIA CONTÁBIL EMPRESARIAL" em caixa alta minúscula e espaçada, entre dois traços finos.
- **Assets:** logo em SVG. **Na nossa versão vai a logo do cliente ou da marca do Leonam, não a da Mercury.**
- **Como fazer:** SVG colado; o movimento é só o do E58. Se quiserem uma assinatura mais rica, há a receita "logo que se desenha" (`vinhetaLogo`, logo-e-recursos.md), mas a referência **não** desenha a logo.
- **Motor recomendado: EffectCraft.**

## E60: brilho azul-ciano passando pela logo
- **Tempo:** 29,90–30,95 s (q898–q930), ~1,05 s, quase linear: escudo em 29,9–30,33, "M" em 30,33, "RC" em 30,57, "RY" em 30,8, resto morrendo no "Y" em 31,03.
- **Visual:** não é um reflexo branco. Dentro de uma faixa macia de ~0,12W, **a própria logo fica ciano** (#43D1E9 / #4FB1D4) e ganha bloom azul-claro (#9BD8FF, raio ~40 px) que transborda para o fundo branco. O escudo acende mais forte. A tagline também tinge.
- **Como fazer:** duplicar a logo, pintá-la (`pinta(l, "#43D1E9")`), aplicar `glow()`/`brilhoCamadas(l, "#5CC8FF", …)` e usar como matte um retângulo com feather alto que anda da esquerda para a direita (track matte alpha). Variante mais curta: `reflexo()` (CC Light Sweep) com cor ciano, Light Reception **Composite**, largura ≈1,6 letra, intensidade alta e Glow depois (a ordem importa: reflexo antes do glow, como diz glow-anime.md).
- **Motor recomendado: EffectCraft** (reflexo/brilhoCamadas + matte).

## E61: saída final, a logo encolhe e some no branco
- **Tempo:** 31,03–31,97 s (q932–q960).
- **Movimento:** a escala desce de 100% para ~84% (largura de 304 → 254 px a 480) em ease-in-out. A opacidade fica cheia até ~31,4 e cai em ease-in até 0 em 31,93; o último quadro (q960) é branco.
- **Como fazer:** `K` de escala e opacidade no nulo da logo.
- **Motor recomendado: EffectCraft.**

---

## Assets a gerar fora
| Asset | Tipo | Como |
|---|---|---|
| Martelo de juiz dourado | PNG 3D, fundo verde → alfa | **Flow / Nano Banana** (prompt no E47); Veo se for bater |
| Base do martelo | PNG 3D, separado | **Flow / Nano Banana** (prompt no E47) |
| Prédio e engrenagem cheios | SVG (ou PNG do Flow) | Font Awesome solid recolorido, ou **Flow / Nano Banana** (prompts no E52) |
| Elipse afunilada (1,12 volta) e rabisco em 3 passadas | sequência PNG | variante do `grifos_pincel.py` (sem tremida, com degradê ao longo do traço) |
| Retícula de pontos em onda | PNG | PIL |
| Logo final | SVG | a da marca do cliente (não a da Mercury) |

## Tabela-resumo
| Efeito | Motor | Já temos | Falta |
|---|---|---|---|
| E40 texto sobe em onda | EffectCraft | `mola`, `linha`, motion blur | preset "onda de palavras" (ζ baixo + escada inicial) numa função |
| E41 elipse dourada à mão | EffectCraft (grifoSeq) | `circulo`/`traco`/`grifoSeq`, `grifos_pincel.py`, `glow` | variante elipse 1,12 volta, sem tremida, com degradê creme→ouro |
| E42 empurrão + atravessar a câmera | EffectCraft | `K`, `borra`, `lenteRGB` | nada (só montar a curva ease-in) |
| E43 "praticamente / pela metade" | EffectCraft | `mola`, `borra` | nada |
| E44 disco de vidro duplo | EffectCraft | `forma`, receita vidro fosco | nada |
| E45 barra de progresso que recua | EffectCraft | forma com tamanho animado (Ilha Dinâmica), `glow` | ponto "cabeça quente" preso à ponta |
| E46 chicote lateral | EffectCraft | câmera parada + voo, motion blur | Directional Blur no pico (em vez do radial) |
| E47 martelo dourado + varreduras | EffectCraft + Flow (Nano Banana; Veo se bater) | `reflexo`, `brilhoCamadas` | **os 2 PNGs 3D do Flow** |
| E48 "sempre dentro da lei" | EffectCraft | receita da linha que se recentraliza | nada |
| E49 linha neon azul | EffectCraft | `traco` + `glow` | nada |
| E50 azul → branco | EffectCraft | `K`, blur, sólido | nada |
| E51 fundo de retícula em onda | EffectCraft + PNG por PIL (ou CSS no Hyperframes) | `imagem` | gerar o PNG da retícula |
| E52 prédio + meia-engrenagem + texto | EffectCraft (+ Flow opcional para os ícones) | SVG, track matte, rotação por expressão, `mola` | os 2 ícones cheios em degradê (SVG ou Flow) |
| E53 saída para cima | EffectCraft | `sai` | nada |
| E54 "comece do jeito certo" em diagonal | EffectCraft | `K`, `mola` | onda em escada (mesma função do E40) |
| E55 disco dourado + recuo | EffectCraft | igual ao E44 | nada |
| E56 "abra seu CNPJ com a" em onda | EffectCraft | `mola`, `borra` | onda em escada subindo (mesma função) |
| E57 rabisco em 3 passadas | EffectCraft (grifoSeq/traco) | `traco`, `grifoSeq` | path do rabisco + tempos em 3 segmentos |
| E58 rolagem vertical até a logo | EffectCraft | câmera parada + voo, ease assimétrico | nada |
| E59 logo assentando | EffectCraft | SVG colado | SVG da marca do cliente |
| E60 brilho ciano passando na logo | EffectCraft | `reflexo`, `brilhoCamadas`, track matte | combinar logo tingida + matte que anda (função nova pequena) |
| E61 logo encolhe e some | EffectCraft | `K` | nada |

**Conclusão de motor:** o trecho 11–14 inteiro cabe no EffectCraft com as receitas que já temos. O Hyperframes não ganha em nenhum efeito daqui: o vidro está sobre fundo liso e o 3D é um objeto que dá para resolver com PNG. O que é novo de verdade: (1) uma função de **onda de palavras** reaproveitada em 5 efeitos; (2) a **variante elipse/rabisco** do gerador de pincel, com degradê ao longo do traço; (3) o **brilho tingido que passa pela logo**; (4) os **PNGs 3D do martelo e da base**, gerados no Flow (Nano Banana, fundo verde), com Veo só se quiserem a batida.
