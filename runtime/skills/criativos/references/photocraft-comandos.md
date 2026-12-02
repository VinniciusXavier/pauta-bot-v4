# PhotoCraft — manual técnico, comandos verificados e receitas

Toda a execução de edição, retoque, montagem de layout e exportação é feita no **PhotoCraft** (motor nativo em Rust).
Todos os IDs abaixo foram conferidos no registro real (`photocraft-cli commands --json`, 918 comandos). Para consultar
qualquer outro comando: `photocraft-cli commands --filter <texto>`. **Não invente IDs.**

- **CLI:** `C:\Users\vinni\creative-studio-hub\tools\photocraft\target\release\photocraft-cli.exe`
- **MCP:** servidor `photocraft` (`command_list`, `doc_inspect`, `command_run`, `command_batch`, `render_preview`, `save_file`, `export`).

---

## 1. Padrão de uso na CLI e MCP

```powershell
$cli = "C:\Users\vinni\creative-studio-hub\tools\photocraft\target\release\photocraft-cli.exe"
& $cli run <arquivo | --new '<json>'> --cmd <id> --params '<json>' [--cmd ...] --out <saida.psd|.pcraft|.png|.jpg|.webp> [--quality 85]
& $cli info <arquivo> --compact      # árvore de camadas em JSON (use sempre para conferir IDs e resultado)
& $cli convert <in.psd> <out.webp> --quality 85
```

### Pegadinhas importantes
- **Filtros exigem camada de pixel ativa:** após criar camada de ajuste ou grupo, crie/selecione uma camada de pixel
  (`layer.new.layer` ou `layer.select`) antes de rodar `filter.*`.
- **Espaço dentro do JSON no PowerShell 5:** valores com espaço em linha de comando podem quebrar o argumento; prefira
  a chave camelCase (`linearLight`, `softLight`) ou rode via script `.ps1`.
- **IDs de camada mudam ao salvar/reabrir:** dentro do mesmo `run`, os IDs retornados valem; em novo `run`, rode `info` antes.

---

## 2. Pranchetas (Artboards), Guias e Corte Estratégico

- **Múltiplos formatos no mesmo documento:**
  - Criar prancheta: `layer.new.artboard` (`{"x":0,"y":0,"width":1080,"height":1350,"name":"Feed_4x5"}`).
  - Adicionar prancheta ao lado (com ou sem cópia do conteúdo): `layer.artboard.addBeside` (`{"side":"right","duplicate":true}`).
  - Exportar todas de uma vez: `file.export.artboardsToFiles` (`{"dir":"...","format":"jpg","quality":10}`).
- **Smart Objects compartilhados entre pranchetas:**
  - Converta o produto/hero com `layer.smartObjects.convertToSmartObject` ou insira externo com `file.placeLinked` (`{"path":"..."}`).
  - Duplique com `layer.duplicate` para as outras pranchetas; para trocar o produto mantendo todas as transformações e
    sombras, use `layer.smartObjects.replaceContents`.
- **Guias e alinhamento:**
  - `view.newGuideLayout` para criar colunas e margens de segurança (~60 px em canvas 1080 px).
  - `layer.align.horizontalCenters`, `layer.align.leftEdges`, `layer.distribute.vertically` para alinhamento matemático.
- **Corte como direção de arte (`image.crop` e `image.perspectiveCrop`):**
  - *Corte Macro (produto saindo do quadro):* proximidade tátil, textura e quebra de padrão no feed.
  - *Corte Amplo (1/2 a 2/3 de espaço negativo):* sofisticação e área limpa para headline.
  - `image.crop`: `{"x":0,"y":0,"width":1080,"height":1350,"deleteCroppedPixels":false,"contentAware":true}` (`deleteCroppedPixels:false` preserva a imagem fora do quadro; `contentAware:true` preenche áreas expandidas).
  - `image.perspectiveCrop`: corrige embalagens, quadros ou telas fotografadas em ângulo (`{"corners":[[x,y],...],"width":1080,"height":1350}`).

---

## 3. Comandos por categoria

### Documento, camadas e estrutura
| ID | Params principais |
|---|---|
| `file.new` | `width`, `height`, `mode` ("rgb"), `depth` (8/16), `background` ("white"/"transparent"/"#hex"), `resolution` (72), `name` |
| `edit.convertToProfile` | `profile`: `"srgb"`, `"display-p3"`, `"adobe-rgb-compat"` |
| `layer.new.group` | `name` |
| `layer.new.layer` | `name`, `mode` ("Overlay", "Multiply"…), `opacity` (0..1), `fillNeutral` (true = preenche cinza 50%), `clipToPrevious` |
| `layer.newFillLayer.gradient` | `from` ("#000000"), `to` ("#000000"), `angle` (90), `style` ("linear"/"radial") — ótimo para scrim sob texto |
| `layer.newFillLayer.solidColor` | `color` ("#rrggbb") |
| `layer.setProps` | `layer`, `name`, `visible`, `opacity` (0..1), `fill` (0..1), `blend` ("multiply", "screen", "softLight", "linearLight", "color", "luminosity"), `clipped` |
| `layer.createClippingMask` | aplica a camada ativa somente sobre a camada abaixo |
| `layer.duplicate` | `layer`, `name`, `inPlace` |
| `layer.select` | `layer` (id ou nome) |
| `layer.stampVisible` | achata todas as camadas visíveis em uma nova camada no topo (ideal antes de nitidez final) |

