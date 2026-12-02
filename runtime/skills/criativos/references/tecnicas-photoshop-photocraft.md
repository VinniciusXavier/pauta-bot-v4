# Técnicas do Photoshop → PhotoCraft (catálogo por tarefa de criativo)

Fonte: Ajuda do Photoshop para Desktop (helpx.adobe.com/br/photoshop/desktop), lida em 24/11/2026: 834 páginas no índice, 604 lidas (as de técnica; ficaram de fora instalação, preferências, impressão, vídeo/animação, solução de problemas e colaboração). O PhotoCraft tem 992 comandos (`photocraft-cli commands --json`), então **quase tudo do Photoshop existe com id próprio**. Onde o Photoshop usa IA da Adobe (Firefly), o PhotoCraft não tem: use Magnific (`ia-generativa.md`).

**Como ler:** cada tarefa lista as **maneiras** (o Photoshop quase nunca tem uma só) e os comandos. `✔` = rodei no PhotoCraft e olhei o resultado. `○` = id e parâmetros conferidos no catálogo, ainda não rodado. Antes de rodar, leia `pegadinhas-photocraft.md`. Parâmetros exatos: `command_list` (MCP) ou `photocraft-cli commands --json`; não invente id.

> **Sombras e integração:** receitas testadas (contato + difusa, silhueta projetada, scrim em vez de aura preta, halo, cinema) em `sombras-e-integracao.md`.

## 1. Texto que vende
| Tarefa | Maneiras | Comandos |
|---|---|---|
| **Texto preenchido com imagem/degradê** ✔ | A) clipping: texto, **depois** a imagem/fill por cima, `createClippingMask` · B) quadro: converter o texto em quadro e soltar a imagem dentro | `type.create` → `type.setStyle {weight}` → `layer.newFillLayer.gradient` (ou `file.placeEmbedded`) → `layer.createClippingMask` · B: `layer.frame.convert`, `layer.frame.setContent` ○ |
| **Sombra que dá profundidade** ✔ (ver `sombras-e-integracao.md`: não use a sombra padrão) | Uma sombra larga e macia + uma curta e dura (a "dupla"). Cada camada aceita **um** `dropShadow`: duplique o texto e dê uma sombra a cada cópia | `layer.layerStyle.dropShadow` · `layer.duplicate` |
| **Texto vazado (knockout)** ○ | A camada de cima fura as de baixo e revela o fundo: `knockout` + `fillOpacity 0` | `layer.layerStyle.blendingOptions {"knockout":"deep","fillOpacity":0}` |
| **Texto em curva / em caminho** ○ | A) deformar (arco, onda, bandeira) · B) anexar a um caminho ou forma | `type.warpText {style,bend}` · `type.attachToPath {shape,start,flip}` |
| **Texto virando forma ou seleção** ○ | converter para vetor (traço, preenchimento especial) ou criar seleção a partir do texto | `type.convertToShape`, `type.createWorkPath`, `type.createSelection` |
| **Hierarquia repetível** ○ | estilos de caractere e de parágrafo (mesma regra em todos os slides) | `type.characterStyle.*`, `type.paragraphStyle.*` |
| **Efeito 3D / relevo no título** ○ | chanfro + brilho interno + sombra, ou contorno | `layer.layerStyle.bevelEmboss`, `.innerGlow`, `.stroke`, `.satin` |

## 2. Recorte e máscara
| Tarefa | Maneiras | Comandos |
|---|---|---|
| **Recortar assunto** | A) um clique, já com máscara · B) selecionar assunto e refinar · C) selecionar objeto com laço/retângulo · D) varinha/faixa de cores para fundo liso · E) pincel de seleção | A `layer.removeBackground` ○ · B `select.subject` + `select.refineEdge` ○ · C `select.object` ○ · D `select.magicWand`, `select.colorRange` ○ |
| **Cabelo e bordas finas** | Refinar borda/cabelo, depois eliminar a franja de cor | `select.refineEdge`, `layer.matting.defringe`, `.removeBlackMatte`, `.removeWhiteMatte`, `.colorDecontaminate` ○ |
| **Máscara por objeto (vários de uma vez)** | uma máscara por objeto detectado na camada | `layer.maskAllObjects` ○ |
| **Máscara a partir de seleção** | revelar ou ocultar a seleção; a partir da transparência | `layer.layerMask.revealSelection`, `.hideSelection`, `.fromTransparency` ○ |
| **Carregar seleção de uma camada ou máscara** | clique na miniatura (carrega opacidade) · luminosidade · canal salvo | `select.loadSelection`, `select.loadLuminosity`, `select.saveSelection` ○ |
| **Borda limpa (anti-halo)** | contrair 1–2 px, suavizar, ou borda de 1–3 px para limpar o halo | `select.modify.contract`, `.smooth`, `.feather`, `.border` ○ |
| **Máscara vetorial (forma nítida)** | para ícone, logo e cantos exatos | `layer.vectorMask.add`, `.fromPath` ○ |
| **Máscara de corte (uma imagem dentro de outra)** ✔ | camada de cima presa ao formato da de baixo | `layer.createClippingMask` |
| **Ajuste só em uma parte** | camada de ajuste com máscara (branco revela, preto oculta, cinza é parcial) | `layer.newAdjustmentLayer.*` com seleção ativa, ou `layer.layerMask.*` ○ |

