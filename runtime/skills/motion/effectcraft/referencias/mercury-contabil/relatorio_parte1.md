# Reel "Mercury" (DeKwBe-KlfG), parte 1: 0 s a 8,4 s

Lido quadro a quadro em `quadros30/` (q_n, t = (n−1)/30). Medidas em fração da largura (W) e da altura (H) da tela 1440×2560.
Notação: f = quadro a 30 fps (33,3 ms).

## Visão geral do trecho

| Cena | Tempo | Conteúdo | Saída |
|---|---|---|---|
| 1 | 0,00–1,93 s (f1–f58) | "12% de imposto" + moedas de % + anéis | sobe para fora e apaga (f52–f58) |
| 2 | 2,00–3,43 s (f61–f103) | cartão de vidro "$ esse era o valor" + disco de vidro + moedas de $ | zoom para dentro + desfoque + apaga (f99–f103) |
| 3 | 3,50–4,97 s (f106–f150) | personagem 3D com a nota fiscal + calendário de vidro "-12%" | zoom acelerando + desfoque + apaga (f140–f150) |
| 4 | 5,03–6,63 s (f152–f200) | cartão "Faturamento 130.000→400.000" com gráfico + "$" gigante em contorno | panorâmica rápida para a esquerda (f193–f200) |
| 5 | 6,70–8,33 s (f202–f251) | "e o pior, ele achava que era normal" + moedas de check + anéis | clarão branco + desfoque (f248–f251) → cena 6 branca |

Padrão do vídeo inteiro: **toda cena tem a câmera andando devagar o tempo todo (push-in de ~10–15 %)**, sai acelerando com desfoque, deixa **2 a 3 quadros de fundo vazio** (~70–100 ms) e a próxima cena nasce desfocada já em movimento. Nunca há corte seco de um elemento para outro: o fundo é o único elemento contínuo.

---

## E01. Fundo azul com gradiente, raio de luz diagonal e retícula de pontos (0–8,4 s, contínuo)

- **O que é:** o único elemento que nunca sai. Não reage às trocas de cena (fica parado enquanto tudo voa por cima).
- **Gradiente:** canto superior direito mais claro `#2255C2`, centro `#1A45AF`, canto superior esquerdo `#10338D`, base `#072570` (azul-marinho). Direção: diagonal de cima/direita para baixo/esquerda.
- **Raio de luz:** 2–3 faixas diagonais (≈ −60°, de cima/direita para baixo/esquerda), largas e suaves, ~6–10 % mais claras que o fundo. Quase paradas (deriva lenta, < 2 % W/s).
- **Retícula:** grade diagonal de pontos escuros (halftone) de ~10–12 px de passo na tela de 1440 px, opacidade ~6–8 %, mais visível no terço superior direito, some no escuro de baixo. Só se vê com contraste aumentado; é textura, não desenho.
- **Vinheta:** leve escurecimento na base e nas bordas.
- **Assets:** nada externo. Tudo procedural.
- **Como fazer no EffectCraft:** sólido + `ADBE Ramp` (ou 4-Color Gradient); faixas = 2 retângulos brancos girados −60° com Gaussian Blur 200 e opacidade 8 %, modo Add; retícula = padrão `CC Ball Action`/grade de círculos pré-compostos, ou um PNG de halftone gerado em Python (PIL) com opacidade 7 %, modo Multiply. Ver "Fundo degradê vivo estilo SaaS" (`tutoriais/apple-saas.md`) para as manchas.
- **Motor recomendado:** Hyperframes — porque é um `<div>` com `linear-gradient` + `radial-gradient(circle, …) 0 0/12px 12px` girado para a retícula, e fica nítido em 4K sem custo; no EffectCraft também sai fácil (opção B).

## E02. Sublinhado-rabisco dourado que se desenha (0,07–0,47 s, f3–f15)

- **O que é:** traço à mão (um "z" pequeno seguido de uma linha longa levemente curva para cima) sob "de imposto". É o **primeiro elemento a aparecer**, antes do número.
- **Entrada:** nasce em f3 (0,07 s) como um borrão no canto inferior esquerdo do bloco, já desfocado e deslocado ~0,15 W para baixo/esquerda; sobe e se desenha da esquerda para a direita. Ponta do traço chega ao fim em ~f12 (0,37 s). Trim Path 0→100 em ~330 ms, ease-out exponencial; posição assenta junto com o texto (f15).
- **Permanência:** acompanha o bloco do texto (mesma câmera).
- **Visual:** dourado `#E8B24C` com miolo mais claro `#FFE09A`, espessura ~0,006 W, brilho (glow) amarelo suave, ponta arredondada. Leve aberração cromática nas bordas.
- **Assets:** vetor (path).
- **Como fazer no EffectCraft:** shape com Trim Path (já usado em `logo-e-recursos.md`, "logo que se desenha") + `ADBE Glo2` (receita "Brilho no destaque", valores menores: raio 0,2×). Posição com `mola()` z 0,8.
- **Motor recomendado:** EffectCraft — porque Trim Path + glow já estão testados por script; no Hyperframes seria `stroke-dashoffset` em SVG, também simples.

