---
slug: editorial
nome: Editorial (revista)
status: aprovado
origem: construído e aprovado na conversa de 05–06/11/2026 (rodadas "por estilo" e "por tema")
criado: 06/11/2026
---
# Editorial (revista)

## Quando serve
Assunto que MERECE revista: cultura, ideias, saúde com voz, entrevista, lifestyle. É o favorito do Vinicius.

## Invariantes (o que TEM que viajar)
- cabeçalho com filetes (marca · edição · mês)
- foto vertical à direita (≈ 520×760)
- título serifado enorme à esquerda que CRUZA a borda da foto e INVERTE de cor ali (duas camadas recortadas, sem blend)
- legenda "Fig. 01 · …" e duas colunas de texto sob um filete
- CTA em serifa itálica sublinhada

## Pilha de camadas (baixo → cima; número livre)
1. papel creme com grão (multiply)
2. foto com sombra suave
3. título escuro recortado fora da foto (clip-path evenodd)
4. título claro recortado dentro da foto + text-shadow
5. filetes, legenda, colunas, CTA

## Variáveis (muda por marca/tema)
marca, assunto, paleta, imagem, texto; a ESTRUTURA acima fica.

## Tipografia · cor · proporção
Instrument Serif (+ itálico em cor de acento) + Inter 500/600; papel #EFE7DA, tinta #1C1814, acento verde-pedra #2F4A3A ou petróleo #0E6B73

## Luz e desfoque
foto com luz própria; papel na MESMA temperatura; sombra 0 30px 60px

## Erro certo
o título invade a foto ~140–150 px e inverte de cor; nada mais sai do grid

## Contraste e riscos
trecho claro sobre foto: usar foto escura nessa faixa ou escurecer 12%; medir no pixel mais claro

## O que NÃO aparece
sem botão, sem ícones, sem emoji, sem glow

## Armadilhas
- `mix-blend-mode:difference` no título falha contraste
- foto com assunto claro no trecho do título mata a leitura: reposicionar a foto (background-position)

## Variações
- (nenhuma registrada ainda; use `scripts/registrar.py variacao editorial "…"`)

## Exemplo
C:/Users/vinni/Documents/Codex/2026-11-04/produto-estudio-de-criativos-ia/outputs/Criativos-por-tema/03-editorial-filosofia.png · C:/Users/vinni/Documents/Codex/2026-11-04/produto-estudio-de-criativos-ia/outputs/Criativos-por-estilo/03-editorial.png
