---
name: figma-para-greatpages
description: Transforma uma LP do Figma em blocos HTML para o Greatpages (um elemento HTML por seção) que ocupam a tela inteira, escalam como o Figma (desktop 1920 e mobile 390), funcionam igual no editor, no preview e na página publicada, com imagens no imgbb, SVGs no código, espaço para o formulário nativo e tabela de tamanhos de cada elemento. Use quando o Vinicius mandar um Figma (ou pedir "LP no Greatpages", "HTML pro Greatpages", "seções em HTML", "figma para greatpages"), mesmo que não cite a skill. Versão 2.1 (02/11/2026), feita a partir da LP Natlaser.
---

# Figma → Greatpages (v2.1)

Entrega final: **um HTML por seção**, cada um colado num elemento HTML do Greatpages, **mais um LEIA-ME** com o tamanho de cada elemento, a posição do formulário nativo e o destino dos botões.

Exemplo completo que funciona: `assets/exemplo-natlaser/gp-template.html`, com o build `scripts/build_gp.py`. **Comece copiando os dois.** O exemplo já tem a base (CSS + JS), 8 seções, carrosséis, seletor, faixa, cascata, card do formulário e rodapé.

**Pronto** (checklist de LP do Vinicius) = HTML de todas as seções colado e **publicado** no Greatpages, desktop e mobile conferidos no preview real, sem faixa branca no fim e certo com o zoom do body, LEIA-ME entregue. Depois disso falta só a validação do cliente. Figma finalizado não é LP entregue.
Esta skill substitui as antigas `figma-lp-greatpages` e `figma-imgbb-upload`: em conflito, vale esta. **Hospedagem de imagens padrão: imgbb** (Imgur só se o Vinicius pedir).

## Antes de começar: perguntar só o que muda o código
1. **Destino dos botões**: os IDs do formulário no desktop e no mobile (ex.: `#e_3663498_5_...` e `#e_3663498_6_...`).
2. **Formulário**: ele é sempre nativo do Greatpages. Não gerar formulário. Confirmar se o fundo da seção do form é nativo (o HTML vira só o card).
3. **Imagens**: subir no imgbb com `scripts/imgbb_upload.py` (chave em `IMGBB_API_KEY`; se faltar, peça para ele definir com `setx IMGBB_API_KEY "chave"`, nunca escreva a chave em arquivo da skill). Gere a pasta `upload/` com nomes `nl-*` e rode o script.
4. Cor do texto escuro, links das redes e estilo dos botões (o padrão aprovado é retangular, laranja, com círculo branco e seta).

Limite: uma rodada de construção e uma de ajustes. Depois disso, a lista de pendências.

## Arquitetura (o que funciona e por quê)

### 1. Escala do Figma medida pelo JS (não pelo CSS)
- Toda medida do desktop vem em unidades do Figma 1920: `calc(N*var(--u))`. No template se escreve `{{u:N}}`, com piso de 50%, ou `{{f:N:MIN}}` para fonte com mínimo em px.
- **`--u` é definido pelo JS** (`nlMede`) a partir de `clientWidth` do bloco: `--u = min(w,1920)/1920 px`. O fallback em `cqw` existe só para quando o JS não roda.
- **Por quê**: o preview do Greatpages mostra a página com zoom dentro de uma moldura (iframe), e `cqw` erra a conta nesse cenário. Isso fez a foto do hero ficar com 60% da largura e o card ir parar fora dela.
- **Mobile** (bloco < 768px): segue o Figma 390. No template, as regras ficam em `@media (max-width:767px)`. O build converte cada `Npx` em `calc(N*var(--um))` (escala junto com o celular) e gera duas cópias: `.nl-lp.nl-m` (o JS liga a classe) e `.nl-lp:not(.nl-ok)` (reserva sem JS).
- **Container query não estiliza o próprio container.** Variáveis específicas de um bloco (ex.: `--u` do card do form = largura/1720) vão numa regra comum, nunca dentro do `@container`.

