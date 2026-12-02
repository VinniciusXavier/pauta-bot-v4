# Mapa de efeitos: Reel "Mercury" (instagram.com/p/DeKwBe-KlfG)

Referência baixada em 01/11/2026: 32 s, 30 qps, 1440×2560, 18 cenas, 62 efeitos. Detalhe de cada efeito (tempo em quadros, curva, cores, tipografia, como fazer) nos relatórios:
- `relatorio_parte1.md`: 0 a 8,4 s (efeitos 1 a 23 deste mapa = E01–E23 do relatório)
- `relatorio_parte2.md`: 8,2 a 18,6 s (efeitos 24 a 40 = E20–E36 do relatório)
- `relatorio_parte3.md`: 19,4 a 32 s (efeitos 41 a 62 = E40–E61 do relatório)
Quadros: `quadros30/q_NNNN.jpg` (t = (n−1)/30). Folhas: `folhas/`. Tiras a 15 qps: `tiras/`.

## A gramática do vídeo (vale pra tudo)

1. **Câmera nunca para:** dentro da cena, push-in lento de 10 a 15 %.
2. **Entrada:** ease-out exponencial de 200 a 300 ms, nascendo desfocado e ganhando foco (rack focus). Mola com overshoot só em detalhe (moedas de check, linhas de texto, palavras em onda).
3. **Saída:** ease-in de 130 a 550 ms, acelerando, com desfoque de movimento, quase sempre para cima; a direção muda a cada troca (cima, dentro, esquerda, clarão).
4. **Entre cenas:** 1 a 3 quadros só de fundo; a cena nova já nasce em movimento.
5. **Troca de cor (azul↔branco):** zoom 100→112 % + desfoque até ~40 px + cor nova subindo em ease-in, corte seco no último quadro (≈250 ms).
6. **Cascata:** elementos do mesmo grupo entram 2 a 3 quadros um depois do outro.
7. **Fundo:** gradiente azul #072570→#2255C2 com feixes diagonais e retícula de pontos a ~7 %; o branco tem retícula em ondas.
8. **Paleta:** azul #1D3FA8/#2F6FE0, dourado #E0A93C com brilho #FFE9A0, creme #F3E6C8, branco.
9. **Onda de palavras:** palavras entrando a 2–3 quadros de distância, cada uma com mola vertical pouco amortecida (ζ ≈ 0,3–0,45); a frase passa torta antes de alinhar (5 efeitos).

## Os 62 efeitos

