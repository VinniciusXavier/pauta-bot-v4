# Ícones ligados por linha vermelha que escorregam para fora

Referência de estudo: Reel Dfdc4fRSg9O (estudado em 08/11/2026; ver `~/Downloads/Estudio/_referencias/2026-11-08 - ref Dfdc4fRSg9O/ANALISE.md`). Só a técnica foi aprendida; formas, texto e cores são próprios. Os quadros ao lado (`icones-ligados-por-linha-quadros.png`) são do meu teste no EffectCraft 0.14.

## O que é

Um ícone em quadrado escuro arredondado, com etiqueta embaixo, nasce com pop (55% para 100%, mola) e desfoque. Meio segundo depois nasce um segundo ícone ao lado, e uma linha vermelha se desenha do primeiro ao segundo. Uma frase cinza em cima é trocada por uma palavra vermelha em negrito. No fim, o grupo todo escorrega para a esquerda e some desfocado, abrindo espaço para a próxima cena.

## Quando usar

Em explicativo e tutorial, para mostrar relação entre duas coisas ("edição e comunicação", "seu perfil e seu cliente", "etapa 1 e etapa 2"). No v2 ele pede ícone de traço próprio e um objeto condutor: o primeiro ícone pode seguir para a cena seguinte.

## Parâmetros

- Ícone 170 px, raio 38, sombra 45%, etiqueta de 128 por 36 px em pílula preta embaixo. Pop com mola zeta 0,5 e w 15, desfoque 24 px para 0 em 0,3 s.
- Segundo ícone 1,0 s depois do primeiro (na referência 1,4 s), 420 px ao lado. Linha vermelha de 8 px: escala X de 0 para 100% em 0,45 s com ease in-out forte, âncora na ponta esquerda.
- Frase de cima: cinza pequena em t, palavra vermelha em negrito 62 px 0,9 s depois, desfoque 22 px para 0 em 0,35 s.
- Saída: o nulo do grupo vai de x 0 para -560 px em 0,5 s com ease in-out forte (influência 88), enquanto opacidade 100 para 0 e desfoque 0 para 30 px. Certeza alta na saída, média na distância.

## Código que funcionou

Inclua a base: `#include "/Users/leonamalves/.claude/skills/motion-effectcraft/lib/base.jsx"`, defina `W1 = 1080; H1 = 1920; FIM = 3.4;` e use os helpers de `efeitos_ref.jsx` (nova, fundo, posiciona, sombra, achaBlur). Arquivo completo e testado: `efeitos_ref.jsx` nesta pasta.

