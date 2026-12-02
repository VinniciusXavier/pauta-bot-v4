---
name: vectorcraft-ilustracao
description: "Ilustração e design vetorial no VectorCraft (o 'Illustrator' open source, via MCP `vectorcraft`): ilustração flat, mascote, ícones, logo, sticker, cartaz, capa de carrossel, infográfico e vetorização de imagem de IA (Image Trace), com exportação SVG/PNG/PDF/AI e entrega para PhotoCraft (composição) e EffectCraft (motion). Use quando o pedido for ilustrar, desenhar em vetor, fazer logo/ícone/mascote/sticker, vetorizar uma imagem, ou gerar SVG/AI editável. Segue o mesmo ciclo da skill `motion`: estudar a referência, construir por camadas nomeadas, olhar o preview a cada etapa, nota antes de entregar."
---

# Ilustração no VectorCraft

Método igual ao do motion no EffectCraft: **referência estudada antes de desenhar, regras que não se negociam, pegadinhas verificadas, preview a cada etapa, nota antes de entregar.**
Tudo abaixo foi testado em 24/10/2026 no motor `vectorcraft-cli` 0.13.1 (MCP headless) e confere com o catálogo da 0.16.
Receitas prontas: `references/receitas.md`. Pegadinhas completas: `references/pegadinhas-vectorcraft.md`. Exemplo funcional: `exemplos/cartaz-sol.svg` e `.vectorcraft`.

## 1. Ciclo (ordem fixa)

1. **Briefing de 4 linhas:** o que é (mascote, ícone, cena, logo), onde vai ser usado (capa 1080×1350, sticker, motion, impressão), paleta (cliente ou `biblioteca-estilos`), nível de detalhe (flat 3 cores, flat 6, ilustrado). Falta algo? Assuma uma proposta forte e diga qual foi (regra de autonomia da `criativos (modo photocraft)`).
2. **Estudar a referência.** Se houver imagem: descreva em 5 linhas (silhueta, formas-base, paleta, onde há luz/sombra, espessura de traço). Se for gerar uma referência com IA, use **Magnific** (`images_generate`), nunca Firefly; peça "flat vector illustration, limited palette, no gradients, plain background" para vetorizar bem.
3. **Decomponha em formas-base** (círculo, retângulo arredondado, triângulo, polígono, estrela, curva). Ilustração boa em vetor é poucas formas bem encaixadas, não muitos nós.
4. **Documento e paleta:** `file.new` em **Pixels** (`units:"Pixels"`) no tamanho final; defina 5 cores no máximo (fundo, base, sombra, destaque, acento) e use só elas.
5. **Construa por camadas, de trás para frente, TUDO com `name`** (fundo → cenário → personagem → detalhes → texto). Um bloco por vez; `render_preview` depois de cada bloco e **olhe a imagem**.
6. **Acabamento:** sombras planas (cópia da forma, 1 tom mais escuro, deslocada), no máximo 1 `dropShadow` suave por elemento flutuante, luz de 1 só lado, traço de espessura única.
7. **Nota 1–10 antes de entregar** (seção 4) e corrigir os 3 piores.
8. **Exporte e salve** (seção 5) e diga onde ficaram os arquivos.

## 2. Regras que não se negociam

1. **Sem `stroke` por acidente.** `draw_shape`/`draw_path` nascem com preenchimento branco e traço preto de 1 pt: passe sempre `fill` e `stroke:"none"` (ou o traço que você quer).
2. **Texto sempre com `style` (peso).** Fontes variáveis como a Manrope nascem em **ExtraLight (200)**: sem `style:"ExtraBold"` o título sai fino. A ferramenta `add_text` não tem `style`: use o comando `text.create`.
3. **Nomeie tudo** e agrupe por função (`object.group {ids}`); id numérico some da cabeça depois de 20 objetos.
4. **Poucos nós, curvas suaves.** Prefira formas-base + `pathfinder`; para curva livre use `draw_path` com `d` (SVG path) ou pontos com alças.
5. **Gradiente só onde ajuda** (céu, vidro, fundo). Corpo do personagem e ícones são cores chapadas. Nada de faixas de degradê feitas à mão.
6. **Uma espessura de traço e uma família de cantos** (todos arredondados ou todos retos) em toda a peça.
7. **Contraste e miniatura:** a peça tem de ler em 150 px. Teste com `render_preview {max_side:150}`.
8. **Exporte texto como contorno** (`outlineText:true`) quando o SVG for para fora; mantenha uma versão `.vectorcraft` com texto vivo.
9. **Nunca invente logo de marca real:** use o arquivo do cliente; vetorização de logo alheio só com o original em mãos.
10. Imagem de IA entra como **matéria-prima**: vetorize, limpe, redesenhe o que ficou torto. Texto da peça nunca vem da IA.

