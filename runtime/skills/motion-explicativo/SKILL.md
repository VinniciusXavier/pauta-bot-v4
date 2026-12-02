---
name: motion-explicativo
description: "Vídeo explicativo de ritmo CALMO e muito rico em imagem: tutorial, explicação de processo ou ferramenta, apresentação de produto, institucional, aula curta, passo a passo. Câmera 2.5D com caminho (parallax de 5 a 8 camadas, profundidade de campo, desfoque de movimento, troca de cena por zoom-through), muitas imagens geradas e recortadas (fundos e objetos que passam atrás e na frente), texto entrando no tempo da fala, voz, trilha e SFX. Sem identidade fixa: fontes, cores e estilo vêm do pedido ou do cliente, nunca do Vinicius. Várias maneiras de movimento, uma qualidade só. Use quando pedirem vídeo explicativo, tutorial animado, motion de apresentação ou 'faz um motion calmo com muita imagem'. NÃO é para Reel/TikTok de gancho e retenção agressiva, nem identidade do Vinicius (→ motion); nem vídeo gravado de pessoa falando (→ motion, FilmCraft); nem animação de interface em código (→ animate)."
---

# Motion explicativo (câmera 2.5D, ritmo calmo, identidade neutra)

Receita do Reel "Motion feito com IA" (27/11/2026) **sem a marca dele**: o que fez a qualidade foi o método (câmera com destino, camadas em profundidade, muita imagem, texto no tempo da fala, conferência quadro a quadro), não as fontes nem as cores. Aqui o método fica; a identidade entra pelo briefing.

**Pronto** = roteiro aprovado → prévia (quadros-chave) aprovada → folha de contato com nota 8+ → MP4 com áudio conferido. **Limite:** 3 rodadas de correção por vídeo; render completo só depois do "sim" na prévia (≈15 min para 45 s a 60 fps).

## 0. Quando usar e quando não
| É daqui | Vai para outra skill |
|---|---|
| tutorial, passo a passo, explicação de ferramenta ou processo, apresentação, institucional calmo, aula curta | Reel de gancho, ritmo agressivo, retenção, identidade do Vinicius → `motion` |
| muita imagem e câmera, sem pessoa falando em cena | vídeo gravado com fala, corte, legenda → `motion` (FilmCraft) |
| vídeo de 20 s a 3 min, vertical, quadrado ou horizontal | animação de interface em código (CSS, React) → `animate` |

## 1. O que dá a qualidade (regras do método)
1. **Câmera com caminho.** Um trilho só do começo ao fim (ex.: entra, desce, atravessa, chega). A câmera se move de verdade (dolly, truck, pedestal, órbita leve), não só dá zoom.
2. **Troca de cena = a câmera atravessa algo** (objeto, porta, tela, cartão), nunca corte seco. A cena que entra já chega em movimento. O fade de 0,12 s a 0,18 s só esconde a emenda.
3. **Camadas em profundidade (5 a 8 por cena):** fundo → névoa → elemento atrás → texto → assunto recortado → elemento na frente (desfocado). Texto pode ficar **atrás** do assunto. Profundidade de campo faz o parallax não parecer papel recortado.
4. **Algo novo a cada 1 a 2 s**, sempre no tempo da palavra falada: palavra entrando, objeto, movimento de câmera, cartão, linha desenhando. **Um elemento novo de cada vez**, e todo movimento leva o olhar a algum lugar (nada se mexe "só para mexer").
5. **Muita imagem:** ≈ 20 a 30 imagens a cada 45 s, entre fundos (plates), recortes (objetos e figuras em camadas) e imagens de apoio. Metade vira camada na frente ou atrás.
6. **Texto que entra no tempo da fala**: mola amortecida + desfoque que assenta, uma palavra por vez. Número sempre com a frase.
7. **Nada cortado, nada atravessando nada.** Em todo quadro o elemento cabe inteiro (margem ≥ 4%), exceto entrada ou saída intencional pela borda; blur e sombra cortam na borda da camada, então aumente a camada.
8. **Primeiro quadro cheio** (tudo do quadro 0 já visível). Em vídeo que repete ou emenda (loop), o último quadro devolve o primeiro.
9. **Conferir olhando**: folha de contato (um quadro por momento, ou a cada 1,5 s) antes de qualquer render completo.

