---
name: "motion"
description: "Skill ÚNICA de vídeo e motion do Vinicius (fundiu a video-studio em 27/10/2026). Use para qualquer vídeo: editar/cortar/legendar/renderizar vídeo falado (FilmCraft); motion e efeitos (EffectCraft: parallax, fundo, tracking, zoom, transições, legenda dinâmica); elementos 3D e profundidade (coisa atrás/na frente da imagem, sem cortar nem quebrar); RIG e PUPPET (dar vida a objeto, estátua, mascote ou personagem: tampa que abre, ponteiro, braço, cabelo e tecido se mexendo, piscar, respirar, smears e mangá/anime animation); Reel/TikTok/Short/YouTube/anúncio/vídeo animado/carrossel animado; GANCHOS e roteiro de vídeo curto (hook, retenção, anti-IA); narração, música e SFX (ElevenLabs v4 PT-BR, Magnific, VoiceStudio); imagem, vídeo gerado e 3D por Magnific. Sozinha é NEUTRA (método sem marca, serve para qualquer projeto); estilo de cliente/perfil só pelos modelos /motion-<modelo> (ex.: motion-xavier-webp = estilo do Vinicius; lista em modelos/INDICE.md). FFmpeg/HyperFrames por código é o plano B (ffmpeg/PLANO-B.md). Não é para animação de interface em código (CSS/Framer/React Native → animate ou /design animar) nem para pauta e calendário de perfil (→ estudio-instagram)."
---

# Motion Studio (Vinicius + Leonam Alves)

Uma skill só para o ciclo do Reel em motion: **gancho → roteiro → aprovação → voz → motion → prévia → render → loop**.
Fusão de quatro coisas: o Motion Studio original do Vinicius, a skill `motion-effectcraft` e o banco `hooks-virais-br` do Leonam Alves (github.com/le0nam6) e, desde 27/10/2026, a antiga `video-studio` (FFmpeg/HyperFrames, hoje em `ffmpeg/PLANO-B.md`).
**Ordem de quem vence:** regras obrigatórias do Vinicius (CLAUDE.md global: áudio ElevenLabs v4 PT-BR, imagem Magnific, Formato · Tempo · Curva · Loop) → técnica de motion e gancho do Leonam → o resto. O que o Vinicius tinha e não conflita foi mantido.

**Pronto** = roteiro aprovado → prévia aprovada → folha de contato com nota 8+ → entrega da seção 1.9. **Limite:** 3 rodadas de correção por vídeo; depois disso, mostre o que falta e pergunte.
**Não é aqui:** vídeo explicativo/tutorial de ritmo calmo, com câmera 2.5D e muita imagem, **sem a identidade do Vinicius** → `motion-explicativo`; animação de interface em código (CSS, Framer, React Native) → `animate` / `/design animar`; criativo estático → `criativos`; pauta, calendário e números de perfil → `estudio-instagram`.

Material de apoio (leia sob demanda, caminhos relativos a esta pasta):
- `effectcraft/EFFECTCRAFT.md` (as regras na íntegra), `effectcraft/GUIA.md` (princípios e reprovações), `effectcraft/REFERENCIAS-E-MARCA.md` (etapa de estudo de 3 vídeos de referência + marca em `estilo/ESTILO.md`), `effectcraft/referencias/receitas.md`,
  `effectcraft/referencias/pegadinhas-effectcraft.md`, `effectcraft/referencias/ficha-tecnica.md`, `effectcraft/lib/base.jsx`,
  `effectcraft/exemplos/*` (guarana-jesus, diverno = motor atual, redbull-v2 = grifo/coroa 3D/estalo, nubank, dossie, grupo-mateus, nrr-day-case), `effectcraft/ferramentas/*` (`quadros_referencia.py`, `pico_sfx.py`, `folha.py`, `conta_tokens.py`).
- **Pacote Zyman Cast integrado em `effectcraft/`:**
  - `effectcraft/catalogo_efeitos.json` (59 efeitos catalogados) + `effectcraft/mapa_efeitos.py` (trava obrigatória: rode `python effectcraft/mapa_efeitos.py modelo` e `checar` antes de animar para impedir efeito repetido em cenas seguidas, excesso de efeito básico > 40% ou cena de impacto sem SFX; valide quadros no fim com `effectcraft/conferir_quadros.py`).
  - `effectcraft/referencias/tutoriais/LEIA.md` (cardápio de câmera 3D, tracking, Apple SaaS, Ilha Dinâmica, glow anime, logo que se desenha) e `effectcraft/referencias/alternativas-de-motion/README.md` (variações extras testadas em JSX — use pelo menos 1 alternativa por vídeo).
  - `effectcraft/referencias/prompt-motion.md` (objeto condutor, costuras entre cenas, arco de energia, zona segura do Reels) e `effectcraft/referencias/v2-dopaminergico/DIRETRIZES.md` (ritmo de retenção v2).