## E03. "12%" montado por letras que voam de profundidades diferentes (0,10–0,50 s, f4–f16)

- **O que é:** o título. Cada glifo ("1", "2", "%") e cada palavra ("de", "imposto") é uma camada separada que **vem de longe (Z), de posições espalhadas e desfocada**, e converge para o layout final. Não é máquina de escrever: é "montagem por convergência".
- **Ordem e tempos:** "1" aparece em f4 (0,10 s) pequeno e borrado no centro; "de" em f6 (0,17 s) à esquerda/baixo; "2" em f6–f7 pequeno à direita; "imposto" em f9 (0,27 s) borrado; "%" em f9–f10 pequeno no alto à direita. Cada peça leva ~250–330 ms do surgimento à posição. Tudo assenta em **f15–f16 (0,47–0,50 s)**.
- **Curva:** ease-out exponencial forte (chega rápido, desacelera longo), **sem overshoot**. Escala por peça ≈ 30–40 % → 100 %; desfoque de ~20 px → 0 (é profundidade de campo: a peça está fora do plano de foco e entra nele); opacidade 0 → 100 % nos primeiros ~100 ms. O "1" chega primeiro e serve de âncora; "2" e "%" deslizam da direita para junto dele, "de"/"imposto" sobem de baixo.
- **Ajuste final (f15–f40):** o bloco continua crescendo muito devagar (push-in da câmera, ~+6 % até 1,3 s) e "imposto" desce ~1 % H até alinhar com "de" (eles chegam desalinhados e se ajeitam).
- **Visual:** branco `#F6F6F4`, **glow quente** (halo dourado-branco ~0,02 W, opacidade ~50 %). Fonte grotesca geométrica de tracking muito apertado (≈ −50; os dígitos quase se tocam), estilo SF Pro Display/Inter Display. "12%": Semibold/Bold, altura dos dígitos ≈ 0,085 H, largura do bloco ≈ 0,55 W. "de": Regular, "imposto": Semibold, ambos ≈ 0,32 da altura do "12%". Centralizado em x, centro do bloco em ~0,42 H.
- **Assets:** texto vivo.
- **Como fazer no EffectCraft:** cada glifo numa camada de texto 3D; câmera com DOF (`camera-primeiros-testes.md` §1). Posição Z de −1500 → 0 com `KeyframeEase` de chegada 90 % (ease-out expo) — **não** `mola()` (aqui não há quique). Se não quiser câmera: escala 35→100 % + Gaussian Blur 20→0 + posição x/y com o mesmo ease. Glow: `brilhoCamadas` de `glow-anime.md`. É novo como "receita": empacotar como `convergir(glifos, alvos, atrasos)`.
- **Motor recomendado:** Hyperframes — porque cada glifo vira um `<span>` com `transform: translate3d(...) scale()` e `filter: blur()` animados por GSAP (`expo.out`, stagger manual), perspectiva CSS real e `text-shadow` para o glow, com tipografia exata; no EffectCraft funciona, mas são 5 camadas 3D + DOF por cena.

## E04. Moedas douradas 3D de "%" flutuando em profundidade (0,20–1,93 s, f7–f58)

- **O que é:** 6 moedas com "%" em relevo, em três planos: 2 grandes e **desfocadas** na frente (bokeh, ~0,22 W de diâmetro, cantos superior direito e inferior esquerdo), 2 médias nítidas (~0,13 W) e 2 pequenas nítidas (~0,08 W) perto do texto.
- **Entrada:** entram pelas bordas da tela de forma escalonada: superior direita em f7 (0,20 s), inferior direita em f10, superior esquerda (pequena) em f10, inferior esquerda (grande) em f22 (0,70 s). Cada uma desliza ~0,15–0,25 W de fora para dentro em ~400–500 ms, ease-out, crescendo ~80→100 %. Depois **derivam devagar** (≈ 3–5 % W/s) e giram pouco (±10° em Z, leve inclinação 3D), como se a câmera andasse entre elas (paralaxe: as da frente andam mais).
- **Visual:** ouro `#DCA94A` (média), realce `#F7D27A`, sombra `#A86A24`; borda grossa com bisel; "%" branco-creme em relevo. **Aberração cromática** visível nas bordas (franja ciano de um lado, laranja do outro, ~3 px). As grandes têm desfoque de ~15–25 px (profundidade de campo).
- **Saída:** vão com a cena (E06).
- **Assets:** 3D renderizado. Precisa de **PNG com fundo transparente de uma moeda dourada com "%" em 3 ângulos** (de frente, 30°, 60°). Gerar no Blender (cilindro chanfrado + material ouro + texto extrudado) ou por IA (Gemini Image / Magnific `images_generate` + `images_remove_background`).
- **Como fazer no EffectCraft:** PNGs em camadas 3D com Z diferente, câmera com DOF faz o bokeh das da frente sozinha; entrada com posição + escala (ease-out); deriva com `wiggle(0.3, 20)` lento ou linear leve. Aberração: duas cópias tingidas (ciano/laranja) deslocadas ±3 px em modo Add, como a cópia ciano do `glitch()`, mas fixa. Existe em parte (`camera-3d.md`, glitch); a montagem de "campo de moedas" é nova.
- **Motor recomendado:** Blender (render das moedas, ou de uma sequência girando) + EffectCraft para compor — porque a profundidade de campo da câmera 3D do EffectCraft desfoca as da frente sem trabalho manual; no Hyperframes o desfoque teria de ser `filter: blur()` fixo por moeda.

