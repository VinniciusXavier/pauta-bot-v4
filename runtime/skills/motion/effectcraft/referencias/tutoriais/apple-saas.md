# Estilo Apple e SaaS no EffectCraft: três tutoriais (27/10/2026)

Testado por script em `~/Developer/artcraft/tutoriais/apple-saas/` (`teste.jsx` → `teste.ecproj` com as comps Bounce, Gradiente, Palavras e ZoomBlur; `ilha.jsx` → `ilha.ecproj`). Cópias nesta pasta: `apple-saas.jsx` e `ilha.jsx`. Conferência só por quadros (`folha.py`), sem render. Tudo em 1080×1920, 60 fps, SF Pro Display.

O que os três têm em comum: **fundo claro, uma fonte só (SF Pro), movimento curto (5–25 quadros) com chegada muito suave e um quique pequeno no fim**. O quique vem de expressão, não de keyframe.

## A expressão de quique (serve para tudo abaixo)

Os dois vídeos mandam "copiar a expressão dos comentários". É a família do *inertial bounce*: depois do último keyframe, a propriedade passa do ponto e volta, amortecendo. Funciona no EffectCraft em posição, escala e no Size do retângulo de forma:
```js
var BOUNCE = "amp=.06;freq=2.6;decay=7;n=0;if(numKeys>0){n=nearestKey(time).index;if(key(n).time>time)n--;}\n" +
  "t=(n==0)?0:time-key(n).time;\nif(n>0&&t<1.2){v=velocityAtTime(key(n).time-thisComp.frameDuration/10);" +
  "value+v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t);}else value";
prop.expression = BOUNCE;
```
`amp` = tamanho do passe (0,05–0,06 é Apple; 0,1 já fica desenho animado), `freq` = quiques por segundo, `decay` = quão rápido morre. Ele usa a velocidade de chegada: se o ease zera a velocidade no último keyframe, **não há quique**. Por isso a chegada tem que ter velocidade (ver o ease abaixo).

## O ease "puxado para a esquerda"

Em todos os vídeos: Easy Ease (F9) e depois, no Graph Editor, arrastar a curva de velocidade para a esquerda. Resultado: sai rápido e chega devagar. Por script é só a influência assimétrica:
```js
// chave 1: saída curta (8%) = arranca rápido; chave 2: chegada longa (85–92%) = assenta devagar
ease(P, 1, 33, 8); ease(P, 2, 92, 33);   // ease(prop, k, influênciaEntrada, influênciaSaída), velocidade 0
```
Com chegada 85–92% ainda sobra velocidade residual suficiente para o BOUNCE agir.

## 1. Quique por letra ("Apple Style Bounce Animation", O6VXQmLVAxY, 3 min)

**O que faz:** cada letra cai de cima, uma depois da outra, passa um pouco do lugar e assenta. É a entrada de título do keynote da Apple.

**Na interface:** texto preto em fundo branco, SF Pro, centralizado → seta do texto ▸ Animate ▸ Position → Add ▸ Selector ▸ Expression → colar a expressão → no Position do animator, Y ≈ −200 (negativo = vem de cima; positivo = vem de baixo) → motion blur.

**Por script (funcionou):**
```js
var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
var ap = an.property("ADBE Text Animator Properties").addProperty("ADBE Text Position 3D");
ap.setValue([0, -260, 0]);
sel.property("amount").expression =   // 100 = deslocada inteira, 0 = no lugar; negativo = passou do ponto
  "delay=.045;dur=.22;freq=2.2;decay=6;t=time-inPoint-(textIndex-1)*delay;\n" +
  "if(t<0){100}else if(t<dur){100*(1-t/dur)}else{a=-100/dur;w=freq*Math.PI*2;a*Math.sin((t-dur)*w)/Math.exp(decay*(t-dur))/w}";
```
**Pegadinhas:** os nomes internos aqui não são os do After Effects: a quantidade do seletor é `"amount"` e a propriedade criada volta como `position`. `textIndex` funciona (conta espaço como letra). Também existe `app.run("layer.applyTextPreset", {preset: "bounceInWords"})` e `layer.addTextAnimator` / `layer.addTextSelector {kind: "expression"}`, mas o caminho acima dá controle do atraso por letra. Delay 0,045 s com 11 letras dá ~0,5 s de onda; mais que 0,06 fica lento.

## 2. Três técnicas de SaaS ("3 SaaS animation techniques", pluw_K0nzOk, 10 min)

### 2a. Fundo em degradê de manchas
**O que faz:** um degradê orgânico (azul escuro → azul → branco) sem ferramenta de degradê: três formas sólidas sobrepostas e um desfoque enorme por cima.