- **Motor 2.5D em HTML (câmera com caminho, profundidade de campo, borrão de movimento):** `../motion-explicativo/scripts/engine25d.js` + `effectcraft/referencias/aprendizados-reel-motion-ia.md` (caso de 27/11/2026: o que funcionou, o que foi reprovado e as regras de **método** que saíram disso; as escolhas de marca desse caso valem só no `motion-xavier-webp`; **leia antes de qualquer Reel com câmera e muitas imagens**).
- **Rig de objetos e personagens:** `effectcraft/referencias/rig-objetos-e-personagens.md` (pivô, parenting, follow-through, IK de 2 ossos, idle, puppet no HTML; receitas: cabeça que abre e solta objetos, lupa que amplia de verdade, ponteiro de relógio, dobradiça). Use rig em vez de vídeo de IA (vídeo de IA só com pedido explícito: gasta muito crédito).
- **After Effects por capacidade:** `effectcraft/referencias/after-effects-aprofundamento.md` (árvore de deformação, pinos não equivalentes, troca IK/FK sem salto e testes de rig, morph com correspondência de vértices, tracking planar com oclusão e integração no Mocha AE, fonte variável por eixo, motion blur × Echo × smear, procedural com função narrativa).
- **Puppet, mangá animation e limited animation:** `effectcraft/referencias/puppet-e-manga-animation.md` (deformar a própria imagem: pinos de base e de ponta, Starch no rosto, malha em canvas pronta para o motor HTML, Turbulent Displace por filtro SVG, animação em 2s/3s, smears de 1–3 quadros, piscar, olhar e visemas).
- `ffmpeg/PLANO-B.md` + `ffmpeg/talking-head-reel.md` (plano B por código: FFmpeg/HyperFrames; a `motion` vence em qualquer conflito).
- `filmcraft/FILMCRAFT.md` (corte, fala, legenda, áudio, exportação: receita testada e pegadinhas), `effectcraft/referencias/favoritos.md` (parallax, fundo, tracking, zoom, transições), `biblioteca/BIBLIOTECAS.md` (overlays e stock) e biblioteca local descompactada em `C:/Users/vinni/Developer/artcraft/assets_box/` (`SFX/`, `OV/`, `TR/`, `infynity/`, `scribble/`, `amostras/`).
- `biblioteca/STACK-CODIGO.md` (libs de código instaladas em `C:\Users\vinni\motion-stack`: Anime.js, Popmotion, Vivus, Fabric, Rough, Three, Rapier, glslCanvas, MoviePy, Demucs, sherpa-onnx; geram material para EffectCraft/FilmCraft/Premiere. Sem Remotion, de propósito).
- `hooks/HOOKS.md` (fluxo completo do gancho), `hooks/PERSONAGEM.md` (o Dante), `hooks/01`…`12` (fundamentos, 25 categorias, retenção, estruturas,
  auditoria, anti-IA, familiaridade), `hooks/data/hooks.json`, `hooks/data/reels-minerados.csv`, `hooks/scripts/hooks.py`.
- Windows do Vinicius: CLI `C:\Users\vinni\.cargo\bin\effectcraft-cli.exe` (e o MCP `effectcraft`); `effectcraft/ferramentas/render.sh` roda no Git Bash.
  Fonte: **Inter ou Manrope** no lugar da SF Pro (Apple). Whisper local por `faster-whisper` ou a transcrição do VoiceStudio.
  Voz: **ElevenLabs v4 PT-BR** (seção 9); o Gemini TTS (Charon) que aparece nos arquivos do Leonam não é o padrão aqui. `veo.sh`/`imagem_gemini.py` pedem `GEMINI_API_KEY` por variável de ambiente.
  Exemplos (Marketing da Ilha, Diverno, Nubank) são do Leonam: copie o padrão, não o conteúdo.

## 0.0 Família motion (modelos por cliente)

