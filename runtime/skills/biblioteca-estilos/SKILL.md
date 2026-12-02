---
name: biblioteca-estilos
description: "Biblioteca de CONSULTA de estilos visuais para criativos de social media e anúncios, tirada de 360 referências reais (Dribbble, Behance, Pinterest e peças aprovadas pelo Vinicius) por segmento (pizzaria, barbearia, moda, estética, clínica, dentista, academia, imobiliária, advocacia, pet etc.): arquétipos de composição, famílias de paleta com hex, pares de fonte do Google Fonts e técnicas (recorte, texto atrás do sujeito, colagem, objeto substituindo letra). Use sempre que precisar decidir layout, cores, fontes ou estilo para um segmento, ou perguntarem 'que estilo/cor/fonte combina com [ramo]', inclusive dentro do app criativos-ia (gerador e feed 'Virais'). Não cria a peça sozinha: criativos (inclui os modos motor e photocraft) e vectorcraft-ilustracao a consultam."
---

# Biblioteca de estilos

Padrões extraídos de 360 criativos reais (Dribbble, Behance, Pinterest e 6 peças internas aprovadas, coletados em 22/10/2026) que estão catalogados em
`C:\Users\vinni\creative-studio-hub\criativos-ia\referencias\catalogo.json`, com miniatura de cada um em
`referencias/miniaturas/<id>.jpg`. Esta skill resume o que se repete neles para você decidir rápido, sem copiar
nenhuma peça: as referências são estudo interno, não material para republicar.

## Como usar (3 passos)

1. **Ache o segmento.** Use o `id` de `criativos-ia/segmentos.json` (ex.: `barbearia`). A tabela "Segmento → arquétipos"
   abaixo diz quais 2 ou 3 receitas funcionam melhor ali.
2. **Escolha um arquétipo** pela intenção do post: vender agora (oferta), gerar desejo (produto/foto herói),
   educar (carrossel), divertir (engraçado) ou posicionar marca (editorial). Copie a receita: composição, paleta,
   fontes e técnicas.
3. **Busque 2 ou 3 referências** do mesmo segmento e arquétipo para olhar a miniatura antes de gerar:
   `references/segmentos.md` lista todas por segmento, com layout e paleta. Para filtrar por código:

```js
const cat = require('C:/Users/vinni/creative-studio-hub/criativos-ia/referencias/catalogo.json');
cat.filter(r => r.segmento === 'barbearia' && r.estilos.includes('retro'));   // ou r.arquetipo === 'BARBER'
cat.filter(r => r.viral.viral);                                                  // só as com métrica alta
```