## E05. Anéis concêntricos finos (0,30–1,93 s, f10–f58; voltam na cena 5)

- **O que é:** duas circunferências finas centradas no texto (raio ~0,42 W e ~0,62 W), azul mais claro que o fundo `#2F62D8`, traço ~0,003 W, opacidade ~50 %, sem preenchimento. A de fora corta as bordas da tela.
- **Entrada:** aparecem por opacidade 0→50 % em ~300 ms (f10–f19), crescendo ~90→100 %, ease-out. Acompanham o push-in.
- **Assets:** vetor.
- **Como fazer no EffectCraft:** shape elipse com stroke, sem fill; escala + opacidade com ease-out. Já temos (shapes básicos).
- **Motor recomendado:** EffectCraft ou Hyperframes (indiferente) — `border-radius:50%` com borda no HTML, elipse no EffectCraft.

## E06. Saída da cena 1: sobe para fora e apaga (1,63–1,93 s, f50–f58)

- **O que é:** o grupo inteiro (texto, anéis, moedas) **sobe** (como se a câmera inclinasse para baixo).
- **Medidas:** centro do texto: 0,42 H em 1,5 s → 0,30 H (f52) → 0,22 H (f55) → 0,15 H (f56) → 0,10 H (f57) → fora (f58). Ou seja, ~0,32 H em ~270 ms, **ease-in** (acelera). As moedas sobem junto, mas as da frente sobem mais (paralaxe). Opacidade cai de 100 % para 0 entre f55 e f59, e as moedas ficam acinzentadas antes de sumir (desaturação + transparência). Leve desfoque vertical no fim.
- **Fundo vazio:** f59–f60 (1,93–1,97 s), 2 quadros.
- **Como fazer no EffectCraft:** pré-compor a cena ou prender tudo a um nulo; nulo y com ease-in (cúbico) e a expressão de "A cena que sai apaga" (`receitas.md`) com 0,13 s. Paralaxe sai de graça se as camadas estiverem em Z e o movimento for da câmera. Borrão: `CC Radial Fast Blur` é radial; aqui use `Directional Blur` vertical (novo, mas trivial).
- **Motor recomendado:** EffectCraft — porque é exatamente a receita "câmera parada + voo só na troca" com o vetor de voo para cima, e a paralaxe vem da câmera 3D.

## E07. Cartão de vidro "$ esse era o valor" entrando de baixo à esquerda (2,00–2,50 s, f61–f76)

- **O que é:** cartão em pílula (glassmorphism) com um quadrado de vidro com "$" à esquerda e o texto em duas linhas à direita.
- **Entrada:** nasce em f61 (2,00 s) já **desfocado (~25 px) e pequeno (~70 %)**, no terço inferior esquerdo (centro em ~0,30 W, 0,85 H). Sobe e vai para a direita: 0,72 H (f64) → 0,65 H (f66) → 0,60 H (f68) → 0,57 H (f70) → 0,55 H (f72) → 0,52 H (f74). Foco total em ~f68 (2,23 s). Curva: **ease-out exponencial**, ~500 ms até 90 % do caminho, e depois continua derivando devagar até o fim da cena (não para nunca).
- **Rotação 3D contínua:** entra quase de frente (−5° em Z) e vai girando sem parar: em 2,83 s está a ~−20° em Z e com ~20° de Y (perspectiva, o lado direito afasta). Rotação lenta e linear-suave, ~15°/s.
- **Texto do cartão:** palavra por palavra, entrando com desfoque e opacidade (sem mover): "esse" f63 (2,07 s), "era" f64, "o" f66, "valor" f67–f68. Cada palavra leva ~130 ms de borrado a nítido.
- **Visual (glassmorphism):** preenchimento branco ~12 % sobre o azul (resultado `#4571C9`), **desfoque de fundo** forte, **borda de 2 px branca ~35 %** com realce mais forte no topo/esquerda (luz de cima), cantos com raio ≈ 25 % da altura. Quadrado interno do "$": branco ~10 %, raio ~20 %, "$" branco Bold ~45 % da altura do cartão. Texto: "esse era" e "o" em Regular, **"valor" em Semibold** (ênfase só por peso), branco, tracking apertado, ~0,045 W de altura de x. Cartão ≈ 0,62 W × 0,17 W.
- **Assets:** vetor/texto; o "$" pode ser glifo.
- **Como fazer no EffectCraft:** receita "Vidro fosco" (`tutoriais/geral.md` §3: ajuste com blur 60 + track matte arredondado + película 24 %) + uma cópia do retângulo só com stroke 2 px e gradiente de opacidade para a borda. Mas o vidro precisa **girar em 3D**, e o track matte do ajuste fica em 2D: esse é o limite (ver pegadinha "O ajuste desfoca tudo"). Contorno: pré-compor o cartão (película + borda + texto) e girar a pré-comp em 3D, com o desfoque de fundo feito por um ajuste com matte = a própria pré-comp (alpha), também em 3D. Novo; testar.
- **Motor recomendado:** Hyperframes — porque `backdrop-filter: blur(24px)` + `border: 1px solid rgba(255,255,255,.35)` + `transform: perspective(1200px) rotateY() rotateZ()` faz vidro que gira em 3D de verdade, que é justamente o que o EffectCraft não faz bem.

