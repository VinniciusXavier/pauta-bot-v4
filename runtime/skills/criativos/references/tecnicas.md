# Técnicas (HTML + Playwright por padrão; PhotoCraft quando a entrega é PSD)

Escolha o renderizador: **HTML/Playwright** para explorar, medir e iterar rápido (blend, blur, vidro, SVG, canvas). **PhotoCraft** (skill `criativos (modo photocraft)`) quando precisa de PSD editável em camadas; lá, limite conhecido: **um Outer Glow por camada** (use Inner Glow ou camada extra para o segundo brilho). O motor aceitar o comando não significa que o design está bom: sempre olhe o render.

## 1. Pipeline de render e conferência
- `node scripts/shot.mjs peça.html saida.png [1080 1350]`: renderiza com o Edge instalado (playwright-core), espera as fontes e avisa texto fora da tela e erros.
- `node scripts/contraste.mjs peça.html`: oculta o texto, amostra os pixels atrás de cada palavra e compara com a cor do texto (≥ 4,5:1 corpo, ≥ 3:1 título grande). **Falsos alertas**: texto girado (caixa retangular pega o fundo), texto duplicado com `clip-path`, texto com gradiente transparente. Nesses, confira a olho.
- `bash scripts/rend.sh <pasta> nome1 nome2…`: renderiza várias, mede e monta `_lote.png`.
- Configuração: os scripts procuram `playwright-core` em `$PLAYWRIGHT_CORE` (caminho do `index.mjs`) ou no caminho padrão do workspace; ajuste a constante `PW` no topo se mudar. Edge em `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`.
- Prévia em **360 px** para checar se lê no feed. Ver a imagem sempre, não só os números.

## 2. Receitas que funcionam
- **Duotone real**: SVG `feColorMatrix` (luminância) + `feComponentTransfer` com `type="table"` de duas cores. Sepia + hue-rotate **não** dá vermelho (sai laranja).
- **Halftone**: gerar no próprio PNG com `scripts/halftone.py` (pontos a 45°, proporcionais à luz, alfa preservado). CSS `radial-gradient` sobre o elemento cria retângulo de pontos fora do recorte.
- **Posterizar** (retrô): `feColorMatrix` para cinza + `feComponentTransfer type="discrete"` com 4 valores/canal = 4 tons da paleta.
- **Vidro**: `backdrop-filter: blur(26px) saturate(1.5)` + gradiente tingido + ruído SVG em `overlay` + reflexo diagonal; **o texto fica fora do vidro** quando o fundo é claro.
- **Aurora**: manchas `border-radius:50%` com `filter: blur(110–130px)` em `mix-blend-mode: screen` + véu escuro atrás do texto + grão.
- **Desfoque progressivo**: `backdrop-filter` + `mask-image: linear-gradient(#0000,#000)` (a máscara com gradiente funciona; com **arquivo de imagem** em `file://` não).
- **Título que cruza a foto e inverte de cor**: duas cópias do `h1`: a escura com `clip-path: path(evenodd, …)` excluindo o retângulo da foto e a clara recortada só nele. Não use `mix-blend-mode: difference` (cor imprevisível, falha contraste).
- **Texto recortado em imagem** (`background-clip:text`): se usar `background:… !important`, declare também `background-clip:text !important`, senão o shorthand zera o clip.
- **Pixel art**: canvas 135×169 escalado 8× com `image-rendering: pixelated`, paleta fixa (16), dithering de Bayer, sprites em arrays de strings; bloom = cópia borrada com `mix-blend-mode: screen`; **o pixel nunca é suavizado**.
- **Letra desenhada (grafite/throw-up)**: esqueleto de traço em SVG `<path>` com `stroke-linecap:round`, engordado em camadas (contorno largo → cor → brilho tracejado), sombra com `drop-shadow(…0 …)`, tremor com `feDisplacementMap` de baixa frequência, escorrido em linha + círculo, overspray = cópia borrada deslocada por ruído.
- **Borda rasgada**: `clip-path: polygon()` gerado em JS com jitter; papel branco por baixo com polígono maior; sombra `drop-shadow` no contêiner (não no elemento recortado, o `clip-path` corta a sombra).
- **Adesivo**: `drop-shadow` branco em 4 direções + sombra curta; para continuar a sombra depois de `clip-path`, ponha o filtro em um **wrapper**.
- **Carrossel contínuo**: um canvas de 2160×1350 cortado em dois de 1080; ponto focal inteiro de um lado, só a "cauda" atravessa; nada a menos de ~60 px da emenda.
- **Grão**: `feTurbulence` em data-URI, `mix-blend-mode: overlay`/`multiply`/`screen` (overlay some em fundo preto: use também uma camada `screen` colorida).
- **Setas**: SVG `<path d="M5 12h14M13 6l6 6-6 6"/>`, traço 2,4–3 px, ponta aberta.