### Transformação e deformação
| ID | Params principais |
|---|---|
| `edit.transform` | `layer`, `rect`, `quad` (4 cantos para escala/distorção/perspectiva) |
| `edit.transform.warp` | `layer`, `style` ("arc", "bulge", "flag", "inflate", "custom"…), `bend` |
| `edit.perspectiveWarp` | `planes` (`[{"src":[[x,y]×4],"dst":[[x,y]×4]}]`), `straighten` ("horizontal"/"vertical"/"auto") |
| `edit.puppetWarp` | `pins` (`[{"src":[x,y],"dst":[x,y],"rotate":deg}]`), `mode` ("rigid"/"normal") |

### Seleção, máscaras e recorte
| ID | Params principais |
|---|---|
| `select.subject` | `sampleAllLayers`, `mode` ("replace"/"add"/"subtract") |
| `select.sky` | seleciona o céu automaticamente |
| `select.colorRange` | `select` ("sampledColors", "skinTones", "highlights", "shadows"), `color`, `fuzziness` (0..200) |
| `select.focusArea` | `range` (0..1), `noise` |
| `select.refineEdge` | `radius`, `smartRadius`, `smooth`, `feather`, `contrast`, `shiftEdge`, `decontaminate` (true), `output` ("layerMask"/"newLayerWithMask") |
| `select.modify.feather` / `.expand` / `.contract` | `radius` (0.3–0.5 px para borda de produto limpa) |
| `select.loadSelection` | `channel` ("red", "green", "blue", "transparency", "mask"), `layer`, `invert` — máscaras de luminosidade por canal |
| `path.toSelection` | converte caminho vetorial em seleção precisa |
| `layer.removeBackground` | `layer`, `refine` (true) — cria máscara de recorte a partir do sujeito |
| `layer.layerMask.revealSelection` / `.hideSelection` / `.revealAll` / `.hideAll` | cria máscara na camada ativa |
| `layer.matting.defringe` | `width` (1..2 px) — elimina halo claro/escuro na borda recortada |
| `layer.matting.removeWhiteMatte` / `.removeBlackMatte` / `.colorDecontaminate` | limpeza final de borda |

### Retoque e pintura
| ID | Params principais |
|---|---|
| `paint.remove` | `points` / `strokes`, `size` — Remove Tool para apagar objetos e imperfeições |
| `paint.spotHealing` / `paint.healingBrush` | `points`, `size`, `hardness` — limpeza de poros/espinhas na camada Alta |
| `paint.mixerBrush` | `points`, `size`, `wet`, `load`, `mix` — uniformizar transições na camada Baixa |
| `paint.cloneStamp` | `points`, `size`, `hardness`, `opacity`, `flow` |
| `paint.stroke` | `points`, `size`, `hardness`, `opacity`, `flow` — pintar em máscaras (D&B, sombras) |
| `edit.contentAwareFill` | `area`, `sampling`, `colorAdaptation`, `output` ("new") |

### Ajustes, cor e filtros
| ID | Params principais |
|---|---|
| `layer.newAdjustmentLayer.curves` | `points` (`[[in,out],…]` 0..255), `red`, `green`, `blue` por canal |
| `layer.newAdjustmentLayer.levels` / `.hueSaturation` / `.exposure` / `.photoFilter` / `.brightnessContrast` / `.channelMixer` | ajustes não-destrutivos |
| `layer.newAdjustmentLayer.colorLookup` | `lut` (`"warm"`, `"cool"`, `"tealOrange"`, `"bleachBypass"`, `"fadedFilm"`, `"monoContrast"`) ou `file` (.cube) |
| `layer.newAdjustmentLayer.gradientMap` | `stops` (`[[0,"#1b2a3a"],[1,"#f3e6d0"]]`), `dither` |
| `filter.cameraRaw` | `temperature`, `tint`, `exposure`, `contrast`, `highlights`, `shadows`, `whites`, `blacks`, `texture`, `clarity`, `dehaze`, `vibrance`, `saturation`, `gradeShadows`/`Midtones`/`Highlights`, `grainAmount`, `vignetteAmount` |
| `filter.blur.gaussianBlur` | `radius` |
| `filter.other.highPass` | `radius` (1–2 px para nitidez; 4–10 px para textura) |
| `filter.noise.addNoise` | `amount`, `distribution` ("gaussian"), `monochromatic` (true) |
| `filter.sharpen.smartSharpen` / `.unsharpMask` | nitidez controlada |
| `filter.liquify` | ajuste de forma e contorno |
| `image.applyImage` | `source` (`{"layer":"Baixa"}`), `blending` ("subtract"/"add"), `scale` (2), `offset` (128) |