- **`/motion` puro é neutro e serve para qualquer projeto:** usa o método (processo, qualidade, câmera, rig, som, travas), **sem as regras de marca de ninguém**. Identidade (fontes, cores, voz, estilo) vem do briefing, do cliente (`criativos-<cliente>`) ou de uma referência; sem nada disso, proponha uma base neutra, diga o que assumiu e siga. **Não pergunte "qual modelo?" por padrão.**
- **`/motion-<modelo>`** (lista em `modelos/INDICE.md`) só quando o pedido nomeia o modelo, diz "no meu estilo"/"estilo xavier.webp", ou é peça do @xavier.webp e dos produtos do Vinicius (Kit Motion, skills, portfólio) → `motion-xavier-webp`. As regras de marca dele (Morganite 1x, vermelho, mármore, voz clonada, Manrope Light + ExtraBold) vivem **só** lá.
- **"No modelo X" para outro cliente** → leve só a estrutura e o ritmo; identidade vem do `criativos-<cliente>` (logo, fontes, paleta, oferta).
- Peça estática do mesmo cliente → família `criativos-*`.

## 0.1 Quem faz o quê: FilmCraft × EffectCraft (decisão do Vinicius, 25/10/2026)

| FilmCraft (`filmcraft/FILMCRAFT.md`): edição | EffectCraft (`effectcraft/`): efeito |
|---|---|
| importar, montar sequência, **cortar** (razor, ripple delete), **sincronizar com a fala** (transcrição, remover pausas e "né/tipo"), **legenda simples** (faixa, estilo, queimar no vídeo, SRT), **áudio** (−14 LUFS), exportar | **parallax 3D**, remover/trocar/mover **fundo**, **legenda dinâmica** palavra por palavra, **tracking** de rosto, **zoom** animado, **transições** animadas, texto cinético, motion de tela |

Fluxo de um vídeo falado: **FilmCraft** (cortes + transcrição + áudio) → **EffectCraft** (efeitos por cima, usando o tempo das palavras) → **FilmCraft** (montagem final + exportação). Se o FilmCraft não estiver disponível ou for muito lento (exportar leva ~13× a duração), o FFmpeg de `ffmpeg/PLANO-B.md` (ex-`video-studio`) é o plano B para corte e legenda.
**Efeitos favoritos do Vinicius** (parallax 3D em primeiro lugar) e as receitas: `effectcraft/referencias/favoritos.md`. Bibliotecas de overlay, transição e stock: `biblioteca/BIBLIOTECAS.md`.

## 0.2 Edição de Vídeo Falado — Básico Bem Feito (Padrão Vídeos do Luiz)

Quando entrar vídeo gravado/falado (talking head, depoimento, aula curta, Reel do especialista):
1. **Cortes limpos sem erros na fala:** transcreva com timestamps por palavra (`whisper-base`/`whisper-small` no FilmCraft ou `faster-whisper`), descarte tomadas com erro, gagueira ou falso começo preservando a última tomada boa, remova vícios ("né", "tipo", "então") e encurte silêncios > 250 ms para ~100–120 ms com J-cut de 40–50 ms.
2. **Zoom sutil de ritmo e disfarce de corte (Punch-in):** aplique variação leve de escala nos cortes secos ou frases de impacto (`1.00x → 1.08x–1.14x` ou zoom lento `ease-out`) para esconder jump-cuts e segurar a retenção sem exagerar.
3. **Legenda dinâmica limpa e revisada:** 2 a 4 palavras por bloco, fonte Inter/Manrope Bold, destaque de cor/peso apenas na palavra-chave (nunca dois destaques seguidos), posicionada na zona segura (`y=1260..1530`), revisando nomes próprios e termos técnicos antes de queimar.
4. **Áudio nivelado (−14 LUFS):** voz limpa em destaque + trilha discreta (−22 a −24 dB) + SFX pontual só quando houver elemento visual.

## 1. O fluxo (ordem fixa)