## E08. Disco de vidro atrás do cartão (2,30–3,43 s, f70–f103)

- **O que é:** círculo fosco (branco ~10 %) atrás do cartão, com um halo maior (branco ~5 %) em volta; raio interno ~0,40 W, externo ~0,55 W. Desfoca o fundo atrás.
- **Entrada:** surge em f70 (2,30 s) por opacidade 0→100 % e escala ~80→100 % em ~350 ms, ease-out; cresce devagar junto com o push-in. Não gira (é círculo; a perspectiva não se nota).
- **Como fazer no EffectCraft:** mesmo vidro fosco do E07 com matte circular (2D basta, não gira). Já temos.
- **Motor recomendado:** Hyperframes se o E07 for lá (mesmo arquivo, `border-radius:50%` + `backdrop-filter`); senão EffectCraft com a receita do vidro.

## E09. Moedas de "$" chegando com o cartão (2,03–3,43 s, f62–f103)

- **O que é:** o mesmo campo de moedas do E04, agora com "$": 1 grande desfocada no canto inferior direito, 1 grande no superior esquerdo, 2 pequenas nítidas, e 1 minúscula que "acende" como ponto de luz (f69) e cresce.
- **Entrada:** vêm **de trás para a frente** (crescem de ~30 % a 100 % e ganham nitidez), escalonadas: f62 (ponto pequeno no centro-esquerda), f64 (grande, sobe da esquerda), f66 (inferior direita), f69–f72 (pequenas). ~400 ms cada, ease-out. Depois derivam para fora do quadro devagar.
- **Visual:** idêntico ao E04 (ouro `#DCA94A`, aberração cromática, bokeh nas da frente).
- **Assets:** PNG de moeda com "$" em 3 ângulos (mesmo lote do E04).
- **Como fazer / motor:** igual ao E04 — Blender/IA para o PNG e EffectCraft para compor, porque Z + DOF dão o "vir de trás" com desfoque verdadeiro.

## E10. Saída da cena 2: push-in que acelera, desfoca e apaga (2,83–3,43 s, f86–f103)

- **O que é:** a câmera, que já vinha aproximando (~+12 % de 2,5 a 3,27 s), **acelera para dentro**: em f99–f103 (3,27–3,40 s) a escala sobe ~+15 %, o desfoque vai de 0 a ~25 px e a opacidade de 100 % a 0 (as moedas acinzentam ao sumir). ~130 ms de saída, ease-in.
- **Fundo vazio:** f104–f105 (3,43–3,47 s).
- **Como fazer no EffectCraft:** câmera Z por expressão (receita da câmera, trocando o voo lateral por avanço em Z) + `ADBE Gaussian Blur 2` numa camada de ajuste com rampa 0→25 nos últimos 4 quadros + "A cena que sai apaga" com 0,13 s. Já temos as peças.
- **Motor recomendado:** EffectCraft — porque é a receita de câmera que já existe; o desfoque de saída é um ajuste.

## E11. Personagem 3D (estilo Pixar) entrando de baixo à direita (3,50–4,97 s, f106–f150)

