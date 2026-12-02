# Rig de objetos e personagens (resumo aplicável)

Fonte: "Manual Completo e Complexo de Rig de Personagens – After Effects" (Downloads do Vinicius, 22 p.). Aqui está o que **vale executar** no motor 2.5D em HTML (skills `motion` e `motion-explicativo`), no EffectCraft e no After Effects. Nomes de menu do AE variam por versão: confira antes de afirmar.

**Rig** = estrutura de controle que deixa animar algo articulado. Separa **CONTROLE** (nulls, sliders) de **ARTE** (as camadas que se deformam). O animador mexe só nos controles.

## 1. Quando usar rig num Reel
- Objeto que **abre, fecha, gira numa dobradiça** ou **solta coisas** (cabeça que abre e libera ideias, claquete que bate, livro, caixa, tampa, porta).
- Ferramenta que **age sobre o conteúdo** (lupa que amplia, ponteiro de relógio, mão que aponta, máquina que imprime).
- Personagem/mascote/estátua que **respira, pisca, olha, acena** (idle) em vez de ficar parado.
- Foto "viva" (cinemagraph): cabelo, tecido, fumaça se mexendo de leve.
- **Prefira rig a vídeo de IA**: vídeo de IA gasta muito crédito e só com pedido explícito.

## 2. Preparar a arte (antes de animar)
1. **Separar cada parte móvel numa camada** (PNG com transparência). Imagem de IA: gere já separável (fundo verde chapado, pose neutra, partes sem se cruzar) ou gere **duas imagens coerentes** (ex.: cabeça fechada + tampa solta) e recorte com `chroma.py`; ou separe no PhotoCraft (seleção + preenchimento generativo para completar o que ficava escondido).
2. **Sobreposição na junta (overlap)**: a parte que gira entra 10–40 px por baixo da vizinha (ombro 20–40, cotovelo 15–30, punho/tornozelo 10–25, pescoço 15–30) para não abrir buraco ao girar.
3. **Pivô na articulação**, nunca no centro da peça: ombro, cotovelo, punho, base do pescoço (cabeça), dobradiça (tampa), **centro exato do mostrador** (ponteiro). Meça o pixel do pivô na imagem e grave.
4. **Nomes**: `CTRL_GERAL`, `CTRL_TAMPA`, `ARTE_TAMPA`, `ARTE_BASE`, `ARTE_PONTEIRO_MIN`… Arte em 2× o tamanho final.
5. Margem transparente em volta (deformação e blur não cortam na borda).

## 3. Hierarquia (parenting)
Filho herda posição, escala e rotação do pai (não a opacidade). Monte do mais baixo para o mais alto:
```
CTRL_GERAL (null: move/escala tudo)
  CTRL_CORPO
    TRONCO → PESCOCO → CABECA → (OLHOS, BOCA, TAMPA → EMISSOR)
    OMBRO_D → BRACO_D_SUP → BRACO_D_INF → MAO_D
```
- Anime **rotação** nas juntas; **posição** só na raiz e nos controles.
- Nunca escala não uniforme num pai com filhos girados (distorce). Espelhar = escala X −100% no null pai.
- Teste cada junta em −90°, 0°, +90° antes de animar.

**No motor HTML:** parenting = `div` aninhada. O pai é um `div` com `transform-origin` no pivô; os filhos vão dentro dele, em coordenadas locais. A ordem das camadas é a ordem no DOM (ou `z-index`).
```js
// tampa presa na dobradiça (pivô medido na imagem: 28% da largura, 34% da altura)
tampa.style.transformOrigin = '28% 34%';
const k = spring(seg(t, t0, t0 + 0.55), 0.55);           // abre com sobra
const ant = Math.sin(clamp((t - t0 + 0.12) / 0.12) * Math.PI) * 4; // antecipação: fecha 4° antes
tampa.style.transform = `rotate(${(-ant - 62 * k).toFixed(2)}deg)`;
```

## 4. Controles e expressões (equivalentes)
| AE (expressão) | Motor HTML (função de `t`) | Uso |
|---|---|---|
| `thisComp.layer("CTRL").effect("Abre")("Slider")` | uma variável `abre(t)` usada por várias peças | um controle move o rig todo |
| `r.valueAtTime(time-0.08)*0.8` | `rot(t - 0.08) * 0.8` | **follow-through**: a peça filha atrasa 80 ms e gira 80% |
| `clamp(value,0,150)` | `clamp(v, 0, 150)` | limite de junta (cotovelo 0–150°) |
| respirar: `[100, 100+2*sin(t*0.4*2π)]` | `scaleY = 1 + 0.02*Math.sin(t*0.4*2*Math.PI)` | idle |
| flutuar: `value+[0,8*sin(t*1.2)]` | `dy = 8*Math.sin(t*1.2)` | idle |
| piscar a cada ~4 s: `t%4 > 3.85` | `(t % 4) > 3.85` | idle; fecha em 2–3 quadros, abre em 3–4 |
| olhar para alvo: `atan2` | `Math.atan2(ty-y, tx-x)` | olhos/cabeça seguem um ponto (olhos 2–4 quadros antes da cabeça) |
| inércia/overshoot depois do keyframe | `spring(p, 0.5–0.7)` | assentar com sobra |
| `wiggle` com semente | ruído com `mulberry32(seed)` | cabelo, cauda, chama (nunca `Math.random`) |
| `loopOut("cycle")` | `t % duração` | ciclos (andar, girar, idle) |

