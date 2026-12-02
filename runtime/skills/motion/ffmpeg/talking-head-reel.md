> Nota (27/10/2026): fonte e cores deste arquivo (Poppins, terracota) são do preset "Tech claro"; o padrão agora é Inter/Manrope, ver PLANO-B.md.

# Preset: Talking head → Reel / TikTok / Short (9:16)

Especificação completa. Valores em px são para 1080×1920 a 60 fps. Para outros formatos, escale proporcionalmente e registre no relatório.

Entradas: vídeo da câmera + áudio limpo da voz na pasta do projeto. Título da capa: crie a partir do gancho se não houver. Saída em `edit/`: `final.mp4` (1080×1920, 60 fps, H.264 alta qualidade, AAC estéreo 48 kHz), `stems/voice.wav`, `sfx.wav`, `riser.wav`, `music.wav`, relatório.

## 1. Sincronização e transcrição
- Áudio da câmera vs. áudio limpo: mono 16 kHz, correlação cruzada, confirmar pico claro. Depois, só áudio limpo; descartar o da câmera.
- Transcrever com tempos por palavra. Agrupar em tomadas e identificar tentativas de cada frase.

## 2. Seleção e corte
- Preservar a ÚLTIMA tomada completa de cada frase. Usar anterior só se a última tiver defeito audível (gagueira, palavra cortada, errada, reinício). Registrar cada substituição.
- Remover reinícios, autocorreções, "ok", sílabas soltas, murmúrios pós-tomada.
- ~40 ms antes da primeira palavra de cada trecho.
- Silêncios >~250 ms (dentro ou entre frases) viram ~120 ms. Preservar pausas curtas naturais.
- Fim real da frase pelo áudio: última janela RMS de 10 ms ≥ -35 dB. Se houver trecho >~150 ms abaixo de -32 dB, checar se a fala já acabou e cortar no término verdadeiro.
- Cortes de imagem secos. Nunca zoom/movimento no vídeo da câmera.
- J-cut: áudio de cada nova frase começa 50 ms antes do corte de imagem.
- Cauda da frase anterior em volume normal até o ruído de fundo; depois fade de 170 ms, sem passar do início do próximo som.
- Nenhuma junção com silêncio >150 ms. Corrigir cortando antes ou sobrepondo caudas. Nunca inserir silêncio.
- END = fim exclusivo da faixa de voz. Todas as camadas terminam em END.

## 3. Contato visual
- Inspecionar ~8 quadros por tomada. Em virada de cabeça, olhar quadros a cada 100 ms ao redor.
- Mostrar a câmera só com olhar na lente. Se desviar no meio da frase, esconder a partir do último quadro olhando; dividir na fronteira de palavra mais próxima antes do desvio e o resto vira composição visual.
- Tomada lida fora da câmera = composição totalmente visual.

## 4. Layouts (tela 1080×1920)
**A. Câmera cheia:** recorte proporcional; se horizontal, faixa central.

**B. Dividido:** composição gráfica 1080×1920 atrás de tudo. Conteúdo principal entre y=40 e y=900; borda inferior do principal em y=880 a 900. Cartão de câmera: 1210×864, x=-65, y=1200, raio 200 (superelipse), vazando esquerda/direita/baixo. Fonte 16:9: redimensionar para 1890×1063 em x=-405, y=1008 dentro do cartão (janela de recorte). Acima da borda superior do cartão, só cabeça e ombros (fundo removido: HyperFrames ou equivalente). Máscara alfa suavizada ~40 px na borda superior. Cartão e máscara usam o MESMO quadro em cada instante; a cabeça nunca se separa do corpo. Conferir em movimentos rápidos. Fonte vertical: adaptar geometria, confirmar que a cabeça ultrapassa a borda.

**C. Visual:** gráfico em tela cheia.

