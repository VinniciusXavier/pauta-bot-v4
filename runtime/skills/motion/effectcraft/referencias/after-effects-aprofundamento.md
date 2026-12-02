# After Effects — aprofundamento por capacidade (27/11/2026)

Capacidades que pedem **receita e validação**, não só o nome do efeito. Cada uma diz: quando usar, como fazer no AE, equivalente no motor HTML 2.5D, como validar e quando **não** usar. Nomes de menu variam por versão: confira antes de afirmar. Rig e puppet em detalhe: `rig-objetos-e-personagens.md` e `puppet-e-manga-animation.md`.

## 1. Deformação controlada de imagem (árvore de decisão)
Antes de animar uma imagem, classifique cada região:
1. **Parte rígida que gira** (braço, tampa, ponteiro) → parenting com pivô.
2. **Parte orgânica que deforma** (cabelo, tecido, cauda) → Puppet.
3. **Área que precisa ficar estável** (rosto, olhos, logo, texto, traço do desenho) → Starch / fora da malha.
4. **Área escondida que vai aparecer** quando algo se move (atrás do braço, embaixo da tampa) → **reconstruir antes** (preenchimento generativo no PhotoCraft/Photoshop, ou gerar a parte).
5. **Pose impossível só esticando** (virar o rosto, abrir a mão, mudar de perfil) → **arte alternativa** (outra imagem na pose nova, troca no quadro certo, de preferência escondida por smear, flash ou movimento).

**Suba de complexidade só quando o nível anterior não resolve:**
`Transform → Parenting → Puppet → Rig com controladores → Arte alternativa`

**Pinos do Puppet não são equivalentes:**
| Pino | Faz | Use em |
|---|---|---|
| Position | move a malha em volta do ponto | pontas que se movem |
| Starch | dá rigidez à área (não move) | rosto, olhos, objeto rígido, traço que não pode engrossar |
| Bend | controla **escala e rotação** local, sem mover o ponto | dobra de joelho/cotovelo, torção de mecha |
| Advanced | escala, rotação **e** posição | quando precisa as três no mesmo ponto |
| Overlap | ordem de profundidade onde a malha cruza | braço passando na frente do corpo |

**Fluxo no AE:** separar cabeça, cabelo, tronco e membros quando o movimento é independente → reconstruir o que fica oculto → parenting nas peças rígidas → Puppet nas flexíveis → Starch onde não pode "derreter" → **testar as poses extremas antes** de animar a cena inteira → arte alternativa quando faltar informação visual.
**Validar:** articulações sem buracos · rosto sem deformação · espessura do traço preservada · silhueta legível · sem textura esticada perceptível (congele o quadro de maior deformação e olhe em 200%).

## 2. Rig com controladores e troca IK/FK
- **Rig reutilizável = bones + controladores**, não keyframes espalhados na arte. Fluxo do Duik (Ángela): criar os bones → ligar a arte aos bones → criar os controles. O animador mexe **só nos controles**; as constraints ficam na estrutura.
- **FK** quando o gesto depende de arcos de rotação (aceno, gesto expressivo). **IK** quando mão/pé precisa manter contato com um alvo (apoio na mesa, pé no chão, segurar objeto).
- **Troca IK ↔ FK sem salto:** antes de mudar o modo, **casar a pose** (snap): o controle do novo modo recebe a posição/rotação que o membro tem naquele quadro e ganha keyframe ali. O Duik documenta operações de snap e troca IK/FK que fazem isso; desligar só o checkbox causa pulo.
- No motor HTML: guarde a pose resolvida (ângulos) no quadro da troca e use-a como início do outro modo; tudo continua função pura de `t` (calcule a pose de troca a partir dos mesmos parâmetros, não de estado).

**Testes específicos (rodar antes do ciclo bonito):**
| Teste | O que procurar |
|---|---|
| alvo perto demais da raiz | cotovelo dobrando além do limite, flip |
| alvo além do alcance | membro esticando ou tremendo (limite: `d = min(d, L1+L2−ε)`) |
| personagem espelhado (escala X −100% no pai) | dobra invertida, expressões que leem rotação |
| controle geral escalado | ossos mudando de comprimento, IK quebrando |
| troca IK → FK e FK → IK | pulo de pose no quadro da troca |
| cotovelo/joelho mudando de lado | troca de sinal da solução (fixe a orientação da dobra) |

## 3. Morph de formas com correspondência de vértices
O AE interpola **vértices correspondentes** entre keyframes de Path; o **primeiro vértice** define a correspondência. Por isso alguns morphs torcem ou cruzam a forma.
**Receita:** duas formas com estrutura compatível (paths Bézier, mesma quantidade de vértices de preferência) → conferir **direção do contorno** (horário × anti-horário) → ajustar o **primeiro vértice** (Set First Vertex) para pontos equivalentes → keyframes de Path → **olhar o quadro do meio** → se cruzar, criar uma **forma intermediária** com keyframe próprio.
**No motor HTML:** reamostrar os dois contornos para o mesmo número de pontos (por comprimento de arco), alinhar o ponto inicial (girar o array para minimizar a distância total) e a direção, interpolar ponto a ponto com a curva da cena; SVG `path d` por quadro.
**Faz sentido:** ícone virando outro ícone · objeto condutor ligando cenas · símbolo virando gráfico · logo reveal baseado em forma.
**Evite:** logo que precisa ficar intacto · palavras (perdem leitura no meio) · formas muito diferentes sem intermediário.