### Blend If, estilos, texto e variações A/B
| ID | Params principais |
|---|---|
| `layer.layerStyle.blendingOptions` | `blend`, `opacity`, `fillOpacity`, **`blendIf`** (`{"channel":"gray","thisLayer":[0,255],"underlying":[20,80,180,255]}` — 4 valores dividem o triângulo para transição suave) |
| `layer.layerStyle.dropShadow` / `.innerShadow` / `.stroke` / `.gradientOverlay` / `.colorOverlay` | estilos não-destrutivos |
| `type.create` | `x`, `y` ou `box` (`[x,y,w,h]`), `text`, `font`, `size`, `color`, `align`, `name` |
| `type.setStyle` | atualiza fonte, peso, tracking, leading ou cor de texto vivo |
| `layerComp.new` / `.apply` / `.update` | cria e alterna variações A/B dentro do mesmo arquivo |
| `file.export.layerCompsToFiles` | `dir`, `format`, `prefix` — exporta todas as variações A/B de uma vez |

---

## 4. Receitas completas no PhotoCraft

### 4.1. Template de campanha com pastas + grão unificador
Use o script pronto:
```powershell
powershell -ExecutionPolicy Bypass -File "C:\Users\vinni\.claude\skills\criativos (modo photocraft)\scripts\novo-template.ps1" -Formato 4x5 -Nome cliente_campanha -Lut warm
```

### 4.2. Separação de frequências (pele com textura natural — testada)
Com a foto na camada `2` (confira com `photocraft-cli info arquivo.psd --compact`):
```powershell
& $cli run foto.psd `
  --cmd layer.duplicate --params '{\"layer\":2,\"name\":\"Alta\"}' `
  --cmd layer.duplicate --params '{\"layer\":2,\"name\":\"Baixa\"}' `
  --cmd filter.blur.gaussianBlur --params '{\"radius\":6}' `
  --cmd layer.select --params '{\"layer\":3}' `
  --cmd image.applyImage --params '{\"source\":{\"layer\":\"Baixa\"},\"blending\":\"subtract\",\"scale\":2,\"offset\":128}' `
  --cmd layer.setProps --params '{\"layer\":3,\"blend\":\"linearLight\"}' `
  --out foto-fs.psd
```
Trate tons/manchas na camada `Baixa` (`paint.mixerBrush` ou `filter.blur.gaussianBlur` com máscara) e poros/fios na `Alta` (`paint.spotHealing`).

### 4.3. Dodge & Burn não-destrutivo com curvas
```powershell
& $cli run foto-fs.psd `
  --cmd layer.newAdjustmentLayer.curves --params '{\"points\":[[0,0],[128,158],[255,255]]}' `
  --cmd layer.setProps --params '{\"name\":\"Dodge_Clarear\",\"blend\":\"luminosity\"}' `
  --cmd layer.layerMask.hideAll `
  --cmd layer.newAdjustmentLayer.curves --params '{\"points\":[[0,0],[128,98],[255,255]]}' `
  --cmd layer.setProps --params '{\"name\":\"Burn_Escurecer\",\"blend\":\"luminosity\"}' `
  --cmd layer.layerMask.hideAll `
  --out foto-db.psd
```
Depois pinte nas máscaras com `paint.stroke` (flow baixo, 1–5%) para esculpir luz e volume.

### 4.4. Integração realista de produto no cenário
1. Insira o produto com `file.placeLinked` e recorte com `layer.removeBackground` + `layer.matting.defringe` (`{"width":1}`).
2. Case a perspectiva com `edit.transform` ou `edit.perspectiveWarp`.
3. Crie uma camada `layer.newAdjustmentLayer.curves` com `layer.createClippingMask` e iguale pontos pretos, médios e altas luzes por canal (`red`, `green`, `blue`) ao cenário.
4. Crie 3 camadas de sombra abaixo do produto em modo `multiply` (`layer.new.layer` com `{"mode":"Multiply"}`):
   - `Sombra_Contato`: colada na base, quase preta, blur mínimo (`radius: 2`).
   - `Sombra_Projetada`: na direção oposta à luz do cenário, blur médio/alto (`radius: 18`), opacidade 40–65%.
   - `Sombra_Oclusao`: macia e ampla no chão ao redor (`radius: 45`), opacidade 20–30%.
5. Se quiser que a textura do chão atravesse a sombra ou um adesivo, aplique `layer.layerStyle.blendingOptions` com `blendIf` no `underlying`.
6. Finalize no topo do arquivo com `layer.newAdjustmentLayer.colorLookup` (opacidade `0.2`) + camada `Overlay` com `fillNeutral: true` e `filter.noise.addNoise` (`amount: 1.5`, `monochromatic: true`).
