# Formatos, safe zones e limites por plataforma

> Especificações mudam. Os números abaixo são o padrão de mercado em 2026; quando o arquivo for para veiculação,
> confirme na central oficial (Meta Ads Guide, TikTok Ads specs, Google Ads Help, YouTube Help).

## 1. Tamanhos de produção

| Canal | Formato | Tamanho (px) | Uso |
|---|---|---|---|
| Meta feed | 4:5 | 1080 × 1350 | Padrão para feed: ocupa mais tela no celular |
| Meta feed | 1:1 | 1080 × 1080 | Alternativa / carrossel |
| Meta Stories/Reels | 9:16 | 1080 × 1920 | Tela cheia |
| Carrossel Meta | 1:1 ou 4:5 | 1080 × 1080 / 1350 | Todos os cards com a mesma proporção |
| TikTok | 9:16 | 1080 × 1920 | Nativo; estética menos "anúncio" |
| YouTube thumbnail | 16:9 | 1280 × 720 | Até 2 MB · lido em ~120–360 px de largura |
| Google Display (upload) | vários | 300×250, 336×280, 728×90, 300×600, 320×50, 160×600, 970×250 | Peso baixo (tradicionalmente ≤150 KB) |
| Google Responsive/PMax | 1.91:1 · 1:1 · 4:5 | 1200×628 · 1200×1200 · 960×1200 | Imagem sem texto sobreposto funciona melhor |
| LP hero desktop | ~16:9 / 21:9 | 1920 × 1080 / 2560 × 1080 | Prever corte mobile (área segura central) |
| LP hero mobile | 4:5 / 9:16 | 1080 × 1350 / 1080 × 1920 | Texto em HTML, não na imagem, quando possível |

## 2. Safe zones (deixar livre de texto, logo e CTA)

| Formato | Topo | Base | Laterais |
|---|---|---|---|
| Stories 9:16 | ~14% (≈270 px) | ~14–20% (≈270–380 px) | ~6% (≈65 px) |
| Reels 9:16 | ~14% (≈270 px) | ~35% (≈670 px) — legenda e botões | ~6% + coluna direita de ícones |
| TikTok 9:16 | ~8–10% | ~20–25% | coluna direita ~120 px (ícones) |
| Feed 4:5 / 1:1 | margem ~5–6% | margem ~5–6% | margem ~5–6% |
| Thumbnail YouTube | — | canto inferior direito (selo de duração) | — |

Regra prática para 9:16 que roda em Stories **e** Reels: mensagem e CTA no **terço central**.

## 3. Texto na imagem

- Meta não reprova mais por "20% de texto", mas **menos texto costuma entregar melhor**. Alvo: headline ≤ 7 palavras + CTA.
- Tamanho mínimo prático em canvas 1080 px: headline ≥ 60–80 px; texto de apoio ≥ 32–40 px; nada abaixo de ~28 px.
- Contraste: alvo ≥ 4.5:1 para texto pequeno, ≥ 3:1 para títulos grandes.

## 4. Exportação

| Destino | Formato | Observação |
|---|---|---|
| Anúncio com foto | JPG 75–85%, sRGB | Peso típico 200–600 KB em 1080 px |
| Gráfico chapado / transparência | PNG | Comprimir (TinyPNG/Squoosh) |
| LP / web | WebP 75–85% | Fornecer também JPG de fallback se o construtor exigir |
| Display Google upload | JPG/PNG/GIF | Respeitar o limite de peso do formato |

Nomenclatura: `cliente_campanha_formato_variacao_data.jpg` → `netpack_bf25_4x5_vB_1021.jpg`.

## 5. Adaptação entre formatos (ordem de trabalho)

1. Crie a peça-mestra no formato mais restritivo de composição (geralmente 9:16 ou 4:5).
2. Pranchetas para os demais; mesmos Smart Objects (Ctrl+J compartilha conteúdo).
3. Reposicione — não apenas escale: no 1:1 a headline costuma ir para o lado; no 9:16, para o terço superior-central.
4. Falta cenário? Generative Expand / `generative_expand`, depois revise bordas.
5. Rode o checklist em **cada** formato (safe zone muda por formato).