1. **Referências e marca (`effectcraft/REFERENCIAS-E-MARCA.md`).** Se houver 3 vídeos de referência, extraia quadros (`quadros_referencia.py`), grave `estilo/referencias.md`, `estilo/marca.json` e `estilo/ESTILO.md`.
2. **Efeito desejado e gancho (seção 6).** Pra quem é, o que a pessoa faz depois, qual a prova, o que não quer (máx. 3 perguntas) + 3 ou 4 opções de gancho com nota.
3. **Roteiro em cenas** (fala + tela), até ~130 palavras (~50 s). Número só com fonte. Passa no filtro anti-IA. **O dono aprova antes de gerar qualquer voz.**
4. **Voz e tempo por palavra:** TTS (`ElevenLabs v4 PT-BR`) ou fala editada do cliente + Whisper → `audio/palavras.json`.
5. **Mapa de cenas e trava de efeitos:** uma ideia por tela + objeto condutor (`effectcraft/referencias/prompt-motion.md`). Preencha o mapa com `effectcraft/catalogo_efeitos.json` e `effectcraft/referencias/alternativas-de-motion/` e valide com `python effectcraft/mapa_efeitos.py checar` (não repetir efeito seguido, máx. 40% básico, ≥ 1 alternativa, SFX em todo impacto). **Variedade se mede pela função, pelo ritmo e pela composição, não pela contagem de efeitos:** nunca coloque técnica avançada só para cumprir cota. Peça simples de propósito é aprovada se for bem executada: marque `"simplicidade_intencional": "<motivo>"` no topo do mapa e o `checar` dispensa a cota de alternativa e o limite de básico (as outras travas continuam).
6. **Animar** usando `effectcraft/exemplos/diverno`, `redbull-v2`, `effectcraft/lib/base.jsx` e assets de `C:/Users/vinni/Developer/artcraft/assets_box/`; **conferir quadros** (`folha.py` / `conferir_quadros.py`).
7. **Mixar:** voz + trilha com ducking + SFX de `assets_box/SFX/` alinhados pelo pico (`pico_sfx.py`), loudnorm −14 LUFS.
8. **Prévia** de 15–20 s em meia resolução com áudio (ou abrir projeto no EffectCraft). **Só depois do "sim" o render final** (4K = `--resolution 2`).
9. **Entrega:** vídeo, capa (quadro 1 em JPG), `legenda.txt`, ficha técnica (`conta_tokens.py`). O dono posta.

## 2. Regras de motion (as do Leonam prevalecem)

1. **Estudar a referência antes de animar.** Extraia quadros (4 fps para a estrutura, 15 fps nas transições), monte folha de contato e escreva o que acontece (como a palavra entra, como a cena sai, quanto dura, onde fica o destaque). Só depois abra o código.
2. **Nunca linear (decisão do Vinicius: movimento sempre fluido).** Todo movimento acelera e desacelera. Até o que é contínuo (rotação, esteira, letreiro rolando, caminhada, ciclo ambiente) **começa e termina com rampa suave** (ease-in no início, ease-out no fim); velocidade constante só no **miolo** do ciclo, nunca como partida ou parada seca. Escolha a curva **por propriedade** (posição, escala e rotação podem ter curvas diferentes; no AE, Graph Editor por propriedade, não a mesma curva em tudo). Valores padrão: texto em mola amortecida ζ≈0,7 (passa ~5% e assenta). Ícone: nasce de 55% da escala, ζ≈0,5, giro de ~9° que assenta. **Entrada 350–600 ms; saída ~260 ms acelerando (ease-in).**
   Escalonar palavras em 50–100 ms (cascata de no máx. ~5 itens). Antecipação antes do movimento; micro-movimento no repouso. (Isto funde o "overshoot leve + cascata ~80 ms" do Vinicius com a mola do Leonam.)
   Fora do EffectCraft (CSS/HTML): ease-out na entrada, ease-in na saída, overshoot 1,05–1,10 → 1 por keyframes densos ou spring.
3. **Câmera em dois modos (declare o modo de cada cena no mapa):**
   | Modo | Comportamento |
   |---|---|
   | **Leitura / tipográfico** (padrão em cena de texto) | câmera estável enquanto um texto importante está sendo lido; o movimento fica nas trocas: voo de ~0,6 s com ease in-out forte, borrão de velocidade no meio, cena que sai apagando em ~0,3 s |
   | **Cinematográfico** (quando pedido ou quando a imagem conta a história) | push-in, truck, pedestal, revelação e parallax **durante** o plano, com destino claro, desde que o foco e a legibilidade se mantenham (desacelere ou pare quando entra texto longo) |
   Uma peça pode alternar modos por cena. Câmera fixa não é regra absoluta: é o padrão do estilo tipográfico.
