# Modelos feitos no Codex (e como foram melhorados)

Pasta de origem: `C:\Users\vinni\Documents\Codex\2026-11-04\produto-estudio-de-criativos-ia\outputs\`. Peças-exemplo melhoradas: `Criativos-por-tema\15-…`, `16-…`, `17-…`, `18-…`.

## Arquitetura · Arco editorial (ECODEC)
- Fontes: `Estudio\modelos\arco-editorial.json`, `janela-editorial.json`, `manchete-em-faixa.json`, `capa-tipografica.json`, `grade-suica.json`; `ECODEC-Arco-editorial\`; ficha `ECODEC-Editorial-Material\Ficha de estilo e Photoshop.md`.
- Geometria 1080×1350: fundo escuro; painel claro x=90 y=92 900×1166 r=48; eixo do arco 5 px; foto em arco x=551 y=282 439×976, raios [219,219,48,0]; texto na coluna x=145.
- **Melhorias**: título→apoio 32 px, apoio→filete 40, filete→CTA 20 (antes 87 e ~130); topo do arco alinhado à altura de caixa-alta da 1ª linha; cor da marca como variável; fio do arco desce 24 px **para dentro** da foto (o erro certo); vazio vai para baixo do bloco.
- Atenção: foto da fachada é do kit ECODEC (estudo, não publicar com outra marca).

## Pizzaria · Baduca
- Fontes: `Baduca-Espacamento-revisado\`, `Baduca-dez-passagens\`, PSDs com camadas "Papel", "Padrão", "Pizza e tratamento recortado", "Sombra junto à crosta", "Sombra projetada", "Título e apoio", "Assinatura", "Ação".
- Essência: papel creme quente com grão, pizza recortada grande sangrando à direita, serifa de cardápio + sans, padrão de quartos de círculo, luz de forno do alto à esquerda, sombra de contato + projetada.
- **Melhorias**: título sem ponto final, seta SVG, CTA de ação ("Peça pelo delivery"), pizza nítida com alfa (**extraída do PSD**: `psd_tools` → `layer.smart_object.data`), padrão em **um** canto em 4:5, formato 1080×1350; uma fatia puxada 8° como erro certo (recorte com `clip-path path(evenodd)` + cópia deslocada).
- Para marca fictícia use só a pizza "ilustrativa"; fotos da galeria são da Baduca real.

## Jornalismo · Diário X (`C:\Users\vinni\Desktop\APPS IA\6 - Diario X\docs\ESTILOS-POSTS-DIARIO-X.md`)
- **Imagem em Cena**: imagem 1080×1350 com foco acima de y=824; degradê inferior a partir de y≈710; cartão x=68 y=824 944×450 r=34 `#FCFAF6`; avatar 68 px; título Manrope 61/64 peso 800; subtítulo 33/40; CTA 28 px peso 800 em cor de acento.
- **Post de Redação**: fundo `#FCFAF7`, margem 85; avatar 88 px; título Inter 76/80 peso 400; subtítulo Inter 34/43 itálico; moldura x=85 y=541 910×556 r=26; crédito; divisor; CTA Inter 37.
- **Melhorias**: título no máximo 2 linhas (senão 56 px; se ganhar linha o resto desce); crédito de "imagem gerada por IA" em 18 px no cartão; acento como variável de marca; seta SVG 22 px traço 3 px; gráfico desenhado como evidência (modo `imagem-inteira`) sempre rotulado como real ou ilustrativo.
- Terceiro estilo de jornalismo possível: **Manchete em faixa** (`manchete-em-faixa.json`).

## Lições (também em `licoes.md` L-30…L-34)
Vazio abaixo do bloco; modelo aprovado passa pelo checklist; espaço entre blocos manda; evidência desenhada leva crédito; estilo de foto não se resolve com vetor.

## Modelos de carrossel (Xavier e Marketing) e o carrossel publicado
- `outputs\Modelos-Carrossel\` (`gerar.py` + `config.json`; modelos Xavier e Marketing); peças e PSDs em `outputs\IA-vs-Designers\`; personagem dele em `outputs\Personagem-Xavier\` (Magnific id 2463138); estudos V4 e John em `outputs\Estilos-Erro-Certo\`.
- **Cuidado**: `IA-vs-Designers\psd\` tem PSDs finais **salvos de novo pelo Vinicius no Photoshop** (cópia em `finais-editados-pelo-vinicius\`). Não rodar `montar_psd2.py` sem copiar antes.
- Ficha do estilo: `estilos/carrossel-cena-camadas.md`.