### 2. Ocupar a tela inteira (`nlEstica`)
- O Greatpages coloca o elemento numa caixa de ~1200px. O JS estica cada `.nl-lp` até a largura da tela: `width = clientWidth` da página e `margin-left = -left`. Depois mede (`nlMede`).
- Libera `overflow` dos ancestrais que cortam (até o body), e ajusta a **altura dos ancestrais até a seção** (para quando o pai contém outro `.nl-lp`). Usar `Math.floor` na altura, porque `ceil` deixa 1px de fresta branca entre os blocos.
- **A altura para na seção do Greatpages (`nlTopo`)**: nunca mexer na altura do `#site`, da `.gp-page` ou do body. Numa página com um bloco só (ex.: obrigado), o laço subia até o `#site` e cravava a altura da página inteira.
- **Sempre incluir no CSS base**: `#site,.gp-page{height:auto!important;min-height:0!important}`. O Greatpages também deixa height fixa inline nos dois (ex.: 651px). Como o body tem `overflow:scroll`, a página vira uma caixa de rolagem curta: sobra uma faixa branca embaixo e o formulário parece cortado.
- **Zoom do body**: o Greatpages aplica `zoom` no body. Medidas lidas com `getBoundingClientRect` vêm com zoom, e o CSS que a gente escreve não. Toda medida lida na tela é dividida pelo zoom efetivo (`nlZoom`: `rect.width / offsetWidth`) antes de virar estilo. Para medir largura de card ou elemento, use `offsetWidth`/`clientWidth` (mesma escala do CSS), nunca `getBoundingClientRect().width` misturado com `clientWidth`.
- **Não esticar no editor**: detectar pelo endereço (`/mktlab|\/edit|editor|builder/` e não `/preview`). **Nunca use "está dentro de iframe"**, porque o preview também é iframe e lá precisa esticar.
- Blocos com `data-fixo` não esticam (ex.: o card do formulário).
- Rodar em: chamada direta, `DOMContentLoaded`, `load`, `resize`, `ResizeObserver` e timers (300/1000/2500ms). O `ResizeObserver` e o `requestAnimationFrame` não disparam em aba oculta, então não dependa só deles.
- Esticar só o fundo (foto desfocada nas laterais) **foi reprovado**: o bloco inteiro tem que esticar, com o conteúdo junto.

### 3. Seções
- **Hero**: quadro de proporção fixa (`height: calc(820*var(--u))`), com foto `object-fit:cover` e tudo posicionado em absoluto, em unidades do Figma. Assim o enquadramento do produto nunca muda. No mobile, a foto vai no topo (430) e o painel escuro com o texto vai embaixo.
- **Mesma largura**: todas as seções usam `.nl-wrap` (conteúdo 1720 + margem 100 de 1920). Use `padding-left`/`padding-right` nele, **nunca o atalho `padding`**: cada HTML repete o CSS base, e o `padding:0 X` de um arquivo posterior zera o padding vertical das seções anteriores.
- **Formulário**: o HTML é **só o card** (fotos + título + espaço vazio), com `data-fixo` e `height:100%`. Ele preenche o elemento inteiro, e o espaço do form (`.nl-form__slot`, `flex:1`) ocupa o resto. O fundo da seção é nativo do Greatpages. Mover ou escalar o form nativo por JS **foi reprovado** (ficava torto no preview).
- **Botões**: todos os de chamada usam `data-ir="form"`. O `nlIr` escolhe o ID do desktop ou do mobile (`window.nlForm`).
- Animações: cascata com IntersectionObserver (`.nl-js` só quando há IO), carrosséis com `scroll-snap`, marquee em `translate`. Use `translate`/`scale` (propriedades individuais) para não brigar com `transform`. Respeite `prefers-reduced-motion`.

### 4. Imagens e SVG
- **Fotos**: `scripts/imgbb_upload.py PASTA --html arq.html` sobe cada imagem no imgbb e troca os `COLE-O-LINK-IMGUR-*` (nome mantido por compatibilidade com o build) pelo link direto; guarda `imgbb-links.json` e não repete upload. Use `.jpg` para fotos e `.png` para logos (transparência).
- **SVGs no código**: use os `svgAssets` do `download_assets` do Figma, não o `export` (o export traz os frames de fundo). Prefixe os ids (`clipPath`). Arredonde números **só dentro de `d=""`**, nunca em atributos como `opacity`; e nunca use `rstrip('0')` em inteiro. O build troca `fill="white"` por `currentColor` só nas logos da marca, **nunca nas logos de clientes** (o miolo branco da Claro e da Unimed ficou escuro).
- Wordmark repetido: extraia só os paths da marca, use `currentColor` e deixe o rótulo como texto HTML (editável).
- Alternativa só se ele pedir Imgur: `scripts/imgur_upload.py` (Client ID em `~/.imgur_client_id`) e `scripts/match_imgur.py`.