## 2. Identidade: nunca a do Vinicius (e nunca por padrão)
- **Tipografia, paleta e estilo vêm do pedido, da marca do cliente ou de uma referência.** Sem nada disso, proponha **uma** fonte de título + **uma** de texto e **uma** cor de destaque sobre fundo escuro ou claro, mostre o que assumiu e siga (nunca trave por falta de marca).
- Guarde tudo em **variáveis CSS** (`--bg --ink --muted --accent --surface --font`) no topo do HTML: trocar a identidade é trocar 6 linhas.
- Não importe fontes, cores, voz, texto nem imagens do Vinicius (Morganite, vermelho, clone de voz etc.). O caso de referência está em `references/caso-de-referencia.md` como **padrão de construção**, não como molde.
- Voz: **ElevenLabs v4, PT-BR com sotaque brasileiro** (regra global), com `voice_id` de `creative_list_voices`, nunca de memória. Voz clonada do Vinicius só se ele pedir.

## 3. Ritmo calmo (como adaptar o dinamismo)
| Parâmetro | Valor para vídeo calmo |
|---|---|
| Eventos novos | 1 a cada ~2 s (nunca mais de 1 a cada 1 s) |
| Curva da câmera | `eio` (ease in-out) lenta; `eio5` só no voo de troca de cena |
| Entrada de texto | mola ζ 0,7 a 0,9 (assenta sem sobra), 0,45 a 0,6 s |
| Whip-pan, tremor, flash | no máximo 1 de cada a cada 10 s, só em ponto de virada |
| Música | 80 a 100 bpm, −24 dB, ducking sob a voz; SFX suave por evento |
| Texto na tela | frases curtas, palavra-chave destacada por cor ou peso (nunca caixa atrás) |

## 4. Fluxo (ordem fixa)
1. **Briefing em 3 perguntas:** para quem é e o que a pessoa faz depois; tom (calmo e didático × institucional × produto); identidade (marca, referência, ou "decida você"). Formato: 1080×1920, 1080×1080 ou 1920×1080 (`setSize`).
2. **Estudar referências** (se houver): `ffmpeg -i ref.mp4 -vf "fps=4,scale=240:-1,tile=8x4" -frames:v 1 folha.jpg` (4 fps para estrutura, 15 fps nas transições). Escreva em 5 linhas o que acontece (como a palavra entra, como a cena sai, quanto dura). Pegue no máximo 2 vetores de cada uma. Referência é matéria-prima, não molde.
3. **Roteiro em cenas** (fala + o que aparece), ~110 a 130 palavras por 45 s. **O dono aprova antes de gerar voz e imagens.**
4. **Voz e tempo por palavra:** ElevenLabs v4 → `palavras.json` (transcrição por palavra) e envelope de volume (`env.json`) se quiser onda de voz na tela.
5. **Mapa de cenas e trava de efeitos:** uma ideia por tela, um **objeto condutor** (o que liga as cenas) e a **costura** de cada troca. Escolha os efeitos em `../motion/effectcraft/catalogo_efeitos.json` e `../motion/effectcraft/referencias/alternativas-de-motion/` e valide com `python ../motion/effectcraft/mapa_efeitos.py checar` (não repetir efeito seguido, máx. 40% básico, SFX em todo impacto). Maneiras de movimento: `references/maneiras-de-movimento.md`.
6. **Imagens** (seção 5). Custo dito antes, OK do dono.
7. **Código:** copie `exemplo/index.html`, troque os tokens, monte uma `Scene` por cena com `Lay` em profundidade e `draw(t)` que devolve a câmera (`scripts/engine25d.js`). Fontes por `@font-face` com caminho a partir da raiz servida.
8. **Conferir quadros-chave:** `node scripts/render.mjs <página> <pasta> --times 0,1.5,3.8,...` e `python scripts/folha.py <pasta> folha.jpg 6 216`. **Olhe a folha**: texto cortado, camada na ordem errada, halo no recorte, quadro 0 incompleto, elementos sobrepostos. Nota 1 a 10 em Mensagem, Legibilidade, Câmera, Variedade, Qualidade de recorte, Sync de som; corrija os 3 piores e repita até 8+ (máx. 3 rodadas).
9. **Render completo** (`node scripts/render.mjs <página> <pastaFrames> --fps 60`, em segundo plano) e **mix** (`python scripts/mix.py mix.json mix.wav`, configuração: `voice`, `dur`, `bpm`, `music_db`, `events:[[t,"Pasta/Som 1.wav",ganho_dB]]`; loudnorm −14 LUFS; `SFX_DIR` define a pasta de SFX).
10. **Montar:** `ffmpeg -framerate 60 -i frames/%05d.jpg -i mix.wav -c:v libx264 -pix_fmt yuv420p -crf 16 -c:a aac -b:a 192k -shortest out.mp4`. Para prévia leve: `-crf 20 -vf scale=720:-2`.
11. **Entregar:** MP4, capa (um quadro), legenda, ficha (imagens, custo). Diga o que **não** foi conferido (som ouvido, sincronia).

