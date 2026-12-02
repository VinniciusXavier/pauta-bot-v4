# VectorCraft: o que quebra e o contorno (verificado em 24/10/2026, vectorcraft-cli 0.13.1 headless via MCP)

| Problema | Contorno |
|---|---|
| `command_batch` com `add_text` dá `unknown command add_text` | no batch só entram **ids de comando** e `draw_path`/`draw_shape`. Para texto use `text.create` (`x,y,text,size,font,style,color`) ou chame a ferramenta `add_text` fora do batch |
| Título saiu **fino** com fonte Manrope | é fonte variável com padrão **ExtraLight (200)**. Passe `style:"ExtraBold"` (estilos: ExtraLight, Light, Regular, Medium, SemiBold, Bold, ExtraBold) no `text.create`. A ferramenta `add_text` **não tem** `style` |
| Forma nasce com traço preto de 1 pt e preenchimento branco | passe `fill` e `stroke:"none"` em todo `draw_shape`/`draw_path` |
| Gradiente `angle:90` saiu com o primeiro `stop` **embaixo** | 90° vai de baixo para cima. Para topo → base inverta os `stops` (ou use 270). Sempre confira no preview |
| `export`/`save_file` falha com `os error 3` (caminho não encontrado) | a **pasta não é criada**: crie antes (`mkdir`) |
| `doc_inspect` devolve JSON gigante (milhares de linhas) | use `depth:0`, `ids:[…]`, `kind:"Type"`, `limit`/`offset`; nunca o inspect inteiro depois de 10 objetos |
| Máscara de recorte: o objeto do **topo** vira a máscara e fica sem preenchimento | `object.clippingMask.make {ids:[conteúdo…, máscara]}`: a máscara por último/na frente. Resultado: grupo "Clip Group" com os limites da máscara |
| Coordenadas fora do esperado | unidade padrão é **pt** (612×792). Crie o documento com `units:"Pixels"` e o tamanho final em px; origem no canto superior esquerdo da prancheta 1, y para baixo |
| Mais de um documento aberto | `file.new` abre um novo e ativo; `document.activate {index}` troca. O MCP é uma sessão só: salve antes de fechar o cliente |
| PNG exportado do tamanho do documento (borrado no Instagram) | `export {format:"png", scale:2}` (pixels por pt; com unidade Pixels, 2 = retina) |
| SVG sem a fonte no computador do cliente | `outlineText:true` (texto vira curva). Para PDF: `options:{advanced:{outlineText:true}}` |
| Sombra e contorno de sticker | **testado e funciona:** `effects:[{effect:"stylize.dropShadow", params:{x:0,y:24,blur:40,opacity:35}}]` dentro do `draw_shape`; contorno branco de sticker = cópia da forma com `effects:[{effect:"path.offsetPath", params:{offset:14}}]` desenhada **antes** (atrás) da forma colorida. Efeito é "live" (vira filtro no SVG); para raster seguro exporte PNG |
| Gradiente 270° | 270 = primeiro `stop` no **topo** (testado: branco em cima, preto embaixo) |
| Image Trace lento ou borrado | `warnings` avisa se a imagem passa de 1500 px; reduza antes. Preset certo: ilustração `6 Colors`/`16 Colors`; logo `Flat Logo` (mode logo; recusa foto e degradê); traço `Line Art`; sombra `Silhouettes` |
| Tentou `layer.delete` sem alvo | passe `{ids:[…]}`; sem ids apaga a seleção atual |

## Catálogo útil (confira com `command_list {filter, brief:true}`; não invente ids)
`file.new`, `file.newPresets` (presets Social/Branding), `object.group`, `object.ungroup`, `object.clippingMask.make/release`, `layer.delete`, `pathfinder` (unite, minusFront, intersect, exclude, divide, trim, merge, crop, outline, minusBack), `transform` (dx, dy, rotate, scale, reflect, `copy:true`), `apply_effect` (`stylize.dropShadow`, `blur.gaussian`, `distort.roughen`, `warp.arc`, `path.offsetPath`, `pathfinder.add`), `create_graph`, `text_wrap`, `text.fontList {family}` (estilos e eixos), `text.missingFonts`, `imageTrace.make/makeAndExpand/presets`, `document.exportForScreens`, `document.formats`.

Fontes instaladas e úteis: Manrope (200–800), Inter, Montserrat, Anton, Morganite (a da capa aprovada), Source Sans 3, Source Serif 4, DM Mono, JetBrains Mono.

## Versão
O MCP usa o `vectorcraft-cli.exe` carregado quando o Claude abriu. O CLI está sendo atualizado de 0.13.1 para 0.16.0: depois do restart, rode `command_list {filter:"file.new"}` e uma receita de teste antes de confiar nesta tabela.
