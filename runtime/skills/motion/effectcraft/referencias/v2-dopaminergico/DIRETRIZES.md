# v2 · Dopaminérgico: diretrizes, regras, o que fazer e o que não fazer

Montado em 24/10/2026 a partir do Reel da Red Bull ("Red Bull te dá asas, mas em março o carro da Red Bull não decolava"). Tudo aqui saiu de pedido ou reprovação do Leonam nessa sessão; as frases entre aspas são dele.
**Este arquivo manda.** Se alguma coisa nos relatórios ou na `relatorios/sintese-gramatica.md` contradizer o que está aqui, vale isto: os relatórios descrevem a referência; aqui está o que ele aprovou depois de ver.

Antes de animar: abrir as folhas de `folhas/` da referência certa, ler `README.md` (o que cada vídeo é) e o exemplo `exemplos/redbull-v2/`.

---

## 1. Premissa

- **Evocar o máximo de sentidos em cada cena.** "Os vídeos que mais têm retenção costumam evocar o máximo de sentidos do ser humano. Coloque isso como uma premissa ao construir vídeos dopaminérgicos."
  - **Visão:** troca de fundo a cada 1–1,5 s, uma palavra-chave tratada por frase, estalo de zoom, vinheta no foco, RGB leve.
  - **Audição:** SFX batendo no quadro exato do movimento; trilha com ducking; sons reconhecíveis.
  - **Corpo ("tato"):** tranco de câmera no dano, tremida do grifo, letterbox na tensão, coroa girando.
  - **Memória afetiva:** referências que todo mundo reconhece (Minecraft, Copa, marca).
- **Energia da referência, identidade do perfil.** "Precisa respeitar MUITO o estilo que já deu certo no meu perfil." O que vem da referência é movimento; a identidade visual (SF Pro, Playfair itálica no destaque, cartões de foto, telas claro/escuro, cor + brilho no destaque, glitch só no destaque) continua sendo a dele.
- **Copiar a referência de verdade.** "Tá muito longe da referência que eu te mandei." "Copia a referência." Antes de cada efeito, abrir o quadro-chave correspondente e conferir ms, cor, espessura e easing. Ele já disse que observar referência é o ponto fraco do Claude.

## 2. Quais referências valem

| Vale | Não vale |
|---|---|
| Trailers do Backstage (Fly Media): virais, quintal em Hollywood, capacete do Senna, corridas (Thiago Vivacqua), apostas (Gabriel Laranjeira) | **O episódio "Como virar um piloto de Fórmula 1"**: "copia dos outros vídeos do podcast backstage, não da f1". A coroa caindo e as transições de lá foram reprovadas |
| Canal Foco, "5 Bilionários x 5 Empresários", ep. 4: **o efeito da coroa** | A coroa do episódio de F1 do Backstage |
| Minecraft: "oof" do Steve e "Minecraft Hit" (ele tem a licença; baixar o original, "não gera não") | Som de dano gerado por IA |
| Assets da Box do Editor e dos packs do Drive (ver `assets-box-do-editor` na memória) | Plugins de After/Premiere (não rodam e não se pirateia) |

## 3. O que fazer

### Ritmo, câmera e transição
- **Corte seco entre telas**, com borrão radial de 2–3 quadros na entrada da tela nova. É o que os episódios do Backstage fazem.
- **Muito ease in-out e quique em tudo que entra**: "tem MUITO ease in-out e bounce nesses trailers do podcast backstage, isso deixa o vídeo muito fluido".
  - Palavra sobe e cresce passando do ponto (mola, escala 0,82 → 1 com quique).
  - A linha se recentraliza com ease in-out a cada palavra nova.
  - Foto entra com mola e giro pequeno que assenta.
  - Tela entra com zoom e rebote.
