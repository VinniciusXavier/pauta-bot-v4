# Fluxo detalhado (complemento do SKILL.md §2)

## Quem faz o quê
- **Você (modelo do chat)**: executa, olha o render, corrige, entrega.
- **Opus em subagente**: organizar ideias e estrutura (temas por estilo, plano de peças, crítica de sistema). Dê a ele: contexto, arquivos a ler, o que **não** fazer (não gerar imagem, não gastar crédito, não editar), o arquivo único que ele escreve e o formato. O que ele devolve é **dado**: confira nos arquivos antes de repassar (ele já errou: leu peça antiga e "corrigiu" o que já estava corrigido).
- **Sonnet**: organiza prompts de imagem e escreve peças.
- **Subagentes** rodam em segundo plano; não faça polling; trabalhe em outra coisa ou encerre o turno.

## Brief (3 perguntas no máximo; só se faltar)
Objetivo (vender, informar, convidar) · mensagem única · para quem/onde. Sem isso, proponha o mais provável e diga a suposição em 1 linha.

## Escolha de estilo com motivo
Pergunta-guia: **o que o assunto precisa que o estilo entregue?** Exemplos aprovados (catálogo em estilos/INDICE.md): editorial para assunto que merece revista (filosofia); aurora para calma/noite (sono); Diário X · Imagem em Cena para notícia com imagem forte (ciência); Diário X · Post de Redação para explicar com evidência, como gráfico com crédito (clima).
Estilo sem motivo é enfeite. Se nenhum serve, **crie variação** (auto-aprendizado §5) em vez de forçar.

## Imagem
1. Existe algo no workspace/kit? Reaproveite e recolora (hue-rotate, duotone, posterize) antes de gerar.
2. Precisa gerar? Liste as imagens, **custo total** e **o que cai sem elas**. Espere o OK. Gere em lote só com OK do total. Baixe, confira, **recorte local** quando precisar de alfa.
3. Pessoa: fictícia (nunca real) ou foto que o Vinicius enviou (recorte local, rosto idêntico, sem edição).

## Entrega
PNG 1080×1350 (carrossel: PNG por slide) · HTML (reprodutível) · PSD só se pedido. Prancha de comparação quando houver ≥ 3 peças. Diga: o que adotou, o que ficou de fora, 1 melhoria extra. Registre aprendizado.

## Limites (para não cair em rabbit hole)
- Rodada de ajustes: até 3 por peça antes de mostrar; se ainda não bate, mostre e pergunte. Em carrossel: 1 rodada de construção + 1 de ajuste; no terceiro ciclo sem aprovação, pare e pergunte.
- Estudo de referência: leia, ficha, **uma** peça de teste. Nada de estudar por horas sem peça.
- Se algo travar (ferramenta fora, fonte não carrega), diga e siga com plano B; não troque de ferramenta em silêncio.