**Regras de distribuição**
- Gancho (1ª frase): sempre dividido.
- Encerramento (a partir do CTA): sempre câmera cheia.
- Frases ao espectador, opiniões, impacto: câmera cheia (com contato visual).
- Gravações de tela, notícias, interfaces com zoom interno: visual.
- Captura isolada, cartão, logo, lista curta: dividido.
- Nenhum trecho contínuo >~8 s. Dois trechos consecutivos nunca com o mesmo layout. Os três layouts aparecem.
- Escrever a tabela (início, fim, layout, conteúdo) cobrindo 0→END antes de construir gráficos.

## 5. Composições (HyperFrames, uma por trecho)
Direção visual, tipografia e cores: ver SKILL.md §5. Raios: mídia 3% da largura, documentos 40, blocos 72, telefones 84.

**Câmera virtual (ambiente gráfico)**
1. Deriva suave `sine.inOut`, variação de escala máx. 0,04.
2. Passagem ~0,5 s ao próximo item, `power3.inOut`, iniciada 0,25 s antes da palavra que o nomeia.
3. Aproximação 1,2 a 2 s ao cartão citado, `power2.inOut`, até ~1,6× a escala inicial.
4. Recuo de 1 a 2 s para revelar contexto.
5. No máximo um movimento rápido por trecho: saída 0,45 s `power3.in`, chegada 0,6 s `power3.out`.
- Quadro 0 de cada trecho: posição estável, nítida, câmera em repouso.

**Profundidade de campo:** cartão em destaque nítido; outros até 14 px de blur e -30% de destaque durante passagens; ao fim de aproximação, secundários até 9 px e ~40% de opacidade. Nunca desfocar palavras legíveis.

**Motion blur:** sigma = 0,29 × velocidade × 0,75 ÷ 60, máx. 40 px, só durante movimento (quadro parado e desfocado = erro). Renderizar a 240 fps e combinar grupos de 4 quadros para 60 fps com mistura temporal no FFmpeg.

**Ações:** animar a ação falada (digitar, transmitir dados, clicar), nunca só etiqueta/lista. Produto citado: primeiro logo oficial grande e centralizado, depois a interface. Janela de produto: escala 1,15 a 1,4× por 0,4 a 0,7 s `power2.inOut`, com a câmera do ambiente parada. "Claude Code" = interface visual do app Claude desktop; terminal só se a fala for explicitamente sobre terminal. Capturar com HyperFrames ou captura de navegador.

**Fontes e verificação:** todo fato citado (lançamento, declaração, número, manchete) acompanha a página real da fonte. Cada número verificado em 2+ fontes confiáveis; divergências registradas. Se a fala divergir, preservar a gravação e não reforçar o dado errado nos gráficos. Moldura de fonte fixa: x=24, y=200, 1032×1040, raio 36, sombra padrão; captura real nítida dentro; atrás, cópia ampliada e suavizada (blur 40, saturação 0,7, brilho 1,05, camada branca 72%). A moldura fica parada; zoom/deslocamento acontecem dentro dela.

**Áreas seguras:** visual: borda inferior do elemento principal em y=1200 a 1230. Dividido: conteúdo em y=40 a 900, com saída suavizada a partir de y=900 numa faixa de 160 px. Cena simples: um assunto dominante, no máximo um apoio. Duração da composição = exatamente a do trecho. Inspecionar prancha de quadros de cada composição antes de usar.

## 6. Capa, legendas, CTA
**Capa (só quadro 0):** Poppins Bold 110 px, preto, em caixa branca arredondada com sombra suave, raio ~2,8%, padding lateral ~50 px, centrada verticalmente em ~13% da altura. Duas linhas: caixa de y≈262 a 603. No quadro 0, todos os elementos da introdução abaixo de y=620.

**Legendas:** tempos por palavra da faixa FINAL, depois dos cortes. Início ~17 ms (quadro 0 limpo). 1 a 3 palavras por bloco. Normal: Poppins Bold 74 px, branco, contorno preto 10 px, sem caixa. A cada 2 ou 3 blocos normais, destacar 1 ou 2 palavras relevantes (produto, número, benefício, palavra do CTA) em serifada tipo Instrument Serif bold italic, `#FFFF00`, mesmo tamanho e contorno. Nunca dois destaques seguidos. Sem artigos/preposições/conjunções. Uma posição por trecho; nunca cobrir rosto, borda do cartão ou conteúdo.
- Dividido: y=941 a 1114.
- Câmera cheia e maioria dos visuais: y=1267 a 1536.
- Visual com conteúdo embaixo: y=365 a 634.
- Encerramento: y=1037 a 1306.

