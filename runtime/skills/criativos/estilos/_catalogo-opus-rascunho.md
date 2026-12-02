# Design systems de criativos · catálogo

05/11/2026 · v0.1, **nenhum sistema testado em peça aprovada** (exceto o editorial, que tem as séries Baduca/ECODEC). Formato base 1080 × 1350 (4:5).
Linguagem de pilha, eixos de tom E1–E7 e faixas D1–D5: as do `Método de raciocínio de designer.md` (**[MRD]**). Pilha de baixo para cima: `F` fundo · `A` atmosfera · `P` palavra-fantasma · `G` grafismo · `S` assunto · `Sh` sombra · `T1/T2/T3` textos · `N` número · `C` CTA · `R` rodapé · `L` luz · `K` ajuste de cor · `X` textura · **`B` desfoque (novo)**.

Marcação de origem: **[fonte]** = o vídeo ou a página diz · **[imagem]** = vi nas capturas (`ig\v4`, `ig\john`, `ig\estilos`, pranchas PSD) · **minha leitura** = opinião. Hex das capturas foram amostrados de PNG reduzido (449 px); confirme com conta-gotas no original.

---

## 0. Antes dos sistemas: três ideias que valem para todos

**0.1 Sistema é uma restrição, não um enfeite.** Cada sistema abaixo diz o que **proíbe**. O que separa o estilo de uma bagunça é o que ficou de fora (minha leitura, alinhada com [MRD] §1.4: "sério = poucas coisas").

**0.2 "Erro certo".** Todo estilo forte tem um erro de propósito: texto cortado (Swiss, John), desalinhamento (colagem, grafite), pixel visível (pixel art), excesso (maximalismo), vazio "demais" (minimalismo). A regra para errar certo, minha leitura:
1. **Um erro por peça**, repetido com o mesmo padrão. Erro que aparece uma vez parece acidente; três vezes no mesmo ângulo, parece decisão.
2. **O erro nunca cai na informação crítica** (preço, data, CTA, nome). Corta-se a palavra-fantasma, nunca o telefone.
3. **O erro tem medida.** "Rotação de −3° a −6°", "corte de 8–15% da palavra pela borda". Sem número, o motor não reproduz e o humano não revisa.
4. **Teste da intenção:** se alguém vir a peça, vai achar que foi descuido? Se sim, exagere ou tire. Erro tímido é o pior dos dois mundos.

**0.3 Desfoque é camada, não filtro global (o que faltava).** Cinco tipos, cada um com papel. Valores para 1080 px de largura.

