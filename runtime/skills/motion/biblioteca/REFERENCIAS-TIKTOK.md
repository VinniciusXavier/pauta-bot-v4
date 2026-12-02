# Biblioteca de referências TikTok/Reels (formatos de animação para o Vinicius)

Criada em 29/10/2026. **Não guarda vídeo de terceiros** (direito autoral e peso): guarda o **formato**, a **receita** para fazer com as ferramentas dele (FilmCraft + EffectCraft + Magnific) e **onde ver exemplos vivos** (busca no TikTok). Os exemplos que ele gostar vão para `referencias-tiktok.csv` (link + o que roubar).

## Como usar (3 passos, 10 minutos no máximo)
1. Escolha **no máximo 2 formatos** abaixo para o vídeo (mais que isso vira bagunça e rabbit hole).
2. Abra a busca do formato, salve 2–3 links em `referencias-tiktok.csv` e escreva em 1 linha **o que roubar** (ritmo, entrada, cor, corte).
3. Siga a regra 1 da `motion`: extraia quadros da referência (4 fps estrutura, 15 fps transições), descreva o que acontece **antes** de abrir o EffectCraft. Copie o **mecanismo**, nunca o conteúdo.

Dificuldade: ★ rápido (≤30 min) · ★★ médio · ★★★ demorado. "Receita" aponta para arquivos desta skill; o que está marcado [testado]/[catálogo] em `effectcraft/referencias/favoritos.md` vale aqui também.

