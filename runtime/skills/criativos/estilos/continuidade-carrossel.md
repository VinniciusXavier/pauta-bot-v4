---
slug: continuidade-carrossel
nome: Continuidade entre slides
status: provisório
origem: construído e aprovado na conversa de 05–06/11/2026 (rodadas "por estilo" e "por tema")
criado: 06/11/2026
---
# Continuidade entre slides

## Quando serve
Carrossel em que a imagem "continua" no slide seguinte e puxa o dedo.

## Invariantes (o que TEM que viajar)
- canvas 2160×1350 cortado em dois de 1080
- ponto focal inteiro de um lado; só a cauda atravessa
- nenhum texto a menos de ~60 px da emenda
- rodapé fixo em ambos

## Pilha de camadas (baixo → cima; número livre)
1. fundo contínuo
2. objeto/luz atravessando
3. texto de cada slide no seu lado

## Variáveis (muda por marca/tema)
marca, assunto, paleta, imagem, texto; a ESTRUTURA acima fica.

## Tipografia · cor · proporção
conforme o sistema (V4/cinema)

## Luz e desfoque
fio de luz atravessando

## Erro certo
frase que continua no outro slide

## Contraste e riscos
medir no canvas largo, não só por slide

## O que NÃO aparece
objeto dividido 50/50 (corta o foco)

## Armadilhas
- L-25: título do slide 2 batendo no rodapé; lâmpada partida ao meio

## Variações
- (nenhuma registrada ainda; use `scripts/registrar.py variacao continuidade-carrossel "…"`)

## Exemplo
C:/Users/vinni/Documents/Codex/2026-11-04/produto-estudio-de-criativos-ia/outputs/Criativos-por-estilo/15-continuidade-canvas.png