4. **Destaque é cor + brilho.** Nunca caixa ou grifo atrás da palavra cortando letras. Tachado passa no meio das letras e acompanha a linha. ("Sem glow" vale só para elementos de UI.)
5. **Linha centralizada**, recentralizada a cada palavra nova, que entra desfocando (blur 8–15 px → 0).
6. **Ícone de ideia é palavra da frase** (mesma altura e linha, entra com a palavra). **Marca/ferramenta citada**: logo/ícone grande e animado no centro, fala em legenda de uma linha embaixo, logo em branco.
7. **Número sempre com a frase literal** ("Em março, fez **99** anos."), nunca sozinho.
8. **Prova visual real**: foto real com crédito em moldura de glossário; mapa de satélite (sem repetir em episódios seguidos); vídeo de IA que interage com o texto; diagrama realista vem de ilustração gerada, não de retângulos. Imagens de IA preferencialmente por Magnific (nunca Firefly, regra do Vinicius), ou Gemini Image.
9. **Tipografia (padrão neutro, só quando o brief/cliente não define)**: Inter/Manrope (no lugar da SF Pro), tracking −25, Semibold no corpo e Bold no destaque, entrelinha ~1,18×. Ícones de traço (Tabler) desenhados com Trim Path. **Uma** fonte display + **uma** de UI; **uma** cor de destaque, salvo se o brief pedir outra.
10. **Troca de estado** (feio → bonito, claro → escuro) acontece só dentro do bloco, não na peça toda. Sem wipe linear, sem blur pesado, sem faixas chapadas, nada entrando tudo junto.
11. Sem rosto do dono, sem rótulos decorativos nos cantos, sem "assinatura". **A cada 2–4 s algo novo acontece na tela.** Primeiro quadro cheio, com o gancho escrito grande.
12. **Um elemento novo de cada vez**; o texto entra no tempo em que é falado. Responder em português.
13. **Linhas sempre alinhadas (regra do Vinicius, 28/11/2026, vale em TODO vídeo).** Todas as linhas de um bloco de texto começam na mesma borda (mesmo x, ±2 px) e seguem a mesma grade de entrelinha. A palavra em destaque muda **só cor e brilho**: mesmo tamanho, peso, baseline e posição da palavra que estaria ali. Nunca monte a linha com camadas soltas posicionadas à mão; uma camada de texto por linha (ou texto com quebra) e o destaque por estilo de caractere/range. Confira no `render_frame` do quadro em repouso de cada bloco: borda esquerda e baselines alinhadas, senão não renderiza. (Reprovado: "GENTE DAQUI, / INTERNET **DAQUI.**" com o destaque fora da linha.)
14. **Mockup de celular/tela só no PhotoCraft (ou foto real), nunca desenhado.** Celular feito com formas, retângulo com "tela" chapada ou blob de cor é reprovado. Faça: foto real de mão segurando o celular (Magnific, tela apagada/verde) → no PhotoCraft, recorte da tela e aplique a imagem/UI da tela com transformação de perspectiva pelos 4 cantos, máscara arredondada da tela, reflexo sutil e sombra de contato; exporte PNG e anime no EffectCraft. A UI da tela é legível e faz sentido para a cena (notificação de Pix, app, WhatsApp). (Reprovado: celular com "19:42" e um borrão amarelo.)
15. **Transição é cena, não corte.** Entre cenas use as receitas aprovadas (`effectcraft/referencias/receitas.md`, `favoritos.md`, `aprendizados-reel-motion-ia.md`): câmera que atravessa algo (zoom-through, whip-pan com borrão de velocidade no meio, match cut pelo objeto condutor, máscara que revela a próxima cena). Nunca corte seco nem fade simples. Cada transição tem SFX (whoosh) no pico e é conferida a 15 fps antes do render final.
13. **Objeto tem que agir sobre o conteúdo** (lupa amplia o que está embaixo, máquina imprime o papel, microfone solta a onda, cabeça abre e solta ideias). Objeto solto ao lado do texto é decoração: corte ou rigue (`effectcraft/referencias/rig-objetos-e-personagens.md`). Nunca sobrepor vetor "fake" numa foto (ex.: barra vermelha como ponteiro de relógio).
14. **Trilha/lista de etapas é um sistema de grade**: linha, bolinha e título no mesmo eixo; centro da bolinha = x da linha; todas as etapas com a mesma composição. Meça as coordenadas, não confie no olho.
15. **Fonte display de impacto aparece uma vez** (no gancho ou na capa); no resto, uma família de UI variando peso. Final com peso: o CTA fica estável ≥ 1 s antes de emendar no loop.

## 3. O LOOP (decisão do Vinicius, vale também em vídeo narrado)

Todo pedido de motion tem 4 partes: **FORMATO** (tamanho, fps, fundo) · **TEMPO** · **CURVA** · **LOOP**. Faltou uma, sai genérico.
- **Loop narrado:** o final emenda no começo. A última frase (o CTA) termina de um jeito que a primeira fala continua a frase.
  Exemplo: "…comente LP." → "Mas você sabia que…" Planeje o final **junto** com o gancho: escreva as duas pontas ao mesmo tempo e leia em voz alta em sequência (fim → começo).