| # | Tempo | Efeito | Motor |
|---|---|---|---|
| 1 | 0–32 s | Fundo azul em gradiente com feixes e retícula | EffectCraft + PNG (Python) |
| 2 | 0,3–1,0 | Rabisco dourado que se desenha sob "de imposto" | EffectCraft |
| 3 | 0,1–0,5 | "12%" montado glifo a glifo, cada letra vindo de longe e desfocada | Hyperframes |
| 4 | 0–2 | Moedas douradas com % em profundidade, com bokeh e paralaxe | Flow (PNG) + EffectCraft |
| 5 | 0–2 | Anéis concêntricos finos | EffectCraft |
| 6 | ~2,0 | Saída para cima com fade | EffectCraft |
| 7 | 2,3–3,5 | Cartão de vidro "esse era o valor" girando em 3D | Hyperframes |
| 8 | 2,3–3,5 | Disco de vidro atrás do cartão | Hyperframes |
| 9 | 2,3–3,5 | Moedas $ vindo de trás | Flow (PNG) + EffectCraft |
| 10 | ~3,6 | Saída em push-in com desfoque | EffectCraft |
| 11 | 3,8–4,8 | Personagem 3D estilo Pixar com a nota fiscal, animado | Flow (Veo) + fundo removido |
| 12 | 3,8–4,8 | Calendário de vidro "−12%" em perspectiva | Hyperframes |
| 13 | 3,8–4,8 | Linha de luz azul que se desenha | EffectCraft |
| 14 | 3,8–4,8 | Moedas $ da cena 3 | EffectCraft |
| 15 | ~4,9 | Saída em zoom acelerando no rosto | EffectCraft |
| 16 | 5,2–6,6 | Cartão "Faturamento" com contador 120.000→400.000 e rótulo em máquina de escrever | EffectCraft |
| 17 | 5,4–6,6 | Gráfico de linha dourada que se desenha junto com o contador | EffectCraft |
| 18 | 5,2–6,6 | "$" gigante em contorno no fundo | EffectCraft |
| 19 | ~6,7 | Saída panorâmica para a esquerda | EffectCraft |
| 20 | 7,0–8,2 | "e o pior, ele achava que era normal" palavra a palavra + zoom-out | EffectCraft |
| 21 | 7,3–8,2 | Moedas de check com mola em órbita | Flow (PNG) + EffectCraft |
| 22 | 7,3–8,2 | Anéis em volta da frase | EffectCraft |
| 23 | ~8,2 | Clarão branco | EffectCraft |
| 24 | 8,20–8,47 | Troca azul→branco (zoom + desfoque + cor) | EffectCraft |
| 25 | 8,5–13,6 | Fundo branco com retícula em ondas + rack focus | EffectCraft + PNG |
| 26 | 8,5–9,9 | Logo com anel que se desenha, disco dourado e saída com paralaxe | EffectCraft |
| 27 | 9,9–11,6 | Ícone 3D do app + texto num plano 3D inclinado que se endireita | Flow (PNG) + EffectCraft |
| 28 | 9,9–11,6 | Cópias do ícone desfocadas em primeiro plano | EffectCraft |
| 29 | 9,9–11,6 | Anéis concêntricos | EffectCraft |
| 30 | 11,9–12,7 | Chevrons convergindo pra "regime tributário", grupo balançando | EffectCraft (+ mini-ícone no Flow) |
| 31 | ~12,8 | Saída para cima em cascata com franja RGB | EffectCraft |
| 32 | 12,9–13,6 | Anéis tracejados com setas girando em sentidos opostos | EffectCraft |
| 33 | 13,0–13,6 | "e toda operação" palavra a palavra | EffectCraft |
| 34 | 13,57–13,80 | Troca branco→azul | EffectCraft |
| 35 | 13,8–16,6 | Fundo azul diagonal com feixes e pontos | EffectCraft + PNG |
| 36 | 14,0–16,6 | Pílulas de vidro que crescem (Ilha Dinâmica), texto letra a letra, pilha subindo | Hyperframes |
| 37 | ~16,6 | Saída das pílulas para a esquerda | Hyperframes + EffectCraft |
| 38 | 16,9–17,8 | Frase gigante borrada correndo, câmera seguindo a letra digitada | EffectCraft |
| 39 | 17,80 | Corte com afastamento (×3,7) e a frase segue digitando | EffectCraft |
| 40 | 17,9–19,3 | Checks dourados 3D com profundidade e paralaxe | Flow (PNG) + EffectCraft |
| 41 | 19,4–20,1 | Texto subindo em onda | EffectCraft |
| 42 | 19,6–20,2 | Elipse dourada à mão, 1,12 volta em 630 ms | EffectCraft |
| 43 | 20,2–21,2 | Empurrão atravessando a câmera | EffectCraft |
| 44 | 21,3–22,6 | "praticamente / pela metade" com mola | EffectCraft |
| 45 | 21,3–22,6 | Disco de vidro duplo | EffectCraft |
| 46 | 22,1–22,5 | Barra de progresso dourada recuando até ~52 % | EffectCraft |
| 47 | ~22,8 | Chicote lateral | EffectCraft |
| 48 | 23,0–24,1 | Martelo dourado girando + passadas de luz (não bate) | Flow (PNG; Veo se quiser a batida) + EffectCraft |
| 49 | 23,2–24,1 | "sempre dentro da lei" | EffectCraft |
| 50 | 23,0–24,1 | Linha neon azul subindo | EffectCraft |
| 51 | 24,10–24,37 | Troca azul→branco | EffectCraft |
| 52 | 24,4–32 | Fundo branco de retícula em onda | EffectCraft + PNG |
| 53 | 24,4–25,4 | Prédio + meia engrenagem girando (máscara) + "vai abrir sua empresa?" | EffectCraft (SVG ou Flow) |
| 54 | ~25,4 | Saída para cima | EffectCraft |
| 55 | 25,5–26,6 | "comece do jeito certo" em diagonal | EffectCraft |
| 56 | 25,9–26,6 | Disco dourado atrás + recuo | EffectCraft |
| 57 | 27,0–28,2 | "abra seu CNPJ com a" em onda subindo | EffectCraft |
| 58 | 27,2–28,0 | Rabisco dourado em 3 passadas | EffectCraft |
| 59 | 28,3–29,9 | Rolagem vertical até a logo | EffectCraft |
| 60 | 28,9–29,9 | Logo assentando | EffectCraft |
| 61 | 29,9–30,95 | Brilho ciano passando na logo | EffectCraft |
| 62 | 31,0–32,0 | Logo encolhe e some | EffectCraft |

