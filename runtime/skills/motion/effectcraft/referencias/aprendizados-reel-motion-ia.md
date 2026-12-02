# Aprendizados — Reel "Motion feito com IA" (27/11/2026)

Caso real: 41,9 s, 1080×1920, 60 fps, 11 cenas, 24 imagens Nano Banana 2.1 (≈1.200 créditos) + 6 reaproveitadas, voz clonada "Vinicius Xavier" (ElevenLabs v4), motor 2.5D em HTML (`window.seek`).
Arquivos: `Desktop/XAVIER.WEBP/POSTS/2026-11-27 - Reel Motion feito com IA/` (código em `02 - Arquivos/Arquivos da IA/video/index.html`, mapa em `.../mapa_de_efeitos.json`).
Motor reaproveitável e neutro: skill `motion-explicativo` (`scripts/engine25d.js`). Rig de objetos/personagens: `rig-objetos-e-personagens.md` (nesta pasta).

## O que funcionou (manter)
1. **Câmera com destino, não decorativa.** Um trilho do começo ao fim: busto → cartões de camadas → DIAS → mural → dentro do Reel → cabeça → celular gira e vira corredor → atravessa a porta → desce a trilha de 5 etapas → recua na timeline → cortina → volta ao quadro 0. Cada troca é a câmera **atravessando** algo (zoom-through, whip-pan, rotação que vira parede), nunca corte seco.
2. **Profundidade real por camada.** Cada camada tem `d` (distância): escala `= d/(d − z)`, parallax automático, desfoque `|d − foco| × abertura` (profundidade de campo) e borrão de movimento pela velocidade da câmera (amostra ±1/120 s). Isso tirou o "papel recortado".
3. **Muita imagem recortada**: objetos em fundo verde chapado (`isolated on a flat solid chroma green background (#00FF00)`) + `chroma.py` = 18 recortes limpos de graça. Metade vira camada na frente ou atrás.
4. **Algo novo a cada 1–2 s, no tempo da palavra** (transcrição por palavra do ElevenLabs Scribe).
5. **Prova real na tela**: onda da voz desenhada com o envelope do próprio áudio (`env.json`, 60 valores/s); timeline estilo After Effects com as camadas reais do vídeo, keyframes acendendo, agulha correndo e o próprio Reel tocando no monitor (ele **gostou muito** de ver a trilha montada).
6. **Loop**: a última cena reusa o construtor da abertura com o tempo invertido; último quadro = quadro 0.
7. **Trava de efeitos** (`mapa_efeitos.py checar`) antes de animar: 11 efeitos diferentes em 11 cenas.
8. **PhotoCraft para montagem**: capa como PSD em camadas (céu, ruínas em *multiply*, colunas, título, busto com sombra, fragmentos, gradientes).

## O que o Vinicius reprovou (corrigir sempre)
| Problema | Regra daqui pra frente |
|---|---|
| **Morganite em várias cenas** atrapalhou a leitura | No brand do @xavier.webp a Morganite aparece **uma vez** (capa/gancho, ex.: "FEITO COM IA"). No resto: Manrope (Light/Regular para apoio, Bold/ExtraBold para destaque). Itálico só se pedido. |
| **Ponteiro do relógio** (barra vermelha por cima da foto) ficou péssimo | Não sobrepor elemento vetorial "fake" numa foto. Ou gera o relógio **sem ponteiros** e rigga ponteiros próprios com o **pivô no centro exato do mostrador** (medido na imagem), proporção e cor do próprio relógio; ou não anima o ponteiro. |
| **Final** fraco | O CTA precisa de um fechamento com peso: elemento herói (ex.: logo/skill) estável por ≥ 1 s antes de voltar ao loop; a volta ao quadro 0 não pode parecer "rebobinar". |
| **Imagens que não se conectam** (lupa, máquina, microfone soltos nas etapas) | Cada objeto precisa **interagir** com o conteúdo: a lupa amplia de verdade o que está embaixo; a máquina imprime o papel que sai dela; o microfone emite a onda. Objeto solto = decorativo = cortar. |
| **Trilha das etapas desalinhada**: bolinha separada da linha, títulos em posições diferentes, "Estuda" num lugar e "Escreve" em outro | Trilha = sistema de grade: linha, bolinha e título no **mesmo eixo X**; bolinha centrada **sobre** a linha (centro da bolinha = x da linha); título sempre à mesma distância da bolinha; todas as etapas com a mesma composição (só o conteúdo muda). Conferir medindo, não no olho. |
| **Lupa** fora do lugar e sem zoom visível | Lupa = máscara circular na lente mostrando a imagem de baixo **ampliada 1,8–2,2×**, centrada no mesmo ponto; a lupa se move por cima e o zoom acompanha; aro e cabo por cima da máscara. |
| **Cabeça aberta** estática | Animar com rig: cabeça começa **fechada**, a tampa abre numa dobradiça (pivô atrás do crânio), com antecipação e overshoot, e os objetos saem em cascata como filhos de um emissor. Ver `rig-objetos-e-personagens.md`. |
| Vídeo de IA | **Não gerar** vídeo de IA por padrão (gasta muito crédito). Resolver com rig + parallax. Só com pedido explícito. |

## Valores que deram certo
- Mola de texto ζ 0,68, 0,45–0,5 s, desfoque 14–22 px → 0, entra subindo 40–90 px.
- Voo de troca: `eio5` (ease in-out de quinto grau) em 0,5–0,7 s; fade da cena 0,12 s entrada / 0,18 s saída.
- Tremor de impacto: `amp·sin(22u)·e^(−7u)`, amp 12–30 px; flash branco 0,22 → 0 em 0,25 s no mesmo quadro.
- Cascata de papéis: 90 ms entre itens, trajetória em curva de Bézier (da origem ao destino), escala sobe no meio do arco.
- Grão: 6 texturas com semente fixa alternando por quadro, *overlay* 0,16; vinheta radial; brilho vermelho em *screen* passeando devagar.
- Mix: trilha sintetizada 120 bpm −20 dB, SFX −12 a −22 dB, total −14,9 LUFS.

## Pegadinhas técnicas
- O 1º quadro do render sai sem imagens se o motor não **aquecer** (passar por todas as cenas) antes de `READY`.
- Git Bash: `MSYS_NO_PATHCONV=1` faz `/c/Users/...` virar `C:\c\Users\...` → passe a pasta de saída como `C:/Users/...`.
- `python -I` não enxerga numpy/PIL do usuário: use `python` normal para scripts próprios.
- Texto com `nowrap` em camada com `d > 1` fica maior que o `font-size`: tamanhos de título 230–300 px na Morganite estouram a largura; meça.
- SFX: confira a extensão (`Woosh Bass 1.wav`, não `.mp3`).
- CRF 16 com grão gera arquivo grande (286 MB / 42 s); para entrega no Instagram, CRF 18–20 basta.