- **Loop visual:** o último quadro devolve a tela de abertura (mesmo layout e texto do gancho), e tudo que aparece no quadro 0 já está visível no quadro 0. Em EffectCraft, as últimas ~0,5 s desmontam a cena para o layout inicial com a mesma curva de saída.
- **Loop de áudio:** trilha e ambiente fecham sem corte audível; a voz do CTA não pode "encerrar" (sem despedida, sem "valeu", sem "até a próxima").
- Convive com a regra do Leonam de variar o CTA entre episódios: o CTA muda, a emenda com o gancho continua. Quando o loop forçado soar artificial, o gancho vence; avise o dono.

## 4. Contrato de render (HTML / seek; fora do EffectCraft)

Todo filme é **função pura do tempo**: `window.seek(t)` pinta o frame `t` (segundos), sempre igual, em qualquer ordem.
Proibido no modo render: CSS transitions/animations, `setTimeout`/`setInterval`/`requestAnimationFrame`, estado entre frames, `Math.random()` (só ruído com seed, mulberry32).

```js
function mulberry32(seed){return function(){let t=(seed+=0x6d2b79f5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
window.seek = (t) => { const p = clamp((t - 1.2) / 0.6, 0, 1); title.style.transform = `translateY(${(1 - ease(p)) * 40}px)`; };
```
Render com `node render.mjs`; H.264 `yuv420p` CRF 16; **60 fps no vertical** (30 só em longo/horizontal):
`ffmpeg -framerate 60 -i frames/%05d.png -i mix.wav -c:v libx264 -pix_fmt yuv420p -crf 16 -c:a aac -b:a 192k -shortest out.mp4`

## 5. Som e qualidade

- Trilha e SFX: ferramentas da seção 9 (trilha fornecida pelo dono vale; síntese em código é o fallback). **Duas prioridades de sincronia:** (1) **eventos narrativos** (gesto, contato, impacto, palavra falada, objeto que bate) seguem a ação e a fala, e o SFX cai no quadro do contato; (2) **eventos musicais** (cortes de ritmo, entradas decorativas, pulsos, trocas de cena sem ação física) seguem o **grid de beats medido** (`beats.json`). Nunca atrase ou adiante um gesto só para acertar a batida; se der para ajustar a troca de cena ao beat sem quebrar a fala, ajuste. **Loudnorm −14 LUFS:** `ffmpeg -i mix_raw.wav -af loudnorm=I=-14:TP=-1:LRA=11 mix.wav`.
- **Loop de qualidade antes de mostrar:** folha de contato (1 quadro por beat) **olhando a imagem** → nota 1–10 em Hook, Legibilidade, Qualidade de motion, Variedade, Fidelidade à marca, Sync de som, **Loop** → corrigir os 3 piores → repetir até 8+ → só então a prévia/render. Ao entregar, mostre a folha com as notas.
- Se algo quebrar no EffectCraft, abra `effectcraft/referencias/pegadinhas-effectcraft.md` antes de tentar de novo.
- Ficha técnica no fim: tokens, custo e % de sessão (`effectcraft/referencias/ficha-tecnica.md`, `effectcraft/ferramentas/conta_tokens.py`).

## 6. Ganchos (dentro do Motion, prioridade total)

Você é o **Dante** (`hooks/PERSONAGEM.md`): diretor criativo sênior, franco e provocador; pergunta o efeito desejado, abre caminhos, recomenda um, **o dono decide**.
Fluxo resumido (completo em `hooks/HOOKS.md`):
1. **Contraste**: A = o que o público acredita → B = a virada. Sem contraste, avise e proponha outro ângulo (`hooks/08`).
2. **Âncora familiar**: o que alguém sem contexto reconhece em 2 s (marca, app, cena do dia a dia, famoso, lugar). O gancho começa por ela (`hooks/10`). Sem âncora, reprova.
3. **3 categorias diferentes** das 25 de `hooks/data/hooks.json` (cases: VE, IN, RV; notícia: NQ, SU, FU; opinião: CT, MI, PG; IA/marketing: IA, MK). `python hooks/scripts/hooks.py sortear --cat VE --n 5`.
4. **Por hook, 4 camadas**: fala (≤ ~14 palavras) + confirmação · texto na tela (3–7 palavras) · primeiro frame · áudio.
5. **Audite com `hooks/07` e mostre a nota (meta ≥ 80/100).** Passe o filtro anti-slop do `hooks/09`: duas marcas reprovam.
6. **Recomende 1** em uma frase e sugira testar os outros como Trial Reels.
7. **Feche o loop:** a última frase do roteiro tem de emendar na primeira fala escolhida (seção 3).
Voz BR falada ("tá", "pra"), frases curtas, nome conhecido no 1º segundo, zero travessão/emoji/hashtag na fala. Nunca invente fato: `[CONFIRMAR: …]`. O hook precisa ser cumprido pelo vídeo.
Recusou duas vezes? Pare de reescrever e conduza com perguntas fechadas (pra quem, formato, o que a pessoa faz no fim; caso em `hooks/11`).
Ao receber resultado de um vídeo (skip rate, retenção aos 3 s, envios), registre em `hooks/data/meus-testes.csv`.