Quando adaptar ao cliente, diga em uma linha o que adotou (ex.: "arquétipo GYM: palavra gigante atrás do atleta,
preto + verde-limão"). As paletas dos itens do catálogo foram medidas da miniatura (mais lavadas que o original);
para cor de marca, prefira as famílias abaixo ou o brand kit do cliente.

## Segmento → arquétipos

| Segmento | 1ª escolha | Alternativas | Evitar |
|---|---|---|---|
| pizzaria-hamburgueria | STREET-COLLAGE (marca jovem) ou FF (oferta) | RETRO-FOOD, FUN, FFD | foto pequena do lanche, lanche sozinho em fundo liso |
| restaurante-lanchonete | FF | FFD, FOOD-CLEAN | fundo branco chapado sem textura |
| padaria-confeitaria | BAKERY | RETRO-FOOD, FF (bloco de cor por doce) | neon |
| cafeteria | BAKERY | MINIMAL, FOOD-CLEAN | vermelho de fast-food |
| barbearia | BARBER | GYM (P&B + acento), FUN | rosa/pastel |
| moda-loja-roupa | FASHION | STREET, SWISS, Y2K | selo de preço gritando (exceto liquidação) |
| calcados | STREET / SHOE | ECOM | fundo poluído |
| estetica-beleza-salao | BEAUTY | LAW-like sóbrio (luxo), CLINIC | antes/depois sem autorização |
| medico-clinica | CLINIC | editorial (palavra quebrada), FIN (glass) | promessa de cura, sangue |
| dentista | CLINIC | FUN (escala absurda), 3D clay | dente "nojento" em close |
| academia-personal | GYM | FUN, MINIMAL (stories de horário) | pastel |
| nutricionista | NUTRI | PSI (educativo), FOOD-CLEAN | junk food |
| psicologo | PSI | MINIMAL, editorial | foto de pessoa chorando |
| imobiliaria-corretor | REAL | LAW (navy), editorial | foto escura/apertada |
| arquitetura-interiores | INT | SWISS, MINIMAL | clip-art |
| advocacia | LAW | SWISS, terracota (fuga do navy) | promessa de resultado, emoji |
| contabilidade | FIN | SWISS, LAW | planilha como imagem |
| pet-shop-veterinaria | PET | FUN, editorial pet | pet triste |
| ecommerce-produto | ECOM | BF (datas), STREET | muitos produtos competindo |
| educacao-curso-escola | EDU | PSI, FIN | texto corrido |
| oficina-auto | AUTO | GYM (P&B + laranja) | carro pequeno |
| construcao-reforma | BUILD | FUN (metáfora), SWISS | stock genérico de aperto de mão |

## Arquétipos (receitas)

Cada receita = composição + paleta + fontes + técnicas. Os nomes batem com o campo `arquetipo` do catálogo.

### FF · Fast-food ousado (oferta)
- **Composição:** produto recortado ocupando 50–70% da peça, inclinado; headline de 2–4 palavras em cima; selo de
  preço/desconto circular; CTA e WhatsApp no rodapé. Formato 1:1 ou 4:5.
- **Paleta (ousada):** `#C8102E` vermelho, `#FFC20E` amarelo, `#1A1A1A` preto, `#FFF4E0` creme. Variação verde: `#0F3D2E` + `#F5F1E8`.
- **Fontes:** Anton ou Bebas Neue (título) + Montserrat Bold (texto). Para "Hot & Spicy": Pacifico + Anton.
- **Técnicas:** recorte com sombra, pincelada de tinta atrás do produto, preço com centavos menores, título em faixas inclinadas.

### STREET-COLLAGE · Cartaz de rua em colagem (aprovado pelo Vinicius)
Referências internas `in-pangeia-01` a `06` (Pangeia Lanches). É o estilo que ele pede quando diz "street".
Serve para hamburgueria, pizzaria, barbearia, streetwear, academia e qualquer marca jovem e provocadora.
- **Composição:** muro/papel como fundo (preto com lambe-lambes rasgados, folha laranja colada ou papel creme dobrado);
  rótulo mono pequeno no topo (`01 / MARCA`); headline condensada gigante, muitas vezes com a cabeça da pessoa cobrindo
  parte das letras; **pessoa real recortada com borda branca grossa de adesivo**, boca escancarada a centímetros do
  lanche ou olhos fechados saboreando; produto enorme em primeiro plano; 1 etiqueta de fita com bordão
  ("ABRE O BOCÃO.", "RESPEITA ESSE QUEIJO."); legenda curta numa tira de papel rasgado; setas e rabiscos à mão.
  Formato 3:4 ou 4:5, série numerada no carrossel.
- **Paleta (street-laranja):** `#0E0E0E` preto, `#FF5A1F` laranja, `#F1EADB` creme papel, acento `#D7262E` vermelho (selo/botão).
  Cor da marca entra como acento: se a marca for dourada, troque o laranja por `#E0A526`, mantendo preto + creme.
- **Fontes:** Bebas Neue ou Anton (headline creme/preta), Archivo Black (fita), Inter (legenda), Space Mono (rótulos e texto técnico).
- **Técnicas:** recorte com borda de adesivo, papel rasgado + fita crepe, retícula de xerox e grão, texto atrás do sujeito,
  splash de molho saindo do produto, muro grafitado como cenário, CTA em fita preta com setas.
- **Evitar:** foto do lanche sozinho em fundo liso, gradiente digital, botão "app" arredondado em peça de capa, mais de 2 frases por slide.
- **Por que a versão "editorial limpo" do app não chegou lá (caso Pangeia, 22/10):** o app entregou lanche isolado em fundo
  escuro liso, título dourado fino e botão arredondado. O que faz o street funcionar são 4 camadas que faltavam:
  (1) **gente** com expressão exagerada, (2) **matéria** (papel, fita, xerox, grão), (3) **mão** (setas, rabiscos, coroa,
  etiqueta escrita) e (4) **sobreposição** (cabeça na frente do título, produto saindo do recorte). Sem pelo menos 3 das 4,
  vira só "post escuro de hambúrguer".
- **Variações estudadas (refs no catálogo):**
  - *Muro de lambe-lambe* (`in-pangeia-02/03/05/06`): fundo preto com cartazes rasgados laranja/brancos ou tijolo grafitado.
  - *Folha colada* (`in-pangeia-01`): uma cor chapada (laranja) como papel colado, bordas de fita, headline preta à esquerda.
  - *Papel creme + recorte* (`in-pangeia-04`, `dr-27486139`): fundo claro dobrado, recorte preto rasgado no centro, texto em mono.
  - *Tarja de fita como caixa de texto* (`dr-27486139`): título dentro de faixas de fita preta/branca, tudo P&B.
  - *Rasgo revelando outra foto* (`dr-26779473`, `dr-26779482`): para antes/depois ou "por dentro do lanche".
  - *Letra de recorte de revista* (`dr-25981439`): headline montada com letras de tamanhos e fontes diferentes, bom para bordão curto.
  - *Duotone/retícula* (`dr-25673668`, `dr-6756664`): foto em 2 cores (preto + amarelo/laranja) para quando a foto é fraca.
  - *Zine com balões* (`dr-26923635`): balões de fala manuscritos, respingos e manchas; ótimo para tom bem-humorado.
  - *Etiqueta/embalagem* (`dr-27604706`): selos, código de barras, QR e katakana como grafismo; vira série de cardápio.
  - *Bootleg tee* (`dr-26215325`): pessoa recortada repetida, fogo e letreiro gótico/cromado; para drop de streetwear.
  - *Pichação como textura* (`pi-303711568643598072`): fundo P&B de tags, adesivos e polaroids; só 2 acentos de cor.
  - *Fita de aviso* (`pi-676102962806379692`): fita zebrada amarela/preta + recortes com borda; serve academia e oficina.
  - *Lambe na placa de rua* (`pi-323837029483142670`): o post é fotografado como cartaz colado num poste/placa real.
  - *Lambe colorido* (`pi-1032239177109346863`): corpo inteiro recortado sobre cartazes rasgados amarelo/magenta.
  - *Barbearia street* (`pi-730709108330244152`): script branca sobre display amarela + polaroids dos cortes.
- **Regras práticas:** borda branca do recorte com 12–20 px em 1080 px; papel e fita levemente tortos (2–6°); no máximo
  3 cores além do preto; 1 bordão por peça; legenda em tira com no máximo 2 linhas; numeração `01 / MARCA` em toda a série
  para o carrossel parecer coleção.
- **Prompt base (Nano Banana, com a peça antiga + 1 ou 2 refs `in-pangeia` como referência):** "Street poster collage
  social media ad, 3:4. Black wall with torn orange and white paper posters, photocopy halftone texture, masking tape,
  hand-drawn arrows and scribbles. A real young man cut out with a thick white sticker border, mouth wide open about to
  bite a huge juicy burger held close to camera. Huge condensed cream headline '<TÍTULO>' behind his head. Small mono
  label '<01 / MARCA>' on top. Orange tape label with '<BORDÃO>'. Caption on a torn paper strip: '<LEGENDA>'.
  Portuguese text spelled exactly as written."

### FFD · Comida em fundo escuro
- **Composição:** fundo preto/texturizado, prato iluminado com luz quente, título script ou condensado no topo, desconto em selo tracejado.
- **Paleta (escura-quente):** `#121010`, `#2A1A12`, `#E8A33D`, `#F5E6C8`, acento `#B5121B`.
- **Fontes:** Pacifico ou Great Vibes + Oswald; corpo Montserrat.
- **Técnicas:** prato visto de cima, ingrediente solto (pimenta, ervas), luz cinematográfica vermelha.

### RETRO-FOOD · Cantina retrô
- **Composição:** lettering gordo dominante; o produto substitui uma letra (pizza no "O") ou fica entre as linhas; padrão xadrez ou raios de sol ao fundo.
- **Paleta (retro):** `#7A1F1F` bordô, `#F3E3C3` creme, `#D9442B` tomate, `#1F3C88` azul cantina.
- **Fontes:** Shrikhand ou Fraunces Black + Oswald.
- **Técnicas:** objeto substitui letra, xadrez de toalha, sílabas empilhadas ("CAR-DÁ-PIO").

### FOOD-CLEAN · Comida editorial
- **Composição:** prato herói com muito respiro, título curto, grid de feed alternando foto / tipografia / depoimento.
- **Paleta (editorial):** `#F6F3EE`, `#1E1E1E`, `#0F403D`, acento `#C8102E`.
- **Fontes:** DM Serif Display + Inter.

### BAKERY · Artesanal terroso
- **Composição:** macro de textura (casca, recheio) + título serif curto; detalhe manuscrito; grid de feed coeso.
- **Paleta (terrosa):** `#3B2418` café, `#C9A27E` caramelo, `#EDE3D6` farinha, `#6B7F3A` oliva, `#E8D5E0` lilás pastel (confeitaria).
- **Fontes:** Playfair Display Italic ou Cormorant Garamond + Lato; toque com Caveat.
- **Técnicas:** pão real tapando uma letra, palavra repetida ("BAKERY BAKERY"), etiqueta escrita à mão.

### BARBER · Barbearia clássica
- **Composição:** foto do barbeiro/cliente em P&B ou sépia, título serif dourado, tabela de preços com selo circular.
- **Paleta (escura-dourada):** `#141210`, `#2E2620`, `#C9A576` dourado, `#F2E8D5`, acento `#F5C518` amarelo.
- **Fontes:** Abril Fatface, Playfair Display Black ou Rye + Oswald.
- **Técnicas:** emblema vintage (tesouras cruzadas), letreiro vitoriano sobre foto do salão, amarelo como único acento no P&B.

### FASHION · Editorial de moda
- **Composição:** look/modelo como herói; título serif enorme cortado pela borda ou passando atrás da modelo; palavras soltas em itálico ("Simple. Clean.").
- **Paleta (editorial/terrosa):** `#EBE6DE` areia, `#C46A4A` terracota, `#2F3A2B` oliva, `#111111`.
- **Fontes:** Bodoni Moda ou Playfair Display + Montserrat Light espaçada.
- **Técnicas:** texto atrás do sujeito, título cortado, série com paleta fixa no grid.

### STREET · Streetwear / tipografia gigante
- **Composição:** uma palavra gigante (nome do produto) ocupando a largura; produto ou modelo recortado na frente das letras; microtextos técnicos nos cantos.
- **Paleta (ousada):** `#1437D6` azul royal + `#FFFFFF`; ou `#6E1423` vinho + `#111111` + `#E8E1D9`.
- **Fontes:** Anton ou Archivo Black + Space Mono.
- **Técnicas:** texto-atrás-do-sujeito, colagem grunge de recortes, HUD de especificações.

### BEAUTY · Beleza delicada
- **Composição:** rosto/pele em close ou modelo recortada à direita; título script/serif à esquerda; lista de serviços ou selo; molduras em arco ou cantos arredondados.
- **Paleta (pastel/nude):** `#F4D9D6` rosa-chá, `#C17889` rosé, `#983360` magenta queimado, `#E9DCCB` nude, `#3D2B1E` cacau.
- **Fontes:** Cormorant Garamond ou Playfair Display Italic + Poppins Light; script de apoio: Great Vibes.
- **Técnicas:** serif itálica sobre o rosto, macro de textura (gota, sérum), foto em arco. Versão luxo: sépia + dourado com serif condensada em caixa alta.

### CLINIC · Saúde confiável
- **Composição:** pessoa real (paciente ou profissional) + pergunta ou benefício em sans + agendamento. Cards arredondados ou de vidro.
- **Paleta (fria-confiável):** `#0B3D91` azul, `#2BB3C0` água, `#EAF4F6`, `#0F2A3D`; variação verde `#2E7D6B`.
- **Fontes:** Montserrat ou Manrope + Inter.
- **Técnicas:** palavra quebrada em linhas ("RECUPE-RAÇÃO"), objeto 3D metafórico (dente com coroa), glassmorphism, escala absurda (escova gigante) para humor leve.

### GYM · Alto contraste
- **Composição:** atleta recortado com luz dura; palavra gigante vazada (contorno) atrás, vertical ou horizontal; headline de atitude; preço/aula experimental em tarja.
- **Paleta (ousada):** `#0B0B0B` + `#C1121F` vermelho; ou `#0B0B0B` + `#B6FF00` verde-limão; ou `#111111` + `#F5B700` amarelo.
- **Fontes:** Anton ou Bebas Neue (itálico) + Montserrat.
- **Técnicas:** texto atrás do sujeito, P&B + 1 cor, uma palavra destacada por cor, horários em lista.

### REAL · Imobiliário
- **Composição:** foto ampla em luz natural; título curto; cards com m², quartos, preço; corretor recortado como rosto da marca.
- **Paleta (neutra-sofisticada):** `#F3EFE8`, `#B5ACA4`, `#2D2A26`, `#1F3B2D` verde-floresta, acento `#E9967A` salmão.
- **Fontes:** Playfair Display + Inter; ou Montserrat SemiBold para versão moderna.
- **Técnicas:** palavra cortada pela borda ("lugar"), serif itálica misturada à sans na mesma frase, linha do tempo, repetição bem-humorada ("Wi-Fi. Wi-Fi.").

### LAW · Advocacia / consultoria
- **Composição:** advogado ou símbolo (estátua, prédio em contra-plongée) + pergunta do cliente em serif grande + OAB discreta.
- **Paleta (sóbria):** `#0E1A2B` navy, `#C5A572` dourado, `#F2EEE8`, `#5A6270`. Fuga do clichê: `#B4532A` terracota + `#F4ECE2`.
- **Fontes:** Playfair Display ou Libre Baskerville + Inter.
- **Técnicas:** nome da profissão gigante atrás do sujeito ("ADVOGADO"), citação entre aspas, numeração de série, P&B.
- **Cuidado:** sem promessa de resultado nem captação agressiva (Provimento 205/2021 da OAB).

### PET · Pet alegre
- **Composição:** pet recortado e expressivo, olhando para a câmera; pergunta ou trocadilho; blobs orgânicos.
- **Paleta (alegre):** `#F18B28` laranja, `#6A4FB3` roxo, `#FFF6EC` creme, `#1E2A5A` marinho, `#F9C6D0` rosa.
- **Fontes:** Baloo 2 ou Fredoka + Nunito.
- **Técnicas:** pergunta-meme ("O seu pet também faz…?"), pet em pose cômica, cor de marca em 100% do feed.

### ECOM / SHOE · Produto herói
- **Composição:** produto único com luz de estúdio dura, em pedestal, flutuando ou com splash; benefício curto; preço/CTA.
- **Paleta (vibrante):** a cor do produto como fundo (lata verde → `#0B6B2E` + raios de luz), ou `#F4C430` sol para natural.
- **Fontes:** Archivo Black ou Montserrat Black + Inter; Space Mono para microtexto.
- **Técnicas:** ingrediente real junto da embalagem, splash líquido, mídia mista (flores ilustradas brotando do tênis), objeto saindo da moldura do post.

### EDU · Educação
- **Composição:** estudante sorrindo recortado, curso/destino em letras gigantes, ícones de benefício, CTA de matrícula.
- **Paleta (vibrante):** `#1A0673` azul-roxo, `#FFD23F` amarelo, `#22593D` verde, `#FFFEF2`.
- **Fontes:** Poppins Black + Poppins.
- **Técnicas:** número gigante como gancho, skyline do destino, criança com expressão de surpresa.

### FIN · Finanças e serviços
- **Composição:** pergunta/benefício + objeto 3D ou mockup do app + número de prova + CTA.
- **Paleta (fria-tech):** `#02052A` + `#6C5CE7` lavanda; ou `#0F3D2E` + `#D4F25B` lima; branco `#F5F9FA`.
- **Fontes:** Space Grotesk ou Manrope + Inter.
- **Técnicas:** um objeto 3D por benefício, "mito vs. verdade", dado de mercado como post.

### NUTRI · Saudável
- **Composição:** prato colorido visto de cima, blob verde, selo circular, título curto.
- **Paleta (natural):** `#2F7D32`, `#A4C639`, `#F1EFEB`, acento `#FF7A00`. Versão moderna: `#1F2A1F` + `#E8FF3A` neon.
- **Fontes:** Poppins Black ou Pacifico + Poppins.
- **Técnicas:** foto + doodle de linha, neon sobre escuro em tema saudável (inesperado).

### PSI · Acolhedor educativo
- **Composição:** dado ou pergunta como título, ilustração/doodle acolhedor, dica prática; carrossel.
- **Paleta (pastel):** `#C9D3F2` lavanda, `#F6E7DA` pêssego, `#30462E` verde-musgo, `#FFFDF5`.
- **Fontes:** Fraunces + Nunito; manuscrito com Caveat.
- **Técnicas:** mascote ilustrado para tema sensível, estatística gigante ("1 em 3").

### FUN · Engraçado / meme
- **Composição:** a piada visual vem primeiro (expressão exagerada, escala absurda, referência pop), frase curta, marca discreta.
- **Paleta (ousada):** `#E63946` + `#FFFFFF` + `#111111`; ou as cores do evento (Copa: `#009C3B` `#FFDF00` `#002776`).
- **Fontes:** Bangers, Archivo Black ou Rubik Mono One + Inter.
- **Técnicas:** balão de HQ/onomatopeia, trocadilho visual ("Eggcellence"), newsjacking (evento do momento), meme de "colab inusitada", mascote rubber-hose anos 30, antes/depois.
- **Por quê:** humor é o que mais gera marcação e compartilhamento; use em segmentos "duros" (dentista, construção) para quebrar o padrão.
- **Fórmulas brasileiras que apareceram no Pinterest:** trocadilho com frase famosa ("Penso, logo peço" com Descartes comendo pizza,
  `pi-1049127675715221024`); "o que o cliente pediu × o que eu entreguei" (`pi-949555902692817745`); personagem caricato +
  marca-texto numa palavra (`pi-630011435418615175`); animal espantado recortado com borda neon (`pi-936608053773570302`);
  objeto-metáfora gigante (pizza dentro do despertador, `pi-1067916130399041091`); tarja de legenda estilo TikTok sobre foto real
  (`pi-1133288693766577226`).

### Estilos de tendência (servem a qualquer segmento)
- **SWISS:** grid rígido, alinhado à esquerda, escala extrema (título enorme, imagem mínima), cores primárias `#E63027` `#1D4ED8` `#F5F0E6`. Fontes: Inter Tight ou Archivo.
- **MINIMAL:** um elemento + vazio + 1 acento (`#D7263D` sobre P&B). Fontes: Inter Tight + Cormorant.
- **BRUTAL:** P&B granulado, blackletter (UnifrakturMaguntia) + grotesca pesada, quadriculado, data gigante; acento `#E8452C`.
- **Y2K:** letra cromada líquida (Monoton, Syne), brilhos e estrelas, katakana; `#FF5FA2` `#3732AB` `#C0C0C0` `#0A0A0A`.
- **COLLAGE:** recortes sobrepostos (históricos ou botânicos), textura de papel, retrato fatiado; `#1D1450` `#F4C430` `#964367`.
- **RETRO:** ilustração vintage, paleta desbotada `#E7DCC5` `#D9653B` `#5E9C94` `#2F3B52`; Fraunces Black ou Abril Fatface + DM Sans.
- **BF (Black Friday):** preto + neon `#FF2E88` ou `#00E5FF`, produto em pedestal, % gigante.

## Técnicas (como fazer)

- **Recorte (sem fundo):** produto/pessoa sem fundo, com sombra de contato suave; corte pela borda deixa o objeto maior que o quadro.
- **Texto atrás do sujeito:** palavra gigante em camada de fundo, sujeito recortado por cima cobrindo 20–40% das letras; funciona melhor em condensada pesada ou com contorno (vazada).
- **Objeto substitui letra:** troque um "O" por pizza, donut, pneu, relógio; o resto da palavra na mesma cor do objeto.
- **Palavra quebrada:** hifenize em linhas ("RECUPE- / RAÇÃO") para criar bloco tipográfico compacto.
- **Colagem:** 3 a 6 recortes de escalas diferentes, 1 textura de papel, 1 cor de fundo chapada; o título entra como mais um recorte.
- **Mídia mista:** foto real + ilustração ou doodle brotando do produto.
- **P&B + 1 acento:** foto em P&B e uma única cor viva (amarelo, vermelho, verde-limão) em título ou tarja.
- **Selo de preço:** círculo ou estrela com o preço; centavos menores; "a partir de" pequeno acima. Preço à vista sempre visível (Lei 10.962/2004).
- **Série no grid:** fixe 2–3 cores e alterne 3 tipos de card (foto, tipografia, depoimento) para o feed parecer planejado.

## Pares de fonte (todos no Google Fonts e em `fontes-google.json`)

| Clima | Título | Texto |
|---|---|---|
| Fast-food / oferta | Anton, Bebas Neue | Montserrat |
| Divertido / HQ | Bangers, Rubik Mono One | Inter |
| Retrô | Shrikhand, Fraunces Black, Abril Fatface | Oswald, DM Sans |
| Elegante / beleza | Cormorant Garamond, Playfair Display Italic | Poppins Light, Lato |
| Moda editorial | Bodoni Moda | Montserrat Light |
| Saúde / tech | Manrope, Space Grotesk | Inter |
| Pet / infantil | Baloo 2, Fredoka | Nunito |
| Jurídico | Libre Baskerville, Playfair Display | Inter |
| Streetwear | Archivo Black, Anton | Space Mono |
| Y2K / experimental | Monoton, Syne, Rubik Glitch | Space Mono |
| Brutalista | UnifrakturMaguntia | Space Mono |

## Manutenção

- Para adicionar referências e regenerar `references/segmentos.md`, siga `criativos-ia/referencias/README.md` e rode
  `node scripts/gerar-referencias.js`.
- Esta skill complementa `criativos (formatos-e-ferramentas)` (direção de arte e specs) e os estilos de `criativos-ia/estilos.json`:
  os nomes de estilo do catálogo usam os mesmos ids sempre que existem.
