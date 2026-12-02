---
slug: diariox-imagem-em-cena
nome: Diário X · Imagem em Cena
status: aprovado
origem: construído e aprovado na conversa de 05–06/11/2026 (rodadas "por estilo" e "por tema")
criado: 06/11/2026
---
# Diário X · Imagem em Cena

## Quando serve
A imagem já ajuda a contar a notícia (explicação, demonstração, cena).

## Invariantes (o que TEM que viajar)
- imagem 1080×1350, foco acima de y=824
- degradê inferior a partir de y≈710 na cor escura da cena + desfoque progressivo
- cartão x=68 y=824 944×450 r=34 `#FCFAF6`
- avatar + nome + editoria; título Manrope 61/64 peso 800 (máx. 2 linhas); subtítulo 33/40; CTA 28 px na cor de acento com seta SVG
- crédito "Imagem gerada por IA" em 18 px no cartão

## Pilha de camadas (baixo → cima; número livre)
1. imagem
2. degradê + desfoque
3. cartão
4. perfil
5. título/subtítulo/CTA
6. cacos (detalhe)

## Variáveis (muda por marca/tema)
marca, assunto, paleta, imagem, texto; a ESTRUTURA acima fica.

## Tipografia · cor · proporção
Manrope (uma família); acento variável (#1F4E8C)

## Luz e desfoque
a da imagem

## Erro certo
dois cacos de vidro cruzam a borda do cartão (x>820, sem cobrir título)

## Contraste e riscos
texto escuro sobre cartão claro

## O que NÃO aparece
sem segunda família, sem efeito sobre o cartão

## Armadilhas
- título de 3 linhas bate no subtítulo: 56 px ou encurtar

## Variações
- (nenhuma registrada ainda; use `scripts/registrar.py variacao diariox-imagem-em-cena "…"`)

## Exemplo
C:/Users/vinni/Documents/Codex/2026-11-04/produto-estudio-de-criativos-ia/outputs/Criativos-por-tema/17-diariox-imagem-em-cena-ciencia.png