**IK simples de 2 ossos** (mão alcança um alvo; útil para mão que aponta ou braço que entrega algo):
```js
// L1, L2 = comprimentos em px; P = ombro; T = alvo. Devolve ângulos do ombro e do cotovelo.
function ik2(P, T, L1, L2, flip = 1) {
  let d = Math.hypot(T[0]-P[0], T[1]-P[1]); d = Math.min(d, L1 + L2 - 0.01);
  const a = Math.acos((L1*L1 + d*d - L2*L2) / (2*L1*d));
  const b = Math.acos((L1*L1 + L2*L2 - d*d) / (2*L1*L2));
  const ang = Math.atan2(T[1]-P[1], T[0]-P[0]);
  return { ombro: (ang - flip*a) * 180/Math.PI, cotovelo: flip*(Math.PI - b) * 180/Math.PI };
}
```
FK (girar junta por junta) para poses expressivas; IK para alcançar objeto ou pé no chão; o comum é misturar. **Troca IK↔FK sem salto** (casar a pose no quadro da troca) e a bateria de testes (alvo perto/além do alcance, espelhado, escalado, dobra trocando de lado): `after-effects-aprofundamento.md` §2.

## 5. Puppet (deformação de malha) no motor
> Guia completo, com o código da malha em canvas, smears e limited animation: `puppet-e-manga-animation.md` (nesta pasta). Abaixo, só o resumo.
O AE deforma a imagem com pinos (Position = move, Starch = trava área rígida, Bend = dobra/torce, Overlap = ordem de profundidade). No HTML há três jeitos, do mais simples ao mais fiel:
1. **Separar em partes + parenting** (preferido): mais limpo e sem artefato.
2. **Warp por SVG**: `feTurbulence` + `feDisplacementMap` com `baseFrequency` fixo e `scale` animado = ondulação de cabelo, tecido, fumaça (semente fixa).
3. **Malha em canvas**: divida a imagem numa grade 8×12 e desenhe cada célula com `drawImage` deslocando os vértices por pinos (peso pela distância). Só para foto viva; Starch = peso zero perto do rosto.
Regras do manual: pino na articulação e pouco além, nunca no meio da peça; não puxar demais (deforma); amplitude pequena em foto viva; suavizar movimento gravado.

## 6. Receitas prontas para os casos do Reel
### Cabeça que abre e solta ideias (substitui a imagem estática)
- Arte: `cabeca_fechada.png` + `tampa.png` (mesmo prompt, mesma luz) **ou** recorte a tampa da cabeça aberta e complete a base no PhotoCraft.
- Rig: `CTRL_CABECA` (null) → `ARTE_BASE`, `ARTE_TAMPA` (pivô na dobradiça atrás do crânio), `EMISSOR` (filho da base, no buraco).
- Tempo: idle (respira 2%) → antecipação (tampa fecha 4° em 0,12 s) → abre 60–70° com mola ζ 0,55 em 0,5 s → brilho vermelho sai do buraco → objetos saem **em cascata de 80–90 ms**, cada um com trajetória curva (Bézier), rotação própria, escala crescendo no meio do arco, e caem na direção do próximo elemento (o olhar segue) → tampa assenta com 2 oscilações.
- Som: estalo seco na abertura, whoosh curto por objeto (no máx. 3).

### Lupa que amplia de verdade
- Camadas: `CONTEUDO` (imagem embaixo) → `LENTE` (div circular com `overflow:hidden` contendo **cópia** do conteúdo em escala 1,8–2,2×, posicionada para que o ponto sob o centro da lente coincida) → `ARO` e `CABO` por cima (recorte da lupa com a lente vazada).
- A posição da lente define o deslocamento da cópia: `copia.x = -(lx * zoom - raio)`, `copia.y = -(ly * zoom - raio)`.
- Movimento: a lupa passeia em arco suave sobre o que está sendo "estudado", parando em cada item no tempo da fala; leve reflexo/brilho na lente.

### Ponteiro de relógio
- Gere o relógio **sem ponteiros**; ponteiros como camadas próprias (mesmo material, sombra curta), pivô no centro do mostrador medido em px.
- Minuto gira rápido com `eio`, hora 1/12 dele; overshoot de 2–3° e assenta. Nada de barra vermelha sobreposta.

### Claquete, livro, caixa, porta
- Uma dobradiça = um pivô; antecipação de 10–20% da duração, ação, assentamento com 1–2 oscilações; som no quadro do contato.

### Estátua/mascote "viva" (idle)
- Respirar 2% em 4 s, flutuar 6–8 px, piscar (se tiver olhos separados), cabeça olha para o texto que entra (olhos antes da cabeça). Loop perfeito: duração do ciclo divide a duração da cena.

## 7. Conferência (rubrica do manual, adaptada)
Notas 0–100: preparo da arte 15 · estrutura do rig 20 · deformação sem cortes 15 · timing e princípios (antecipação, overlap, arcos) 20 · naturalidade 10 · acabamento (sombra, grão, cor) 10 · técnica 10. Meta ≥ 80.
Testes: congelar 5 quadros (cada um é boa composição) · 50% e 200% de velocidade (sem trancos) · junta nos extremos (sem buraco) · borda sem halo · loop sem salto.
Checklist: pivôs certos · hierarquia testada nas poses extremas · overlaps nas juntas · nada atravessando nada · loop fecha.

## 8. Ferramentas (se for para o AE)
Duik Bassel (auto-rig, IK, walk cycle; gratuito), RubberHose (braços curvos), Joysticks n Sliders (rosto), Character Animator (webcam/lip sync). Lip sync: 5–6 visemas bastam em PT-BR (A, E, O, M/B/P, descanso), antecipar a boca 1–2 quadros em relação ao áudio.
