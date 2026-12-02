# Maneiras de movimento (catálogo com receita no motor 2.5D)

Escolha **por função**, não por gosto: cada cena tem uma ideia, e o movimento serve a ela. Varie: não repita a mesma maneira em cenas seguidas, e use no máximo 40% de maneiras básicas. Parâmetros de `CAM`: `x,y` (truck/pedestal), `z` (dolly), `zoom`, `f` (profundidade em foco), `ap` (abertura = desfoque fora do foco), `roll`. Curvas: `eio` (calma), `eio5` (voo), `eo` entrada, `ei` saída.

## Câmera
| Maneira | Quando usar (calmo) | Receita |
|---|---|---|
| **Dolly-in lento + truck** | abertura, apresentar o assunto | `cam={x:lerp(-60,50,p), y:lerp(-30,20,p), z:lerp(0,.16,p), f:1, ap:6}` com `p=eio(u/dur)` |
| **Pedestal descendo (trilho vertical)** | lista de etapas, "passo a passo" | `y:lerp(a,b,p)` e `f:lerp(1.2,1.9,p)` para o foco acompanhar a etapa atual |
| **Órbita leve** | mostrar volume de um objeto, camadas separando | `x:Math.sin(p*π)*120`, `roll:lerp(0,2,p)`, camadas em `d` diferentes |
| **Zoom-through (troca de cena)** | emenda entre cenas | no fim: `q=eio5(seg(t,t1-.8,t1)); cam.z+=q*.75; cam.zoom*=1+q*.12`; um objeto de `d` baixo passa rente |
| **Whip-pan com borrão** | ponto de virada (no máx. 1 a cada 10 s) | `cam.y += eio5(seg(...))*1400`; o borrão de movimento é automático pela velocidade |
| **Rack focus** | levar o olhar de um plano a outro | animar só `cam.f` de 1,0 a 1,8 em 0,6 s |
| **Pull-back que revela** | mostrar a interface/estrutura inteira | `z` recua e `zoom` cai, camadas novas entram em cascata |
| **Voo foto-em-foto (mural)** | mostrar muitos exemplos | cartões em 3 `d`; câmera atravessa entrando no cartão central |
| **Recuo que desfaz o caminho** | fechar loop | refaça a câmera de entrada ao contrário até o enquadramento do quadro 0 |

## Camadas e profundidade
| Maneira | Receita |
|---|---|
| **Texto atrás do assunto** | camada do texto com `d` maior que a do recorte (ex.: título `d:1.6`, assunto `d:1.0`) |
| **Elemento na frente desfocado** | camada com `d:.55` e `dof:2.2` (some ao passar rente à câmera) |
| **Camadas explodindo em Z** | `a.dd` crescente por camada em 0,6 s com `sp`; cartões nomeados |
| **Névoa e poeira** | gradiente radial em `d:3`, partículas pequenas desfocadas em `d:.6` |
| **Micro-movimento no repouso** | `dy: Math.sin(t*1.4)*8`, `r` de ±1° (nada parado por mais de 1 s) |

## Texto
| Maneira | Receita |
|---|---|
| **Palavra no tempo da fala** | `w('palavra', tempo)` + `words(L,t)`; mola ζ 0,7, blur 14 → 0 |
| **Palavra gigante que estala** | escala `1+.12*(1-|1-k|)` com `k=sp(t,t0,.42,.45)` + cor de destaque; tremor `shake(t,t0)` só se for impacto |
| **Linha pequena leve × palavra grande** | contraste de peso e de tamanho (nunca 3 níveis de tamanho) |
| **Riscado que nega** ("não é X, é Y") | linha desenhando sobre X (`scaleX` de 0 a 1), depois Y entra |
| **Texto digitando** | revele caracteres por `Math.floor((t-t0)*cps)`; cursor piscando por `Math.floor(t*2)%2` |
| **Número que conta** | `lerp(a,b,eo(seg(t,t0,t0+.9)))` sempre com a frase |

## Objetos e interface
| Maneira | Receita |
|---|---|
| **Ícones ligados por linha** | traço desenhando por `strokeDashoffset`; cada estação = um elemento novo |
| **Linha de trilha que conduz** | uma linha que a câmera acompanha de cena a cena (objeto condutor) |
| **Onda da voz desenhada** | barras com `scaleY` do envelope `env.json` no tempo `t` |
| **Timeline/monitor com o próprio vídeo** | cartão em `d:1.3` que mostra os quadros da peça (vídeo dentro do vídeo) |
| **Mural de cartões** | grade de cartões 9:16 em 3 planos de `d`, travelling vertical |
| **Papéis/fragmentos voando** | recortes em `d` baixo com `r` e `dy` crescentes, desfocados |
| **Cartão de resultado** | cartão com `sp(...,.6,.8)` e brilho que atravessa (`shine`) |

## Efeitos globais (use pouco)
Vinheta leve (0,5), grão vivo (6 canvases em rotação), vazamento de luz (gradiente radial em `screen`), flash de 0,25 s só em virada. Em vídeo calmo, grão ≤ 12% e flash ≤ 2 no vídeo todo.

## Trava de variedade
Preencha o mapa de cenas (fala · entrada · durante · costura · efeito · SFX) e valide com `python ../../motion/effectcraft/mapa_efeitos.py checar`: sem efeito repetido em cenas seguidas, máx. 40% básico, pelo menos 1 alternativa, SFX em todo impacto.
