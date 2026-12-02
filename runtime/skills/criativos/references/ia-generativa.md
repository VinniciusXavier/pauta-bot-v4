# IA generativa — prompt de fotógrafo, Magnific (padrão) / Firefly (só se pedido) e auditoria

> **Prioridade (24/10/2026):** imagem por IA = **Magnific** (`images_generate`, `images_expand`, `images_relight`, `images_upscale`, `images_remove_background`, etc.). A seção 3 abaixo descreve o Firefly e só vale se o Vinicius pedir Firefly explicitamente. A auditoria da seção 4 vale para qualquer gerador.

## 1. Princípio

A IA gera **matéria-prima** (cenário, luz, textura, objeto, extensão de canvas). A peça final — tipografia, preço, logo,
selos, CTA, ajustes de cor e composição — é montada no **PhotoCraft**. Gere **sem texto** e **com espaço livre**
onde a tipografia vai entrar.

## 2. Como escrever o prompt (pense como fotógrafo, não como buscador)

Estrutura (em inglês costuma render melhor; até 1500 caracteres no Firefly Image 5):

```text
[TIPO DE FOTO] + [SUJEITO e ação] + [CENÁRIO/superfície] + [LUZ: direção, dureza, temperatura]
+ [CÂMERA: lente, ângulo, profundidade de campo] + [COMPOSIÇÃO: onde fica o sujeito, onde fica o espaço vazio]
+ [PALETA/MOOD da Ficha de Tom] + [TEXTURA/acabamento] + [restrições: no text, no logos, no watermark]
```

Exemplo (rota "Tensão", garrafa térmica, 9:16):
```text
Commercial product photograph of a matte black stainless steel water bottle standing on hot beach sand at noon,
ice cubes visible through a small open cap, condensation droplets, harsh overhead sunlight with crisp short shadow,
shot at low angle with 85mm lens, shallow depth of field, bottle placed in the lower third, clean empty sky in the
upper half reserved for headline, warm sand tones contrasted with deep black product, subtle film grain,
photorealistic, no text, no logos, no watermark.
```

Boas práticas:
- **Um sujeito, uma ação, uma luz.** Prompts com 5 ideias geram imagem confusa.
- **Reserve o espaço do texto no prompt** ("empty upper half for headline", "negative space on the left").
- **Luz é o que mais muda a qualidade:** diga a direção ("soft window light from the left", "rim light from behind").
- **Lente comunica emoção:** 24–35 mm envolvente/dramática; 50 mm natural; 85–105 mm produto/retrato com fundo limpo; macro para textura.
- **Evite** termos vagos ("bonito", "incrível", "8k ultra HD masterpiece") — descreva o que se vê.
- **Produto real do cliente não deve ser recriado pela IA** (rótulo/forma saem errados). Gere o **cenário** e componha a
  foto real do produto por cima no PhotoCraft (`file.placeLinked`), ou use composite/fill em volta da foto real.
- **Referência do usuário:** use como referência de **estilo/luz/composição**, nunca peça "igual a esta". Descreva no
  prompt só os 2 vetores escolhidos (ver [pensamento-criativo.md](pensamento-criativo.md)).

## 3. Firefly MCP — qual ferramenta usar

Regras do servidor: **gera custo em créditos** e exige `confirm: true` — só execute quando o usuário pediu a ação.
Faça `upload_image` de arquivo local só com autorização. Uma variação por chamada (`numVariations` máx. 1).
Se der timeout, use `get_job_status` antes de reenviar.

| Necessidade | Ferramenta | Observações |
|---|---|---|
| Gerar cena/imagem do zero | `generate_image5` | `aspectRatio`: 1:1, 4:3, 3:4, 16:9, 9:16 (para 4:5 → gere 3:4 e corte com `image.crop` no PhotoCraft) · `resolutionLevel` até 4MP |
| Editar imagem com instrução em linguagem natural | `generate_image5` + `referenceBlobs` (1 imagem, via `uploadId`) | Com referência, `aspectRatio` omitido ou `auto` |
| Mudar proporção / estender cenário | `generative_expand` | Ex.: 1:1 → 9:16 sem esticar o sujeito |
| Trocar/adicionar/remover área com máscara | `generative_fill` | Máscara folgada, prompt descrevendo só a área |
| Colocar produto real num cenário | `generate_object_composite` / `precise_composite` / `adaptive_composite` | Depois casar cor e sombra no PhotoCraft |
| Variações de uma imagem aprovada | `generate_similar` | Para A/B de gancho visual |
| Aumentar resolução | `upscale_image` | Antes do ajuste fino e da nitidez final |

Fluxo padrão de execução:
1. Rascunho de baixa resolução (1MP) para validar a rota → mostrar ao usuário.
2. Aprovada a rota: versão final (4MP) → `upscale_image` se necessário.
3. Montagem no PhotoCraft: recorte, cor, sombras, grading, tipografia real (`type.create`).
4. Render de preview e checagem (miniatura + 100%).
5. Máximo 3 rodadas por peça; depois disso, pare e apresente opções.

## 4. Auditoria obrigatória de toda imagem gerada

Olhe a imagem em 100% e em miniatura. Reprove/corrija no PhotoCraft se houver:
- **Anatomia:** dedos, unhas, dentes, orelhas, articulações, olhos assimétricos.
- **Texto e logos falsos:** letras "quase legíveis" em embalagens, placas, roupas → apagar (`paint.remove` / `edit.contentAwareFill`) ou substituir por texto real (`type.create`).
- **Luz incoerente:** sombras em direções diferentes, reflexo que não corresponde à fonte, catchlight errado no olho.
- **Física e geometria:** objetos flutuando, linhas retas tortas, garrafas/telas deformadas (`edit.perspectiveWarp`), perspectiva que não fecha.
- **Reflexos e transparências:** vidro, metal e água refletindo o que não existe na cena.
- **Bordas e emendas:** halo (`layer.matting.defringe`), mudança brusca de nitidez, padrão repetido.
- **Textura "cera":** pele/superfícies lisas demais → grão sutil (`filter.noise.addNoise`), textura via separação de frequências, `filter.cameraRaw` (`texture` +).
- **Semelhança indevida:** rosto parecido com pessoa real/celebridade, marca de terceiros → descartar.