## 3. Recorte e imagem
- **Recorte local** (sem serviço externo): `scripts/recortar.py` — modo `cor` (fundo liso de estúdio: distância à cor das bordas + maior componente + preencher buracos) e modo `grabcut` (fundo colorido: sementes por cor, retângulo e núcleo do corpo). Remover logo/branco do fundo marcando-o como fundo; erodir 1 px contra halo.
- **Extrair recortes de uma folha** (flat lay, papéis): ajustar um plano ao fundo (quadrático) e limiarizar a diferença; componentes conexos viram PNGs com alfa.
- **Smart object de PSD**: `psd_tools` → `layer.smart_object.data` devolve o PNG/JPG embutido (útil para pegar o recorte transparente de um modelo seu).
- Imagem generativa: skill `criativos (modo photocraft)`/Magnific (`imagen-nano-banana-2-1`, 4:5, 2k ≈ 65 créditos). **Custo antes, OK dele**. Prompt: assunto, luz, lente, fundo (liso quando for recortar), "fictional person, not a real person".
- Caminhos de imagem **relativos** (`imagens/…`), nunca `file:///` absoluto.

## 4. Armadilhas já pagas
- `mask-image: url(arquivo)` com `file://` é bloqueado (CORS): gere o efeito no PNG.
- `clip-path` corta `filter: drop-shadow` do mesmo elemento: use wrapper.
- Texto em linha única estourando a coluna: defina `width` do `h1` e confira quebras.
- Fonte condensada (Anton, Big Shoulders) corta a cedilha com `line-height < .9`: dê espaço abaixo.
- Texto de apoio de 2 linhas empurra o CTA: o espaço entre blocos manda, a posição absoluta não.

## 5. Do carrossel "IA x Designers" (pacote da sessão fork, 06/11)
- **Camadas isoladas para PSD**: esconder tudo menos o filho `k` do body (`body > :nth-child(k)`), fundo transparente, `omitBackground` no screenshot; o texto some das camadas de pixel e é recriado como camada de texto.
- **PSD com texto editável** via `photocraft-cli run --new … --cmd file.placeEmbedded / type.create / type.setStyle / layer.layerStyle.*`: medir cada linha no DOM (baseline, alinhamento, tracking, leading; ignorar espaços); cores em hex. O PhotoCraft só usa fontes **instaladas** no Windows (fonte ausente é gravada pelo nome, com aviso).
- **Ícones 3D reais**: three.js, tile arredondado extrudado com bisel, material cromado nas laterais, textura da logo na frente, ambiente procedural, PNG transparente; poses em graus. Contorno montado por pontos (sem ponto duplicado) para não criar faceta quebrada. `filter` no elemento 3D do CSS achata a espessura (só vale em invólucro com `perspective`).
- **Vidro**: `backdrop-filter` em vários níveis; máscaras por `mask-image` precisam de **data-URI** (file:// é bloqueado por CORS).
- **Modelos de carrossel**: `gerar.py <modelo>` preenche slides com `{{variáveis}}` a partir de `config.json` (textos, cores via `--acc*`, imagens, logo) e renderiza PNGs + prancha (`outputs\Modelos-Carrossel\`: Xavier e Marketing).
- **Fontes do Google sem rede direta**: abrir pelo Edge (Playwright request) com UA antigo para receber WOFF e converter para TTF (`psd/woff_para_ttf.py`).
- **Validação**: `info`/`convert` do PhotoCraft falham com RAM baixa ("limit is 0 bytes"): validar contando `TySh` no binário e pelo composto salvo no build.
- **Ler o que ele mudou**: comparar o PSD final editado por ele com o gerado (`scripts/ler_criativo.py`) mostra camadas novas, textos trocados e fontes.