## 3. Estilos que funcionam (diga o que adotou)

| Estilo | Receita |
|---|---|
| **Flat geométrico** | formas-base, 4–5 cores, sem traço, sombras planas deslocadas |
| **Mascote/sticker** | corpo em 1–2 formas, olhos grandes, contorno branco grosso (`path.offsetPath` ou cópia 12 px maior atrás), `dropShadow` curta |
| **Ícone de traço** | grade 24 ou 48, `strokeWidth` único, `cap:"round"`, `join:"round"`, sem preenchimento (serve para o `Trim Path` do EffectCraft) |
| **Cena em camadas** | 3 planos (fundo, meio, frente) com cores cada vez mais escuras; sol/lua como ponto focal; morro com `draw_path` em curvas `C` |
| **Vetorização de IA** | `imageTrace.makeAndExpand` com `preset` ("6 Colors" para ilustração, "Flat Logo" para logo, "Line Art" para traço, "Silhouettes" para sombra); depois limpar |
| **Infográfico** | `create_graph` (column/bar/line/pie) + cores da paleta + texto vivo |

Ligação com a biblioteca: para decidir paleta e fonte por segmento, consulte `biblioteca-estilos`; para a capa, a diretriz do Vinicius (foto/mockup de impacto + fonte de contraste só na capa) vale também aqui.

## 4. Nota antes de entregar (corrija os 3 piores, repita até 8+)

| Critério | Pergunta |
|---|---|
| Silhueta | Reconhece o objeto só pelo contorno preenchido de preto? |
| Paleta | ≤ 5 cores, contraste claro entre planos? |
| Limpeza | Sem nó sobrando, sem traço branco/preto acidental, sem forma fora da prancheta? |
| Consistência | Mesma espessura, mesmos cantos, mesma direção de luz? |
| Miniatura | Lê em 150 px? |
| Texto | Peso certo, sem "overflow", dentro das margens (90 px em 1080×1350)? |
| Edição | Camadas nomeadas e agrupadas? |

Mostre o preview final com as notas.

## 5. Entrega e pipeline com as outras ferramentas

- **Salvar fonte editável:** `save_file {path:"...\\peca.vectorcraft"}`. **Exportar:** `export` (svg com `outlineText:true`, png com `scale:2` para retina, pdf, ai). **A pasta de destino precisa existir** (não é criada).
- **Para a PhotoCraft (composição final):** exporte PNG com `scale:2` e use `file.placeEmbedded {path, fit:true}` como Smart Object; texto final de campanha fica vivo lá. Ver `criativos (modo photocraft)`.
- **Para o EffectCraft (motion):** exporte SVG e use `edit.pasteSvg` / o SVG embutido em `.jsx` (ver `motion/effectcraft/referencias/pegadinhas-effectcraft.md`: o script não lê arquivo fora da pasta; SVG de logo veio em pt, mapa em px: conferir um quadro). Ícones de traço entram bem para Trim Path.
- **Para IA/VectorCraft via Antigravity:** a ferramenta `antigravity_estudio_vetorial` converte imagem em vetor em lote (32 cores, estilo giz, fundo transparente); use quando o Claude não precisa desenhar.
- Peças de carrossel animado: exporte cada slide em PNG 2× e siga a diretriz do `motion` (MP4, não GIF).
