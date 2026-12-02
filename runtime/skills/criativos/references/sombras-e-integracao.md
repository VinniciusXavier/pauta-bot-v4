# Sombras e integração (sem "mancha cinza", sem "aura preta")

Origem: vídeo do @designerdequalidadee (sombra automática × sombra feita à mão), enviado pelo Vinicius em 24/11/2026, mais tutoriais da lista da Format (format.com/pt/magazine/resources/photography/photoshop-tutorials). Tudo abaixo foi rodado no PhotoCraft e o resultado olhado (✔), salvo onde marcado ○.

## 1. O erro que denuncia peça amadora
- **Sombra automática** (Estilo de camada > Sombra projetada, padrão 75% · 120° · 18 px · 12 px, preta): vira uma **mancha cinza** colada na borda. Não se projeta na superfície, e o recorte parece **adesivo de parede descolando**.
- **Aura preta no texto**: a mesma sombra padrão no título cria um halo sujo em volta das letras. Em miniatura de feed (grade do perfil) entrega que o post é amador.
- Regra: **a sombra padrão não vai para a peça final.** Use uma das receitas abaixo.

## 2. Sombra de recorte: duas camadas, feitas para a superfície ✔
A ideia do vídeo: a sombra é uma **camada própria entre o fundo e o recorte**, com a **cor do fundo** (um tom mais escuro e quente dele, nunca preto/cinza), e tem duas partes:
1. **Contato:** uma linha **bem fina, colada** onde o objeto encosta (pé, base). Densa, perto de 70% de opacidade.
2. **Difusa:** conforme se afasta do ponto de contato, a sombra abre, **esmaece e fica macia** (pincel dureza 0%, tamanhos maiores, opacidades de 18 a 35%).

**Receita testada (PhotoCraft):**
```
layer.new.layer {"name":"Sombra"}                       # fica entre o fundo e o recorte
paint.stroke {"points":[[x1,y],[x2,y]],"size":150,"hardness":0,"opacity":0.18,"color":"#5c4636","mode":"multiply"}   # difusa
paint.stroke {"points":[[x1,y],[x2-40,y]],"size":60,"hardness":0,"opacity":0.35,"color":"#5c4636","mode":"multiply"}  # média
paint.stroke {"points":[[x1-30,y-3],[x2-20,y-3]],"size":16,"hardness":0,"opacity":0.75,"color":"#4a3526","mode":"multiply"}  # contato
# só depois o recorte (shape.create / file.placeEmbedded): ele entra ACIMA da camada Sombra
```
- **Cor:** amostre o fundo e escureça (mesma matiz, menos luz). Em fundo bege, marrom quente; em fundo azul, azul-marinho.
- **Direção:** a sombra cai para o lado oposto da luz. Mesma luz em todas as camadas da peça.
- **Retrato na parede:** mesma receita, só que a camada Sombra fica atrás da pessoa, na parede, macia e deslocada para o lado oposto da luz.

## 2b. Sombra realista com Desfoque de trajeto (vídeo "Como fazer sombra realista no Photoshop", youtube.com/watch?v=oYQxdR0qVso) ✔
Transcrito do vídeo (80 s, legenda automática). Passos dele:
1. **Sombra projetada** no estilo de camada (configuração base, ele passa as dele).
2. Botão direito em "Efeito: Sombra projetada" > **Criar camada**: a sombra vira uma **camada de pixels** separada.
3. Na camada da sombra: **Filtro > Galeria de desfoque > Desfoque de trajeto**.
4. Puxar a linha do trajeto na **horizontal e bem comprida**. Em Desfoque básico, **Flash de sincronização traseiro**. Subir a **velocidade** e a **velocidade do ponto final**; o **estreitamento** (ele deixa **17%**) afina e faz a sombra sumir ao longe.
5. OK, e baixar a **opacidade** da camada se quiser.
O efeito: em vez de uma borda dura e uniforme, a sombra **se alonga e esmaece** com a distância, como sombra de verdade.

**Receita no PhotoCraft (testada e olhada):**
```
layer.layerStyle.dropShadow {"color":"#4a3526","opacity":70,"angle":180,"distance":60,"size":14,"useGlobalLight":false}
layer.layerStyle.createLayer {}                  # a sombra vira camada "<nome>'s Drop Shadow", abaixo do recorte
layer.list {}                                    # pegue o id da camada de sombra (o ativo continua sendo o recorte)
layer.select {"layer":<id da sombra>}
filter.blurGallery.pathBlur {"speed":60,"taper":17,"startX":0.45,"startY":0.5,"endX":0.95,"endY":0.5}
layer.setProps {"opacity":0.75}                  # opcional
```
- `taper` ~17 (o do vídeo) e `speed` 60 deram sombra que alonga e some; `speed` 140 + `taper` 40 some mais rápido. O "flash traseiro" não existe como opção no PhotoCraft; o resultado é parecido.
- `angle`: 180 joga a sombra para a **direita**; 0, para a esquerda (nesta versão). Confira no PNG.
- Pegadinha: depois de `createLayer` o filtro dá erro "filters need a pixel layer" porque a camada ativa continua a forma. Sempre `layer.select` na camada da sombra antes.