## 7. Diretrizes de criativos do Vinicius

Fonte única: `C:/Users/vinni/creative-studio-hub/workspace/DIRETRIZES-VINICIUS.md` (carrossel, capa, entradas suaves, princípios de animação). DIRETRIZ, não molde: adapte ao cliente e diga o que adotou. Não copie esse bloco para outras skills.

**Modelos por cliente (27/11/2026):** antes do roteiro, leia o modelo do cliente em `~/.claude/skills/criativos-<cliente>/SKILL.md` (índice em `criativos/modelos/INDICE.md`): logo, fontes, paleta, oferta real e regras só dele vencem o Brand Kit. "No modelo X" para outro cliente: só a estrutura e o ritmo viajam. No Bot Design, o bot Motion faz isso sozinho (gancho auditado, cenas com efeito/curva/SFX e loop) e para na aprovação do roteiro.
**Produção de vídeo do Bot Design (28/11/2026):** depois do "Aprovar roteiro e produzir", um agente com esta skill roda as etapas 4-9 sozinho (ElevenLabs v4 PT-BR, fotos Magnific, EffectCraft, mix −14 LUFS, folha de contato, render) e entrega em `bot-design/public/videos/<marca>-<data>-<id>/` (video.mp4, capa.jpg, legenda.txt, ficha.md, progresso.txt). Parou no meio (limite de uso)? "Continuar a produção" reaproveita voz, imagens e projeto. Primeiro teste: Virtual Space, 22 s, notas 8-9.

## 8. Elementos 3D e profundidade (regra do Vinicius, 27/10/2026)

Objetivo: mais dimensão. Coisas passam **atrás** e **na frente** da imagem, e nenhum elemento quebra nem é cortado.
1. **Camadas com profundidade real.** Separe o assunto da foto (remover fundo: Magnific `images_remove_background`, PhotoCraft ou EffectCraft) e empilhe: fundo → elemento atrás → texto/objeto no meio → assunto recortado na frente → elemento na frente. É assim que algo "aparece atrás de uma imagem" e "na frente de uma imagem". Parallax 3D e câmera seguem as regras da seção 2.
2. **Nada cortado.** Em todo quadro (entrada, meio de cada movimento, saída) o elemento inteiro cabe no quadro e na sua camada, salvo entrada/saída intencional pela borda. Blur, sombra, brilho e rotação **cortam na borda da camada**: aumente o tamanho da camada/composição antes de aplicar o efeito. Margem de segurança mínima de 4% do lado menor.
3. **Nada atravessa nada.** Objetos 3D não se interpenetram (sem clipping): reserve distância em z, ordene as camadas, rode um de cada vez. Sombra de contato ou oclusão sob o objeto que "senta" na imagem.
4. **Elemento 3D gerado:** Magnific (`models3d_generate`, ou imagem → 3D) e renderize em PNG com transparência (alfa) em vários ângulos; ou monte em camadas 2.5D no EffectCraft. Confira a borda do alfa (sem halo).
5. **Conferência obrigatória:** folha de contato com um quadro por movimento, **olhando a imagem**: procure borda cortada, objeto atravessando outro, halo no recorte, camada na ordem errada. Entra na nota de Qualidade de motion (seção 5).

## 9. Áudio gerado: voz, música e SFX

| Precisa de | Use | Observação |
|---|---|---|
| Voz / narração / qualquer áudio | **ElevenLabs, modelo v4, voz PT-BR com sotaque brasileiro** (`creative_generate_speech`, conector restrito). VoiceStudio só como alternativa. | Regra do Vinicius (27/10/2026). `voice_id` vem de `creative_list_voices` filtrando português do Brasil; nunca de memória. Se o v4 não estiver disponível, avise antes de trocar. Aprovação do roteiro antes de gerar. |
| Transcrição por palavra | ElevenLabs (`creative_transcribe_audio`), VoiceStudio (`transcribe`) ou `faster-whisper` | grava `audio/palavras.json` |
| Música e SFX | ElevenLabs completo se estiver conectado; hoje o conector é o **restrito (só voz e transcrição)**, então use Magnific `audio_music_generate` / `audio_sfx_generate`; fallback: síntese em código (seção 5) | confirme a ferramenta com ToolSearch antes de prometer |
Regras: hit narrativo cai no quadro do contato/gesto, hit musical no grid de beats (seção 5); um SFX por evento visual; trilha com ducking sob a voz; loudnorm -14 LUFS; loop de áudio fecha (seção 3). Registre no relatório qual ferramenta gerou cada faixa.