- **O que é:** rapaz de camiseta amarela `#E7B93C`, calça escura, cabelo preto, mão na testa (preocupado), segurando uma **nota fiscal comprida** que se enrola. Corta na cintura pela borda direita/inferior; ocupa ~0,55 W × 0,55 H.
- **Entrada:** surge em f106 (3,50 s) **desfocado (~20 px) e fora do quadro**, no canto inferior direito; desliza para a esquerda e para cima: ~0,25 W em ~400 ms, ease-out exponencial; foco em ~f116 (3,83 s); assenta ~f120 (3,97 s).
- **Permanência:** **ele é animado** (não é imagem parada): pisca, os olhos descem para a nota (4,37 → 4,70 s), a cabeça balança. É um clipe de vídeo 3D com alfa. A câmera aproxima continuamente.
- **Visual:** render 3D estilo Pixar/Disney, luz principal suave da esquerda, **luz de contorno azul** do fundo nas bordas, leve aberração cromática. Atrás dele, uma **linha de luz azul curva** (E13).
- **Assets:** **gerar fora**: imagem do personagem por IA (Gemini Image/Magnific, "3D Pixar style, young man yellow t-shirt, hand on forehead, worried, holding long receipt, plain background") → animar por IA (Veo / Magnific `video_generate`, 2–3 s, câmera parada, "blinks and looks down at receipt") → remover fundo (`video_remove_background`) para ter o canal alfa. Plano B: PNG parado + leve respiração por escala (100→101 %).
- **Como fazer no EffectCraft:** importar o clipe com alfa como camada 3D; posição com ease-out expo + desfoque 20→0 (ou Z + DOF). Igual ao "vídeo de IA integrado" da skill.
- **Motor recomendado:** vídeo de IA (Veo/Magnific) para o personagem + EffectCraft para compor — porque o personagem tem atuação (piscar, olhar), o que nenhum motor de layout faz; o EffectCraft já sabe integrar clipe de IA.

## E12. Calendário de vidro "-12%" entrando do alto à esquerda (3,57–4,97 s, f108–f150)

- **O que é:** cartão de vidro em forma de calendário (retângulo com as duas argolas no topo e uma faixa de cabeçalho), inclinado ~−10° em Z e com perspectiva (lado esquerdo mais perto), cortado pela borda esquerda. Dentro, "-12%" branco grande.
- **Entrada do cartão:** nasce em f108 (3,57 s) desfocado na borda superior esquerda, entra deslizando para a direita/baixo ~0,15 W em ~400 ms, ease-out; nítido em ~f118 (3,90 s).
- **Entrada do "-12%":** mesma lógica do E03, glifo a glifo, **da direita para a esquerda**: "2" em f114 (3,77 s), "1" em f115, "%" em f116, "-" em f118; cada um vem pequeno e desfocado de dentro do cartão e cresce até o lugar (~200 ms). Completo em f120 (3,97 s).
- **Visual:** vidro igual ao E07 (branco ~12 %, borda 2 px ~35 %, cantos ~12 %), argolas em contorno. "-12%" Semibold, branco, altura ≈ 0,05 H, tracking muito apertado.
- **Assets:** vetor + texto.
- **Como fazer no EffectCraft:** vidro do `geral.md` §3 + shapes das argolas; inclinação 3D com o mesmo problema do E07 (vidro em 3D). Glifos com o "convergir" do E03.
- **Motor recomendado:** Hyperframes — porque é vidro com perspectiva 3D (mesmo motivo do E07) e glifos com stagger.

## E13. Linha de luz azul que se desenha atrás do personagem (3,73–4,97 s, f113–f150)

- **O que é:** curva fina (arco em "S" suave) azul elétrico `#3D7BFF` com glow, que sobe da base esquerda passando atrás do personagem até o alto. Outro arco mais fraco à direita.
- **Entrada:** desenha-se de baixo para cima em ~400 ms (f113–f125), ease-out; brilho ~0,01 W.
- **Como fazer no EffectCraft:** shape path com Trim Path 0→100 + `ADBE Glo2` azul. Já temos (`logo-e-recursos.md`).
- **Motor recomendado:** EffectCraft — porque Trim Path + glow já testados.

## E14. Moedas de "$" na cena do personagem (4,00–4,97 s, f121–f150)

- **O que é:** 1 média no alto à direita (entra de fora por cima, f121), 1 pequena à esquerda na altura da nota (f124), 1 minúscula embaixo. Mesmo visual do E04/E09; pop de ~300 ms, ease-out, escala 50→100 %.
- **Como fazer / motor:** reaproveitar os PNGs e a montagem do E04 (EffectCraft).

## E15. Saída da cena 3: zoom no personagem acelerando + desfoque (4,37–4,97 s, f132–f150)

- **O que é:** push-in contínuo que **acelera**: o personagem cresce ~40 % entre 4,37 e 4,87 s (ease-in), o centro do zoom fica no rosto (0,7 W, 0,3 H). De f148 a f150 (4,90–4,97 s): desfoque 0→30 px e opacidade 100→0 %.
- **Fundo vazio:** f151 (5,00 s), 1 quadro.
- **Como fazer / motor:** EffectCraft, igual ao E10 (câmera em Z por expressão, ponto de interesse no rosto).

## E16. Cartão "Faturamento" que nasce pequeno e cresce enquanto o número conta (5,03–6,00 s, f152–f181)