**Qual usar:** (A) contato + difusa feita à mão (seção 2) para pé/base no chão; (B) silhueta projetada (seção 3) para luz direcional; (C) este desfoque de trajeto para sombra que alonga e some. Para o mais realista, **combine**: contato fino na base + sombra alongada com desfoque de trajeto.
## 3. Sombra projetada de verdade (silhueta no chão) ✔
Para objeto de pé com luz direcional (garrafa, produto, pessoa de corpo inteiro):
```
layer.duplicate                                  # duplica o recorte (vetor ou pixel)
layer.rasterize.shape                            # só se for forma
edit.fill {"contents":"color","color":"#4a3526","preserveTransparency":true}   # silhueta escura
edit.transform {"rect":[x0,y0,x1,y1],"quad":[[TLx,TLy],[TRx,TRy],[BRx,BRy],[BLx,BLy]]}   # deita no chão; base fixa no ponto de contato
filter.blur.gaussianBlur {"radius":14}
layer.setProps {"blend":"Multiply","opacity":0.5,"name":"Sombra projetada"}
layer.arrange.sendBackward                       # atrás do recorte
```
Quanto mais longe do contato, mais macia e fraca: adicione uma máscara de degradê (`layer.layerMask.hideAll` + `paint.stroke` com `target:"mask"`, ou revealAll com degradê) ○.

## 4. Texto sem aura preta ✔
| Opção | Quando | Como |
|---|---|---|
| **Degradê (scrim) atrás do texto** | texto sobre foto | `shape.create {"kind":"rect","rect":[0,0,1080,520],"fill":{"gradient":{"stops":[[0,"#052a4a"],[1,"#052a4a"]],"angle":270,"style":"linear","opacityStops":[[0,0.6],[1,0]]}}}` e o texto por cima. **Angle 270 = escuro no topo, some para baixo** (angle 90 faz o contrário) |
| **Sombra colorida, grande e baixa** | título sobre fundo colorido | `layer.layerStyle.dropShadow {"color":"#06304f","opacity":38,"angle":100,"distance":22,"size":46}`: cor do fundo escurecida, não preto |
| **Contorno fino** | texto claro sobre foto movimentada | `layer.layerStyle.stroke` em tom do fundo ○ |
Teste: reduza a 150 px. O texto lê sem halo? Se sim, aprovado.

## 5. Silhueta como sombra narrativa (Telling Stories With Shadows)
Uma sombra de **outra figura** atrás do sujeito, na parede: selecionar o sujeito e copiar para camada própria; levar a segunda figura, preencher de preto, **colocar entre o fundo e o sujeito**, espelhar para a mesma direção, desfocar e baixar a opacidade. PhotoCraft: `select.subject`/`layer.removeBackground`, `edit.fill` com `preserveTransparency`, `edit.transform.flipHorizontal`, `filter.blur.gaussianBlur`, `layer.setProps` ○.

## 6. Outras técnicas úteis da lista da Format
Lidas as páginas acessíveis e, por transcrição, 4 vídeos do YouTube (seção 6b). Ficaram de fora os de efeito de fantasia (rugas, abdômen, vampiro, neve, Homem de Ferro etc.), que não servem a criativo de cliente. As entradas 9 (texto realista) e 28 (feixe de luz) da Format são só descrição, sem link.
| Técnica | Resumo | PhotoCraft |
|---|---|---|
| **Franja de borda (halo) em recorte** (Phlearn) ✔ | Todo recorte guarda um anel da cor do fundo antigo, pior no cabelo. Camada **presa (clipping) em modo Hue**, pintada com a cor do próprio cabelo/borda: muda só a matiz, mantém brilho e textura. Segunda camada presa em **Color** com um toque da cor do fundo novo (luz ambiente) | `layer.new.layer {"mode":"Hue","clipToPrevious":true}` + `paint.stroke {"color":cor_da_borda}`; depois outra camada `mode:"Color"` · também `layer.matting.defringe` |
| **Look cinematográfico** (Phlearn) ✔ | Camada de cor sólida em **Exclusion a ~30%** (azul saturado) separa o azul nas sombras e o complemento nas altas luzes; barras pretas 16:9 por cima fecham o enquadramento | `layer.newFillLayer.solidColor {"color":"#0033ff"}` + `layer.setProps {"blend":"Exclusion","opacity":0.3}` + `shape.create` das barras |
| **Logo em perspectiva sobre superfície** (Photoshop Training Channel) ○ | Distorcer só pelos cantos estica o logo. Antes, descobrir a **proporção real** da superfície com o corte em perspectiva; criar um **Smart Object de espaço reservado** com essa proporção, distorcido aos cantos; o logo entra dentro dele. Camada em **Multiply** deixa passar as sombras da superfície; ajustes presos (Níveis, Matiz/Saturação) igualam brilho e cor; máscara para o que fica na frente | `image.perspectiveCrop`, `layer.smartObjects.convertToSmartObject`, `edit.transform {quad}` ou `edit.perspectiveWarp`, `layer.smartObjects.replaceContents`, `layer.setProps {blend:"Multiply"}` |
| **Profundidade de campo** (Medialoot) ○ | Duplicar a camada; máscara do assunto na de cima; **Desfoque de lente** na de baixo (raio 85, curvatura 100, brilho 2, limiar 100); o halo de desfoque que vaza se esconde **reduzindo um pouco a camada de fundo** | `layer.duplicate`, `layer.removeBackground`, `filter.blur.lensBlur {"radius":85,"bladeCurvature":100,"brightness":2,"threshold":100}`, `edit.transform {"scaleX":96,"scaleY":96}` |
| **Máscara de elemento transparente (vidro, água)** (Tuts+) ○ | Procurar o **canal de maior contraste**, duplicar, reforçar com **Aplicar imagem**/Níveis e usar como máscara: preserva transparência variável | `channel.duplicate`, `image.applyImage`, `image.adjustments.levels`, `select.loadSelection`, `layer.layerMask.revealSelection` |