**Na interface:** pen tool → forma qualquer cobrindo metade da tela, azul escuro → duplicar duas vezes, descendo cada cópia → a do meio mais clara, a última branca → camada de ajuste com Gaussian Blur bem alto → pré-compor tudo como "gradient background".

**Por script (funcionou):**
```js
app.run("layer.newShape", { kind: "ellipse", name: "f0", size: [2200, 1500], fill: "#0B1E5B", position: [360, 300] });  // e #3D6BFF, #FFFFFF descendo 520 px
var aj = comp.layers.addSolid([1,1,1], "Ajuste", W, H, 1); aj.adjustmentLayer = true;
aj.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2").property(1).setValue(260);
```
**Pegadinha:** o desfoque puxa o que está fora da forma para dentro; onde as formas não passam da borda aparece uma mancha cinza no canto. Faça as formas bem maiores que o quadro (2× na largura) e ponha um sólido de base com a cor escura embaixo. Para animar, mexa devagar a posição das formas: o degradê "respira".

### 2b. Texto palavra por palavra com quique
**O que faz:** "Made by Leonam": cada palavra cai de cima com atraso de 4 quadros, quica e para. É o texto padrão de vídeo de lançamento de SaaS.

**Na interface:** escrever a frase inteira como referência (opacidade baixa) → duplicar uma camada por palavra, apagar as outras palavras de cada uma e alinhar pela referência → P → keyframe → 5 quadros à frente (Cmd+→) → outro keyframe → no primeiro, subir o texto → Easy Ease → Graph Editor puxado para a esquerda → Alt+clique no cronômetro ▸ colar o bounce → defasar as camadas → motion blur.

**Por script (funcionou):** uma camada de texto por palavra; somar as larguras (`sourceRectAtTime`) com um vão de ~34 px para centralizar a frase; em cada palavra `P.setValueAtTime(t0, [cx, y-220]); P.setValueAtTime(t0+10/60, [cx, y])`, ease (33/8 e 92/33), `P.expression = BOUNCE`, opacidade 0→100 em 0,08 s, `t0 = 0.2 + i*0.07`.

### 2c. Zoom de dentro com desfoque
**O que faz:** a palavra chega grande e desfocada, encolhe para o tamanho certo ficando nítida e continua encolhendo bem devagar, para não "parar seco".

**Na interface:** S → keyframes de escala com ~10 quadros entre eles, o primeiro bem grande → Easy Ease + gráfico para a esquerda → um terceiro keyframe bem longe, um pouco menor (a deriva) → Gaussian Blur animado de alto para 0 no mesmo trecho → motion blur.

**Por script (funcionou):**
```js
S.setValueAtTime(0.2, [320,320]); S.setValueAtTime(0.55, [104,104]); S.setValueAtTime(2.8, [96,96]);
ease(S,1,33,6); ease(S,2,90,0.1); ease(S,3,33,33);       // a chave 2 não pode zerar a velocidade de saída
O.setValueAtTime(0.2, 0); O.setValueAtTime(0.32, 100);
blur.setValueAtTime(0.2, 60); blur.setValueAtTime(0.55, 0);
```

## 3. Morph de forma da Apple: a Ilha Dinâmica ("Apple Style Shape Morph Animation", H4khWUxFFTk, 20 min)

**O que faz:** um círculo preto surge, estica até virar a pílula da Dynamic Island e, dentro dela, entram a foto do AirPods, "Connected", o nome do aparelho e um anel verde. O vídeo abre listando o que importa: keyframes, Graph Editor, expressões e timing. Termina mostrando uma variação de player de música. A regra que ele repete: **todo elemento ganha o mesmo pacote** (2 keyframes a 5 quadros, Easy Ease, gráfico ajustado e a expressão de bounce colada com Alt+clique no cronômetro) e depois motion blur em tudo.

