# Brilho de anime no EffectCraft (palavra que brilha, número que reluz)

Fonte: live "ANIME STAR GLOW EFFECT USING EFFECTCRAFT" (Layer Lemonade, youtube.com/watch?v=f8YRKoenDLw, 76 min, em português).
Só uns 30 minutos da live são técnica (35:00–64:00). O resto é a abertura em loop (0–12 min), apresentação do EffectCraft e
dos scripts de painel dele (Simple Fx, Simple Move, Simple Label) e papo com o chat.
Estudado em 27/10/2026 pela transcrição (whisper em `pt`) e por folhas de quadros. O vídeo é 480p e os valores dos painéis não dão
para ler, então os números abaixo vêm da fala dele. Onde ele não disse, os valores são meus e foram conferidos nas folhas.

**Biblioteca testada:** `~/Developer/artcraft/tutoriais/glow/brilho_anime.jsx` (inclua com `#include` depois da `lib/base.jsx`,
ou sozinha, porque ela traz versões mínimas de `tr` e `nome`).
**Teste completo:** `~/Developer/artcraft/tutoriais/glow/teste4.jsx` → `teste4.ecproj`, comp `glow`, com a folha em `f4b.png`.

O que o tutorial ensina, em uma frase: **um reflexo passa pelo objeto e, quando chega na ponta, a estrela faz "pchim"**.
A estrela tem quatro pontas de perna longa e fina, abre e fecha girando, e um halo explode em volta. Tudo em modo Add, com glow.
Ele diz que põe essa "estrela supernova" em todos os trabalhos, guardada como pré-composição pronta.

---

## 0. Antes: como o Glow funciona por script

`addProperty("ADBE Glo2")`. Os índices são 1-based e os **enums também começam em 1** (no `effect.list` eles começam em 0):

| índice | parâmetro | valores |
|---|---|---|
| 2 | limiar | 0–100 (10–25 para forma/texto branco) |
| 3 | raio | px |
| 4 | intensidade | 0,6–1,5 |
| 5 | original | 1 em cima · 2 atrás · 3 nenhum |
| 6 | operação | 2 = Add (padrão) · 4 = Screen |
| 7 | cores | 1 originais · **2 A e B** |
| 9 | laço de cor | 1 = Dente de serra A>B |
| 12 | ponto médio A/B | 0–100 |
| 13 / 14 | cor A / cor B | `[r,g,b,1]` em 0–1 |
| 15 | dimensões | 1 H+V · **2 só horizontal** · 3 só vertical |

Outros nomes que funcionam em `addProperty`: `CC Light Sweep`, `Noise HLS Auto`, `Noise HLS`, `ADBE Fill`, `ADBE Tint`,
`CC Cross Blur`, `ADBE Posterize Time`, `ADBE Echo`. **Não funcionam:** `ADBE Noise HLS2`, `ADBE Noise HLS Auto` (use o nome em inglês).
Modo de mesclagem: `app.run("layer.setBlendMode", { layers: [nome], mode: "Add" })`.

---

## 1. Palavra que brilha (glow em camadas)

**(1) O que faz e quando usar.** Miolo branco e halo colorido em três raios (justo, médio e largo), o "deep glow" feito com o Glow
nativo. É a palavra de destaque do Reel ("**dobrou**", "**grátis**") sobre fundo escuro. Substitui o `brilho()` de um Glow só da
`receitas.md`: aquele deixa a palavra branca com um halo branco curto, este dá a cor e o ar em volta.

**(2) Na interface.** Ele explica na live: "se quiser mais glow, é só duplicar o Glow e alterar um pouquinho a dimensão". Na prática são três Glows
na mesma camada, com o raio crescendo e as cores em "A & B Colors".

**(3) Receita testada.** `brilhoCamadas(camada, cor, tamanhoDaFonte, { forca })`:

| Glow | limiar | raio | intensidade | cores |
|---|---|---|---|---|
| justo | 25 | 0,06 × tamanho | 1,0 | A = branco, B = cor, ponto médio 30 |
| médio | 25 | 0,30 × tamanho | 1,2 | A = B = cor |
| largo | 20 | 1,2 × tamanho | 1,0 | A = B = cor |