## A. Texto e legenda
| Formato | Como é | Receita | Dif. | Ver exemplos |
|---|---|---|---|---|
| **Legenda palavra por palavra** | palavra falada entra e acende em cor+brilho, anteriores esmaecem, 3–5 palavras por quadro | `favoritos.md` §3, `receitas.md` (linha centralizada), `lib/base.jsx` | ★★ | [busca](https://www.tiktok.com/search?q=legenda%20animada%20palavra%20por%20palavra) |
| **Texto cinético no ritmo do áudio** | frases que batem na batida, escala/posição em mola | `receitas.md` (mola ζ≈0,7), cascata 50–100 ms | ★★ | [busca](https://www.tiktok.com/search?q=kinetic%20typography%20tiktok) |
| **Texto atrás do sujeito** | título grande entre o fundo e a pessoa/produto | remover fundo (seção D) → camadas: fundo, texto, recorte | ★★ | [busca](https://www.tiktok.com/search?q=texto%20atras%20da%20pessoa%20edicao) |
| **Número que sobe / contador** | valor conta até o final, com a frase literal | expressão `ease(time,…)`, nunca linear; regra 7 da `motion` | ★ | [busca](https://www.tiktok.com/search?q=contador%20animado%20numero%20motion) |
| **Título em lower third** | nome/cargo entra, segura e sai com mola | `receitas.md` (mola), saída ~260 ms | ★ | [busca](https://www.tiktok.com/search?q=lower%20third%20animation) |
| **Lista que se marca** | itens entram um a um e ganham check | cascata ≤5 itens, ícone de traço com Trim Path | ★ | [busca](https://www.tiktok.com/search?q=checklist%20animado%20video) |

## B. Câmera e profundidade
| Formato | Como é | Receita | Dif. | Ver exemplos |
|---|---|---|---|---|
| **Parallax 2,5D de foto** | foto "ganha vida": camadas se movem em velocidades diferentes | `favoritos.md` §1, `exemplos/parallax-deserto/`, `ferramentas/parallax_camadas.py` | ★★★ | [busca](https://www.tiktok.com/search?q=parallax%20foto%20animada) |
| **Zoom punch-in nos cortes** | corte seco com leve zoom, interrompe a atenção | `favoritos.md` (zoom), escala 100→108% em ~6 quadros | ★ | [busca](https://www.tiktok.com/search?q=zoom%20punch%20in%20edit) |
| **Voo de câmera entre cenas** | parada exata, voo ~0,6 s com ease in-out forte e borrão | `receitas.md` (câmera parada + voo) | ★★★ | [busca](https://www.tiktok.com/search?q=camera%20fly%20through%20transition) |
| **Transição por zoom/whip** | cena sai "puxada" para dentro da seguinte | `favoritos.md` (transições) + SFX de whoosh | ★★ | [busca](https://www.tiktok.com/search?q=transicao%20zoom%20whip%20edit) |
| **Tracking: elemento que segue o rosto** | emoji, tag ou seta presos à pessoa | `favoritos.md` (tracking de rosto) | ★★ | [busca](https://www.tiktok.com/search?q=tracking%20texto%20seguindo%20rosto) |

## C. Fundo e recorte
| Formato | Como é | Receita | Dif. | Ver exemplos |
|---|---|---|---|---|
| **Troca de fundo** | pessoa recortada sobre cenário novo, luz casada | `favoritos.md` §2 (remover fundo: comparativo de métodos) | ★★ | [busca](https://www.tiktok.com/search?q=trocar%20fundo%20video%20edicao) |
| **Objeto que "sai" da tela** | elemento passa por cima da moldura/da pessoa | camada recortada acima + máscara animada | ★★ | [busca](https://www.tiktok.com/search?q=pop%20out%20of%20frame%20effect) |
| **Colagem / papel recortado** | cutouts com borda branca, leve tremor (stop-motion) | recorte + contorno + posição em 8–12 fps | ★★ | [busca](https://www.tiktok.com/search?q=cutout%20collage%20animation%20reels) |
| **Antes/depois (feio → bonito)** | troca de estado só dentro do bloco, sem wipe linear | regra 10 da `motion` | ★ | [busca](https://www.tiktok.com/search?q=antes%20e%20depois%20transicao%20design) |

## D. Elementos e prova visual
| Formato | Como é | Receita | Dif. | Ver exemplos |
|---|---|---|---|---|
| **Logo/ferramenta citada** | logo grande e animado no centro, fala em legenda embaixo | regra 6 da `motion` | ★ | [busca](https://www.tiktok.com/search?q=logo%20animation%20reveal%20reels) |
| **Tela de app animada** | mockup/gravação de tela com zoom e destaque | gravação + zoom animado; destaque em cor | ★★ | [busca](https://www.tiktok.com/search?q=screen%20recording%20zoom%20highlight%20edit) |
| **Gráfico que se desenha** | barras/linha animando com a frase falada | HTML→vídeo ou EffectCraft (formas + Trim Path) | ★★ | [busca](https://www.tiktok.com/search?q=animated%20chart%20reels%20data) |
| **Mapa com zoom** | satélite que aproxima no local citado | `ferramentas/gera_mapa.py` | ★★ | [busca](https://www.tiktok.com/search?q=mapa%20zoom%20animado%20video) |
| **Produto 3D girando** | peça em 3D com luz, loop | Magnific `models3d_generate` → EffectCraft | ★★★ | [busca](https://www.tiktok.com/search?q=3d%20product%20spin%20animation) |

## E. Ritmo, gancho e loop
| Formato | Como é | Receita | Dif. | Ver exemplos |
|---|---|---|---|---|
| **Gancho no quadro 1** | frase grande escrita já no primeiro quadro, sem fade | `hooks/HOOKS.md`, regra 11 da `motion` | ★ | [busca](https://www.tiktok.com/search?q=hook%20texto%20primeiro%20segundo) |
| **Interrupção a cada 2–4 s** | b-roll, SFX, zoom, mudança de plano | regra 11; `BIBLIOTECAS.md` | ★ | — |
| **Loop perfeito** | último quadro emenda no primeiro | seção 3 (LOOP) da `motion` | ★★ | [busca](https://www.tiktok.com/search?q=loop%20perfeito%20video%20motion) |
| **Overlays: grão, light leak, glitch** | textura leve por cima, 10–30% | `BIBLIOTECAS.md` (Screen/Add ou Unmult) | ★ | [busca](https://www.tiktok.com/search?q=light%20leak%20film%20burn%20overlay) |
| **Estética retrô/VHS** | grão, aberração cromática, data na tela | overlay + efeitos do EffectCraft | ★★ | [busca](https://www.tiktok.com/search?q=vhs%20effect%20edit) |

## Notas
- TikTok costuma premiar aspecto cru; Reels aceita mais acabamento. Um mesmo vídeo pode ganhar **uma variante por plataforma** (ritmo e legenda), não cópia idêntica. Fonte: guia de mercado (mirra.my, 2026), sem prova numérica: trate como hipótese e meça nos seus números.
- Área segura: deixe o texto fora da faixa inferior e da lateral direita, onde ficam botões e legenda do app (confira no celular antes de renderizar).
- Skills de terceiros que valem só como **leitura de ideias** (não instaladas): `iart-ai/tiktok-video-skills` (gancho/retenção, legenda, contagem, lower third), licença MIT.
- Para tendência atual, repita a busca e atualize esta tabela com a data.