**Resumo de motor:** EffectCraft em 52 efeitos, Hyperframes em 7 (vidro girando em 3D, "12%" por glifos, pílulas de vidro), Flow pros objetos 3D (moedas, checks, ícones, martelo, personagem).

## O que construir (o kit novo)

| Função | Onde | Serve aos efeitos |
|---|---|---|
| `ondaPalavras()`: palavras em cascata com mola vertical pouco amortecida | EffectCraft | 41, 44, 55, 57 e os textos palavra a palavra |
| `trocaFlash(cor)`: zoom + desfoque + cor nova em ease-in e corte | EffectCraft | 23, 24, 34, 51 |
| `convergir()`: texto montado glifo a glifo | Hyperframes | 3, 12 |
| Vidro 3D (backdrop-filter + perspectiva) exportado como clipe | Hyperframes | 7, 8, 12 |
| Pilha de pílulas de vidro | Hyperframes | 36, 37 |
| Desfoque direcional nas saídas e no chicote | EffectCraft | 6, 19, 38, 47 |
| Variante elipse e rabisco do `grifos_pincel.py`, com degradê no traço | EffectCraft | 2, 42, 58 |
| Anel tracejado com setas | EffectCraft | 32 |
| Contador com milhar ("400.000") ligado ao Trim do gráfico | EffectCraft | 16, 17 |
| Logo tingida com matte que anda | EffectCraft | 61 |
| Retícula de pontos (azul e branca em ondas) | Python (PIL) | 1, 25, 35, 52 |

## Assets no Flow (fundo verde #00FF00, 2K)

| Asset | Ferramenta | Prompt |
|---|---|---|
| Moeda dourada com % / $ / ✓ (3 ângulos cada) | Nano Banana | "3D gold coin with a [percent / dollar / check] symbol embossed, glossy metallic gold #e0a93c with #ffe9a0 highlights, three-quarter view, soft studio light, centered, solid pure green #00FF00 background, no shadow" |
| Personagem estilo Pixar com a nota fiscal | Nano Banana → Veo | imagem: "3D Pixar-style young man in a yellow t-shirt, hand on forehead, worried, holding a long paper receipt, full body, solid pure green #00FF00 background"; vídeo: "he blinks and looks down at the receipt, subtle head motion, static camera" |
| Ícone 3D do app | Nano Banana | ver `relatorio_parte2.md` (efeito E23) |
| Mini-ícone de documento | Nano Banana | ver `relatorio_parte2.md` |
| Check dourado 3D | Nano Banana | ver `relatorio_parte2.md` |
| Martelo de juiz e base | Nano Banana (Veo se quiser a batida) | ver `relatorio_parte3.md` (efeito E47) |

> **Como usar esta referência (01/11/2026):** copiar só as técnicas de movimento. Os elementos (fundo azul, moedas e martelo dourados, vidro, paleta azul e dourado) não entram; o visual é sempre o dos Reels do Leonam (grafite, off-white, limão). Ele recusou o vídeo azul e os elementos da Mercury.