## 3. Composição e integração (a peça parecer uma foto só)
| Tarefa | Maneiras | Comandos |
|---|---|---|
| **Encaixar objeto na cena** | casar luz, cor, perspectiva, grão e sombra; o Photoshop automatiza com Harmonizar (IA, **sem equivalente**) | curvas por canal `layer.newAdjustmentLayer.curves`, `.colorBalance`, `image.adjustments.matchColor` ○, sombra de contato `dropShadow` |
| **Mesclar por luminosidade (Blend If)** ✔ | esconder partes claras/escuras de uma camada sem máscara; use a tecla de divisão no Photoshop, aqui são faixas | `layer.layerStyle.blendingOptions {"blendIf":{"channel":"gray","thisLayer":[40,80,200,240]}}` |
| **Modo de mesclagem** | Multiply (sombra), Screen (luz/brilho), Overlay/Soft Light (contraste, grão), Color (tingir), Luminosity | `layer.setProps {"blend":"Overlay"}` ✔ |
| **Transformar com precisão** | transformação livre (escala, giro, inclinar, distorcer, perspectiva), deformar em grade, perspectiva, ponto de referência móvel; **duplicar enquanto transforma** | `edit.transform` (+ `.warp`, `.warpGrid`), `edit.perspectiveWarp`, `edit.transform.againCopy` ○ |
| **Mockup (aplicar arte em modelo)** | arte em Smart Object, substituir conteúdo; ou preenchimento de padrão com máscara de corte | `layer.smartObjects.replaceContents`, `layer.newFillLayer.pattern` + `layer.createClippingMask` ○ |
| **Variações sem duplicar arquivo** | composições de camada (visibilidade, posição, estilo) exportadas em lote | `layerComp.new/apply`, `file.export.layerCompsToFiles` ○ |
| **Colagem** | alinhar e mesclar camadas automaticamente; Photomerge para panorama | `edit.autoAlignLayers`, `edit.autoBlendLayers`, `file.automate.photomerge` ○ |
| **Fundo novo sem sumir a luz do assunto** | trocar o fundo por imagem do Magnific; reiluminar o assunto | `layer.removeBackground` + camada de fundo; `filter.render.relight`, `filter.render.lightingEffects` ○ |

## 4. Luz e cor
| Tarefa | Maneiras | Comandos |
|---|---|---|
| **Contraste e exposição** | A) curvas (mais controle) · B) níveis · C) brilho/contraste · D) exposição · E) auto tom/contraste/cor para ponto de partida | `layer.newAdjustmentLayer.curves/levels/brightnessContrast/exposure`, `image.autoTone` ○ |
| **Luz/Claridade/Desembaçamento/Granulação** (ajustes novos do Photoshop) | não existem como camada de ajuste no PhotoCraft; faça: claridade = **passa-alta em Overlay** ✔; granulação = camada Overlay neutra + ruído ✔; luz = curvas + sombras/realces | `filter.other.highPass`, `filter.noise.addNoise`, `image.adjustments.shadowsHighlights` ○ |
| **Cor da marca / vibração** | vibração protege tons de pele; matiz/saturação para o resto; correspondência de cor entre duas imagens | `.vibrance`, `.hueSaturation`, `image.adjustments.matchColor` ○ |
| **Duotom / estilo de cor** ✔ | A) mapa de gradiente com 2 cores · B) foto filtro · C) preto e branco + camada de cor em Color/Soft Light | `layer.newAdjustmentLayer.gradientMap {"stops":[[0,"#1a0b3d"],[1,"#ff6a3d"]]}` |
| **Look de cinema** | tabela de cores (LUT) em baixa opacidade | `layer.newAdjustmentLayer.colorLookup` ○ |
| **Cor seletiva** | trocar só uma cor (substituir cor, cor seletiva, faixa de cores + matiz) | `image.adjustments.replaceColor`, `.selectiveColor`, `select.colorRange` ○ |
| **Ajuste pintado (como o Pincel de ajuste)** | não há ferramenta única; faça camada de ajuste + máscara pintada | `layer.newAdjustmentLayer.*` + `layer.layerMask.hideAll` + `paint.stroke` ○ |
| **Dodge & burn não destrutivo** | A) camada 50% cinza em Overlay pintada · B) curvas com máscara · C) ferramentas direto no pixel | `paint.dodge`, `paint.burn`, `layer.new.layer {mode:"Overlay",fillNeutral:true}` ○ |
| **Conferir fidelidade de cor** | converter ao perfil sRGB antes de exportar; avisar fora de gama | `edit.convertToProfile`, `view.gamutWarning` ○ |