- **O que é:** cartão de vidro quadrado-retangular (≈ 0,55 W × 0,42 W no fim, cantos ~12 %), com "Faturamento" (rótulo), número grande e pílula "-12%" no canto superior direito.
- **Entrada:** nasce em f152 (5,03 s) **já nítido e pequeno** (~40 % do tamanho final) no centro, um pouco acima do meio (0,45 H). Cresce até 100 % em ~f175 (5,80 s), ease-out (rápido no início, lento no fim), sem quique. Ao crescer sobe um pouco (0,45 H → 0,47 H do centro; quase parado).
- **Contador:** "120.000" (f152) → 150.000 → 170.000 → 190.000 → 210.000 → … → **"400.000" em f181 (6,00 s)**: passos de 10.000 a cada quadro no meio, ~1 s no total, ease-out (desacelera no fim). Fonte de largura tabular (o número não pula).
- **Rótulo "Faturamento":** máquina de escrever, letra a letra, com a última letra entrando borrada: "F" f155, "Fa" f157, "Fatu" f159, "Faturam" f165, completo em f170 (5,63 s). ~1 letra a cada 1,5 quadros.
- **Pílula "-12%":** aparece em f165 (5,47 s) por opacidade, com o texto entrando como o rótulo.
- **Visual:** vidro como o E07 (fundo ~10 %, borda branca 2 px ~45 % com brilho mais forte nos cantos de baixo, glow branco discreto na borda). "Faturamento": Medium, branco ~90 %, altura ≈ 0,022 H. Número: **Light/Regular** (não bold), branco, ≈ 0,05 H, tracking −20. Pílula: fundo dourado ~20 % `#BFAA69`, texto dourado `#E8C77A` ≈ 0,012 H.
- **Assets:** vetor + texto.
- **Como fazer no EffectCraft:** vidro do `geral.md` §3 (2D, não gira: aqui o EffectCraft serve bem) + receita "Contador com frase literal" (`receitas.md`: `Math.round(a + (b-a)*easeOut(p))`, com formatação de milhar por expressão) + texto com animador por caracteres (Range Selector) para a máquina de escrever. O crescimento do cartão: escala 40→100 % com `KeyframeEase` de saída 0 % / chegada 85 %, e o número/rótulo crescem juntos (filhos do cartão).
- **Motor recomendado:** EffectCraft — porque o contador e o vidro 2D já têm receita aprovada; no Hyperframes também é fácil (GSAP `snap` no número), escolha pelo motor do resto da cena.

## E17. Gráfico de linha dourada que se desenha dentro do cartão (5,10–6,00 s, f154–f181)

- **O que é:** linha em zigue-zague (sobe, desce, sobe, desce, sobe forte até o canto superior direito) dourada com glow, sem eixos nem preenchimento.
- **Entrada:** Trim Path da esquerda para a direita em sincronia com o contador: começa em f154 (um tracinho de 1 % já com brilho), metade em f170, completo em f181 (6,00 s). ~900 ms, quase linear com leve ease-out (acompanha o número).
- **Visual:** dourado `#F2C14E`, miolo `#FFE3A0`, espessura ~0,004 W, glow ~0,01 W, juntas em bico.
- **Como fazer / motor:** EffectCraft — shape path + Trim Path + `ADBE Glo2`; o fim do Trim ligado ao mesmo `p` do contador por expressão. Já temos.

## E18. "$" gigante em contorno atrás do cartão (5,30–6,63 s, f160–f200)

- **O que é:** cifrão enorme (altura ~0,75 H) só em contorno fino (~0,003 W), azul claro `#4A78D8` ~35 %, com glow fraco; cortado pelas bordas, atrás do cartão.
- **Entrada:** surge por opacidade 0→35 % em ~400 ms (f160–f172), crescendo ~92→100 %, ease-out; deriva lenta para a esquerda junto com a câmera.
- **Como fazer / motor:** EffectCraft — glifo "$" convertido em forma (ou texto com só stroke), opacidade + escala. Já temos.

## E19. Saída da cena 4: panorâmica rápida para a esquerda (6,30–6,63 s, f190–f200)

- **O que é:** o cartão e o "$" **escorregam para a esquerda e saem pelo lado** (a câmera vira para a direita). Antes disso, de 6,00 a 6,30 s, o cartão já desliza ~0,05 W para a esquerda e cresce ~+5 %.
- **Medidas:** borda esquerda do cartão: 0,07 W (f190) → saída completa em f200 (6,63 s): ~0,75 W em ~300 ms, **ease-in** (acelera), com desfoque horizontal leve nos últimos 3 quadros (f198–f200). Sem fade: sai inteiro pelo lado.
- **Fundo vazio:** f201 (6,67 s), 1 quadro. Na sequência a primeira palavra da cena 5 nasce **à direita** (continuidade do movimento para a esquerda).
- **Como fazer no EffectCraft:** receita da câmera (voo lateral) ou nulo da cena com x ease-in + `Directional Blur` horizontal 0→30 nos últimos 3 quadros. Já temos as peças.
- **Motor recomendado:** EffectCraft — porque é a câmera "parada + voo" com vetor horizontal.

## E20. "e o pior, ele achava que era normal": palavra a palavra com linha que se recentraliza e zoom-out (6,70–8,27 s, f202–f249)