## 6b. Técnicas tiradas dos vídeos do YouTube da lista (transcritos)
| Vídeo | Técnica útil para criativo | Passos e números |
|---|---|---|
| **Efeito de texto em papel recortado** (Y75J5LE5iR0) ○ | Fundo e letras com relevo de papel | Fundo: forma + cor + estilos: **Sobreposição de padrão** (textura de papel) em Linear Burn 30%; **Sobreposição de gradiente** em Overlay 25%, ângulo 65. Letras: **Chanfro e entalhe** interno, tamanho 250, suavizar 16, luz global desligada, ângulo −145°, altitude 30°, realce em Overlay branco 15%, sombra em Linear Burn na **cor do fundo escurecida** 10%; **Sombra interna** branca 20%, distância 1, tamanho 1; ruído 5%; sombra projetada em **Screen branca** (luz de borda) distância 1, tamanho 1. Depois duplicar a camada, preenchimento 0%, e usar as opções de mesclagem para a segunda borda. PhotoCraft: `layer.layerStyle.patternOverlay/gradientOverlay/bevelEmboss/innerShadow/dropShadow` |
| **Pôster de texto de alguém** (pBGXksqYzeQ) ○ | Retrato feito de texto | Dessaturar a foto; Níveis com saída entre 110 e 120 (clareia o preto); camada de texto (12 pt, branco) cobrindo; `Filtro > Distorcer > Deslocar` com a foto como mapa, **Overlay**; camada de ajuste **Gradiente em modo Color** para dar cor. PhotoCraft: `image.adjustments.levels`, `filter.distort.displace`, `layer.setProps {"blend":"Overlay"}`, `layer.newAdjustmentLayer.gradientMap` / `layer.newFillLayer.gradient` com `blend:"Color"` |
| **Reflexo na água** (eIq8WGkAygA) ○ | Reflexo de produto ou paisagem | Aumentar o canvas em 200% para baixo; copiar, **espelhar na vertical** e encaixar embaixo (guia no centro); **desfoque de movimento** 90° / 35 px; mesclar e **borrar** com dedo 10% para irregularidade; camada de ondulação: branco + **ruído 400% gaussiano monocromático** + desfoque de movimento 0° / 50 px + Níveis (147 / 1,53 / 219) + **transformar em perspectiva** (ondas maiores embaixo). PhotoCraft: `image.canvasSize`, `edit.transform.flipVertical`, `filter.blur.motionBlur`, `filter.noise.addNoise`, `image.adjustments.levels`, `edit.transform {quad}` |
| **Luz neon** (l9S_4swRM1A, 22 min) ○ | Letreiro neon | Texto/elipses com traço branco; apagar trechos com máscara de camada; o brilho vem de **estilos de camada empilhados** (brilho interno e externo na cor do neon) e uma cópia desfocada em Screen. PhotoCraft: `layer.layerStyle.outerGlow/innerGlow/stroke`, `filter.blur.gaussianBlur`, `layer.setProps {"blend":"Screen"}` (parte final do vídeo não lida: o transcrito passou do limite) |
## 7. Checklist de sombra antes de entregar
- [ ] Nenhuma sombra padrão preta/cinza visível
- [ ] Cor da sombra = fundo escurecido, mesma matiz
- [ ] Contato fino e denso + parte difusa que some com a distância
- [ ] Todas as sombras da peça apontam para o lado oposto da mesma luz
- [ ] Texto lê a 150 px sem halo (degradê ou sombra colorida macia)