## 5. Foco e profundidade
| Tarefa | Maneiras | Comandos |
|---|---|---|
| **Desfocar o fundo (assunto nítido)** | A) recortar, duplicar fundo e desfocar com Gaussiano/Lente · B) Desfoque de lente com mapa de profundidade (máscara/transparência) · C) tilt-shift | `filter.blur.gaussianBlur`, `filter.blur.lensBlur {depthMap:"layerMask"}` ○, `filter.blurGallery.tiltShift` ✔ |
| **Profundidade em 3 planos** | primeiro plano grande e desfocado, meio nítido, fundo levemente desfocado | `layer.duplicate` + `filter.blur.*` ○ |
| **Brilho difuso (glow suave)** | duplicar, desfocar e pôr em Screen/Soft Light em baixa opacidade; ou filtro Difusão de brilho | `filter.blur.gaussianBlur` + `layer.setProps {blend:"Screen"}`, `filter.gallery.*` ○ |
| **Foco no assunto por cor** | fundo em preto e branco com o assunto colorido: máscara do assunto + camada Preto e Branco no fundo | `.blackWhite` + `select.subject` ○ |
| **Todo o filtro reversível** | converter para Smart Filter antes de filtrar; editar os parâmetros depois | `filter.convertForSmartFilters`, `layer.smartFilter.setParams` ○ |

## 6. Retoque e remoção
| Tarefa | Maneiras | Comandos |
|---|---|---|
| **Remover objeto** | A) selecionar e preencher sensível ao conteúdo · B) ferramenta Remover · C) correção sensível ao conteúdo · D) carimbo/recuperação · E) preencher com pixels de **outra foto** | `edit.contentAwareFill`, `paint.remove`, `paint.patch`, `paint.cloneStamp`, `paint.healingBrush` ○ |
| **Manchas e imperfeições** | recuperação de manchas (pequeno) · pincel de recuperação (grande, copia textura) | `paint.spotHealing`, `paint.healingBrush` ○ |
| **Pele** | separação de frequências + dodge & burn (já em `photocraft.md`); suavizar sem plastificar: Neural Filters do Photoshop **não existem aqui** | `filter.blur.gaussianBlur`, `image.applyImage` (linearLight), curvas ○ |
| **Esticar ou encolher sem deformar o importante** | escala sensível ao conteúdo com canal protegido | `edit.contentAwareScale {protect, protectSkinTones}` ○ |
| **Ampliar canvas** | expandir com preenchimento sensível ao conteúdo ao cortar/girar; no resto, **expansão do Magnific** (`images_expand`) | `image.canvasSize`, `edit.contentAwareFill` ○ |
| **Reflexo de vidro, névoa, fumaça** | remover reflexo e efeitos de ambiente são IA do Photoshop (**sem equivalente**); contorno: Magnific ou clonar/curvas | — |
| **Artefatos JPEG e ruído** | reduzir ruído, mediana, poeira e arranhões | `filter.noise.reduceNoise`, `.median`, `.dustAndScratches` ○ |