```js
function icone(cx, cy, rot) {
  var b = forma("rect", 170, 170, INK, { raio: 38, nome: "ic" }); posiciona(b, cx, cy); sombra(b, 14, 30, 45);
  var a = forma("rect", 90, 14, BRANCO, { raio: 100, nome: "ia" }); posiciona(a, cx, cy); tr(a, "rot").setValue(rot);
  var c = forma("rect", 90, 14, BRANCO, { raio: 100, nome: "ib" }); posiciona(c, cx, cy); tr(c, "rot").setValue(-rot);
  var ch = forma("rect", 128, 36, INK, { raio: 100, nome: "ch" }); posiciona(ch, cx, cy + 128);
  return [b, a, c, ch];
}

function D() {
  nova("D_icones_ligados"); fundo([0.98, 0.98, 0.98]);
  var xa = 330, xb = 750, y = 960;
  var A_ = icone(xa, y, 35), B_ = icone(xb, y, 0);
  var lin = forma("rect", 420 - 170, 8, VERM, { nome: "linha" }); posiciona(lin, (xa + xb) / 2, y); tr(lin, "anc").setValue([(420 - 170) / 2 * 1, 4]);
  tr(lin, "pos").setValue([xa + 85, y]); tr(lin, "anc").setValue([0, 4]); // âncora na ponta esquerda
  var tit = texto("y comunicación", { size: 36, style: "Medium", cor: CINZA, nome: "t1" }); posiciona(tit, 540, 760);
  var tit2 = texto("audiovisual", { size: 62, style: "Bold", cor: VERM, nome: "t2" }); posiciona(tit2, 540, 840);
  var gr = nulo(0, 0);
  var todos = A_.concat(B_).concat([lin, tit, tit2]); for (var i = 0; i < todos.length; i++) todos[i].parent = gr;
  tr(gr, "pos").setValue([0, 0]);
  // A pop (t=0.2): 55->100 com mola 0.5 + desfoque 24->0 em 0,3 s
  for (i = 0; i < A_.length; i++) { vida(A_[i], 0.2, FIM); K(tr(A_[i], "op"), [[0.2, 0], [0.3, 100]], 50); borra(A_[i], [[0.2, 24], [0.5, 0]]); }
  var cA = [xa, y]; var sc = nulo(xa, y); // pop em torno do centro: escala o próprio ícone pela âncora padrão (centro da forma)
  for (i = 0; i < A_.length; i++) mola(tr(A_[i], "esc"), 0.2, [55, 55], [100, 100], { z: 0.5, w: 15 });
  // B pop em t=1.2; linha desenha 1.35 -> 1.75 (escala x 0 -> 100, ease in-out)
  for (i = 0; i < B_.length; i++) { vida(B_[i], 1.2, FIM); K(tr(B_[i], "op"), [[1.2, 0], [1.3, 100]], 50); borra(B_[i], [[1.2, 24], [1.5, 0]]); mola(tr(B_[i], "esc"), 1.2, [55, 55], [100, 100], { z: 0.5, w: 15 }); }
  vida(lin, 1.35, FIM); K(tr(lin, "esc"), [[1.35, [0, 100]], [1.8, [100, 100]]], 80);
  // texto de cima: fantasma cinza em 0,6; troca por "audiovisual" vermelho em 1,5
  vida(tit, 0.6, FIM); K(tr(tit, "op"), [[0.6, 0], [0.9, 100]], 50); borra(tit, [[0.6, 16], [0.9, 0]]);
  vida(tit2, 1.5, FIM); K(tr(tit2, "op"), [[1.5, 0], [1.75, 100]], 50); borra(tit2, [[1.5, 22], [1.85, 0]]);
  // o grupo todo escorrega 560 px para a esquerda e some borrado entre 2,5 e 3,0 s (ease in-out forte)
  K(tr(gr, "pos"), [[2.5, [0, 0]], [3.0, [-560, 0]]], 88);
  for (i = 0; i < todos.length; i++) { var b = achaBlur(todos[i]); if (b) { b.property(1).setValueAtTime(2.5, 0); b.property(1).setValueAtTime(3.0, 30); } K(tr(todos[i], "op"), [[2.55, 100], [3.0, 0]], 60); }
}
```

## Pegadinhas

- Prender os filhos num nulo e animar só o nulo: opacidade e desfoque, porém, não passam do pai, então anime em cada camada (função D já faz).
- Em forma com sombra, a primeira propriedade do efeito é a sombra, não o desfoque: use achaBlur. Sem isso o script falha com "value must be an array of 3 or 4 numbers".
- A linha tem de ter a âncora na ponta esquerda ([0,4]) e a posição na borda do primeiro ícone, senão ela cresce do centro.

## O que NÃO fazer

Não use ícone de objeto 3D genérico (regra do cardápio): use ícone de traço. Os glifos do teste (um X e um traço) são provisórios; troque por ícones de traço próprios da cena. Não copie o par tesoura e claquete da referência.

## O que não dá para julgar por quadros parados

Glifos de tesoura e claquete não foram feitos (só formas). Não dá para julgar o SFX de "pop" de cada ícone.

![quadros](icones-ligados-por-linha-quadros.png)
