# Efeitos favoritos do Vinicius (o que ele mais usa, e como fazer)

Ordem de prioridade dele: **1. parallax 3D** · 2. remover/trocar/mover fundo · 3. legenda dinâmica · 4. tracking de rosto · 5. zoom in/out · 6. transições variadas (inclusive durante a fala). Exemplo visual do pipeline: `exemplos/parallax-deserto/` (folha de camadas, `camadas.json`, quadro inicial e final). Marcação: **[testado]** = rodei e conferi o quadro; **[catálogo]** = o comando existe (ids e parâmetros lidos), mas não rodei; **[precisa modelo]** = pede download opcional (peça o OK).

## 1. Parallax 3D (o preferido) [testado de ponta a ponta em 25/10/2026]
Camadas em **profundidades diferentes** + câmera que anda de lado. Funciona com **quantas camadas precisar** (3 a 8; mais camadas = mais suave, mais trabalho de preenchimento). Dois níveis:
- **Simples (sólidos, 3 camadas):** `exemplos/parallax-25d.jsx`.
- **Foto real em N camadas (pipeline completo, 5 camadas testadas):**
  1. Foto 9:16 (Magnific `images_generate`, ou a do cliente).
  2. **Mapa de profundidade:** Magnific `images_depth_map` (5 créditos). **Cuidado: no teste veio PERTO = ESCURO e em 16 bits** (a descrição da ferramenta diz o contrário).
  3. `python ferramentas/parallax_camadas.py foto.png mapa.png saida_dir --camadas 5` → `layer_00_longe.png … layer_04_perto.png` (RGBA) + `camadas.json` (Z, escala de compensação, dolly máximo). Detecta a polaridade sozinho (`--perto auto|claro|escuro`); `--camadas N` muda o número; `--dilate` esconde a franja da camada da frente; `--feather` suaviza a borda.
  4. `exemplos/parallax-camadas.jsx`: cole o `camadas.json`, ajuste `DIR`, `FOTO_W`, `DOLLY` e rode com `run_script`. Importa as camadas, liga 3D, põe Z e escala, cria a câmera.
  5. `render_frame {comp:"parallax", time:0.05}` e `time: duração−0,1` para conferir; depois `render_preview`/render de prévia.
- **Regras que o teste ensinou:**
  - **Escala base = (largura da comp + dolly) / largura da foto** em todas as camadas; sem isso aparecem **barras pretas** nas bordas (vi no 1º teste). Isso corta um pouco o topo: se o topo importa, gere a foto mais larga ou reduza o dolly.
  - **Escala de compensação por camada = (camDist + Z) / camDist** (câmera a −1500): camada distante fica do mesmo tamanho aparente.
  - **Câmera em dolly lateral de 250–450 px** e o **Point of Interest andando junto** (`"ADBE Anchor Point"` na câmera, não "Point of Interest"); sem isso o quadro entorta.
  - **Curva suave sem keyframe:** expressão `ease(time, 0, DUR, a, b)` na posição e no POI (nunca linear). Loop: ida e volta com `if(time<DUR/2)`.
  - Z perto = 0, longe = ~1400; **mais distância entre camadas = parallax mais forte**, mas revela mais o preenchimento.
  - **Preenchimento do buraco** atrás de cada objeto é o ponto fraco: o script usa o pixel mais próximo + desfoque (risca um pouco). Para qualidade de cliente: refaça o fundo das camadas de trás com Magnific `images_expand`/`images_retouch` ou PhotoCraft `edit.contentAwareFill`, ou use dolly curto (≤ 250 px).
  - Mais camadas: rode com `--camadas 8` e copie o novo `camadas.json`. Para separar um **sujeito específico** (pessoa, produto) em vez de faixa de profundidade: Magnific `images_remove_background`/`images_segment`, ou Roto Brush, e ponha essa camada no Z dela.
- **Extras que sobem a qualidade:** desfoque leve (2–6 px) nas camadas distantes (profundidade de campo), partículas/poeira em camada própria no meio, névoa/gradiente nas camadas do fundo, leve zoom (câmera em Z) junto com o lateral, sombra na camada da frente, luz que muda de cor com a câmera.
- Pegadinhas: `render_frame` sem `comp` renderiza a **comp ativa** (passe `comp:"nome"`); em `t = duração` sai vazio (use duração − 0,1); `app.project.importFile(new ImportOptions(new File(caminho)))` importa PNG de qualquer pasta do PC (testado); `File.exists` retorna false mesmo assim, ignore.