## 7. Nitidez e acabamento
| Tarefa | Maneiras | Comandos |
|---|---|---|
| **Nitidez** | A) passa-alta em Overlay (mais fino, não destrutivo) ✔ · B) nitidez inteligente · C) máscara de nitidez (quantidade 1–500, raio, limiar) · D) nitidez só em seleção/máscara de borda | `filter.other.highPass {radius:3}` + `layer.setProps {blend:"Overlay"}`, `filter.sharpen.smartSharpen`, `.unsharpMask` ○ |
| **Grão unificador** ✔ | camada Overlay neutra + ruído gaussiano monocromático 1,5 a 4 | `layer.new.layer {mode:"Overlay",fillNeutral:true}` + `filter.noise.addNoise` |
| **Carimbo do visível (para filtrar o resultado)** ✔ | cria uma camada com tudo mesclado, sem achatar | `layer.stampVisible` |
| **Textura e relevo em papel** | padrão em Overlay, relevo e iluminação | `layer.newFillLayer.pattern`, `filter.stylize.emboss`, `filter.render.lightingEffects` ○ |
| **Estilos reutilizáveis** | copiar e colar estilo entre camadas, salvar predefinição, luz global para o ângulo da sombra bater | `layer.layerStyle.copyLayerStyle/pasteLayerStyle`, `layer.layerStyle.globalLight` ○ |

## 8. Formas, padrões e grafismo
| Tarefa | Maneiras | Comandos |
|---|---|---|
| **Forma vetorial** | retângulo, elipse, polígono, forma personalizada; combinar (unir, subtrair, interseção) | `shape.create`, `layer.combineShapes.*` ○ |
| **Padrão** | definir de uma seleção, camada de preenchimento de padrão, carimbo de padrão | `edit.definePattern`, `layer.newFillLayer.pattern`, `paint.patternStamp` ○ |
| **Degradê** | camada de preenchimento (editável) · ferramenta degradê · mapa de gradiente | `layer.newFillLayer.gradient` ✔, `paint.gradient`, `.gradientMap` ✔ |
| **Quadro para foto (placeholder)** | converter forma ou texto em quadro; arrastar a imagem para dentro | `layer.new.frame`, `layer.frame.convert`, `.setContent`, `.fit` ○ |
| **Guias e alinhamento** | guias, layout de guias, alinhar e distribuir | `view.newGuide`, `view.newGuideLayout`, `layer.align.*`, `layer.distribute.*` ○ |

## 9. Formatos, entrega e escala
| Tarefa | Maneiras | Comandos |
|---|---|---|
| **Vários tamanhos da mesma peça** | pranchetas por formato · composições de camada · exportar camadas em arquivos | `layer.new.artboard`, `file.export.artboardsToFiles`, `file.export.layerCompsToFiles` ○ |
| **Exportar** | exportação rápida, camadas em arquivos, PNG/JPG/WebP pela extensão; PSD para o editável | `file.export.quickExport`, `file.export.layersToFiles`, `doc_export` (MCP) ✔ |
| **Lote** | ações gravadas, processamento em lote, ajustar imagem | `file.automate.batch`, `file.scripts.imageProcessor`, `actions.*` ○ |
| **Recompor para outra proporção** | recompor com IA do Photoshop (**sem equivalente**); aqui: escala sensível ao conteúdo ou Magnific `images_expand` | `edit.contentAwareScale` ○ |

## 10. O que o Photoshop faz com IA e o PhotoCraft **não** tem
Harmonizar, Gerar fundo, Preenchimento/Expansão generativos, Prompt para editar, Restilização, Aprimoramento generativo, Remover reflexo, Neural Filters (pele suave, colorizar), Mascarar com IA de nuvem. **Rota:** gerar ou editar no **Magnific** (custo dito antes), e fazer a integração (luz, sombra, cor, grão) pelas seções 3 a 5.

## 11. Ordem de ataque para um criativo (sem rabbit hole)
1. Fundo e cena (seção 8 e 3) → 2. recorte do assunto (seção 2) → 3. luz e cor (4) → 4. profundidade (5) → 5. texto (1) → 6. acabamento (7) → 7. formatos e entrega (9). Limite: 3 rodadas por peça (regra do `photocraft.md`).

## 12. Para aprender mais (rodar e registrar)
Cada `○` vira `✔` quando rodar numa peça real e olhar o resultado: troque a marca na tabela e escreva a pegadinha em `pegadinhas-photocraft.md`. Páginas-fonte mais úteis para aprofundar: Descrições de modo de mesclagem · Usar opções avançadas de mesclagem · Criar efeitos de textura com Knockout · Preenchimento sensível ao conteúdo (várias páginas) · Criar profundidade de campo com desfoque de lente · Aplicar padrões a imagens de modelo · Criar e gerenciar composições de camada.