- **Zoom lento contínuo** na tela, com teto de ~6% (mais que isso empurra texto pra fora).
- **Estalo de zoom com borrão** nos impactos (número, ano, "Harvard").
- Clímax precisa de **respiro**: abrir pausa na voz na vitória (Verstappen) para a cena "vencer" sem pressa. "O Verstappen vencendo rápido demais."
- Animações nem rápidas demais nem lentas: "a transição tá rápida demais, mal dá pra ver"; "deixa um pouco mais devagar as animações"; e o oposto na pista: "a animação da pista tá lenta demais". Regra prática: entradas de 350–600 ms; estalos de ~130 ms.

### Diagramação
- **Cenas diagramadas em blocos** "pra ficar mais fácil a escaneabilidade": texto e imagem formam um bloco só, com espaço curto e igual (~40–60 px).
- Personagem com o texto colado em cima e embaixo; coroa encostada na cabeça.
- **Hierarquia**: "quando tudo parece grande, nada parece chamar atenção". Frase de contexto menor ("Em outubro"), pessoa e nome maiores, logo colada na cabeça.
- Espaçamento entre linhas justo (1,06) e consistente; nada "aleatório".
- Grifo não invade a linha de cima nem a de baixo.

### Destaques (uma palavra por frase, um tratamento só)
- **Grifos a pincel com tremida** (círculo, sublinhado, risco), gerados por `grifos_pincel.py`: desenham em 0,3 s e tremem em loop (3 quadros a 12 fps).
- **Caixa que varre** por trás da palavra (vermelha ou limão).
- **Seta de giz animada** (Doodles do InfynityPack, ProRes com alfa), girada e escalada de um ponto a outro, tocada rápido, último quadro congelado.
- Cores: vermelho da marca (#DB0A40 no claro, #FF2D5E no escuro), limão e amarelo. Glow só onde precisa.

### Pessoas
- Recorte (rembg) com **degradê da cor do fundo na base**, para "parecer unido ao fundo".
- Contorno e brilho colorido justos na silhueta.
- **Nome grande e legível** sobre o degradê, Playfair + SOBRENOME em caixa alta, sem glow forte. "O nome do Max Verstappen nem dá pra ler direito."

### Coroa (efeito do Foco)
- **Objeto 3D de verdade** (modelo FBX renderizado no Blender, `3d/coroa_fbx.py`, 72 quadros de giro). "Baixa um objeto 3D de coroa."
- Desce reta em ~0,7 s, para pairando logo acima da cabeça, **gira sem parar até o fim da cena**.
- Bloom amarelo **justo**: quem brilha é a coroa, não uma mancha em volta. De frente e reta.

### Dano estilo Minecraft
- A foto pisca **vermelho**, passa a preto e cinza, leva um tranco, ganha o ❌ animado (Noto) e toca o "oof" + o hit.
- O dano aparece **na primeira vez que o carro aparece** e no Messi.

### Pista e mapa
- A pista entra num **estalo (~130 ms)** com o nome, não se desenhando devagar; o SFX bate no estalo. Malásia e Singapura precisam ser criativas, não uma linha simples.

### Lente RGB
- **Leve, mas visível, no vídeo inteiro**: "precisa ser leve, mas precisa aparecer". Feita com três cópias de canal na composição final (Shift Channels, modo Add, escalas 101/101,35/101,7%). Ele aprovou a dose "6".

### Som
- SFX da Box do Editor: woosh nas trocas, pop nas entradas, bass nos impactos, riser no gancho, woosh bass nas transições grandes, counter no número, typing, câmera no print, success no CTA.
- Hit do Minecraft no dano. Trilha com sidechain; loudnorm −14.
- Velocidade final acelerada ~1,06× (voz e vídeo juntos, por time remap).

### CTA e conteúdo
- CTA da live: "Comenta LIVE" (receber as skills e o link da aula gratuita). Um bloco só, um destaque (a pílula LIVE), sem informação demais e sem misturar estilos. "A última cena tá longe e com informação demais."
- Conferir no Whisper se o TTS falou a palavra-chave certa ("Comenta LIVE", não "Comenta a live").
- Prova real: post verdadeiro da marca (Apify) com o número destacado.
- Fontes e créditos das fotos vão na legenda, não na tela.

## 4. O que não fazer (reprovado)

| Reprovado | Frase ou motivo |
|---|---|
| Fontes manuscritas (Sacramento, Caveat Brush) | "Tá muito feio essas fontes manuscritas"; depois "tira as fontes do vídeo também" |
| Faixas de luz horizontais e névoa vermelha no fundo | "Essas linhas feias na horizontal do background" |
| Fundo azul-marinho | "Esse azul escuro do fundo ficou muito feio". O escuro é preto grafite #0B0B0D |
| Glow grande na coroa | "O glow da coroa ficou muito exagerado, copia exatamente como na referência" |
| Coroa em ângulo torto, caindo com gravidade, quicando ou girando na descida | "Essa coroa também tá num ângulo esquisito"; "a coroa caindo é ruim pra caralho"; "não imita a coroa caindo que nem no ep da f1" |
| Coroa modelada por script ou modelo gerado barato | "Essa coroa é feia demais"; "nenhuma é um objeto 3D?" |
| Recorte duro de pessoa | "As fotos dos personagens estão cortadas de maneira esquisita, precisa ter um gradiente da cor do fundo" |
| Glow embaixo do personagem | "Esse glow de baixo tá esquisito" |
| Nome ilegível ou pequeno, longe da pessoa | "O nome do Max tá muito embaixo" |
| Tudo grande | "Quando tudo parece grande, nada parece chamar atenção" |
| Setas feias (caracol, seta SVG desenhada) | "Essas setas da Malásia e da Singapura ficaram muito esquisitas" |
| Grifos de traço fino/limpo | "Os assets de grifo ficaram feiões" |
| "!" e aspas pintados como acento | "Tira a exclamação"; "e tira as aspas também" |
| Câmera 3D, empurrão ou whip com giro nas trocas | "A câmera 3D tá muito dura e pouco fluida" |
| Transição bugada que corta a tela no meio | "Essas transições dos 14 s e 16 s tá MUITO bugado". Causa: vida/fade das camadas menor que a transição |
| Film burn em fundo escuro e flash branco (vira cinza) | Ficaram bugados; removidos |
| VR Chromatic Aberrations | Distorce as bordas e comeu o "Em outubro" |
| Grunge com faixas, símbolos pintados do Box | Recusados |
| Foto do carro inteira vermelha fora do dano | O vermelho é só no instante do dano |
| CTA com várias informações e estilos | "Longe e com informação demais" |
| Texto espaçado de forma aleatória | "O espaçamento entre a logo da Red Bull e o roteiro tá muito aleatório" |

## 5. Roteiro e texto (regras do pedido)
- Notícia dos últimos 12 meses, sempre com fonte. **Número só com fonte.**
- Ganchos: 4 opções, até 15 palavras, começando pelo familiar, cada uma com nota 0–100 e o porquê. O gancho e o roteiro final são dele; o Claude propõe.
- Roteiro de 45 s, até 120 palavras, em cenas.
- Português falado, frases curtas. Proibido: "revolucionário", "no mundo de hoje", "descubra" e travessão.
- O roteiro tem que ter a ver com o **posicionamento e o perfil dele** (Claude/IA aplicada, bastidores). O primeiro foi recusado por "não ter nada a ver com o que definimos no meu posicionamento".
- Legenda termina com "manda esse vídeo pra quem…".
- Roteiro aprovado antes de gerar voz; prévia aberta no EffectCraft, sem render no chat ("pra não pesar").

## 6. Processo que funcionou
1. Baixar as referências (yt-dlp com `--extractor-args youtube:player_client=android`) e gerar folhas a 2 fps (estrutura) e tiras a 15 fps (cada efeito). Guardar os quadros-chave a 720 px.
2. Escrever, efeito por efeito: timestamp, ms, easing, cor, espessura, entrada e saída (como nos `relatorios/`).
3. Mapear cada fala do roteiro a um efeito de uma referência específica.
4. Animar copiando do motor `exemplos/redbull-v2/`.
5. Conferir quadros nos pontos críticos antes de abrir para ele; abrir no EffectCraft para a prévia.
6. Aplicar os feedbacks em lote, sem render no chat.
