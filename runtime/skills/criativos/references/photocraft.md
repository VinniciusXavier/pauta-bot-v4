<!-- Antiga skill designer-photocraft, fundida em 24/11/2026 (modo photocraft) -->
# Designer PhotoCraft · só execução

Aqui **se monta**; não se decide ideia, estilo nem formato. Isso chega pronto de `criativos` (rota escolhida, copy, paleta, fontes, tamanho, imagens do Magnific já geradas). Se vier um pedido sem isso, pare e use `criativos` primeiro.

## Arquivos (leia só o que precisar)
| Arquivo | Quando |
|---|---|
| [pegadinhas-photocraft.md](pegadinhas-photocraft.md) | **Antes de rodar qualquer comando** |
| [tecnicas-photoshop-photocraft.md](tecnicas-photoshop-photocraft.md) | **Escolher a técnica** (várias maneiras por tarefa, com comando e status testado) |
| [photocraft-comandos.md](photocraft-comandos.md) | Ao escolher comandos e receitas verificadas |
| [psd-direto.md](psd-direto.md) | **Sempre que a entrega for PSD**: contrato de editabilidade e ajuste de texto |
| [../scripts/novo-template.ps1](../scripts/novo-template.ps1) | Documento base com pastas padrão (`4x5`, `9x16`, `1x1`, `16x9`) |

Pensamento criativo, IA generativa e specs de plataforma moram em `criativos/references/` (`pensamento-criativo`, `ia-generativa`, `formatos-plataformas`).

## Via de execução
- **MCP `photocraft`** (testado em 24/11/2026): `doc_new` → `command_run`/`command_batch` → `render_preview` → `doc_export`. Escreve em caminho relativo à pasta de trabalho da sessão.
- **CLI `photocraft-cli`**: fica como alternativa, principalmente para receitas em lote (ver pegadinhas).
- Comando não listado aqui: `command_list` (ou `photocraft-cli commands --json`). **Não invente id.**

## Ciclo de montagem
1. Confirme o que chegou: tamanho, copy final, paleta, fontes, ativos. Falta algo → volte ao `criativos`; fato (preço, número, contato) nunca se inventa.
2. **Prévia em meia resolução** (`render_preview`) antes da final.
3. **Um bloco por vez** (fundo → herói → prova → texto → grading), olhando a imagem a cada bloco.
4. **Texto sempre vivo** (`type.create` + `type.setStyle`); headline, preço, CTA e logo nunca vêm da IA.
5. **Não destrutivo**: Smart Objects, camadas de ajuste, máscaras, Smart Filters.
6. Salve o editável (`.pcraft`/`.psd`) **antes** do JPG/PNG; o JPG achata.
7. **Nota 1–10** em Mensagem (1 s), Hierarquia/legibilidade, Execução (recorte, luz, sombra), Plataforma, Marca e Miniatura (150 px). Corrija os 3 piores até 8+. Máx. 3 rodadas por peça.

## Execução: o mínimo inegociável
- **Composição:** o objeto inserido casa **luz, cor, perspectiva, nitidez/grão e sombra** (contato + projetada + oclusão). Bordas sem halo (`layer.matting.defringe`, `select.refineEdge`).
- **Pele:** separação de frequências + dodge & burn por curvas, mantendo poros.
- **Texto sobre foto:** área calma ou scrim (`layer.newFillLayer.gradient` 0→70%); nada encostado na borda.
- **Unificação:** grading leve no topo (`colorLookup` ou `gradientMap` em baixa opacidade) + grão (`layer.new.layer` Overlay neutra + `filter.noise.addNoise`).
- **A/B:** uma variável por versão, via `layerComp.new` + `file.export.layerCompsToFiles`.

Árvore padrão de camadas:
```text
01_SAFE_ZONES        guias, scrims (ocultar na exportação)
02_TEXTO_CTA         headline, apoio, CTA, selos
03_GRADING           Color Lookup / Gradient Map / curva mestre / grão
04_PROVA_ELEMENTOS   avaliações, ícones, setas, badges
05_HERO_PRODUTO      Smart Object + máscara + D&B + sombras
06_FUNDO_CENARIO     cenário, textura, luz de fundo
```

## Checklist de entrega
- [ ] Mensagem em 1 s, um protagonista; legível a 150 px e no celular
- [ ] Contraste ≥ 4,5:1 em texto pequeno; safe zones livres
- [ ] Luz, sombra, perspectiva e cor coerentes; sem artefato de IA
- [ ] Tamanho exato, sRGB (`edit.convertToProfile`), peso dentro do limite
- [ ] Editável salvo + export nomeado (`cliente_campanha_formato_vA.jpg`)