- **O que é:** frase em duas linhas, centralizada, com as palavras de destaque em dourado. É **exatamente o efeito "linha centralizada que se recentraliza a cada palavra"** da skill, mais um zoom-out no meio.
- **Tempos por palavra (aparece → nítida):** "e" f202 (6,70 s) → f205; "o" f205 (6,80 s); "pior," f209 (6,93 s) → nítida f211; [pausa]; "ele" f221 (7,33 s); "achava" f223 (7,40 s); "que" f227 (7,53 s, abre a 2ª linha); "era" f229 (7,60 s); "normal" f232 (7,73 s). Intervalo entre palavras 70–130 ms.
- **Entrada de cada palavra:** no lugar, sem deslocamento: **opacidade 0→100 % + desfoque ~12 px → 0** em ~130–170 ms (4–5 quadros), ease-out. A linha inteira desliza para manter o centro (a palavra nova nasce à direita e empurra o bloco para a esquerda), ~380 ms, ease-out — é a receita.
- **Zoom-out:** de f212 a f221 (7,07–7,33 s) o bloco "e o pior," encolhe de ~0,45 W para ~0,27 W de largura (≈ 100 → 60 %), ease in-out, e sobe de 0,50 H para 0,47 H, abrindo espaço para o resto da frase e para as moedas.
- **Depois:** push-in lento de ~+8 % de 7,80 a 8,20 s.
- **Visual:** branco `#F2F3F2` Regular para o texto comum; **"pior,", "era", "normal" em dourado `#DAA94E`, Semibold**, sem caixa atrás (destaque só por cor e peso, como a regra 4 da skill). Altura de x final ≈ 0,02 H (texto pequeno: a frase final ocupa ~0,6 W). Tracking −20, entrelinha ~1,15×. Antes do zoom-out o "e o pior," está a ~0,035 H.
- **Assets:** texto.
- **Como fazer no EffectCraft:** `linha` de `lib/base.jsx` + expressão da receita "Linha centralizada que se recentraliza"; desfoque por palavra (já é como "a palavra nova entra desfocando", regra 5). O zoom-out é escala do nulo pai com ease in-out. Segunda linha: duas `linha()` empilhadas. Já temos quase tudo.
- **Motor recomendado:** EffectCraft — porque é a receita aprovada, quase sem mudança.

## E21. Moedas douradas de "check" que estouram em volta da frase (7,23–8,27 s, f218–f249)

- **O que é:** 5 moedas com ✓ branco: 2 grandes (~0,12 W; alto-esquerda e baixo-direita), 3 pequenas (~0,05 W) em pontos de uma órbita em volta do texto.
- **Entrada:** cada uma nasce **como um ponto de luz dourado** (f218 a primeira, no alto) e estoura até o tamanho com **mola com overshoot** (passa ~10 % e volta) em ~250 ms; escalonadas: alto-esquerda f219, baixo-direita (pequena) f223, baixo-direita grande f225, pequena esquerda f227, pequena alto-direita f229. Depois flutuam devagar (deriva ~2 % W/s) e crescem com o push-in.
- **Visual:** ouro `#DAA94E`, check branco grosso arredondado, glow quente, as grandes com leve desfoque/aberração cromática.
- **Assets:** PNG de moeda com ✓ (mesmo lote do E04; ou vetor: círculo com gradiente radial + bisel + check, dá para fazer em vetor porque está pequeno).
- **Como fazer no EffectCraft:** `mola(tr(g,"esc"), t, [0,0], [100,100], {z: 0.5, w: 15})` = o "pop" de ícone da receita, com um círculo branco pequeno brilhando no quadro de nascimento (`glint` de `glow-anime.md`). Já temos.
- **Motor recomendado:** EffectCraft — porque é a mola de ícone aprovada + glint.

## E22. Anéis em volta da frase (7,50–8,27 s, f226–f249)

- **O que é:** dois anéis concêntricos (como o E05) centrados na frase, raio ~0,22 W e ~0,35 W, azul `#2F62D8` ~60 %, traço fino. As moedas pequenas ficam sobre o anel interno (parece órbita).
- **Entrada:** escala ~60→100 % + opacidade 0→60 % em ~400 ms, ease-out, a partir de f226 (7,53 s); continuam crescendo devagar (+10 % até 8,2 s).
- **Como fazer / motor:** EffectCraft — elipses com stroke (como o E05). Já temos.

## E23. Saída da cena 5: clarão branco com desfoque (8,20–8,33 s, f247–f251)

- **O que é:** tudo **clareia** (o fundo vai do azul ao azul-lavanda `#6F8FD8` em f250 e ao branco na cena 6) e desfoca (~20 px), com leve push-in. ~130 ms, ease-in. É a única troca da parte 1 que **não passa por fundo vazio**: o branco da cena 6 entra por cima (cross-dissolve rápido para branco).
- **Como fazer no EffectCraft:** sólido branco por cima com opacidade 0→100 % em 4 quadros (ease-in) + ajuste com Gaussian Blur 0→20 + `ADBE Glo2` com intensidade subindo (dá o "estouro" de luz em vez de só um fade). Peças já temos.
- **Motor recomendado:** EffectCraft — porque é sólido + blur + glow numa camada de ajuste.