## 4. Tracking planar com composição e oclusão
"Elemento seguindo o rosto" (tracking de ponto) e "elemento integrado numa superfície" (tracking planar) são capacidades diferentes. A receita só está pronta quando cobre **integração**, não só o tracking.
**Receita (AE):** escolher a superfície que recebe o elemento → tracking planar no **Mocha AE** (incluído no AE) → conferir o alinhamento ao longo de todo o plano → exportar **Transform** (elemento solto que acompanha) ou **Corner Pin** (arte presa nos 4 cantos, com perspectiva) → **máscaras de oclusão** para o que passa na frente (mão, pessoa, objeto) → casar **nitidez, cor, grão e motion blur** do elemento com a filmagem (desfoque do plano, temperatura de cor, ruído).
**Usos:** arte numa embalagem · texto numa parede · tela de aparelho · interface em vídeo de produto · gráfico parcialmente escondido por uma pessoa.
**Validar:** sem escorregar nos cantos · oclusão sem borda dura · elemento não mais nítido que a cena · sombra/reflexo coerentes.
No EffectCraft/HTML: tracking por ferramenta externa (dados de 4 cantos por quadro em JSON) + `matrix3d` de homografia por quadro; oclusão por máscara rotoscopada.

## 5. Tipografia com fonte variável (mecanismo, não preset)
Varie **o mecanismo de expressão**, não só a entrada. O AE anima os **eixos** de fontes variáveis, inclusive por caractere com Text Animators e selectors.
**Receita:** escolher fonte variável compatível → **verificar quais eixos ela tem** (não presuma: Manrope tem só peso `wght` 200–800; outras têm largura `wdth`, inclinação `slnt`, tamanho óptico `opsz`) → animar **um eixo por intenção** (peso = ênfase; largura = compressão/expansão) → selectors para distribuir o comportamento pelas letras → conferir quebra de linha e espaçamento **durante** a animação (peso maior empurra a linha) → preservar a leitura antes de somar rotação, blur ou perspectiva.
**No motor HTML:** `font-variation-settings: 'wght' N` por letra (span) com atraso por índice; reserve a largura do estado mais largo para a linha não pular.
**Exemplo de uso:** palavra-chave que "engorda" de 300 para 800 no instante em que é falada; onda de peso passando pela frase.

## 6. Rastro temporal, smear e motion blur (são coisas diferentes)
| Técnica | O que é | Quando |
|---|---|---|
| **Motion blur** | borrão do movimento durante a exposição (shutter 180°) | qualquer movimento rápido, sempre discreto; no AE precisa estar ligado **na camada e na composição** |
| **Echo** | soma de imagens de instantes diferentes (rastro, ghosting) | rastro que comunica trajeto ou energia, num trecho curto |
| **Smear desenhado/deformado** | pose gráfica intermediária que comunica velocidade | ação de anime, golpe, entrada brusca (1–3 quadros) |
**Receita de rastro (AE):** animar o objeto → **pré-compor** quando o efeito temporal precisar enxergar a animação (Echo lê o conteúdo da camada, não o transform dela) → aplicar Echo → ajustar intervalo (tempo entre ecos), número de ecos e decaimento → conferir contornos e sobreposição → usar **só no trecho** em que o rastro diz algo.
**No motor HTML:** desenhar a camada em `t − k·Δ` com opacidade decaindo (função pura).
Para mangá animation: smear, rastro e blur são **opções separadas**; uma pose forte pode funcionar melhor sem nenhum.

## 7. Sistemas procedurais com função narrativa
Procedural vale quando **conta algo**: objetos se agrupando, dados se organizando, fragmentos se dispersando, formas construindo um símbolo. **Partícula decorativa não é upgrade.**
**Base sem plugin (AE):** Repeater (cópias de paths, strokes e fills com transform progressivo), Trim Paths (desenho de trajetos), Offset Paths, Wiggle Transform. Partículas nativas: CC Particle Systems II, CC Particle World, Particle Playground.
**Toda receita procedural registra:**
| Campo | Exemplo |
|---|---|
| origem e duração da emissão | sai do buraco da cabeça, 0,8 s |
| direção e distribuição | cone de 40° para cima-direita |
| tamanho e variação | 90–150 px, ±20% |
| tempo de vida | 1,2 s |
| entrada e saída de cada item | nasce com escala 0,4 + desfoque, morre encolhendo |
| ordem de composição | atrás do texto, na frente do fundo |
| custo de render | 9 itens com sombra: leve; 500 partículas com blur: pesado |
| quando desligar | se competir com o texto ou passar de ~12 itens na tela |
**No motor HTML:** emissor = lista fixa gerada com semente (`mulberry32`), cada item com `t0 = início + i·intervalo` e trajetória Bézier; nada de `Math.random`.