## 5. Imagens (Magnific, em lote)
- **Modelo e custo:** `images_generate` com `mode:"imagen-nano-banana-2-1"`, `resolution:"1k"`, `aspectRatio` 9:16 / 1:1 / 16:9. **≈ 50 créditos por imagem**: rode `simulate_cost` e `account_balance` antes, diga o total e espere o OK (24 imagens ≈ 1.200 créditos). Nunca Firefly. Reaproveite imagens que o dono já tem antes de gerar.
- **Três tipos:** (1) **plates** de fundo ("... clean background, no subject, vertical, depth"), (2) **recortes** de objeto/figura em **fundo verde chapado** (`isolated on a flat solid chroma green background (#00FF00), full object visible with margin`), (3) **imagens de apoio** (cenário, interface, mesa).
- **Recorte:** `python scripts/chroma.py raw/x.png cut/x.png` (alfa suave + despill + corte no bbox). Confira a borda sem halo. Fundo verde nunca em objeto verde.
- **Baixe na hora:** os links do Magnific e do ElevenLabs têm token e expiram; salve em `assets/raw/` assim que gerar.
- **Coerência:** mesma direção de luz e família de cor em todos os prompts do vídeo (descreva no prompt), para as camadas conviverem.

## 6. Pegadinhas (aprendidas no caso de referência)
- A **primeira passada sempre sai com texto cortado, quadro 0 incompleto e sobreposições**: por isso a folha antes do render completo.
- O motor **aquece** (passa por todas as cenas para decodificar imagem e fonte) antes de `READY`; sem isso o 1º quadro sai sem fonte.
- Render no Git Bash: `export MSYS_NO_PATHCONV=1` e caminhos da página começando por `/` a partir de `MOTION_ROOT` (padrão `C:/Users/vinni`).
- `window.seek(t)` é **função pura**: sem `setTimeout`, `requestAnimationFrame`, `Math.random` (use `rand(seed)`), transições CSS.
- Não deixe a câmera passar de `z >= d` de uma camada visível (ela some ao passar rente: use isso só na troca de cena).
- Texto com `white-space: nowrap` em camada com `d > 1` fica **maior** na tela: calcule pelo tamanho projetado, não pelo `font-size`.
- Som: confira se o SFX existe com a extensão certa (`.wav` × `.mp3`) antes de mixar.

## 7. Arquivos
| Arquivo | Para quê |
|---|---|
| `scripts/engine25d.js` | motor 2.5D: câmera, camadas, profundidade de campo, desfoque de movimento, texto no tempo, executor `seek/READY` |
| `scripts/render.mjs` | quadros JPG pelo Chromium (`--times` para prévia, `--fps 60` completo) |
| `scripts/chroma.py` · `scripts/folha.py` · `scripts/mix.py` | recorte de fundo verde · folha de contato · mixagem voz + trilha + SFX −14 LUFS |
| `exemplo/index.html` | exemplo mínimo e neutro (2 cenas, texto atrás do assunto, zoom-through, trilho vertical) já testado |
| `references/maneiras-de-movimento.md` | catálogo das maneiras de movimento com receita no motor |
| `references/caso-de-referencia.md` | como o Reel de 27/11/2026 foi construído (11 cenas, números, mapa de efeitos) |
| `../motion/effectcraft/referencias/aprendizados-reel-motion-ia.md` | o que foi reprovado nesse Reel e as regras que saíram (objeto age sobre o conteúdo, trilha alinhada em grade, lupa com zoom real, sem vetor fake sobre foto) |
| `../motion/effectcraft/referencias/rig-objetos-e-personagens.md` | rig no motor: pivô, parenting por `div` aninhada, follow-through, IK de 2 ossos, idle, puppet; receitas de cabeça que abre, lupa, ponteiro, dobradiça |
| `../motion/effectcraft/referencias/after-effects-aprofundamento.md` | árvore de deformação, IK/FK sem salto, morph por vértices, tracking planar com oclusão, fonte variável, motion blur × Echo × smear, procedural com função |
| `../motion/effectcraft/referencias/puppet-e-manga-animation.md` | puppet (malha em canvas pronta), vento por filtro SVG, limited animation 2s/3s, smears, piscar, olhar, visemas |

Alternativa de motor: HyperFrames (skill `hyperframes`) ou EffectCraft (skill `motion`) quando o pedido pedir timeline editável; o método acima vale igual.