---

## Observações gerais para copiar o "jeito" do vídeo

1. **Nada fica parado:** sempre há push-in lento (~10–15 % por cena) ou deriva; os elementos de vidro também giram devagar.
2. **Profundidade é a linguagem:** tudo entra **desfocado e nasce em foco** (DOF), moedas da frente ficam em bokeh. Isso pede câmera 3D com DOF ou `blur` animado em cada entrada.
3. **Entradas são ease-out exponencial sem quique;** só as moedas de check (E21) têm mola com overshoot.
4. **Trocas de cena:** saída acelerando (ease-in) de 130–300 ms com desfoque/fade, 1–3 quadros de fundo vazio, entrada já em movimento. Direções variam: cima (cena 1), para dentro (2 e 3), esquerda (4), clarão (5).
5. **Paleta fechada:** azul `#072570`→`#2255C2`, branco `#F6F6F4`, dourado `#DCA94A` (realce `#F7D27A`). Nenhuma outra cor, a não ser a camiseta do personagem (que repete o dourado).
6. **Tipografia:** uma família grotesca de tracking muito apertado; ênfase por peso (Regular → Semibold) e por cor dourada, nunca por caixa.
7. **Aberração cromática leve** nas moedas e no personagem (efeito de lente na pós). Pode ir num ajuste global com 2–3 px.

## Tabela-resumo

| Efeito | Motor | Já temos | Falta |
|---|---|---|---|
| E01 Fundo gradiente + raio + retícula | Hyperframes (ou EffectCraft) | gradiente, manchas (`apple-saas.md`) | PNG/padrão de retícula halftone |
| E02 Rabisco dourado que se desenha | EffectCraft | Trim Path + glow | desenhar o path do rabisco |
| E03 "12%" por glifos convergindo de Z | Hyperframes | câmera DOF, glow | função `convergir()` (glifo a glifo, ease-out expo, blur) |
| E04 Moedas % em profundidade | Blender/IA + EffectCraft | câmera 3D com DOF, cópia ciano do glitch | PNGs da moeda (3 ângulos); aberração fixa; deriva com paralaxe |
| E05 Anéis concêntricos | EffectCraft/Hyperframes | shapes | — |
| E06 Saída para cima + fade | EffectCraft | câmera parada+voo, "cena que sai apaga" | Directional Blur vertical |
| E07 Cartão de vidro girando em 3D | Hyperframes | vidro fosco 2D (`geral.md` §3) | vidro em 3D (backdrop-filter + perspective no Hyperframes) |
| E08 Disco de vidro atrás | Hyperframes (com E07) | vidro fosco 2D | — |
| E09 Moedas $ vindo de trás | Blender/IA + EffectCraft | DOF, escala | PNGs da moeda $ |
| E10 Saída push-in + blur + fade | EffectCraft | câmera por expressão, blur | rampa de blur na saída (trivial) |
| E11 Personagem 3D animado | Vídeo de IA + EffectCraft | integração de clipe de IA | gerar imagem Pixar, animar, tirar fundo (alfa) |
| E12 Calendário de vidro "-12%" | Hyperframes | vidro 2D, texto | vidro com perspectiva; argolas; `convergir()` |
| E13 Linha de luz azul | EffectCraft | Trim Path + glow | path da curva |
| E14 Moedas $ na cena 3 | EffectCraft | mola de ícone | (PNGs do E04) |
| E15 Saída zoom acelerando no rosto | EffectCraft | câmera por expressão | — |
| E16 Cartão Faturamento + contador + máquina de escrever | EffectCraft | vidro 2D, contador, animador de texto | formatação de milhar "400.000" na expressão |
| E17 Gráfico de linha dourada | EffectCraft | Trim Path + glow | ligar Trim ao `p` do contador |
| E18 "$" gigante em contorno | EffectCraft | texto/forma com stroke | — |
| E19 Saída panorâmica para a esquerda | EffectCraft | câmera voo lateral | Directional Blur horizontal |
| E20 Frase palavra a palavra + zoom-out | EffectCraft | `linha()` + recentralização + palavra desfocando | zoom-out do bloco no meio da frase (escala do nulo) |
| E21 Moedas de check com mola | EffectCraft | `mola()` de ícone, `glint` | PNG/vetor da moeda com ✓ |
| E22 Anéis em volta da frase | EffectCraft | shapes | — |
| E23 Clarão branco para a cena 6 | EffectCraft | sólido, blur, glow | — |

**Gerar fora (lote único de assets):** moeda dourada com "%", "$" e "✓" (PNG transparente, 3 ângulos cada, Blender ou Gemini Image + remoção de fundo); personagem Pixar com a nota fiscal (imagem → vídeo de IA de 2–3 s → remoção de fundo); retícula halftone (PIL).