## 2. Remover, trocar e mover o fundo
- **Atalho rápido (imagem/vídeo):** Magnific `images_remove_background`, `video_remove_background`, `images_replace_background` [catálogo do conector]. Resultado vem com alpha; importe no EffectCraft como camada.
- **No EffectCraft:** *Roto Brush* [catálogo]: `roto.stroke {kind:"fg"|"bg", points:[[x,y],…]}` → `roto.propagate {direction:"both", wait:true}` → `roto.options {view:"alpha"}` para conferir. Modelo `classical` já vem; `mobilesam` (40,7 MB) melhora a borda: **instalado e selecionável (25/10)**.
  - **Teste 29/10 [testado]:** clipe de 2 s (chef, cabelo cacheado sobre parede laranja, 1080p), mesmos 6 traços de pessoa + 6 de fundo no quadro 0, propagação 21 quadros. `classical`: **buracos no rosto** (olhos/nariz) e metade do cabelo perdida. `mobilesam`: rosto inteiro limpo, cabelo quase todo; falhas só no topo do cabelo (borda reta) e no ombro esquerdo. **Use `mobilesam` por padrão** (`roto.model.select {id:"mobilesam", wait:true}`) e acrescente traços `refine` no cabelo e no ombro. A propagação cobre o intervalo `span` (20 quadros); para clipes maiores use `roto.span`/`to`.
  - **HyperFrames `remove-background` [testado 29/10]:** mesmo clipe, **sem nenhum traço manual**, 50 quadros em 79 s só com CPU (0,6 fps em 1080p; ~20 min para 30 s de vídeo). Resultado **melhor que o `mobilesam`**: cabelo cacheado inteiro, os dois ombros, sem buraco no rosto. Defeito: fino halo laranja (cor da parede) na borda do cabelo/gola; sobre fundo branco aparece leve. Use para **pessoa**; para objeto/produto use o Roto Brush ou Magnific `images_remove_background`.
    - Comando (PowerShell, pasta curta como `%TEMP%\hf`; no Git Bash o `npx` falha com "Could not determine Node.js install directory" e em pastas de caminho longo o `node.exe` não abre): `npx.cmd --yes hyperframes remove-background entrada.mp4 -o saida.mov` (`.mov` = ProRes 4444 com alpha, para o EffectCraft/FilmCraft; `.webm` = VP9 com alpha, para web). `--quality best` casa melhor a cor com o original. Modelo `u2net_human_seg` (168 MB) em `~/.cache/hyperframes`. Skills instaladas: `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use` (a referência de recorte está em `media-use/audio/references/remove-background.md`).
  - Ainda não comparado: Magnific `video_remove_background` (gasta crédito) nesse mesmo clipe.
- **Fundo verde/chapado:** `ec.keying.keylight` (Key Light) ou `ec.key.screen` + `ec.key.advancedspill` [catálogo].
- **Trocar fundo:** novo fundo numa camada abaixo; pessoa recortada em cima; case luz e cor (curvas/`Tint`), desfoque leve no fundo, sombra de contato. **Mover fundo** = animar posição/escala só da camada de fundo (ou parallax acima).
- Teste a borda sobre um fundo escuro **e** um claro antes de aprovar (halo).

## 3. Legenda dinâmica (palavra por palavra)
Texto cinético da `motion` (mola ζ≈0,7, entrada 350–600 ms, cascata 50–100 ms). Tempo de cada palavra vem do FilmCraft (`transcript.inspect`) ou do Whisper local → `audio/palavras.json`. Padrão: a palavra falada **entra e destaca em cor + brilho**, as anteriores esmaecem, linha centralizada e recentralizada a cada palavra, no máximo 2 linhas, 3–5 palavras por quadro. Código pronto: `lib/base.jsx` e `exemplos/diverno`.
Legenda simples sem animação: não precisa do EffectCraft, faça no FilmCraft (`filmcraft/FILMCRAFT.md`).

## 4. Tracking de rosto, nariz, olhos [catálogo]
- `face.model.select {id:"classical"}` (já vem; bom em rosto de frente e bem iluminado) ou `mediapipe-face` (3,8 MB, 478 pontos, acompanha rosto de lado/coberto): **instalado e selecionável (25/10)**; falta um vídeo com rosto para testar o rastreio.
- Rastrear máscara no rosto: `track.mask {mask, method:"faceOutline"|"faceDetailed", direction:"forward", wait:true}`; pontos do rosto: `track.extractFaceMeasurements` (gera chaves de medidas, útil para prender texto/ícone ao nariz).
- Prender elemento: `track.new {kind:"transform", target:<camada>}` → `track.analyze {direction:"forward", wait:true}` → `track.apply`. Estabilizar: `track.warpStabilizer`. Câmera 3D da cena: `track.camera`.
- Casos de uso: óculos/chapéu no rosto, texto que segue a cabeça, desfocar o rosto, zoom que mantém o rosto no centro.

## 5. Zoom in / zoom out
- **Zoom de câmera (preferido, dá profundidade):** câmera 3D, chaves de `Position` em Z (−1500 → −1100) com ease in-out; ou em 2D, `Scale` 100 → 112% com a âncora no rosto/ponto de interesse.
- **Punch-in no corte** (fala): +8–12% de escala a cada corte, alternando in e out; use no FilmCraft (`effects.apply` Transform/Scale) quando for só isso; EffectCraft quando o zoom precisar de curva própria ou de tracking.
- **Zoom com blur de velocidade** na troca de cena: voo ~0,6 s, ease in-out forte, cena que sai some em ~0,3 s (regra 3 da `motion`).

## 6. Transições variadas (inclusive em cima da fala)
Regra: a transição **esconde um corte**; não a repita em cortes seguidos (a `motion` já veta tudo entrando igual). Banco:
| Transição | Como | Onde |
|---|---|---|
| Corte seco com punch-in | razor + escala 108% | FilmCraft |
| Zoom + blur | `CC Radial Fast Blur` (`center, amount, zoom`) com chave de 0,3 s | EffectCraft |
| Whoosh/deslize | camada nova entra de lado com mola + whoosh no áudio | EffectCraft + FilmCraft |
| Glitch curto (0,45 s) | só em destaque, nunca em toda troca | EffectCraft |
| Match cut / objeto que vira a cena | máscara + escala do objeto até preencher a tela | EffectCraft |
| Parallax de entrada | a cena nova nasce já com câmera andando | EffectCraft |
| Fusão em fala | dissolve de 6–10 frames **só** entre dois takes do mesmo plano | FilmCraft |
Em fala, mantenha o áudio contínuo (J/L cuts: o áudio da próxima cena entra ~0,2 s antes) e troque a imagem no tempo da palavra.
