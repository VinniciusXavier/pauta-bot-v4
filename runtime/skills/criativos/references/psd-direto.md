# PSD direto · sem HTML no meio

10/11/2026. A peça nasce no PhotoCraft e sai em PSD editável. O HTML deixa de ser o master.

## Por que sem HTML
- Dois motores (navegador e PhotoCraft) nunca dão o mesmo pixel: Soft Light, Overlay e texto diferem.
- O PSD montado depois do HTML saía como cópia achatada ou incompleta.
- O PhotoCraft já devolve a medida do texto (`bounds` e `lines`), que era o motivo de usar o navegador.

## Testado em 10/11/2026 (photocraft-cli 0.20.1)
Um `run` criou documento 1080 × 1350 com foto, curvas, dois textos e grão, e salvou em `.psd`. Lido de volta com `psd_tools`:

| Camada | Tipo no PSD |
|---|---|
| foto (`file.placeEmbedded`) | smart object com o JPG embutido |
| curvas | camada de ajuste |
| título e apoio (`type.create`) | camada de texto com o texto original |
| grão | pixel em Overlay |

**Não testado:** abrir esse PSD no Adobe Photoshop; fonte ausente na máquina de quem abre; o `psd_tools` avisou "Failed to read CurvesExtraMarker" na curva (conferir a curva no Photoshop).

## Contrato de editabilidade
| Elemento | Como entra | Nunca |
|---|---|---|
| Foto, recorte, ilustração, logo | smart object (`file.placeEmbedded`); o recorte é máscara, não pixel apagado | colar pixel solto |
| Texto | `type.create` + `type.setStyle`, com a fonte real da marca | texto rasterizado ou dentro da imagem |
| Cor e forma | camada de preenchimento ou forma vetorial | retângulo pintado |
| Luz, cor, contraste | camada de ajuste, presa por máscara de corte quando é de um elemento só | ajuste aplicado no pixel |
| Sombra | camada própria com nome (`Sombra_Contato`, `Sombra_Projetada`) ou estilo de camada | sombra fundida no recorte |
| Filtro | smart filter sobre smart object | filtro destrutivo |
| Grão | única camada de pixel permitida, no topo | — |
| Variação A/B | layer comps no mesmo arquivo | arquivos duplicados |
| Outros formatos | pranchetas com o mesmo smart object | refazer a peça |

Grupos nomeados pelo plano, de baixo para cima: `F_fundo`, `A_atmosfera`, `S_assunto`, `T_texto`, `R_marca`, `K_grade`, `X_grao`. Salve o `.psd` antes de exportar PNG ou JPG.

## Ajuste de texto sem navegador
`type.setStyle` devolve `bounds` e `lines` (largura e linha de base de cada linha).
1. Crie o texto em caixa (`box`) com o tamanho alvo.
2. Se `bounds` passar da caixa ou cruzar o `bounds` de outro texto, reduza o tamanho ou refaça a quebra.
3. No máximo 3 voltas. Na quarta, encurte o texto.
4. Exporte PNG e meça o contraste atrás de cada `bounds` (`criativos/scripts/contraste.mjs`).

Texto de ponto: `x,y` é a linha de base. Fonte variável: sempre `type.setStyle {weight}` depois do `type.create`.

## Descrição da cena
O diretor de arte escreve uma lista de camadas (de baixo para cima) e um script traduz em comandos da CLI. Campos por camada: `plano`, `tipo` (imagem, texto, forma, ajuste, grupo), `arquivo` ou `texto`, `caixa`, `estilo`, `mistura`, `opacidade`, `mascara`. **O script tradutor ainda não existe;** até lá, monte com `photocraft-cli run` seguindo o contrato acima.

## Script e técnicas provadas no piloto (11/11/2026)
O tradutor existe: `C:\Users\vinni\Desktop\APPS IA\Curso para fazer criativo\piloto-psicologo\montar.mjs` (`node montar.mjs cenas/<cena>.json` gera PSD, PNG e relatório com genes e conferência de texto). Tipos de camada: `forma` (rect, roundedRect, ellipse, line; cor chapada ou degradê com `opacityStops`), `texto`, `imagem` (smart object), `curvas`, `grao`. Extras por camada: `sombra` (uma ou várias), `girar` (graus + pivô do documento, vale para texto vivo), `clipar`, `mistura`, `opacidade`.

- **Sanduíche de relevo** (objeto com texto em cima: papel, camiseta, placa): foto do objeto embaixo → texto e formas → **cópia da mesma foto só com luz e sombra** por cima, em multiplicar. A cópia sai da foto em cinza menos ela mesma borrada (raio ~60), recentrada perto do branco e tingida no tom do material. A tinta passa a acompanhar vinco e dobra. Exemplo: `cenas/final-bilhete-v2.json`.
- **Pessoa na frente da palavra:** palavra gigante → retrato recortado como smart object com sombra suave na direção oposta à luz → véu em degradê na cor do fundo para a zona de leitura. A cabeça cobre só a base de uma ou duas letras; a palavra tem que continuar legível. Exemplo: `cenas/final-pausa.json`.
- Conferência de texto usa os `bounds` de antes do giro: em camada girada é aproximada, olhe o PNG.

## Rafe
Mesma cena, sem ativo pago: blocos de preenchimento no lugar das imagens e texto real. Serve para escolher a estrutura antes de gastar crédito.
