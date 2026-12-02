# PhotoCraft: o que quebra e o contorno (verificado em 24/10/2026)

Testado com `photocraft-cli` 0.15.1 (CLI) e com o MCP carregado antes da atualização (0.10). O catálogo da 0.15.1 tem **940 comandos** (a 0.10 tinha 918); os 52 ids citados nesta skill foram conferidos um a um e todos existem.

| Problema | Contorno |
|---|---|
| **MCP (reverificado em 24/11/2026):** `doc_new` e `doc_export` com caminho relativo funcionam e gravam na pasta de trabalho da sessão. Se `doc_open`/`doc_place` falhar com `read authority is absent`, o MCP está sem pasta de leitura | use a CLI (`photocraft-cli run ... --out`), que lê e escreve livre, ou registre o MCP com `--automation-read-root`/`--automation-write-root` |
| MCP rejeita `C:/...` (`drive, device and stream prefixes are not allowed`) | passe caminho **relativo à pasta de trabalho**, com `/` |
| Exportar `.jpg` achata tudo (`4 layer(s) flattened; layers, masks and blend modes are not kept`) | é esperado: **salve antes o editável** (`--out peca.pcraft` ou `.psd`) e só então o JPG/WebP final |
| Filtro não roda / efeito no lugar errado | filtro precisa de **camada de pixel ativa**; depois de criar ajuste ou grupo, `layer.new.layer` ou `layer.select` antes do `filter.*` |
| `file.placeEmbedded {fit:true}` com PNG exportado em 2× | entra como Smart Object **a 50%** (o PNG 2160 px vira 1080), nítido. Esperado; confira `scale` no retorno |
| `type.create` põe o texto "acima" do y informado | `x,y` é a **linha de base** do texto de ponto; `bounds` volta com o topo acima. Para encaixar, calcule y = base desejada |
| Título com peso errado em fonte variável (Manrope) | sempre rode `type.setStyle {weight:800, tracking:-25}` depois do `type.create` (testado: aplica na camada ativa e devolve `bounds`) |
| `layer.layerStyle.dropShadow` sem alvo claro | age na **camada ativa**; crie/seleciona o texto antes (`layer.select`) |
| Grão unificador sem efeito | camada `layer.new.layer {mode:"Overlay", fillNeutral:true}` **e depois** `filter.noise.addNoise {amount:3, distribution:"gaussian", monochromatic:true}` nela (amount alto demais estoura; 1,5 a 4) |
| JSON com aspas no PowerShell 5 quebra | rode no **Git Bash** com o JSON entre aspas simples (testado) ou via `.ps1` |
| IDs de camada mudam entre execuções | dentro do mesmo `run` valem os ids devolvidos; em outro `run`, `photocraft-cli info arquivo --compact` antes |
| Guia/medida | pixels; origem no canto superior esquerdo |

## Receita testada: ilustração vetorial + texto vivo + grão → JPG
```bash
CLI=/c/Users/vinni/.cargo/bin/photocraft-cli.exe   # rode na pasta do PNG exportado do VectorCraft
"$CLI" run --new '{"width":1080,"height":1350,"background":"#101010","name":"peca"}' \
  --cmd file.placeEmbedded --params '{"path":"arte.png","fit":true}' \
  --cmd type.create --params '{"x":90,"y":1240,"text":"Título","font":"Manrope","size":64,"color":"#FFFFFF"}' \
  --cmd type.setStyle --params '{"weight":800,"tracking":-25}' \
  --cmd layer.layerStyle.dropShadow --params '{"color":"#000000","opacity":60,"distance":8,"size":16}' \
  --cmd layer.new.layer --params '{"name":"03_GRAO","mode":"Overlay","fillNeutral":true}' \
  --cmd filter.noise.addNoise --params '{"amount":3,"distribution":"gaussian","monochromatic":true}' \
  --out peca.pcraft && "$CLI" convert peca.pcraft peca.jpg --quality 90   # (ou --out peca.jpg direto, mas sem camadas)
```
Fluxo vetor → foto: ilustre no VectorCraft (`vectorcraft-ilustracao`), exporte PNG `scale:2`, componha aqui, deixe o texto de campanha vivo.

## Parâmetros que confirmei no catálogo 0.15.1
`layer.newFillLayer.gradient {from,to,angle=90,style:linear|radial|angle|reflected|diamond,reverse}` · `layer.layerStyle.dropShadow {color,opacity 0..100,blend,angle,distance,spread,size,noise}` · `type.setStyle {layer|layers,range,font,fontStyle,weight 100..900,italic,size,color,tracking,leading,baselineShift,...}` · `file.placeEmbedded {path,scale,fit,smartObject,center}` · `file.export.artboardsToFiles {dir,format,prefix,artboards,quality 0..12}` · `filter.noise.addNoise {amount 0.1..400,distribution,monochromatic,seed}` · `layer.smartObjects.convertToSmartObject {layer}`.
Para qualquer outro: `photocraft-cli commands --json` e procure o id; **não invente**.

## Descobertas de 24/11/2026 (testadas rodando)
| Problema | Contorno |
|---|---|
| **Texto preenchido com imagem não aparece:** a imagem cobriu o texto | Ordem certa: crie o **texto primeiro**, depois a camada de imagem/degradê **por cima** e rode `layer.createClippingMask` na imagem |
| **Duas sombras na mesma camada:** a segunda `dropShadow` substitui a primeira | Cada camada guarda **um** `dropShadow`. Para sombra dupla (larga e macia + curta e dura), `layer.duplicate` o texto e dê uma sombra a cada cópia |
| `layer.setProps {"blend":"Overlay"}` e `layer.layerStyle.blendingOptions {"blendIf":...,"knockout":...}` | Rodam sem erro. Olhe sempre o PNG: nem todo efeito é visível em fundo liso |
| `layer.frame.*` existe, mas `layer.frame.convertToFrame` não | O id é `layer.frame.convert` (e `layer.new.frame`). Confira no catálogo antes de usar |
| Resumo do catálogo (CLI 0.15.1+) | 992 comandos; filtro por prefixo (`filter.`, `layer.`, `select.`, `type.`, `image.adjustments.`) |
| `layer.newFillLayer.gradient` e `shape.create` com `gradient`: o `angle` 90 põe o **stop 0 embaixo** | Para escuro no topo fading para baixo (scrim de título) use `angle:270`, ou inverta os stops. Confira no PNG |
| `shape.create` aceita `fill.gradient.opacityStops` ([[0,0.6],[1,0]]) | É assim que se faz degradê transparente (scrim) sem máscara |
| `layer.new.layer {"mode":"Hue","clipToPrevious":true}` | Cria a camada de correção de franja presa à de baixo; pinte com `paint.stroke {"color":...}` |
| `layer.rasterize.shape` + `edit.fill {"preserveTransparency":true}` | É como se pinta uma silhueta (sombra projetada) só na área do objeto |
