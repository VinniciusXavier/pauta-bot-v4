# LP Natlaser no Greatpages

Cada arquivo vai em **um elemento HTML** do Greatpages, na ordem:

| Arquivo | Seção | Observação |
|---|---|---|
| 01-hero.html | Hero com carrossel de capas | troca a cada 5s e pelas miniaturas |
| 02-frentes.html | Frentes de atuação | clique troca o card; sozinho a cada 6s |
| 03-marcas.html | Grade de logos | Claro e Unimed em SVG no código; o resto, do Imgur |
| 04-faixa.html | Faixa laranja rolando | |
| 05-por-que.html | Por que a Natlaser | entra em cascata ao rolar; no mobile o selo 19 fica embaixo do título |
| 06-projetos.html | Carrossel com filtros | setas e contador no desktop; arrastar no celular |
| 07-formulario.html | Só o card do formulário | o fundo laranja da seção é nativo do Greatpages; o form nativo vai por cima do espaço vazio |
| 08-rodape.html | Rodapé | Instagram e Facebook já com os links da Natlaser |

## Como funciona
- **Tudo responde ao tamanho do elemento HTML**, não à tela. O que aparece no editor é o que aparece no preview e na página publicada.
- **Desktop = o Figma em escala:** toda medida é proporcional à largura do elemento (base 1920 do Figma; acima de 1920 trava). O hero é um quadro de proporção fixa (1920×820), então a foto enquadra sempre igual.
- **Mobile** (elemento abaixo de 768px de largura): segue o layout de 390 do Figma, escalando com a largura.
- Para o bloco ocupar a tela inteira, deixe o elemento HTML em **largura total** no Greatpages.
- Fundo da página: **branco** (frentes, marcas e projetos são transparentes).
- Imagens: links do seu álbum do Imgur. Logos e ícones são SVG no próprio código.

## Tamanho de cada elemento HTML
A altura é **proporcional à largura**: altura = largura × fator.

| Elemento | Desktop 1200 | Fator desktop | Mobile 360 | Mobile 375 | Mobile 390 | Fator mobile |
|---|---|---|---|---|---|---|
| 01-hero | **513** | 0,4271 | 888 | 925 | 962 | 2,4665 |
| 02-frentes | **791** | 0,6587 | 1126 | 1173 | 1220 | 3,1270 |
| 03-marcas | **495** | 0,4123 | 997 | 1038 | 1080 | 2,7692 |
| 04-faixa | **70** | 0,0583 | 66 | 69 | 72 | 0,1846 |
| 05-por-que | **575** | 0,4792 | 720 | 750 | 780 | 2,0000 |
| 06-projetos | **699** | 0,5821 | 660 | 687 | 715 | 1,8323 |
| 07-formulario (card) | **livre** | — | **livre** | — | — | — |
| 08-rodape | **307** | 0,2559 | 665 | 693 | 721 | 1,8480 |

## Formulário (07)
- O card **preenche o elemento inteiro** (largura e altura): estique o elemento como quiser e o card acompanha.
- Desktop: fotos à esquerda (45% da largura); o espaço do form ocupa todo o resto à direita, abaixo do texto.
- Mobile: fotos em cima (26% da altura); o espaço do form ocupa o resto.
- Sugestão: desktop **1075 × 744** (espaço do form em x 528, y 179, 507 × 520). Mobile **350 × 1347** (espaço em x 20, y 605, 310 × 710).
- Para dar mais espaço ao form, aumente a altura do elemento. O espaço cresce junto, sem mexer no código.

## Botões
Todos os botões de chamada (hero, frentes, "Por que", rodapé e o link "Contato") levam até o formulário: no desktop para `#e_3663498_5_179336174537651843`, no mobile para `#e_3663498_6_179336352471400936`. Para trocar, edite `window.nlForm` no script do topo de qualquer HTML (é o mesmo em todos).

## Uploader do Imgur (para usar sempre)
`tools/imgur_upload.py` sobe uma pasta inteira e já troca os `COLE-O-LINK-IMGUR-NOME` nos HTMLs.
1. Crie um Client ID grátis: https://api.imgur.com/oauth2/addclient (opção "Anonymous usage without user authorization").
2. Salve o ID num arquivo `C:\Users\vinni\.imgur_client_id`.
3. `python imgur_upload.py PASTA --html arquivo1.html arquivo2.html`
Ele guarda os links em `PASTA/imgur-links.json` e não sobe de novo o que já foi.