**Cartão de CTA (só no encerramento):** x=43, y=1344, 994×276. Uma caixa de comentário centralizada em fundo transparente, avatar genérico. Digitar a palavra pedida no CTA com cursor piscante, depois animar o clique em "publicar". Sem painel, fundo, texto de plataforma ou pedido de DM.

## 7. Áudio (sintetizado, sem arquivos externos)
- **voice.wav:** faixa montada com J-cuts, -14 LUFS integrados.
- **sfx.wav:** um efeito por evento visual significativo: clique suave (botão realmente pressionado), tecla curta e discreta, sequência leve para digitação longa/transmissão, impacto abafado para chegada de cartão/bloco/dispositivo, sinal de duas notas para resposta/confirmação/abertura de janela, whoosh de ruído filtrado só em movimentos rápidos de câmera.
  - Pico do whoosh = exatamente o meio do movimento. Máx. 1 por trecho e 3 no vídeo. Alternar 3 ou 4 variações sem repetir em sequência.
  - Nenhum efeito em troca de layout, deriva, aproximação, recuo ou zoom.
  - Logo e CTA: no máximo um whoosh, ou nada.
  - Níveis vs. pico da voz: cliques/impactos/confirmações -10 dB; whooshes -9 dB; teclas e micro-sons -16 dB.
- **riser.wav:** grave crescente de ~2 a 3 s, fim audível exatamente na junção gancho→primeiro ponto. Único som que pode crescer até um corte. Pico -14 dB vs. voz.
- **music.wav:** instrumental original, moderno, minimalista, eletrônico, timbre acolhedor, 100 a 120 BPM, sem voz nem melodia principal competindo. Cobre o vídeo todo. Primeira batida no quadro 1. Sem fade-in (só suavização de 5 ms), fade-out de 800 ms. Nível único, sem ducking nem automação, ~10 LU abaixo da voz (~-24 LUFS).
- **Master:** soma das quatro faixas sem reajustar níveis. ~-14 LUFS, true peak máx. -1 dBTP. Limitador transparente só se um pico passar do limite. Medir quatro stems + master com `ebur128` do FFmpeg e registrar.
- Todos os WAVs com a duração completa e sincronizados.

## 8. Montagem
Câmera cheia: gravação. Dividido: gráfico + cartão de câmera + cabeça recortada. Visual: só gráfico. Depois: capa no quadro 0, legendas, CTA. Render 1080×1920 @ 60 fps com o master embutido. Tudo termina em END. Sem quadro branco, cabeça congelada, imagem sobrando ou silêncio após o fim.

## 9. Verificação final
- Quadros reais dos dois lados de cada corte: novo trecho desde o primeiro quadro previsto, anterior até o último.
- Cabeça e cartão alinhados em movimentos rápidos; cabeça recortada presente desde o PRIMEIRO quadro de cada trecho dividido.
- Prancha do vídeo completo: legendas sem cobrir rosto/itens, alternância dos amarelos, áreas seguras, sem grades/áreas escuras, capa limpa no quadro 0, continuidade e sem erros de máscara.
- Áudio: cada efeito no seu evento; whooshes só no meio de movimentos rápidos; riser termina na junção certa; nenhuma junção com silêncio >150 ms; loudness dentro de ~0,5 LU; true peak dentro do limite.
- Corrigir e reexportar. Entregar só depois de verificado.

## Relatório
1. END em ms. 2. Tabela de trechos. 3. Tomadas escolhidas, frases sem repetição, substituições (com conteúdo da tomada descartada). 4. O que cada composição apresenta. 5. Fatos verificados e fontes. 6. Divergências fala vs. fontes. 7. SFX e tempos. 8. LUFS e true peak de cada faixa e do master. 9. Reconstruções de interface, alternativas técnicas e decisões. 10. Resultado da verificação.