## Fluxo
1. Figma: `get_metadata` do frame e `get_design_context` de cada seção, incluindo as variantes dos componentes (abas, slides). Anote as alturas do frame.
2. Copie o exemplo, troque o conteúdo seção por seção e mantenha a base (CSS + JS) intacta.
3. `python build_gp.py` gera `greatpages/NN-secao.html`, `_previa.html` e `_simulacao-greatpages.html`.
4. **Teste** (abaixo).
5. Monte o LEIA-ME e o zip, e entregue com SendUserFile.

## Teste obrigatório
- Servidor local (`python -m http.server`) e o navegador do app.
- `_simulacao-greatpages.html` imita o Greatpages: seções com altura fixa, elementos absolutos numa caixa de 1200 e um form falso.
- Medir por JS (screenshots atrasam ou falham com o painel oculto): largura de cada `.nl-lp` igual à da tela, nenhuma fresta entre blocos, `scrollWidth == clientWidth`, posição relativa do card do hero igual em zoom 1 e em `document.body.style.zoom = .6` (imitando o preview).
- Larguras: 1920, 1366, 1200, 1000, 390, 360. No mobile, conferir se a classe `nl-m` foi ligada.
- **Simulação com zoom**: repita o teste com `<div id="site" class="gp-page" style="height:651px">` envolvendo tudo e `body{height:100%;overflow:scroll;zoom:.9}`. Confira: bloco com `left 0` e largura igual à tela, altura da seção = altura do bloco ÷ zoom, e rolando até o fim o último bloco encosta na base da janela (sem faixa branca).
- **Preview real**: o link do builder (`builder.mktlab.app/pages/ID/preview`) é um iframe de `view.greatpages.com.br/pages/ID/preview`. Abra esse endereço direto para inspecionar. Antes de corrigir qualquer coisa, **confira se todos os elementos têm a mesma versão** (o cabeçalho tem `versão AAAA-MM-DD`, e dá para procurar funções do JS). Versões misturadas foram a causa do maior bug desta LP.

## LEIA-ME (entregar sempre)
- Ordem dos arquivos, o que cada um faz, e **"troque todos juntos"**.
- **Tabela de tamanhos**: altura de cada elemento na caixa de 1200 e no mobile (360/375/390), com o fator (altura = largura × fator). Meça com a simulação.
- Posição do form nativo dentro do card: x, y, largura e altura, para o tamanho sugerido.
- IDs dos botões e onde trocar (`window.nlForm`).
- Avisar que o editor mostra a caixa de 1200 e que o esticar só aparece no preview e na página publicada.

## Armadilhas vividas (não repetir)
- `vw` virando `cqw` no build quebrou o `100vw` do fundo: o build agora só troca `@media` por `@container`.
- `padding` em atalho no `.nl-wrap` zerou espaçamentos entre arquivos (ver item 3).
- Fresta de 1px entre blocos: altura com `floor`.
- Eyebrow que estava no Figma com opacidade 0 apareceu no HTML. Camadas com opacidade 0 são estados de animação: confirme antes de incluir.
- Números da lista ("01") quebrando em duas linhas: `white-space:nowrap` e `min-width`, nunca `width` fixo pequeno.
- Item de lista com borda arredondada: perguntar o padrão (aqui era reta).
- O Greatpages pinta link de rosa: forçar cor com `!important` em `:link/:visited/:hover`.
- Mobile do Figma feito por outra sessão: os dados dela (alturas, ordem, tamanhos de fonte) entram nas regras `@media (max-width:767px)` do template.
- Faixa branca no fim da página (com o form "cortado"): height fixa inline no `#site`/`.gp-page`, posta pelo Greatpages e pelo nosso `nlEstica` antigo. Resolvido com o CSS `#site,.gp-page{height:auto!important;min-height:0!important}` mais o `nlTopo` (02/11/2026, obrigado da Natlaser).
- Rodapé ou seção full-bleed sem chegar à borda direita em janela estreita: largura calculada pela janela sem descontar o zoom do body. Resolvido com o `nlZoom`.
- Versões misturadas do script base entre os HTMLs: o primeiro `nlMede`/`nlEstica` carregado vale para todos (guarda `if (!window.nlMede)`). Ao corrigir a base, troque **todos** os HTMLs da página.