| Tipo | Para quê | CSS/HTML | Valores de partida |
| --- | --- | --- | --- |
| **Profundidade de campo (DOF)** | Separar assunto do fundo; foco único | Fundo em camada própria com `filter: blur()`. Melhor: mapa de profundidade gerado (Magnific `images_depth_map`) e 3 fatias (perto/meio/longe) com blur crescente | longe 12–24 px · meio 4–8 px · assunto 0 |
| **Desfoque de fundo (bokeh)** | Atmosfera sem informação | Imagem de fundo `blur(30–60px)` + `scale(1.1)` para esconder borda clara | 30–60 px |
| **Vidro (backdrop)** | Cartão legível sobre imagem | `backdrop-filter: blur(20px) saturate(140%)` + fundo `rgba(255,255,255,.08–.18)` + borda 1 px `rgba(255,255,255,.25)` | 16–32 px |
| **Progressivo** | Zona de leitura que "derrete" a foto sem faixa dura | 4–6 camadas empilhadas, cada uma com `backdrop-filter: blur(n)` e `mask-image: linear-gradient(...)` em faixas diferentes (padrão do [gist de prova](https://gist.github.com/lforite/7e8121529cfbc20e456a7af9ebfb0be8)) | 1 → 2 → 4 → 8 → 16 → 32 px |
| **Movimento** | Velocidade, tecnologia, esporte | SVG `<feGaussianBlur stdDeviation="24 0"/>` (só eixo X) numa cópia do assunto atrás dele, opacidade 40–60% | 16–40 px no eixo |
| **Primeiro plano desfocado** | Profundidade "na frente" do assunto (partícula, folha, mão) | Elemento por cima de `S` com `blur(10–25px)`, escala grande, cortado pela borda | 10–25 px |

Regras: (a) `backdrop-filter` só funciona com conteúdo atrás; sobre cor chapada não aparece nada (dito nas páginas de progressive blur citadas; confere com o comportamento do Chromium); (b) **o assunto nunca é desfocado**; (c) no máximo **2 tipos de desfoque por peça** (minha leitura); (d) desfoque pesado custa GPU; no Playwright, espere `document.fonts.ready` + 1 frame antes do screenshot.

**0.4 Grão** (acabamento `X`): SVG `feTurbulence` (`baseFrequency 0.65–0.9`, `numOctaves 3`, `stitchTiles="stitch"`) como `background-image` em data-URI, `mix-blend-mode: overlay` ou `soft-light`, opacidade 6–18%. Técnica descrita no [CSS-Tricks · Grainy Gradients](https://css-tricks.com/?p=351302) e no [Frontend Masters](https://frontendmasters.com/blog/grainy-gradients/). Grão também mata *banding* em degradê escuro (diz a página de kit de aurora citada abaixo).

**0.5 Duotone** (tratamento `K`): SVG `feColorMatrix` (escala de cinza) + `feComponentTransfer` com `tableValues` das duas cores; alternativa só CSS: imagem `grayscale(1) contrast(1.2)` + camada cor-escura `multiply` + camada cor-clara `screen`/`lighten`. Referência: [José M. Pérez · duotone do Spotify com feColorMatrix](https://jmperezperez.com/duotone-using-fecolormatrix/) e [com blend modes](https://jmperezperez.com/duotone-using-css-blend-modes/).

---

## 1. Minimalismo

**Princípio.** Uma ideia, um foco, o vazio como material. A peça vale pelo que tirou; a autoridade vem do espaço.
**Como pensa.** "Se eu tirar isto, a mensagem muda?" (teste do dedo [MRD]). "Qual é a única coisa que tem de ser vista em 1 s?" Prioriza proporção, alinhamento e uma relação de tamanho forte. Sacrifica informação (vai para a legenda ou para o slide 2) e efeito.
**Receita.**
- Paleta: 1 neutro de fundo + 1 tinta + 1 acento opcional. Ex.: `#F2EFE9` (H40 S20 L93) / `#151515` / acento `#C8442E`. Lógica: fundo e tinta no **mesmo matiz** com L oposto; acento é o único S > 50%.
- Fontes: Inter Tight 300/600 ou Manrope 300/700; serifa opcional Instrument Serif 400 itálico para 1 palavra.
- Grid: margem 120 px; 6 colunas; texto ocupa ≤ 2 colunas ou centro óptico (40% da altura).
- Pilha: `F(liso) → S(pequeno, 15–30% da área, fora do centro) → Sh-c → T1 → T3 → R`.
- Imagem: objeto isolado em fundo da cor de `F` (gerar já no fundo certo). Sem duotone. Grão 4–6% ou nada.
- Desfoque: sombra de contato `blur(18px)` 25–35% sob o objeto; nada mais.
**Erros certos.** Vazio "excessivo" (≥ 55% de área livre) e texto **pequeno demais para o padrão de social** (T1 a 48–64 px quando o normal seria 90). Limite: corpo ≥ 26 px [MRD]; título lido na miniatura 360 px.
**Tom.** E1 −2…0 · E3 −2 · E5 −2 · E7 −2…−1 · D1. **Não usar:** oferta, varejo popular, carrossel denso, público que precisa de explicação.
**Prompt (imagem).** `A single [object] standing on a seamless matte [warm off-white #F2EFE9] surface, soft diffused window light from the left, long soft shadow, 85mm product photography, lots of empty space above, no text, 4:5`.
**Refs.** [Vitsœ · princípios de Dieter Rams](https://vitsoe.com/us/about/good-design) · [Dieter Rams · Wikipedia](https://en.wikipedia.org/wiki/Dieter_Rams) · `Prova-composicoes-ECODEC-v2\B2-miolo-lista.png` (interno).

## 2. Maximalismo

**Princípio.** Abundância controlada: muitas camadas, cores e padrões, mas **um** herói e uma lógica que amarra (paleta fechada ou tema). [fonte: Nadine Fronza descreve "cores vibrantes, padrões, tipografia decorativa, imagens sobrepostas, layouts assimétricos repletos de detalhes"].
**Como pensa.** "Qual é a regra que deixa o caos legível?" (normalmente: 4 cores fixas + 1 família display). "Onde o olho descansa?" Prioriza ritmo e textura. Sacrifica respiro e sobriedade.
**Receita.**
- Paleta: 4–5 cores saturadas, **mesma luminosidade aproximada** para não brigar por foco, + 1 escuro para texto. Ex.: `#FF5A36` `#FFC93C` `#2F6BFF` `#FF8FD8` + `#1A1033`. Lógica: S 80–100%, L 55–70%; o texto é o único L < 20%.
- Fontes: Shrikhand ou Bungee (display) + Bricolage Grotesque 400/800 + Caveat (1 palavra).
- Grid: 12 colunas, mas o texto respeita margem 80 px; o resto pode sangrar.
- Pilha: `F(padrão) → A(forma gigante) → G¹(adesivos) → S → G²(moldura) → T1 → G³(estrelas por cima de T1) → X(meio-tom 10%)`.
- Imagem: recortes com contorno branco 8–12 px (adesivo), sombra dura `6px 6px 0`.
- Desfoque: quase nenhum; se usar, **primeiro plano desfocado** (1 elemento, 15 px) para criar profundidade no meio do excesso.
**Erros certos.** Elementos sobre o título (até 20% da área de cada letra), tipografia em 3 inclinações. Limite: teste dos 3 s ainda devolve **1** coisa; `T1` legível em 360 px.
**Tom.** E1 +2 · E3 +2 · E5 +2 · E7 +1/+2 · D5. **Não usar:** saúde séria, jurídico, premium, quando a marca tem 1 cor só.
**Prompt.** `Maximalist still life of [product] surrounded by fruit, flowers, ribbons and patterned fabric, saturated pink orange and cobalt palette, hard flash light, high detail, no text, 4:5`.
**Refs.** [Vitra Design Museum · Memphis: 40 years of kitsch and elegance](https://www.design-museum.de/en/exhibitions/detailpages/memphis-40-years-of-kitsch-and-elegance.html) · [Nadine Fronza · 20 estilos visuais](https://www.youtube.com/watch?v=JeoOtCU497s) · prancha PSD "Portfólio" (`prancha2.jpg`).

## 3. Futurista (sci-fi/HUD)

**Princípio.** A peça parece uma tela de um futuro plausível: linhas finas, dados, brilho com fonte. [fonte: Nadine: "formas geométricas, linhas dinâmicas, hologramas, iluminação intensa"].
**Como pensa.** "Qual é o 'aparelho' que mostra isto?" (painel, visor, holograma). "De onde vem a luz?" Prioriza precisão e camada de interface. Sacrifica calor humano.
**Receita.**
- Paleta: fundo `#05070D`, ciano `#3CF2FF`, acento `#7B5CFF`, branco 85% para texto. Lógica: fundo L < 5%; luz em H 185–265, S 90%.
- Fontes: Michroma ou Orbitron 500 (rótulo, CAIXA ALTA, tracking +12%) + Space Grotesk 400/700 + JetBrains Mono 400 (dados).
- Grid: 12 colunas visíveis em linhas 1 px `rgba(60,242,255,.12)`; cantos com cruzetas 16 px.
- Pilha: `F → A(grade em perspectiva) → S → L(rim light ciano atrás de S) → G(arcos HUD, 1 px) → T3(dados mono) → T1 → L(glow no T1, text-shadow 0 0 24px) → X(scanline 3%)`.
- Imagem: assunto com rim light frio; leve aberração cromática (cópia R deslocada 2 px, `screen`).
- Desfoque: **movimento** horizontal 24 px numa cópia do assunto; **bokeh** de pontos de luz no fundo 40 px.
**Erros certos.** Texto "ruído" (números sem sentido em 14 px, mono, 30% opacidade). Limite: ≤ 3 blocos de ruído, nunca perto do título; nenhum número falso que pareça dado real do cliente.
**Tom.** E2 −2 · E4 −2 · E3 +1 · D3. **Não usar:** comida, família, artesanal, saúde infantil.
**Prompt.** `Cinematic portrait of [subject] lit by cyan rim light from behind and soft violet fill, dark near-black background with faint holographic grid, shallow depth of field, no text, no UI, 4:5`.
**Refs.** [Territory Studio · Wikipedia](https://en.wikipedia.org/wiki/Territory_Studio) · [Pushing Pixels · entrevista David Sheldon-Hicks](https://www.pushing-pixels.org/2014/08/07/the-craft-of-screen-graphics-and-movie-user-interfaces-interview-with-david-sheldon-hicks-of-territory-studio.html) · [Built In · sci-fi UI influenciando UI real](https://builtin.com/articles/sci-fi-ui).

## 4. Colagem

**Princípio.** Pedaços de mundos diferentes juntos para contar uma ideia; a costura aparece. [fonte: Nadine: "combinar fotografias, recortes, texturas e ilustrações… transmitir mensagens complexas"].
**Como pensa.** "Que dois objetos, juntos, dizem a frase?" (ex.: celular + leão de chácara). "Qual é o papel de base que unifica?" Prioriza metáfora e textura. Sacrifica realismo e limpeza.
**Receita.**
- Paleta: papel `#EFE6D2`, tinta `#1B1B1B`, 1 cor de acento chapada (`#E8361E` ou a da marca). Fotos em P&B ou duotone para unificar.
- Fontes: Archivo Black (recorte de manchete) + Libre Caslon Text 400 itálico + Space Mono (etiqueta).
- Grid: livre, mas cada recorte alinha **a pelo menos 1 outro** por borda ou eixo.
- Pilha: `F(papel) → X(textura de papel, multiply 30%) → G(círculo de cor chapada) → S¹(recorte foto P&B) → S²(recorte objeto colorido) → G(fita adesiva, rasgo) → T1(letras recortadas) → Sh-p(sombra 2–4 px, 20%) → X(meio-tom 8%)`.
- Imagem: recorte com **borda branca irregular** 4–10 px ou rasgo (máscara SVG com path serrilhado); retrato em gravura/meio-tom.
- Desfoque: nenhum na colagem plana; **sombra curta** dá a espessura do papel. Se houver foto de fundo, bokeh 30 px.
**Erros certos.** Rotação −4° a +6°, escala absurda (mão gigante), letra de tamanhos diferentes. Limite: no máximo 5 recortes; o título continua legível em linha reta (só as letras rodam, não a linha).
**Tom.** E1 +1 · E2 0 · E3 +2 · D3–D4. **Não usar:** saúde clínica, laudo, luxo silencioso.
**Prompt.** `Black and white vintage engraving style photo of [object], isolated on pure white background, high contrast, halftone texture, no text, 4:5` (gere 3–4 objetos separados, recorte e monte).
**Refs.** [MoMA · The Photomontages of Hannah Höch](https://www.moma.org/calendar/exhibitions/241) · [MoMA · Höch, Untitled (Dada)](https://www.moma.org/collection/works/217692) · [imagem] V4 `ig\v4\DfGE4ZBkY8c-07.png` (rasgo, retrato em gravura, círculo vermelho).

## 5. Retrô (anos 60–80, impresso)

**Princípio.** Nostalgia de impresso: cores desbotadas, registro imperfeito, tipografia de época. [fonte: Nadine: "tipografias clássicas, paletas suaves, texturas desgastadas, filtros de foto antiga"].
**Como pensa.** "Qual década exatamente?" (70 ≠ 80). "O que o tempo fez com o papel?" Prioriza autenticidade de época. Sacrifica modernidade.
**Receita (anos 70 como padrão).**
- Paleta: `#F3E3C3` creme, `#E2711D` laranja queimado, `#C4302B` tomate, `#3B6E59` verde-garrafa, `#2B1A12` marrom-tinta. Lógica: S 45–70%, nenhuma cor pura; tudo puxado para H 20–40 (amarelado).
- Fontes: Shrikhand ou Righteous (display) + Cooper-like: **Gloock** 400 + Recoleta-like: Fraunces 600 "soft".
- Grid: centralizado ou faixas horizontais (3 a 5 listras arco-íris 70s).
- Pilha: `F(creme) → G(listras curvas) → S(foto com grão e desbote) → T1 → G(selo redondo) → K*(curva: pretos levantados para #2B1A12) → X(grão 12% + poeira)`.
- Imagem: preto levantado (L mínimo 12%), saturação −20%, meio-tom em sombra; **desregistro**: cópia de T1 deslocada 3 px em cor oposta, `multiply`.
- Desfoque: leve **halation** (cópia dos altos-claros `blur(12px)` em `screen` 25%) para imitar filme.
**Erros certos.** Desregistro de 2–4 px, borda gasta, cor que "vazou". Limite: o desregistro é sempre na mesma direção e no máximo em 2 elementos.
**Tom.** E2 +2 · E4 +2 · E1 0…+1 · D2–D3. **Não usar:** tecnologia "de ponta", fintech que vende futuro (a não ser que a ironia seja o conceito).
**Prompt.** `1970s film photograph of [subject], warm faded colors, lifted blacks, soft halation around highlights, kodachrome look, natural light, no text, 4:5`.
**Refs.** [Nadine Fronza · 20 estilos](https://www.youtube.com/watch?v=JeoOtCU497s) · prancha PSD "Comerciante" (script + calor, `prancha1/2`) · terceira: não verifiquei.

## 6. Glassmorfismo (e "vidro fluido")

**Princípio.** Informação em cartões translúcidos sobre uma cena colorida; hierarquia por profundidade, não por cor. [fonte: euMan: "vidro fluido… evolução do glassmorfismo, camadas translúcidas com distorção; conversa com interfaces da Apple"].
**Como pensa.** "O que está atrás do vidro tem cor suficiente?" (sem cor atrás, vidro some). "O texto passa contraste sobre o **pior** ponto do fundo?" Prioriza legibilidade sobre o desfoque. Sacrifica nitidez do fundo.
**Receita.**
- Paleta: fundo colorido (foto ou aurora) + vidro `rgba(255,255,255,.12)` + borda `rgba(255,255,255,.28)` + texto `#FFFFFF` ou `#0E0E14` conforme L médio atrás.
- Fontes: Plus Jakarta Sans 400/700 ou Figtree; nada de serifa fina sobre vidro.
- Grid: cartões com raio 32–48 px; margem interna 48 px; 1–3 cartões no máximo.
- Pilha: `F(foto/aurora) → A(2 blobs de cor) → S → B(vidro: backdrop 24px saturate 140%) → G(borda 1px + highlight interno no topo, gradiente branco 20%→0) → T1 → T2 → C`.
- Imagem: foto com muita cor e pouco detalhe atrás do cartão (céu, pele, luz).
- Desfoque: **vidro** 20–32 px; **bokeh** de fundo 0–20 px se a foto for detalhada demais.
**Erros certos.** Cartão cortando o assunto (o vidro passa por cima do ombro). Limite: rosto nunca sob o vidro; contraste ≥ 4,5:1 medido sobre o pixel mais claro atrás da caixa.
**Tom.** E2 −1 · E4 −1/0 · E7 −1 · D2–D3. **Não usar:** fundo chapado, rústico, popular de preço.
**Prompt.** `Soft colorful abstract scene, out of focus city lights in magenta and teal, smooth gradients, large calm areas without detail in the lower half, no text, 4:5`.
**Refs.** [NN/g · Glassmorphism](https://www.nngroup.com/articles/glassmorphism/) · [euMan Design · 12 tendências 2026](https://www.youtube.com/watch?v=NvFPm1Uugmk) · [imagem] PSD "Fevereiro roxo e laranja" (`prancha3.jpg`, cartão de vidro sobre foto).

## 7. Pixel art

**Princípio.** Resolução baixa assumida: cada pixel é uma decisão. Nostalgia de jogo, humor, comunidade gamer.
**Como pensa.** "Qual grade?" (32, 64 ou 128 px de largura lógica, ampliada em múltiplo inteiro). "Qual paleta fechada?" Prioriza silhueta legível. Sacrifica detalhe e foto.
**Receita.**
- Paleta: fechada de console (ex.: PICO-8 16 cores: `#000000 #1D2B53 #7E2553 #008751 #AB5236 #5F574F #C2C3C7 #FFF1E8 #FF004D #FFA300 #FFEC27 #00E436 #29ADFF #83769C #FF77A8 #FFCCAA`). Lógica: **nenhuma cor fora da lista**.
- Fontes: Press Start 2P (título, só múltiplos de 8 px), Silkscreen ou VT323 (corpo), Pixelify Sans para PT-BR com acento confortável.
- Grid: canvas lógico 135 × 168 (×8 = 1080 × 1344, sobram 6 px de faixa) ou 270 × 337,5 (×4; arredondar). `image-rendering: pixelated`.
- Pilha: `F(céu em 3 faixas, sem degradê) → A(nuvens em blocos) → S(sprite) → Sh(sombra de 1 linha de pixels) → T1(fonte bitmap) → G(caixa de diálogo de RPG) → C("PRESS START")`.
- Imagem: gerar ilustração, reduzir por *nearest neighbor* para a grade, quantizar na paleta, ampliar ×8. Sem grão.
- Desfoque: **proibido** dentro do sprite. Exceção: fundo de foto real desfocado 40 px com o sprite por cima (mistura proposital, minha leitura).
**Erros certos.** Serrilhado, dithering em xadrez, pixel "sobrando". Limite: tudo na mesma grade; nunca misturar pixel de tamanhos diferentes (é o erro errado clássico).
**Tom.** E1 +2 · E2 +1 (nostalgia) · E6 +1 · D3. **Não usar:** premium, saúde, jurídico, público 50+ sem repertório de jogo.
**Prompt.** `Pixel art sprite of [subject], 64x64, limited 16 color palette, clean outline, flat shading, plain solid background color #1D2B53, no text, no anti-aliasing` (reamostre depois; geradores raramente respeitam a grade).
**Refs.** [Lospec · paleta PICO-8](https://lospec.com/palette-list/pico-8) · [Lospec · paletas "fantasy console"](https://lospec.com/palette-list/tag/fantasyconsole) · terceira: não verifiquei.

## 8. Editorial (o preferido do Vinicius)

**Princípio.** A peça é uma página de revista: tipografia que conduz, foto com papel narrativo, hierarquia de leitura. "Editorial é o mais seguro quando não se conhece o cliente" ([MRD] R3, de `Caminhos` §8).
**Como pensa.** "Qual é a manchete e qual é o 'olho'?" "A foto é prova, contexto ou respiro?" "Qual palavra merece itálico?" Prioriza ritmo de leitura e contraste de vozes (serifa × sans). Sacrifica impacto imediato e efeito.
**Receita.**
- Paleta: papel `#F1EBDE`/tinta `#1F2A22` (claro) ou campo `#1E3A2C`/papel (escuro). Lógica: 1 matiz da marca com L 15–20% para campo e L 90–94% para papel; acento só em número ou rótulo.
- Fontes: Fraunces 300/600 (itálico verdadeiro) ou Instrument Serif + Manrope 400/700 ou Inter; rótulo em caixa alta 14–16 px, tracking +18%.
- Grid: margem 96–120 px; 12 colunas; título em 8–10 colunas; fólio (`02`, `PLANEJAMENTO DE OBRA`) no topo como em revista.
- Pilha: `F(papel) → T3(seção) → T1(serifa + 1 palavra em itálico ou peso oposto) → S(foto em caixa com raio 16–24 px, ou sangrando 1 borda) → T2 → linhas finas 1 px (lista numerada) → C(pílula pequena) → R(logo + fólio) → X(grão 5%)`.
- Imagem: foto real com luz natural; corte que **sai pela borda**; nunca foto centralizada "de banco". Duotone só em série.
- Desfoque: **progressivo** quando o texto entra na foto (faixa inferior 30–40% com 1→24 px) ou **DOF** natural da foto. Nunca vidro.
**Erros certos.** Título quebrando em lugar "errado" (1 palavra sozinha na 2ª linha, de propósito), itálico no meio da frase, legenda minúscula. Limite: no máximo 1 palavra em destaque por título; corpo ≥ 26 px.
**Tom.** E1 −2…0 · E2 0…+1 · E3 −1 · E5 −2…−1 · D1–D2. **Não usar:** oferta urgente, noturno, público que não lê.
**Prompt.** `Editorial documentary photograph of [scene], natural side light through a window, muted earthy palette, 35mm, calm composition with negative space on the [left], no text, 4:5`.
**Refs.** `Prova-composicoes-ECODEC-v2` e séries Baduca (interno, aprovadas) · [imagem] `ig\estilos\DMLtTnxPeS2` (olho em macro + serifa leve) · [imagem] `ig\estilos\DPwxXYIkXsd` (condensada + script + foto cinematográfica, editorial-surreal).

## 9. Swiss / International Typographic Style

**Princípio.** Grid matemático, sans neutra, alinhamento à esquerda, fotografia objetiva e muito branco. [fonte: Swiss Style surge nos anos 1950 em Zurique e Basileia; grid, sans neutra, fotografia objetiva, espaço — [designreviewed](https://designreviewed.com/design-movement/swiss-international-style/)].
**Como pensa.** "Em que linha do grid isto cai?" Toda decisão é posição. Prioriza ordem e assimetria equilibrada. Sacrifica ornamento, emoção explícita e centralização.
**Receita.**
- Paleta: branco `#FFFFFF`, preto `#111111`, vermelho `#E3001B`. Lógica: 2 neutros + 1 primária pura.
- Fontes: Inter Tight 500/800 ou Archivo 400/800 (papel de Helvetica/Akzidenz); números tabulares.
- Grid: 1080 = margem 60 + 6 colunas de 140 + 5 gutters de 24 + 60; linhas base de 12 px; **tudo** alinha em coluna e linha base.
- Pilha: `F → G(bloco/círculo vermelho em módulo do grid) → S(foto P&B recortada em retângulo do grid) → T1(enorme, flush left, ragged right) → T2(coluna estreita) → T3(números/datas)`.
- Imagem: P&B alto contraste, recorte retangular, sem moldura.
- Desfoque: nenhum. (É o único sistema onde desfoque é anti-estilo, minha leitura.)
**Erros certos.** Título cortado pela borda direita (sangria tipográfica 10–20%), texto girado 90° em coluna. Limite: o corte nunca tira uma palavra inteira da leitura; a palavra cortada se adivinha.
**Tom.** E1 −1 · E2 −1 · E3 −1…+1 · E4 −1 · D1–D2. **Não usar:** acolhimento, comida afetiva, público infantil.
**Prompt.** `High contrast black and white photograph of [object/architecture], strong geometry, hard light, plain white background, no text, 4:5`.
**Refs.** [Swiss Style · Wikipedia](https://en.wikipedia.org/wiki/Swiss_Style_(design)) · [Josef Müller-Brockmann · Wikipedia](https://en.wikipedia.org/wiki/Josef_M%C3%BCller-Brockmann) · [Design Reviewed · Swiss International Style](https://designreviewed.com/design-movement/swiss-international-style/).

## 10. Surreal

**Princípio.** Uma cena impossível fotografada como se fosse real; o choque vira metáfora da mensagem. [fonte: Nadine: "combinações inesperadas, objetos flutuantes, cenários de sonho"]. [imagem] `ig\estilos\DPwxXYIkXsd`: casa submersa no mar com um homem lendo no telhado + "TDAH"; chave gigante; "14 mil" feito de musgo.
**Como pensa.** "Qual é a metáfora literal da frase?" (atenção que afunda → casa submersa). "Qual é a **única** regra física quebrada?" Prioriza verossimilhança de luz e sombra. Sacrifica literalidade.
**Receita.**
- Paleta: da cena (céu `#9EC3D6`, mar `#3E6F8E`, terra `#B5522E`); texto em creme `#F4EBDD` e marrom `#4A2A20` — tirados da própria foto.
- Fontes: Big Shoulders Display 800 ou Anton (condensada) + Caveat ou "manuscrito" (1 linha) + rótulo Inter 500 caixa alta 14 px nos 4 cantos.
- Grid: título central sobre o horizonte; cantos com micro texto (moldura de "revista").
- Pilha: `F(cena IA) → T1¹(parte do título atrás do objeto) → S(objeto impossível) → T1²(parte à frente) → G(tags tipo etiqueta) → K*(grade de cor única) → X(grão 8%)`.
- Imagem: **uma** impossibilidade; luz, reflexo e escala de horizonte coerentes; textura fotográfica (grão, leve aberração).
- Desfoque: **DOF** forte (horizonte 8–14 px) + **primeiro plano** desfocado opcional.
**Erros certos.** Escala absurda, objeto no lugar errado, texto "afogado" (reflexo do título na água, `scaleY(-1)`, opacidade 30%, blur 2 px). Limite: 1 metáfora por peça; se precisar explicar a imagem, a metáfora falhou.
**Tom.** E1 0…+1 · E3 +2 · E5 −1…0 · D2–D3. **Não usar:** saúde com promessa (imagem impossível vira promessa), jurídico, dados financeiros.
**Prompt.** `Surreal photograph: a red-roofed house half submerged in a calm sea, a man sitting on the roof reading, golden hour, realistic reflections, horizon at 45% height, wide empty sky, no text, 4:5`.
**Refs.** [The Dalí Museum · glossário de arte e surrealismo (PDF)](https://thedali.org/wp-content/uploads/2020/03/Art-and-Surrealism-Glossary.pdf) · [Nadine Fronza · 20 estilos](https://www.youtube.com/watch?v=JeoOtCU497s) · [imagem] `ig\estilos\DPwxXYIkXsd-01..09`.

## 11. Grafite / street

**Princípio.** Muro como suporte: spray, stencil, lambe-lambe, tag; autenticidade urbana e atitude. [fonte: Nadine: "grafite, stencils, pôsteres colados… rebeldia e autenticidade"].
**Como pensa.** "Onde isto estaria pintado?" "O que é tinta e o que é papel colado?" Prioriza gesto e material. Sacrifica polimento e alinhamento.
**Receita.**
- Paleta: muro `#8C8A84` / concreto, tinta preta `#0D0D0D`, 2 sprays `#FF2E63` `#F5E400`, branco de lambe `#F4F1EA`.
- Fontes: Rubik Spray Paint ou Sedgwick Ave Display (tag, 1 palavra), Permanent Marker (anotação), Bebas Neue (stencil/lambe).
- Grid: lambe-lambe em retângulos levemente tortos; tag por cima cruzando 2 cartazes.
- Pilha: `F(foto de muro) → G(lambes colados, multiply 90%) → S(stencil do assunto: posterizado 2 tons) → T1(stencil) → G(spray: halo com blur) → T-tag(por cima de tudo) → X(escorrido, poeira)`.
- Imagem: assunto em **stencil** (threshold 2–3 níveis), aplicado em `multiply` sobre o muro para herdar textura.
- Desfoque: **overspray** = mesmo traço com `blur(6–14px)` 50% atrás do traço nítido. Escorrido com blur 1 px.
**Erros certos.** Escorrido, borda serrilhada, tag sobre o cartaz. Limite: a tag é 1 palavra e nunca cobre a informação; cartazes ≤ 4.
**Tom.** E1 +1 · E3 +2 · E6 +1 · E7 +1 · D4. **Não usar:** marcas que não têm direito ao repertório (banco tradicional "fingindo rua" vira apropriação, minha leitura), saúde, luxo.
**Prompt.** `Frontal photograph of a weathered concrete wall with peeling posters and spray paint drips, even overcast light, empty central area, no text, no letters, 4:5` + `Portrait of [subject] as a high contrast two-tone stencil, plain white background`.
**Refs.** [Tate · art terms (S: street art)](https://www.tate.org.uk/art/art-terms/s) · [Nadine Fronza · 20 estilos](https://www.youtube.com/watch?v=JeoOtCU497s) · terceira: não verifiquei.

## 12. Aurora / mesh gradient (gradiente bloom)

**Princípio.** Luz de cor difusa ocupando o campo; tecnologia, calma e energia sem imagem. [fonte: euMan: "o gradiente vira luz… brilho, energia e expansão; tecnologia, inovação"].
**Como pensa.** "Onde está a fonte de luz?" (o ponto mais claro é a fonte, não aleatório). "O texto está na zona escura?" Prioriza suavidade e direção da luz. Sacrifica informação visual.
**Receita.**
- Paleta: base `#0A0A1F`; luzes `#5B5BFF` `#00E0C6` `#FF6AD5`, 1 núcleo quase branco `#F6F2FF`. Lógica: 3 matizes vizinhos ou complementares a 120°, S 80–100%; base L < 8%.
- Fontes: Unbounded 300/600 ou Syne 700 + Inter 400.
- Grid: texto em 1 coluna na zona escura (oposta à fonte de luz).
- Pilha: `F(base) → A(3–4 radial-gradients sobrepostos, transparentes nas bordas) → B(blur 80–140 px sobre os blobs) → X(grão 10–16% overlay, obrigatório) → S(opcional: objeto 3D vítreo) → T1 → T2`.
- Imagem: geralmente nenhuma; o gradiente é CSS (`radial-gradient` empilhados; `mesh-gradient()` ainda não existe em navegador, dizem as páginas de kit consultadas).
- Desfoque: **de fundo** 80–140 px nos blobs (é o que transforma círculo em aurora).
**Erros certos.** Cor "estourada" num ponto (núcleo branco), banding mascarado por grão. Limite: grão ≥ 8% senão vira degradê de 2012; no máximo 4 blobs.
**Tom.** E2 −2 · E3 0…+1 · E4 −1…0 · D1–D2. **Não usar:** comida, rústico, popular de preço, marca sem cor fria/neon.
**Prompt.** Não precisa gerador. Se quiser textura real: `Long exposure photograph of northern lights over black sky, smooth flowing ribbons of green and violet light, no landscape, no text, 4:5`.
**Refs.** [CSS-Tricks · Grainy Gradients](https://css-tricks.com/?p=351302) · [DEV · CSS aurora effect](https://dev.to/oobleck/css-aurora-effect-569n) · [euMan Design · 12 tendências 2026](https://www.youtube.com/watch?v=NvFPm1Uugmk).

---

## 13. Sistema V4 Company (carrossel de notícia de negócio)

[imagem] 8 carrosséis, 9–12 slides cada (`ig\v4`, pranchas `v4_a.png`, `v4_b.png`). Links: `instagram.com/p/<id>/` com os ids DfYEBxUEXV0, DfNsUD3lPT5, DfGE4ZBkY8c, DfDdLHukVEQ, DexYL65kQfH, DekiRhikc1B, DeaOvZdkUVx, DeVG7P6EeKD.

**Princípio.** Template rígido, imagem extraordinária. A composição quase não muda; o que para o dedo é uma **imagem gerada muito trabalhada** com personagem real conhecido + objeto-símbolo (CR7 com camisa, Xi Jinping com bandeira, Sam Altman com mascotes 3D). Confirma o que o Vinicius disse.
**Como pensa (minha leitura das 80 lâminas).** "Qual é o conflito em 1 manchete de 3 palavras?" ("A China ROUBOU", "MAIS CARA", "PROIBIDO"). "Quem é o rosto do conflito?" "Que objeto prova a história?" Prioriza manchete + rosto. Sacrifica variedade de layout (de propósito: reconhecimento de marca no feed).
**Receita.**
- Paleta [imagem, amostrado]: vermelho `#E30B11` (CTA, blocos), preto `#000000`/`#232323` (cartões), branco `#FFFFFF`/`#F6F6F6` (lâminas de texto). Acento amarelo de manchete em lâminas vermelhas (`#FFE14D` aprox.). Lógica: marca = vermelho puro; nenhuma outra cor saturada além da que **vem da foto**.
- Fontes [imagem]: manchete condensada pesada em caixa alta (papel de "Bebas/Anton"); Google: **Anton** ou **Oswald 600**; corpo grotesca bold/regular (papel de Inter): **Inter 400/700**; destaque em pílula vermelha com texto branco.
- Grid [imagem]: logo V4 no topo (esquerda nas internas, centro na capa); margem ~8% (≈ 86 px); texto em 55–60% da largura; **rodapé fixo**: pílula vermelha de largura total com frase-gancho + seta → (o "próximo slide" escrito); pontos de progresso.
- Pilha da capa: `F(foto IA sangrando) → K/S(contraste e calor no rosto) → G(degradê preto de baixo, 40% da altura) → T3("A China", branco 600) → T1(manchete gigante, 75–90% da largura) → C(pílula vermelha com subtítulo) → R(logo)`.
- Pilha da interna (3 variantes que se alternam): (a) `F(branco) → T1 → T2 → S(cartão de foto com raio 24 px) → C(rodapé)`; (b) `F(vermelho) → T1(amarelo condensado) → S(recorte sangrando)`; (c) `F(foto/colagem metade superior) → F²(preto metade inferior) → T1 → T2 → G(caixa vermelha "Fica a dica")`. Cartões pretos `#232323` raio 16 px com lista ("Vende pra empresa?") sobre recorte de estátua: [imagem] `DfGE4ZBkY8c-06`.
- Imagem: hiper-real, contraste alto, pele com microdetalhe, luz de estúdio; **colagem** em algumas (rasgo de papel, gravura em meio-tom, círculo vermelho: `DfGE4ZBkY8c-07`); prints de UI e mockups de celular; mascotes 3D (`DeVG7P6EeKD`). Última lâmina: CTA com foto da equipe + mockup de perfil.
- Desfoque [imagem]: **DOF de retrato** na capa (fundo 6–12 px); cartões **sem** vidro; fundos internos de foto com bokeh. Grão: não percebi.
**Continuidade.** [imagem] Objeto que **começa num slide e termina no seguinte**: a espada da estátua da Justiça sai pela borda direita de `DfGE4ZBkY8c-06` e reaparece na borda esquerda de `-07`; a fita laranja da borda esquerda de `DeaOvZdkUVx-03` continua o slide anterior. Ver §Continuidade.
**Erros certos.** Manchete ocupando a largura toda, quase tocando a margem; rosto cortado no topo; foto "artificial demais" assumida. Limite: personagem real só em contexto jornalístico/opinião (direito de imagem, ver Estrutura do aplicativo §8).
**Tom.** E1 −1…0 · E3 +1 · E5 +1 (internas densas) · E6 −1 · E7 +1 · capa D3, internas D3–D4.
**Não usar:** marca sem pauta de notícia; cliente pequeno sem rosto conhecido (o sistema perde o motor: o rosto famoso). Adaptação: rosto do dono + objeto-símbolo.
**Prompt.** `Hyperrealistic editorial portrait of [public figure archetype, not a real person] holding [symbolic object], studio key light from top left, dramatic contrast, crisp skin detail, slightly desaturated background of [context], subject fills upper 65% of frame, empty dark lower third, no text, 4:5`.
**Refs.** [imagem] `ig\v4\DekiRhikc1B-01.png` (capa) · `ig\v4\DfGE4ZBkY8c-06/07.png` (continuidade) · `ig\v4\DeaOvZdkUVx-03.png` (cartão de imagem + manchete amarela).

## 14. Sistema John Barroso (@johnbarrosodsgn)

[imagem] 4 carrosséis de 7–10 slides (`ig\john`, prancha `john.png`). Ids: DeseIqyll9K, DexRU-8lsKf, Dewvz3OHLIo, DfVaGVyljiD.

**Princípio.** Cinema escuro + interface: imagens IA de clima (vermelho em preto, névoa, luz prática), manchete condensada e **cartões de UI** que organizam a informação. Fundo é personagem.
**Como pensa (minha leitura).** "Qual é a cena que dá o clima da frase?" (porta entreaberta com luz quente = "próximo passo"). "Que componente de app explica isto?" (fluxo de ícones, comparação 1.000 × 100.000, checklist). Prioriza atmosfera e legibilidade de app. Sacrifica cor (quase monocromático) e luz do dia.
**Receita.**
- Paleta [imagem, amostrado]: fundo `#090506`/`#0C0807`, vinho `#3A0C10`/`#62050A` (névoa), vermelho `#DE2232` (palavra de destaque, CTA, ícone ativo), branco `#FFFFFF`. Variante clara: `#F4F2F2` com grid fino e vermelho. Lógica: H 355 único; tudo é variação de L.
- Fontes [imagem]: manchete condensada pesadíssima caixa alta (papel de "Druk/Anton") → **Anton** ou **Big Shoulders Display 900**; segunda linha em vermelho; capa usa grotesca bold com itálico vermelho ("**10 *nichos* que pagam bem") → **Inter Tight 700/700 italic**; UI e corpo **Inter 400/600** 18–24 px.
- Grid [imagem]: margem ~8%; contador `05/07` no canto superior direito; rótulo micro em vermelho no topo esquerdo; **barra de autor fixa** no rodapé (avatar redondo + "John Barroso / V4 Barcellos & Co." + botão contornado "→ ARRASTA PRO LADO"); na capa, texto vertical/palavra-fantasma gigante atrás do assunto e frase espaçada na borda inferior ("COMENTA E COMPARTILHA") cortada.
- Pilha da capa: `F(cena IA escura) → P(palavra-fantasma vertical, 6–10% opacidade) → S(personagem com capuz, luz vermelha) → L(halo vermelho atrás, screen) → B(progressivo de baixo) → C(pílula vermelha "DESIGNER, SALVA ESSE POST") → T1 → T2 → R(barra de autor)`.
- Pilha interna: `F(cena IA: porta, mesa, cidade) → K*(escurecer 40–60%, vinheta) → T1(2 linhas: branco + vermelho) → G(cartões UI raio 20 px, fundo rgba(255,255,255,.06), borda 1 px .1) → G(ícones em círculos 56 px) → T1² → R`.
- Imagem: IA cinematográfica, luz prática (vela, porta, tela), névoa volumétrica, vinheta pesada, rim light vermelho; mockups de tela em `-04`.
- Desfoque [imagem]: **DOF** forte no fundo das internas (porta nítida, resto 10–20 px); **progressivo** na base da capa; cartões com **vidro leve** (12–16 px) nas escuras.
- Movimento: o Vinicius diz que o John usa **GIF e vídeo**. Nas capturas (PNG) não dá para ver; o ícone de som no canto de `Dewvz3OHLIo-01` sugere vídeo na capa. Não verifiquei o movimento.
**Atenção à preferência registrada do Vinicius:** palavra-fantasma **só com contexto** (o "OBRA" atrás do engenheiro foi reprovado). No John ela repete o tema da peça; se não houver palavra que explique, troque por um elemento que explique (linha, planta, ícone) ou tire.
**Erros certos.** Texto da borda cortado pelo limite do slide; palavra-fantasma ilegível; imagem quase preta (60% da área < L 10%). Limite: manchete e UI sempre ≥ 7:1 de contraste; a escuridão nunca come o rosto.
**Tom.** E1 −1 · E2 −2 · E3 +1 · E4 0 (frio no tom, quente na luz) · E6 +1 (autor) · D3.
**Não usar:** marca clara/solar, infantil, saúde, quem não tem autor/rosto para a barra.
**Prompt.** `Cinematic dark scene, a wooden door slightly open with warm golden light spilling through, heavy volumetric haze, deep red ambient light on the walls, near-black shadows, shallow depth of field, top and bottom thirds very dark and empty, no text, 4:5`.
**Refs.** [imagem] `ig\john\Dewvz3OHLIo-01.png` (capa) · `ig\john\DeseIqyll9K-05.png` (UI + cena) · `ig\john\DfVaGVyljiD-01..10` (variante clara/escura alternada).

---

## 15. Neobrutalismo

**Princípio.** Bordas pretas grossas, sombra dura deslocada, cores chapadas, estrutura à mostra. [fonte: NN/g descreve alto contraste, layouts em bloco, cores fortes, bordas grossas e elementos "não polidos" — [NN/g](https://www.nngroup.com/articles/neobrutalism/)]. euMan: "estética de posicionamento forte".
**Como pensa.** "A estrutura está visível?" "Isto parece um botão que dá vontade de apertar?" Prioriza contraste e franqueza. Sacrifica elegância.
**Receita.**
- Paleta: `#FFF8E7` fundo, `#000000` borda/texto, chapados `#FF6B6B` `#4ECDC4` `#FFE66D` `#A78BFA`. Lógica: S 60–80%, L 65–80% (pastel forte), preto puro para estrutura.
- Fontes: Archivo Black ou Rubik Mono One + Space Grotesk 500/700.
- Grid: blocos retangulares, borda 4–6 px, raio 0–12 px, sombra `8px 8px 0 #000`.
- Pilha: `F → G(blocos com borda + sombra dura) → S(foto dentro de bloco com borda) → T1 → C(botão com sombra dura) → G(adesivo girado 6°)`.
- Imagem: foto chapada recortada em retângulo com borda; ou ilustração flat.
- Desfoque: **zero**. Sombra é dura por definição.
**Erros certos.** Bloco "torto" 2–6°, texto colado na borda do bloco (padding 16 px quando o normal seria 40). Limite: no máximo 2 blocos girados.
**Tom.** E1 +1 · E2 −1 · E3 +2 · E7 +1 · D3. **Não usar:** premium, saúde clínica, cliente conservador (euMan relata estranhamento do cliente brasileiro).
**Prompt.** `Flat color product photo of [object] on a solid #FFE66D background, hard direct flash, crisp hard shadow, no gradients, no text, 4:5`.
**Refs.** [NN/g · Neobrutalism](https://www.nngroup.com/articles/neobrutalism/) · [euMan · 12 tendências 2026](https://www.youtube.com/watch?v=NvFPm1Uugmk) · [Nadine Fronza · brutalismo/neobrutalismo](https://www.youtube.com/watch?v=JeoOtCU497s).

## 16. Y2K / cromo e Frutiger Aero

**Princípio.** Futuro imaginado da virada do milênio: cromo líquido, bolhas, azul-água, brilho. [fonte: Nadine: "cores vibrantes, elementos digitais, efeitos de brilho, gradientes intensos, nostalgia pelo futuro"]. Frutiger Aero é a variante "corporativa" posterior (≈ 2004–2013, nomeada pela CARI, [Wikipedia](https://en.wikipedia.org/wiki/Frutiger_Aero)).
**Como pensa.** "É cromo (Y2K, prata, rave) ou aqua (Aero, céu, bolha, natureza)?" Escolha um. Prioriza brilho especular. Sacrifica sobriedade.
**Receita (cromo).**
- Paleta: `#0B0B10`, cromo (gradiente `#FFFFFF → #8A8FA3 → #2A2D3A → #E6E9F2`), acento `#C6FF00` ou `#FF3EC8`.
- Fontes: Syne 800 ou Tilt Warp + Michroma (rótulo) + Inter.
- Pilha: `F(escuro) → A(estrelas 4 pontas) → S(objeto cromo 3D) → T1(texto com gradiente cromo via background-clip:text) → L(brilho especular, screen) → G(adesivos UI de janela antiga)`.
- Imagem: cromo gerado; reflexo de céu.
- Desfoque: **glow** (cópia do objeto `blur(30px)` screen 50%) e **bokeh** de estrelas.
**Erros certos.** Brilho exagerado, texto com bisel. Limite: 1 objeto cromo; texto corrido nunca em cromo.
**Tom.** E1 +1 · E2 +1 (nostalgia) · E3 +2 · D3–D4. **Não usar:** jurídico, saúde, premium sóbrio.
**Prompt.** `Liquid chrome 3D [object/letterform], glossy reflective surface, studio reflections of sky, floating on pure black background, centered, no text, 4:5`.
**Refs.** [Frutiger Aero · Wikipedia](https://en.wikipedia.org/wiki/Frutiger_Aero) · [CARI · history](https://www.cari.institute/history) · [Dazed · Frutiger Aero](https://www.dazeddigital.com/life-culture/article/58103/1/what-is-frutiger-aero-aesthetic-tiktok-msn-messenger-windows-vista-noughties).

## 17. 3D integrado ao layout

**Princípio.** Um objeto 3D dialoga com tipografia flat: passa atrás de uma letra, apoia-se no título. [fonte: euMan: "3D com design… integra layouts dialogando com tipografia e grid; IA gera o objeto com um prompt"].
**Como pensa.** "Onde o 3D toca o 2D?" (o encaixe é o conceito). "Qual material diz o tom?" (argila = lúdico; vidro = tech; metal = premium). Prioriza o ponto de contato. Sacrifica realismo de cena.
**Receita.**
- Paleta: fundo chapado da marca + material 3D em 1–2 cores da marca. Ex.: `#1E40FF` fundo, objeto `#FFFFFF`/`#9DB4FF`.
- Fontes: Bricolage Grotesque 800 ou Familjen Grotesk 700 + Inter.
- Pilha: `F(chapado) → T1¹(letras atrás) → S(3D) → Sh-c(blur 24px 35%) → T1²(letras à frente) → T2 → C`.
- Imagem: 3D gerado em fundo neutro (para recorte) com **a mesma direção de luz** do layout; [imagem] corações 3D no PSD "Professor" (`prancha4`), mascotes 3D na V4 `DeVG7P6EeKD`.
- Desfoque: **DOF** em 3D secundários (os de trás 8–14 px); sombra de contato.
**Erros certos.** Objeto "furando" a letra, escala gigante. Limite: 1 herói 3D + até 2 secundários desfocados.
**Tom.** E2 −1 · E1 0…+2 (pelo material) · D2–D3. **Não usar:** documentário, jurídico, quando a prova é foto real.
**Prompt.** `Soft clay 3D render of [object], matte pastel material, soft studio light from top left, isolated on plain light grey background, centered, no text, 4:5`.
**Refs.** [euMan · 12 tendências 2026](https://www.youtube.com/watch?v=NvFPm1Uugmk) · [imagem] PSD "Dia do professor" (`prancha4.jpg`) · [imagem] `ig\v4\DeVG7P6EeKD-01`.

## 18. Duotone

**Princípio.** Toda foto vira duas cores da marca; unifica imagens heterogêneas e dá identidade a banco de imagem. Popularizado pela marca do Spotify (fonte: post do José M. Pérez, abaixo).
**Como pensa.** "Qual cor é a sombra e qual é a luz?" (escura na sombra, clara na luz; inverter dá look de negativo). Prioriza série coerente. Sacrifica cor natural (pele, comida).
**Receita.**
- Paleta: par com ΔL ≥ 50: `#1A0B5C` + `#FF5FA2`; `#0F2B1D` + `#C8F560`. Lógica: sombra L 10–20%, luz L 70–85%.
- Fontes: Archivo 800 + Archivo 400 (uma família, larguras diferentes).
- Pilha: `F(cor-luz) → S(foto duotone) → G(bloco cor-sombra) → T1(cor-luz sobre bloco) → X(meio-tom 6%)`.
- Imagem: contraste +20% antes do duotone (foto chapada vira lama).
- Desfoque: **bokeh** no fundo da foto antes do duotone (o duotone deixa bokeh com cara de pôster).
**Erros certos.** Pele azul/rosa. Limite: nunca em comida nem em antes/depois; série inteira com o mesmo par.
**Tom.** E3 +1 · E2 −1 · D2. **Não usar:** gastronomia, cosmético de cor de pele, saúde.
**Prompt.** `High contrast portrait of [subject] against a plain light background, strong directional light, deep shadows, no text, 4:5` (gere em cor; o duotone é CSS).
**Refs.** [José M. Pérez · duotone com feColorMatrix](https://jmperezperez.com/duotone-using-fecolormatrix/) · [José M. Pérez · duotone com blend modes](https://jmperezperez.com/duotone-using-css-blend-modes/) · [Codrops · duotone com feComponentTransfer](https://tympanus.net/codrops/?p=37611).

## 19. Bento / UI cards

**Princípio.** Informação em blocos de tamanhos diferentes, como painel de app; cada bloco, 1 ideia. [fonte: euMan: "Bento grid… blocos bem definidos, equilíbrio e clareza; funciona com bastante informação"]. É o miolo do John e parte das internas da V4.
**Como pensa.** "Qual bloco é o maior?" (= o mais importante). "Quantos blocos o olho aguenta?" (4–6). Prioriza escaneabilidade. Sacrifica drama.
**Receita.**
- Paleta: fundo `#0E0E12` ou `#F4F4F6`; blocos L ±6% do fundo; 1 acento.
- Fontes: Inter 400/600/800; números em Inter Tight 800.
- Grid: 2 colunas, gap 16–20 px, raio 24–32 px, padding 32 px; blocos 2×1, 1×1, 1×2.
- Pilha: `F → G(blocos) → S(foto dentro de 1 bloco) → N(número grande em 1 bloco) → T(rótulos) → ícones 40 px`.
- Desfoque: **vidro** se houver foto de fundo; senão nenhum.
**Erros certos.** Um bloco "vazando" pela borda do slide (convite ao swipe). Limite: 1 vazamento por slide.
**Tom.** E2 −2 · E5 +1 · D3–D4. **Não usar:** capa (é miolo), peça emocional.
**Prompt.** Usa imagens de outros sistemas dentro dos blocos.
**Refs.** [euMan · 12 tendências 2026](https://www.youtube.com/watch?v=NvFPm1Uugmk) · [imagem] `ig\john\DeseIqyll9K-04.png` (1.000 × 100.000) · terceira: não verifiquei.

---

## 20. Tabela comparativa

| Sistema | Tom dominante | Densidade | Imagem gerada? | Risco principal |
| --- | --- | --- | --- | --- |
| Minimalismo | sério, premium, arejado | D1 | Opcional (objeto isolado) | Parecer vazio/barato se a foto for fraca |
| Maximalismo | lúdico, expressivo | D5 | Sim (vários recortes) | Dois focos; ilegível em 360 px |
| Futurista | moderno, frio | D3 | Sim | Clichê "neon sem fonte" (erro do Pulso) |
| Colagem | expressivo, curioso | D3–D4 | Sim (3–5 objetos) | Recortes de direito duvidoso |
| Retrô | clássico, quente | D2–D3 | Sim | Parecer filtro de app |
| Glassmorfismo | moderno, sóbrio | D2–D3 | Sim (fundo colorido) | Contraste falha sobre o vidro |
| Pixel art | lúdico, nostálgico | D3 | Sim + reamostragem | Grade inconsistente |
| **Editorial** | sério, clássico | D1–D2 | Não (foto real) | Ficar "morno" no feed |
| Swiss | moderno, sóbrio | D1–D2 | Não | Parecer frio/sem emoção |
| Surreal | expressivo, curioso | D2–D3 | Sim (crítico) | Metáfora que ninguém entende; "cara de IA" |
| Grafite | expressivo, popular | D4 | Sim (muro + stencil) | Apropriação cultural |
| Aurora | moderno, tech | D1–D2 | Não (CSS) | Degradê genérico sem grão |
| **V4** | jornalístico, popular-sério | D3–D4 | Sim (hiper-real) | Direito de imagem de pessoa pública |
| **John** | cinema escuro, autor | D3 | Sim (cena) | Escuro demais; repetitivo |
| Neobrutalismo | expressivo, franco | D3 | Não | Estranhamento do cliente |
| Y2K/cromo | lúdico, nostálgico | D3–D4 | Sim (cromo) | Datado |
| 3D integrado | moderno/lúdico | D2–D3 | Sim | Luz do 3D ≠ luz do layout |
| Duotone | expressivo controlado | D2 | Não (CSS) | Pele e comida estranhas |
| Bento/UI | informativo, tech | D3–D4 | Não | Parecer slide de SaaS |

## 21. Como combinar sistemas sem virar bagunça

Regra-mãe (minha leitura): **um sistema manda na estrutura, outro só empresta tratamento.** Estrutura = grid, tipografia, pilha. Tratamento = imagem, desfoque, textura, cor.

1. **Base + tempero, nunca 50/50.** Ex.: Editorial (estrutura) + Surreal (só a foto). Swiss (estrutura) + Duotone (só a foto). John = Cinema (imagem) + Bento (estrutura).
2. **Uma paleta só.** O sistema-tempero adota a paleta do sistema-base. Aurora num editorial usa as cores do papel e da tinta, não neon.
3. **Uma família display só.** Duas display de sistemas diferentes = bagunça garantida.
4. **Um erro certo só** (§0.2). Se a colagem traz rotação, o Swiss não traz corte de título.
5. **Pares que funcionam:** Editorial + Surreal · Editorial + Duotone · Swiss + Duotone · Bento + Vidro · Minimal + 3D · Colagem + Retrô · John (Cinema + Bento) · V4 (Template + Colagem nas imagens).
6. **Pares que brigam:** Swiss + Grafite · Minimal + Maximal · Pixel + Vidro · Neobrutal + Aurora (sombra dura × luz difusa) · Editorial + Y2K.
7. **Teste:** descreva a peça em 1 frase "é um X com imagens Y". Se precisar de "e também Z", corte Z.

## 22. Continuidade de carrossel

**O que a imagem mostra.**
- V4 [imagem]: o objeto **atravessa a costura** entre lâminas: espada da estátua (`DfGE4ZBkY8c-06 → 07`), fita laranja (`DeaOvZdkUVx-02 → 03`). A metade que aparece na borda do slide seguinte é um convite ao swipe e prova que é uma peça só. O resto do template não muda.
- John [imagem]: continuidade é de **clima**, não de objeto: mesma cor, névoa e barra de autor; contador `05/07`; o fundo muda de cena a cada lâmina. Na variante `DfVaGVyljiD`, alterna claro/escuro por lâmina (ritmo). Não vi objeto cruzando a costura nas capturas.
- O Vinicius descreveu "imagens que se complementam (coisas pela metade)" e "fundos bem trabalhados": confere com a V4.
- [fonte secundária] Instagram reapresenta carrossel não deslizado a partir de outra lâmina (segunda chance), atribuído a Adam Mosseri em [Zorcha](https://zorcha.com/blogs/why-instagram-carousels-still-work/). Não vi a fala original. Consequência prática (minha leitura): **a lâmina 2 também precisa de gancho**, e a costura 1→2 com objeto pela metade serve aos dois casos. O short da Copfy/Lucas Bernardes trata disso pelo título; não consegui verificar o conteúdo.

**Como reproduzir em HTML.**
1. Monte **um canvas largo**: `width = 1080 × n` (n lâminas), `height = 1350`. Cada lâmina é uma `<section>` de 1080 px em `display:flex`.
2. Camadas de continuidade ficam **fora** das sections, num `<div class="ponte">` absoluto no canvas inteiro, posicionadas sobre a costura (ex.: `left: 1080*k - 220px; width: 440px`).
3. Renderize com Playwright 1 vez e corte com `page.screenshot({clip:{x:1080*i, y:0, width:1080, height:1350}})` para cada i. Assim a metade direita e a esquerda **batem pixel a pixel**.
4. Regras de ponte (minha leitura): (a) o objeto cruza no máximo 35% de cada lado; (b) nunca passa sobre texto do slide seguinte; (c) a costura não corta rosto nem logo; (d) safe zone: o Instagram pode recortar 1–2 px na compressão; deixe a parte importante a ≥ 40 px da costura; (e) no máximo 1 ponte a cada 2 costuras, senão vira faixa contínua cansativa.
5. **Fundo contínuo** (panorama): gere 1 imagem 3:1 ou 4:1 (ou estenda com *outpainting*, Magnific `images_expand`) e posicione como `background` do canvas; cada lâmina herda o seu trecho. Ponha um véu (gradiente da cor de `F`, 30–50%) por lâmina para o texto, sem quebrar a continuidade.
6. Checagem automática: diff das colunas de pixel `x = 1080k − 1` e `x = 1080k` deve ser ≈ 0 onde há ponte (prova que não houve corte errado).

## 23. Crítica das 15 peças em `Criativos-por-estilo` (o que já funciona e o que está errado)

Li `03-editorial`, `04-aurora`, `13-sistema-v4-capa`, `14-sistema-cinema-vermelho-capa`, `15-continuidade-2-slides` (HTML + comentários) e as pranchas `_lote1`, `_lote4`, `_lote5`. Mesma copy em todas ("Errar do jeito certo"): bom para comparar sistema contra sistema.

**O que já funciona (e entrou no catálogo como receita):**
- Aurora (`04`): 4 blobs `blur(110px)` + `mix-blend-mode: screen` + grão overlay 35% = a receita do §12. Vazamento dos blobs pela borda é o erro certo bem dosado.
- Cinema vermelho (`14`): vinheta radial + base em degradê + **desfoque progressivo com `backdrop-filter` + `mask`** + bokeh em 3 tamanhos. É a pilha de desfoque do §0.3 funcionando; virou referência do §14.
- Grão em data-URI com `feTurbulence` + `feColorMatrix` em todas: certo. Sem ponto final nos títulos e seta em SVG dentro de círculo: segue as preferências registradas.

**O que está errado ou fraco:**
1. **`15-continuidade`: o título do slide 2 bate no rodapé.** `h1.b` em `top:850px`, 3 linhas de 150 px × 0,95 ≈ 430 px → termina em ~1280 px; o rodapé "Falha Boa" está em `bottom:56px` (~1240–1294). Na prancha `_lote5` o "IDEIA AQUI" passa por cima do logo. Correção: `top:760px` ou 2 linhas; e a checagem de interseção texto × rodapé ([MRD] #11/#12) tem de rodar no **canvas largo**, não só por slide.
2. **`15`: lâmpada 50/50 na costura.** A V4 deixa ~15–35% do objeto no slide vizinho; a sua parte o **foco** (o filamento) ao meio. Cada slide perde o assunto, e o slide 2 não se sustenta sozinho quando o Instagram o reapresenta (§22). Regra: o ponto focal fica inteiro num lado; só a "cauda" atravessa. Sobrou também um `<div class="ap" style="display:none">` morto.
3. **`13-sistema-v4-capa`: leitura errada da V4.** A V4 não faz monocromia vermelha na foto; as capturas mostram foto **em cor natural, hiper-real**, e o vermelho só em logo, pílula e rodapé. Monocromia vermelha é do John. Além disso, `sepia + hue-rotate(-56deg) + saturate(6)` não dá vermelho: na prancha o engenheiro sai **laranja/amarelo**. Para duotone de verdade use `feColorMatrix`/`feComponentTransfer` (§0.5).
4. **`13`: reuso do recorte do cliente ECODEC** (`Pecas e clientes\Ecodec\...\engenheiro-planta-recorte.png`) numa marca fictícia. Fere a preferência "variar imagens" e mistura ativo de cliente com estudo.
5. **`03-editorial`: `mix-blend-mode: difference` no título.** Sobre a foto, "jeito" vira uma cor imprevisível (depende do pixel atrás) e falha o contraste no céu claro. O título que invade a foto deve trocar de cor por **máscara** (cópia do título recortada à área da foto, cor fixa), não por blend. E a foto é a surreal: editorial pede foto documental (§8); misturar vale, mas declare "editorial + surreal" (§21).
6. **`14`: falta autor.** O sistema do John se apoia na barra de autor com **rosto**; avatar com iniciais tira o motor "pessoal" (E6 +1). Sem rosto, é "cinema vermelho", não "John".
7. **Todas: 3 imagens para 15 estilos.** O relógio surreal aparece em editorial e colagem; a lâmpada em 4 peças. Para comparar sistemas, cada um precisa da **sua** imagem característica (arquivo de prompts), senão o teste mede tipografia, não sistema.
8. **Faltam no lote:** neobrutalismo, Y2K/cromo (só a fita cromo no futurista), 3D integrado, duotone, bento. Ficam para a próxima rodada só se passarem na Fase 0.

## 24. O que não consegui verificar

- Vídeos sem transcrição: "Top 7 Design Trends of 2027" (Grayson's Graphics), "15 estilos de design pra sair do comum" (Q28a), "How a Graphic Designer MUST Think in 2026" (Satori Graphics), shorts de Designer de Qualidade, Copfy/Lucas Bernardes e Let's Design. Busquei título e canal; achei só agregadores sem conteúdo (Recapio do Satori estava "gerando resumo"). **Nada deste catálogo vem deles.**
- Movimento (GIF/vídeo) do John: não visível em PNG.
- Fontes exatas da V4 e do John: identifiquei o **papel** tipográfico, não o nome da fonte.
- Hex das capturas: amostra de PNG a 449 px, com compressão.