```js
#include "/Users/leonamalves/Developer/artcraft/tutoriais/glow/brilho_anime.jsx"
brilhoCamadas(palavra, "#FF3EA5", 190);              // rosa
brilhoCamadas(numero, "#FFB000", 150, { forca: 0.7 }); // dourado: menos força, senão vira amarelo puro
```

**(4) Pegadinhas.**
- Glow com "cores originais" em texto branco dá halo branco. Para ter cor, use A e B (índice 7 = 2) ou pinte a letra antes.
- Texto colorido claro (#FFE7A0) com intensidade acima de 1 estoura para branco. Para o número dourado, use letra saturada
  (#F2B705) e `forca` 0,7.
- O glow é caro. Não aplique numa camada ampliada pela escala (veja `pegadinhas-effectcraft.md`, código 137 no 4K).

**(5) Teste.** `teste4.jsx`, "BRILHA" em SF Pro Bold 190 com rosa, e "R$ 99 mil" em 150 com dourado. Os dois aparecem em todos os quadros de `f4b.png`.

---

## 2. Estrela de anime "supernova" (o "pchim")

**(1) O que faz e quando usar.** Uma estrela de quatro pontas de perna longa e fina que abre num estalo, gira cerca de 90°, fecha
devagar e solta um anel (halo) que explode e some. Vai na **ponta** do que se quer destacar: o canto da palavra, o topo do número,
a quina do ícone ou do logo. Entra no instante em que o reflexo chega ao fim (técnica 3) ou na sílaba tônica da fala. Use uma por destaque.

**(2) Na interface, como ele fez (36:00–55:00).**
1. Ferramenta de estrela (Star), em Contents → Polystar: **Points 4** ("estrela de anime tem quatro pontos").
2. Inner Radius bem baixo e **Inner Roundness** alto, para curvar a perna: "perna longa, mas fina… o máximo que a gente puder,
   bem fininho". Fill branco e um **Glow** com o raio aumentado.
3. Halo: Ellipse com **Stroke 5**, o fill desligado e centrado na estrela. Glow nele também e modo **Add** ("dá um brilho bem forte").
4. Animação da estrela: as chaves vão no **Inner Radius e no Outer Radius**. Começa "com o centro zerado, fechada", abre e volta
   a zero em **15 quadros a 30 fps** (ele tentou 20 e achou "muito lento"). Easy Ease e, no Graph Editor, uma curva em pico.
5. **Rotation +90°** com ease forte e uma última chave fora da comp, "para ela continuar rotacionando… e ir amaciando". Termina torta, nunca reta.
6. Halo: as chaves vão em **Size e Stroke Width**. Size vai de 0×0 a **900×900** (numa pré-comp de 2000×2000) e o Stroke de **50 a 0** em
   **1 s**. "Explosão é linear no início e lenta no final": ease-out.
7. Cor: copiar o Fill da estrela para o halo. Uma variação é a estrela amarela com o Glow em Overlay ("brilho mais estilizado").
8. Pré-compor em 2000×2000 e salvar como predefinição. Duplicar com outro tamanho e outro ângulo inicial (**−25°**) e deslocar no tempo.

**(3) Receita testada.** `glint(x, y, R, cor, t, opções)`:

| parte | valor |
|---|---|
| polystar | 4 pontas · Inner Radius = **0,07 × R** · Inner Roundness **250** (com 100 a perna fica reta; com Outer Roundness negativo vira bolha) |
| abre | 0 → R em **0,12 s** (ease-out) |
| fecha | R → 0 em **0,5 s** (ease-out com expoente 2,2): o "spike" do graph editor |
| giro | rot0 + **90° × (1 − e^(−5u))**: trava forte e continua amaciando |
| glow na estrela | limiar 10, raio 0,12R, intensidade 1,5, A branco → B cor (ponto médio 35) **+** limiar 10, raio 0,45R, intensidade 1,0 |
| halo | elipse de traço na cor, modo Add · diâmetro 0 → **2,3R** · traço **0,13R → 0** · **0,9 s** ease-out cúbico · glow com raio 0,1R |
| modo | estrela e halo em **Add** |

```js
// "pchim" no canto de cima da palavra, rosa, girando a partir de −25°, e cintilando pequena depois
glint(540 + palavra.w/2 - 10, 760 - palavra.h/2, 150, "#FF7AC8", 0.4, { giro: 90, rot0: -25, fica: true });
// no número, em 18 qps (cara de anime 2D), 0,8 s depois do primeiro
glint(540 + num.w/2, 1250 - num.h/2, 180, "#FFC83D", 1.2, { fps: 18 });
```
Opções: `abre`, `fecha`, `giro`, `rot0`, `halo` (diâmetro final ou `false`), `traco`, `haloDur`, `corHalo`, `fps`, `fica`, `vel`.
A animação é toda por expressão no raio da estrela (`ADBE Vector Star Outer/Inner Radius`), no tamanho da elipse e no traço,
então não há chave a ajustar: mude `t` e ela acompanha.

**(4) Pegadinhas.**
- A forma de estrela mede 2R (`sourceRectAtTime` dá 402×402 para R = 200). Para o halo passar da ponta da perna, use halo ≥ 2,3R.
- Pelo caminho: `l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(1)` é o polystar
  (`estrelaProp()`), e a elipse fica em `"ADBE Vector Shape - Ellipse"` → `"ADBE Vector Ellipse Size"`.
- `prop.set` não aceita `text/sourceText/fill`: a cor do texto vai no `layer.newText` (`fill`).
- Não ponha a estrela no meio da palavra: fica parecendo grifo cortando a letra (regra 4 da SKILL). Use a ponta ou o canto.
- O halo branco some no fundo. Ele copia a cor da estrela, e a receita faz o mesmo (`corHalo` para trocar).
- Na live, a máscara animada ainda não tinha ease no EffectCraft (era alfa). Por script não importa, porque é expressão.

**(5) Teste.** `f4b.png`: em 0,5 s a estrela rosa abre no canto do "A"; em 0,6 s está aberta com o halo; em 0,95 s o halo grande
some e a estrela fica pequena cintilando. Em 1,32 s a dourada abre na ponta do "mil", e em 1,45 s o halo amarelo cheio aparece.

---

## 3. Reflexo que passa (número que reluz)

**(1) O que faz e quando usar.** Uma faixa de luz atravessa a palavra ou o número, só onde há letra, e no fim dispara a estrela.
É o "número que reluz": o valor do case, o preço, o resultado.

**(2) Na interface.** Ele faz assim: "eu crio um brilho passando pelo texto e, quando bate no final, a estrela faz o pchim dela".
Um sólido chamado **Reflex** em modo **Add** (ou Overlay), mascarado no ícone, com o Mask Path animado do começo ao fim em ~1 s.
Na versão da live a máscara ainda não tinha ease.

**(3) Receita testada.** Troquei a máscara pelo **CC Light Sweep** na própria camada, que só acende onde há pixel e não precisa
de máscara nem de track matte. `reflexo(camada, t, duração, cor, { dir, larg, intens, borda })`:
centro animado de `left − 0,3w` até `left + 1,3w`, com ease in-out cúbico. Direção −25°, forma Smooth (enum 2), largura = 1,1 × altura do
texto, intensidade 180, borda 60. Aplique **antes** dos Glows, para o glow pegar a luz.
```js
reflexo(numero, 0.6, 0.6, "#FFFFFF");            // passa de 0,6 a 1,2 s
brilhoCamadas(numero, "#FFB000", 150, { forca: 0.7 });
glint(xPonta, yPonta, 180, "#FFC83D", 1.2);     // pchim no instante em que o reflexo termina
```

**(4) Pegadinhas.**
- Num texto já quase branco o reflexo não aparece. A letra precisa de cor saturada (#F2B705) para a faixa branca contrastar.
- A largura padrão do efeito (50) é fina demais para texto de 150 px: some na folha.
- O centro está em coordenadas da camada. Pegue o `sourceRectAtTime` da camada de texto, não da comp.

**(5) Teste.** `f4b.png` em 0,95 s: o "9" e o "mil" estão mais claros que o "R$ 99", com a faixa passando.

---

## 4. Poeira de estrelas (partículas que cintilam)

**(1) O que faz e quando usar.** Oito a doze estrelinhas em volta do destaque, cada uma pulsando no seu ritmo. Servem como
"aura" depois do pchim, num número que fica parado alguns segundos. Não use o tempo todo: é enfeite.

**(2) Na interface.** Não aparece na live. Ele só duplica a pré-comp da estrela em tamanhos menores e com tempos diferentes ("elas
começam em posições diferentes"). Foi isso que automatizei.

**(3) Receita testada.** `poeira(x, y, raioDaÁrea, n, cor, t, semente)` cria estrelinhas (R entre 20 e 46, Inner 0,12R e Roundness 150) em
modo Add com Glow na cor (raio 0,8R). Cada uma aparece em 0,15 s a partir de `t + aleatório(0,5)` e a escala segue
`0,45 + 0,55·|sen(t·v + f)|³`, com v entre 2,5 e 5,5. A semente é fixa, então o resultado é o mesmo a cada montagem.

**(4) Pegadinhas.** O `CC Particle World` (tipo Star) existe, mas é caro e menos controlável. Para 10 brilhos, formas resolvem.
Expressão que devolve `[0,0]` antes do tempo esconde a camada sem mexer na opacidade.

**(5) Teste.** `f4b.png` em 2,6 s: as estrelinhas estão em volta do "R$ 99 mil", em tamanhos diferentes.

---

## 5. Cor e modo de mesclagem

- **Estrela e halo em Add** (o padrão dele). Na pilha final da live: estrela 2 e estrela em **Screen**, reflexo e halo em **Add**, fundo em Normal.
- **Cor do brilho:** estrela branca com o Glow em A&B (branco → cor) fica limpa. Estrela pintada de amarelo com o modo do Glow em
  Overlay ou Soft Light fica "mais estilizada". Ele duplica a estrela e põe a de baixo noutro modo.
- **Paletas que funcionaram na folha:** rosa #FF3EA5 (palavra) com estrela #FF7AC8, e dourado #FFB000 (número) com estrela #FFC83D
  e poeira #FFE08A. Em marca com vermelho (#D90812 da V4) use uma estrela âmbar ou branca. Glow vermelho em Add sobre fundo escuro
  vira laranja sujo.

## 6. Cara de anime 2D (o fim da live)

O que ele faz: um ruído de luminância numa camada de ajuste (**Noise HLS Auto, Lightness 8**) e a comp a **18 qps**. Na live,
o Posterize Time não funcionava em comp.
Por script, o Reel continua a 60 qps e só o brilho vai em 18: `glint(..., { fps: 18 })` põe `posterizeTime(18)` nas
expressões da estrela e do halo (testado: o valor anda em degraus de 1/18 s). Para o grão, `grao2D(8)` cria a camada de ajuste com
Noise HLS Auto (3 = Lightness, 6 = velocidade). Ponha o grão só no trecho do destaque, ou com o Lightness entre 3 e 4 no vídeo inteiro.
Com 8 em 1080 já se vê o grão nas letras (`f4b.png`).

## Ordem de montagem num Reel (a "ênfase visual")

1. A palavra ou o número entra como sempre (mola, desfoque; ver `receitas.md`).
2. Na tônica da fala: `reflexo()` de 0,5–0,7 s atravessa o destaque.
3. No fim do reflexo: `glint()` na ponta de cima à direita (R entre 0,8 e 1 × o tamanho da fonte), em Add, com halo.
4. Opcional: `poeira()` ~0,2 s depois, se o destaque fica na tela mais de 1,5 s.
5. Som: um "ting/chime" curto no instante `t` do glint (o "pchim"). Ele faz a onomatopeia na live, mas ela não está no áudio.

Conferir com `folha.py` em `t+0,05`, `t+0,15`, `t+0,5` e `t+1,0` (o abrir, o pico com o halo, o fecho e o resto). **Nada de render.**
