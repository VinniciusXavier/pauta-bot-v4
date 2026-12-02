# O que aprendemos com o Prompt Motion (27/10/2026)

O [prompt-motion.com](https://prompt-motion.com/) é uma galeria de 236 vídeos de motion feitos com o Claude, cada um com o prompt
ou a skill que o gerou, mais um blog que cruza os prompts com as curtidas no X. Li as 236 entradas, os 5 artigos, os 2 templates e
as partes de transição, ritmo, revisão, formato vertical e "cara de IA" da skill **cinetic** (Leonxlnx/cinetic, a mais completa
das skills de motion listadas no site). Este arquivo guarda só o que soma ao que já está no `GUIA.md`.

**As regras dele mandam.** Muita coisa do site proíbe o que ele já aprovou: brilho no destaque, glitch no destaque, fundo creme
do Diverno, serifa, vidro. Onde houver conflito, vale o `GUIA.md` e o `ESTILOS.md`. O fim deste arquivo lista os conflitos.

---

## 1. O que separa os vídeos bons dos medianos na galeria

O mesmo prompt de 26 palavras ("make a dynamic 15-second motion graphics video… go all out") foi rodado 33 vezes, e o resultado
foi de 0 a 17 mil curtidas, com mediana de 5. Os prompts com mais de 100 palavras tiveram mediana de 56. O que eles têm em comum
são cinco decisões que o prompt curto deixa ao acaso:

1. **Um conceito só, escrito numa linha antes de animar.** "Uma forma só, sem corte: cada estado é o mesmo elemento mudando de tamanho, raio e cor."
   "O ponto laranja liga todas as cenas." Sem conceito, sai um tour de efeitos.
2. **Uma lista de proibidos curta**, de 5 a 9 itens, terminando em "nada que pareça template". Cada proibido diz o que fazer no lugar
   ("sem crossfade: cada cena nasce da anterior").
3. **Uma grade de tempo.** BPM e compassos, "algo acontece em cada batida". No nosso caso a grade é a narração (`palavras.json`),
   e a trilha se ajusta a ela; o princípio é o mesmo: cada mudança cai num ponto da grade, nunca no meio do nada.
4. **O método de construção explícito.** Cada quadro é função pura do tempo, sem estado guardado e sem aleatório sem semente.
   No EffectCraft já é assim (chaves e expressões); o cuidado é não usar `Math.random` sem semente nos `.jsx`, ou o quadro conferido
   muda na montagem seguinte.
5. **Uma etapa de revisão antes de entregar:** um quadro por batida/cena, consertar o que está apertado, fora do tempo ou ilegível.
   Para nós, `folha.py` nos momentos críticos, como já está no processo.

**Para explainer e case** (os prompts do site com menos curtidas são os explainers vagos): o que funciona é dar um **processo com
começo e fim** ("do copo vazio ao drink pronto") ou uma **lista de cenas** ("o problema do cliente, o que eu faço, como funciona em 3
passos, uma prova, meu nome no fim"). Nenhum dos 27 explainers pediu para checar fatos; nós checamos (ver "Confira o fato atual" no `GUIA.md`).

## 2. O objeto condutor (a ideia mais forte do site)

Os três vídeos mais curtidos com prompt longo têm **um objeto que atravessa o vídeo inteiro**: a forma que vira botão, loader, player
e toast; a bola branca que solta do toggle, empurra o slider e digita no teclado; o ponto laranja que é o pingo do "i", desenha o
gráfico, vira círculo e volta no cartão final. O cinetic chama isso de *device* e trata como lei:

- **O objeto nunca pisca.** Fica com opacidade total em toda troca de cena e passa de uma cena para a outra como peça compartilhada.
  No EffectCraft: o estado dele é uma função do tempo absoluto do vídeo, usada pelas duas cenas, não duas cópias que se cruzam.
- **Nunca teletransporta:** o caminho de cada passagem aparece na tela.
- **Ele vira a marca no fim** (o ponto vira a logo, as palavras viram as peças da logo). O último quadro é o pôster.
- **Último quadro igual ao primeiro** quando o vídeo é loop (posição, velocidade, cursor, tudo).

Num case do Marketing da Ilha, o candidato natural é a cor ou o símbolo da marca do case (a gota de guaraná, o ponto do pin do
mapa, o cartão de foto). Propor ao Leonam antes de animar, junto do roteiro, como uma linha: "o objeto condutor é X".

## 3. Transições: cada cena nasce da anterior

A câmera 3D com borrão de velocidade é a assinatura aprovada dele (regra 3 da `SKILL.md`) e continua. O que o site acrescenta são
as outras costuras, para variar dentro da mesma gramática:

| Costura | Como fazer | O que dá errado |
|---|---|---|
| **Inundação (flood)** | o objeto cresce até cobrir o quadro e encolhe dentro da cena seguinte | menos de ~0,3 s parece um flash; tem de passar dos quatro cantos (raio = distância até o canto mais longe); começar 1 quadro antes da batida, para já estar em movimento nela |
| **Morph de contêiner** | o cartão/pílula muda de tamanho, raio e cor e vira o próximo elemento | duas cópias se cruzando (dupla exposição); troque o conteúdo de dentro no meio do arco, com tempo próprio de saída e entrada |
| **Corte com velocidade casada** | a cena que sai acelera até o corte, a que entra já chega na mesma direção e velocidade e desacelera | direção que inverte, velocidade que dobra ou cai pela metade, um lado parado |
| **Saída que desfaz a entrada** | sai pelo mesmo caminho por onde entrou, espelhado no tempo e mais curta | fade genérico no lugar do movimento reverso |
| **Cascata de palavras** | a linha A sai palavra por palavra enquanto a B entra, nunca duas linhas inteiras juntas | as duas linhas legíveis ao mesmo tempo |
| **Zoom-through** | a câmera atravessa a cena A e cai na B (saída: escala 1→1,2 com desfoque, ~0,2 s; entrada: 0,75→1, ~0,5 s) | a entrada começando devagar (o movimento "engasga" no corte) |

**Leis da costura** (do cinetic, valem para qualquer uma):
- Os dois lados parados, **ou** a cena que entra começa na velocidade em que a outra saiu. Qualquer outra coisa é um tranco.
- **Acelera na saída, corta no pico, desacelera na entrada.**
- Toda propriedade bate dos dois lados do corte: posição, tamanho, raio, cor, sombra, opacidade, desfoque. Uma que vira no corte "pula".
- **A pose de descanso aparece uma vez.** Se a cena A termina parada na pose P e a B começa em P, mostrar P duas vezes lê como para-segura-anda.
- **Nunca faça crossfade de duas cópias do mesmo objeto.** Um objeto só, que se transforma.
- **Limite de velocidade:** nada cruza o quadro a mais de ~60–80 px por quadro (em 1080 de largura, 60 fps). Acima disso o borrão vira
  um rastro com cópias em degrau; troque por corte na batida, máscara ou distância menor.
- **Variedade:** 6 a 8 tipos de costura por vídeo, cada um no máximo 2 vezes, mais a assinatura (a câmera dele) quantas vezes ele quiser.
- **Texto que está sendo lido não sofre transição rápida.** O texto sai antes ou junto com a costura, nunca no meio da leitura.

## 4. Ritmo e leitura

- **Arco de energia desenhado:** um pico cedo (o gancho), um respiro de 1 a 4 s por volta de 65% do vídeo, o **maior pico entre 75% e 90%**,
  e um fim curto. Os vídeos fracos têm o pico no meio e murcham.
- **A quietude se gasta uma vez:** um quase-parado de 1 a 1,6 s na afirmação principal, com a trilha caindo junto, e logo depois o maior
  momento do vídeo. Congelamento de verdade, só ≤ 0,25 s e só em cima de um silêncio.
- **Contraste de velocidade dentro do plano:** a entrada ou saída rápida é 10 a 30× mais rápida que o "cruzeiro" de leitura. É isso que
  faz o rápido bater e o texto ler.
- **Repetição evolui:** a segunda revelação do mesmo tipo vem ~40% mais rápida; o escalonamento vai encurtando ao longo do vídeo; a terceira
  vez é enquadrada diferente. Repetir igual vira template.
- **Tempo de leitura:** pelo menos 0,3 s por palavra e 0,5 s por cartão. Uma frase de 1–2 palavras segura ~1 s depois de assentar; cada
  palavra a mais, +0,13 s. URL ou @ na tela: ≥ 1,7 s. Resultado do produto antes da câmera sair: ≥ 1 s.
- **Texto lido anda devagar** (< 3 px por quadro) e fica nítido. Texto rápido só onde ninguém precisa ler.
- **Respiro sem texto:** em cada 10 s, pelo menos 1,5 s sem frase nova na tela, para a imagem trabalhar.
- **Segurar não é congelar:** um quadro de leitura com deriva de 0,3–1 px por quadro ou aproximação de 1–3% está vivo. Logo parada por
  2 s sem nada acontecendo está morta (o cartão final cresce 10–20% enquanto segura).

## 5. Movimento: o que o site acrescenta à tabela do GUIA

- **Interação pequena ganha massa:** a pílula estica até ~1,9× antes de assentar, o cartão apertado inclina ~10° e volta, o botão enche de
  luz. Nunca mudar de estado num quadro só.
- **Causalidade no quadro:** o efeito vem 1 quadro depois do contato; a mudança de estado cai no quadro do contato, junto do som.
- **A forma assenta antes da posição** (~0,1 s antes), e o pouso tem um amassado de contato (1,08 / 0,9 → 1 em ~0,13 s). Senão a proporção
  "vira" no último quadro.
- **Movimentos encadeados se sobrepõem** (~0,3 s): parar, esperar e arrancar de novo é "trava e tranco".
- **Um movimento principal por vez, mais no máximo dois de apoio.** Tudo se mexendo ao mesmo tempo (bobbing, pulso, zoom em todas as cenas) cansa.
- **Lote que pousa junto** (6 ícones no mesmo quadro) fica mecânico: escalonar 0–3 quadros, o primeiro na batida.
- **Duração proporcional à distância:** ~0,35 s + 1,35 ms por pixel percorrido; o movimento mais lento do vídeo ≥ 3× o mais rápido.
- **Saída: no máximo 2 molas de pouso com sobra por vídeo** é a regra do cinetic. A nossa mola ζ≈0,7 no texto foi aprovada por ele, então
  vale a nossa; o que serve daqui é não pôr sobra em coisa que não está pousando.

**Cursor (quando houver tela de app):** trajeto em arco (15–25% do caminho), 0,6–0,8 s de viagem, aperta para 0,88 em ~4 quadros,
no máximo 1 clique por meio segundo, nunca cobrindo o botão que aperta. Sem cursor quando o produto age sozinho. O cursor que mira o
botão segue a posição viva dele, porque a câmera continua derivando durante a pausa.

## 6. Som

- **Posicione o efeito pelo pico, não pelo início do arquivo.** Medido com `ferramentas/pico_sfx.py` nos efeitos que usamos
  (`~/Developer/fanloop-video/public/sfx`):

  | Efeito | Dura | Pico em | Na mixagem do Diverno (`mix2.py`) |
  |---|---|---|---|
  | whoosh.mp3 | 0,57 s | 0,16 s | entra 0,05 s antes: o pico cai ~0,11 s depois da troca |
  | whoosh2.mp3 | 3,03 s | 0,65 s | entra 0,06 s antes: o pico cai ~0,59 s depois da foto |
  | impacto.mp3 | 2,09 s | 0,18 s | entra no tempo: o pico cai 0,18 s atrasado |
  | pop.mp3 | 1,63 s | 0,17 s | o mesmo, 0,17 s atrasado |
  | glitch.mp3 | 2,64 s | 0,82 s | é cortado em 0,22 s, então o pico nunca toca (o som que ele ouve é o começo fraco) |
  | riser.mp3 | 4,03 s | 2,99 s | termina no impacto do gancho, que é o certo para riser |

  Nas próximas mixagens, o efeito de um evento em t entra em `t − pico`. O glitch fica como está até ele ouvir as duas versões,
  porque o corte de 0,22 s veio de uma reclamação dele ("muito alto depois de um tempo").
- **Whoosh só em movimento de câmera grande**, com início 0,1–0,45 s antes e o ápice no pico visual. Whoosh em todo corte é som de biblioteca.
- **Uns 5 efeitos desenhados a cada 10 s**, em mudanças de estado; a música carrega os cortes. Rolagem, barra de progresso e contador
  correndo não precisam de som.
- **Toda instância de uma classe com som tem som**, no mesmo nível (5 de 14 cliques com som parece erro).
- **O fim subtrai:** a trilha para ou abafa enquanto a logo se forma, 0,2–0,7 s de quase silêncio, um elemento suave na marca e a cauda caindo.
  O momento mais alto do vídeo é a revelação principal, não a logo.
- **Primeiro quadro com som que tem causa visível.** Trilha que sobe do nada no primeiro segundo parece vídeo travado no feed sem som.
- Loudnorm −14 LUFS como já fazemos; medir o pico real (−1 a −2 dBTP) **depois** do encode AAC, porque o AAC sobe o pico.

## 7. Vertical 9:16 (Reels)

O nosso formato é sempre esse, e o cinetic tem as medidas mais úteis do site:

| Faixa (y em 1080×1920) | O que vai |
|---|---|
| 0–270 | só fundo: o cabeçalho do Instagram cobre |
| 300–580 | a frase, em até duas linhas de ≤ 3 palavras, 110–140 px |
| 620–1380 | o objeto principal (produto, foto, mapa); a ação acontece por volta de y 900–1100 |
| 1390–1490 | o resultado (número, check, rótulo), ≥ 48 px |
| 1500–1920 | só textura: legenda, @ e botões do Instagram ficam aqui |

- Margens: 64 px à esquerda e **120 px à direita** (a coluna de curtir e comentar começa por volta de y 840). A nossa margem de 110 px dos
  dois lados para texto grande continua; à direita, abaixo de y 840, use 120.
- **O centro de massa do conteúdo fica em y ≈ 885**, não no meio do quadro, e os 40% de baixo nunca ficam vazios.
- Texto de interface ≥ 32 px; secundário 60–72 px.
- Nunca recortar um 16:9: refazer o layout com o mesmo tempo.

## 8. Revisão quadro a quadro

O que entra no nosso `folha.py` (sem renderizar vídeo):
- Um quadro por cena e os quadros `costura − 2 … costura + 2` de cada troca: um contorno só por objeto, nenhuma propriedade que vira, a pose de descanso uma vez.
- **Ler cada quadro-chave literalmente, como foto parada:** um risco sobre a frase que é a promessa, sucesso na cor de erro, cartões
  sobrepostos numa cena que diz "tudo se encaixa" contradizem o vídeo.
- Texto passando por baixo de algo que se move enquanto é lido.
- Letra cortada por borda de cartão em movimento ("aft", ":00").
- Quando ele mandar o mp4 renderizado, dá para varrer saltos de um quadro (diferença entre quadros 3× maior que a dos vizinhos) sem renderizar nada nosso.

## 9. Proibidos que viraram consenso no site (e o que fazer no lugar)

Brilho/neon em tudo, explosão de partículas, crossfade, mola com sobra em tudo, gradiente genérico, texto e moldurinhas nos cantos
("typical AI made giveaways"), pausa longa sem motivo, onda de choque, câmera tremendo, RGB split, lens flare, "Introducing…", rótulo
em cima do título (eyebrow), emoji, ícone de banco de ícones fazendo papel de ideia (foguete, lâmpada, globo, gráfico subindo), número
inventado. E o curinga: **nada que pareça template**.

Cada item precisa da alternativa escrita: "sem partícula: o que se move vem de um elemento que já está na tela e vai para algum lugar".

## 10. Onde o site discorda dele (vale o dele)

| O site proíbe | Ele aprovou | Fica |
|---|---|---|
| Brilho e glow em texto | destaque = cor + brilho (regra 4) | o dele |
| Glitch como transição | glitch curto só no destaque, com som (Diverno, NRR Day) | o dele, só no destaque |
| Fundo creme/bege, laranja | creme e vinho do Diverno, porque são da marca | cor da marca vence |
| Serifa e itálico | SF Pro; serifa só se a marca usar | SF Pro |
| Mola com sobra no texto | ζ≈0,7 no texto de explainer e reels; sem mola em peça séria | o dele |
| Vidro (glassmorphism) | nunca pediu nem reprovou | só se ele pedir |
| Câmera parada durante a cena | câmera parada na cena é regra dele; o site pede deriva | parada no v1; a deriva lenta (zoom contínuo até 8%) já existe no motor Diverno |