**Ordem dos passos (da fala):**
1. Ferramenta de forma ▸ **Rounded Rectangle**, preenchimento preto, alinhado ao centro. O morph é feito **dentro de Contents ▸ Rectangle Path (Size e Roundness), nunca no Transform**: escalar a camada com largura e altura desvinculadas deforma os cantos. Pelo Size, o arredondamento se preserva.
2. Size **200 × 200**, Roundness **100**: vira círculo.
3. Entrada do círculo pela **escala do Transform** (aqui sim, proporcional): 0 → 100 em 5 quadros, Easy Ease, gráfico de velocidade **para a esquerda** (sai rápido e assenta devagar), bounce.
4. Quando o círculo assenta: keyframe no **Size**, mais 5 quadros, Size alargado (a pílula). Easy Ease e aqui o gráfico vai **para a direita** (arranca devagar e chega rápido). Depois a mesma expressão de bounce. A chegada rápida faz o quique da pílula ficar mais visível que o do círculo.
5. Imagem do AirPods importada e posta no topo das camadas: escala 0 → 100 em 5 quadros (pacote completo). Logo depois, Shift+P e posição em 5 quadros, deslizando **do centro para a esquerda** (pacote completo).
6. Texto "Connected" em SF Pro Medium pequeno: Animate ▸ Position e Add ▸ Selector ▸ Expression com a "segunda expressão" dos comentários (letra a letra). Deslocar a posição do animator para as letras virem de fora. O texto vaza para fora da pílula, então o **Track Matte do texto aponta para a camada da forma**. Isso esconde a forma, e é preciso religar o olho dela.
7. Duplicar o texto para a segunda linha ("Nuqtah AirPods"): fonte Bold e maior. A de cima fica cinza e menor, para dar contraste. Defasar as duas camadas, uma entrando antes da outra. Desligar o snapping, que puxa o texto para as guias.
8. Anel: Ellipse com Shift (círculo), **preenchimento desligado** (Alt+clique no Fill até "none") e Stroke verde mais grosso. Escala 0 → 100 em 5 quadros com o pacote completo, entrando depois dos textos.
9. Motion blur em todas as camadas. Para outros morphs vale a mesma ideia: keyframes no Size, e cada texto ganha entrada e saída limpas.

**Por script (funcionou; `ilha.jsx`):**
```js
var F5 = 10/60;   // "5 quadros" do vídeo (24–30 fps) viram 10 quadros a 60 fps
function pop(prop, t, de, para, rapidoNoFim) {   // o "pacote" do vídeo
  prop.setValueAtTime(t, de); prop.setValueAtTime(t + F5, para);
  if (rapidoNoFim) { ease(prop,1,33,75); ease(prop,2,15,33); }   // gráfico para a direita (o morph do Size)
  else             { ease(prop,1,33,8);  ease(prop,2,90,33); }   // gráfico para a esquerda (todo o resto)
  prop.expression = BOUNCE; }
app.run("layer.newShape", { kind: "rounded", name: "Ilha", size: [200,200], fill: "#000000", position: [540,360] });
var rect = achar(ilha.property("ADBE Root Vectors Group"), "ADBE Vector Shape - Rect");   // busca recursiva por matchName
rect.property("ADBE Vector Rect Roundness").setValue(100);
pop(tr(ilha,"esc"), 0.3, [0,0], [100,100]);                                  // 1º o círculo pela escala
pop(rect.property("ADBE Vector Rect Size"), 0.59, [200,200], [940,200], true); // 2º o morph pelo Size
pop(tr(im,"esc"), tI, [0,0], [100,100]); pop(tr(im,"pos"), tI+F5+0.05, [540,360], [180,360]);   // imagem: surge e desliza
app.run("layer.setTrackMatte", { layer: nomeDoTexto, matte: "Ilha", kind: "alpha" });   // texto recortado pela pílula
ilha.enabled = true;   // virar matte desliga a camada: religar, como no vídeo
```
Seletor de expressão dos textos: o mesmo da seção 1, com as letras vindo **de baixo** (`[0, 140]`), atraso de 0,02 s por letra e chegada `100*Math.pow(1-t/dur,2)`. O matte corta as letras na borda da pílula, que é o efeito de "subir de dentro".

**Pegadinhas:**
- `layer.setTrackMatte` deixa a forma com `enabled = false`. Sem religar, o texto aparece sem o fundo preto.
- O mesmo matte serve para várias camadas de texto.
- Roundness 100 dá pílula perfeita até 200 px de altura.
- `layer.newText` **centraliza o texto no `position`**. Para alinhar à esquerda dentro da pílula, ponha a âncora em `[r.left, r.top + r.height/2]` depois de criar.
- O vídeo só mostra a entrada. Na saída, o conteúdo tem que sumir (0,15 s) **antes** de o Size voltar ao círculo; o matte segura os textos, mas não a imagem nem o anel.

## Quando usar nos nossos motions
- Quique por letra: título de abertura, nome de produto, número grande.
- Palavra por palavra: frase-tese de até 4 palavras; acima disso use linha por linha.
- Zoom + desfoque: palavra única de impacto, troca de capítulo.
- Degradê de manchas: fundo de cena "SaaS"/tecnologia; trocar as cores pela paleta do cliente.
- Ilha Dinâmica: notificação dentro do celular, "conectou", "pagamento aprovado", "novo lead" (bom para Fanloop e GrowthOS).