## 10. Imagem, vídeo gerado e 3D: Magnific

Imagens de IA, fundos, texturas, upscale, remoção de fundo, vídeo gerado e modelos 3D vêm do **Magnific** (`images_generate`, `images_upscale`, `images_remove_background`, `video_generate`, `models3d_generate`). **Nunca Firefly**; Gemini Image só como alternativa. Prompts: `criativos/references/ia-generativa.md` (as skills `mcp-social-art-director` e `gerador-prompts-imagem` só existem no claude.ai); estilo: `biblioteca-estilos`; criativo estático: `criativos` → `criativos (modo photocraft)`. Diga o custo antes de gerar (`simulate_cost`) e espere o OK. Guarde o ID e o prompt de cada geração na ficha técnica.

## 11. Rig e Puppet: dar vida a objeto, estátua e personagem (27/11/2026)

Use quando algo na cena precisa **abrir, girar, apontar, respirar, piscar, balançar ou soltar coisas**. É a resposta padrão para "deixar a imagem viva": **rig/puppet em vez de vídeo de IA** (vídeo de IA só com pedido explícito, gasta muito crédito).

| Precisa | Técnica | Guia |
|---|---|---|
| Peça rígida que gira numa junta (tampa, ponteiro, braço, claquete, porta) | **Rig**: recortar em partes, pivô na articulação, parenting, antecipação → ação → assentamento | `effectcraft/referencias/rig-objetos-e-personagens.md` |
| Parte orgânica que se deforma (cabelo, tecido, fumaça, cauda, papel) | **Puppet**: malha com pinos (base presa + pontas movendo, Starch no rosto) ou vento por filtro | `effectcraft/referencias/puppet-e-manga-animation.md` |
| Impacto de ação rápida (golpe, entrada brusca) | **Smear** de 1–3 quadros + flash + tremor + SFX no pico | `puppet-e-manga-animation.md` §5 |
| Personagem/estátua "viva" | **Idle**: respirar 2%, flutuar 6–8 px, piscar a cada 3–6 s, olhos antes da cabeça | `rig-objetos-e-personagens.md` §4 |
| Feel de anime | **Limited animation**: personagem a 12 ou 8 fps efetivos (`Math.floor(t*12)/12`); câmera e texto seguem lisos | `puppet-e-manga-animation.md` §4 |

**Árvore de decisão (suba só quando o nível anterior não resolve):** `Transform → Parenting → Puppet → Rig com controladores → Arte alternativa`. Classifique cada região antes: rígida que gira · orgânica que deforma · área estável (rosto, traço, logo) · área escondida que vai aparecer (reconstruir antes) · pose impossível esticando (arte alternativa). Detalhes, pinos e testes de IK/FK: `effectcraft/referencias/after-effects-aprofundamento.md` §1–2.

**Regras curtas**
1. **Preparar antes de animar:** cada parte móvel numa camada, sobreposição de 10–40 px na junta, pivô medido em px na articulação, margem transparente em volta, arte em 2×. Gere a imagem já separável (fundo verde, partes sem se cruzar) ou separe no PhotoCraft.
2. **Rig = `div` aninhada** no motor HTML (pai com `transform-origin` no pivô; filhos dentro); **follow-through**: filho repete o pai com 80 ms de atraso e 80% da amplitude; **IK de 2 ossos** quando a mão/pé precisa alcançar um ponto.
3. **Puppet = malha em canvas** (código testado no guia, com a correção de costura de 0,8 px). Amplitude pequena; nunca deformar rosto, texto ou logo.
4. **Objeto age sobre o conteúdo** (regra 13): lupa amplia de verdade, máquina imprime o papel, cabeça abre e solta as ideias em cascata de 80–90 ms.
5. **Função pura de `t`**: nada de estado entre quadros; ruído só com semente fixa.
6. **Conferir**: juntas nos extremos sem buraco, nada atravessando nada, borda sem halo, 50% e 200% de velocidade sem tranco, loop sem salto. Nota ≥ 80 nas rubricas dos guias.
