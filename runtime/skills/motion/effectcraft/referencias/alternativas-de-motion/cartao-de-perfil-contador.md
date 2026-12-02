# Cartão de perfil que entra desfocado e conta seguidores

Referência de estudo: Reel Dfdc4fRSg9O (estudado em 08/11/2026; ver `~/Downloads/Estudio/_referencias/2026-11-08 - ref Dfdc4fRSg9O/ANALISE.md`). Só a técnica foi aprendida; formas, texto e cores são próprios. Os quadros ao lado (`cartao-de-perfil-contador-quadros.png`) são do meu teste no EffectCraft 0.14.

## O que é

Um cartão pequeno de perfil (avatar redondo, nome, posts, seguidores, dois botões) aparece desfocado e assenta em 0,35 s, com escala 92% para 100%. Uma frase cinza em cima fala o contexto. O número de seguidores sobe rolando (10k, 22k, 38k, 49k, 50k) com ease out.

## Quando usar

Em explicativo e tutorial, para a cena de prova social, "o que muda no seu perfil" ou o antes e depois de um número. No v2, a frase literal na tela é obrigatória: o contador não vive sozinho.

## Parâmetros

- Entrada do grupo: opacidade 0 para 100 em 0,15 s, desfoque 36 px para 0 em 0,35 s, escala do nulo 92% para 100% por mola (zeta 0,85, w 15, quase sem sobra).
- Contador por expressão no texto: 10 + 40 vezes p, com p = 1 menos (1 menos t) ao cubo, t de 0 a 1 em 1,8 s a partir de 0,6 s; sufixo k. Na referência a contagem parece mais rápida no começo e some no fim: ease out cúbico.
- Botões 330 por 64 px, raio 12, azul e cinza. Frase de contexto 34 px cinza, entra 0,4 s depois do cartão.

## Código que funcionou

Inclua a base: `#include "/Users/leonamalves/.claude/skills/motion-effectcraft/lib/base.jsx"`, defina `W1 = 1080; H1 = 1920; FIM = 3.4;` e use os helpers de `efeitos_ref.jsx` (nova, fundo, posiciona, sombra, achaBlur). Arquivo completo e testado: `efeitos_ref.jsx` nesta pasta.

```js
function E() {
  nova("E_perfil_contador"); fundo([0.98, 0.98, 0.98]);
  var cx = 540, cy = 960;
  var av = forma("ellipse", 120, 120, VERM, { nome: "av" }); posiciona(av, 270, cy);
  var cab = forma("ellipse", 44, 44, BRANCO, { nome: "cab" }); posiciona(cab, 270, cy - 12);
  var omb = forma("ellipse", 80, 50, BRANCO, { nome: "omb" }); posiciona(omb, 270, cy + 34);
  var nm = texto("Tu negocio", { size: 40, style: "Semibold", cor: INK, nome: "nm" }); tr(nm, "anc").setValue([0, tr(nm, "anc").value[1]]); posiciona(nm, 360, cy - 36);
  var sg = texto("10k", { size: 44, style: "Bold", cor: INK, nome: "sg" }); posiciona(sg, 640, cy + 20);
  var sgl = texto("seguidores", { size: 26, style: "Medium", cor: CINZA, nome: "sgl" }); posiciona(sgl, 640, cy + 62);
  var st = texto("45", { size: 44, style: "Bold", cor: INK, nome: "st" }); posiciona(st, 430, cy + 20);
  var stl = texto("posts", { size: 26, style: "Medium", cor: CINZA, nome: "stl" }); posiciona(stl, 430, cy + 62);
  var b1 = forma("rect", 330, 64, "#2AA3F0", { raio: 12, nome: "b1" }); posiciona(b1, 395, cy + 150);
  var b2 = forma("rect", 330, 64, "#8D8D93", { raio: 12, nome: "b2" }); posiciona(b2, 745, cy + 150);
  var tl = texto("pero la verdad es", { size: 34, style: "Medium", cor: CINZA, nome: "tl" }); posiciona(tl, 540, cy - 190);
  var gr = [av, cab, omb, nm, sg, sgl, st, stl, b1, b2];
  var nuc = nulo(540, cy);
  for (var i = 0; i < gr.length; i++) { vida(gr[i], 0.4, FIM); gr[i].parent = nuc; K(tr(gr[i], "op"), [[0.4, 0], [0.55, 100]], 50); borra(gr[i], [[0.4, 36], [0.75, 0]]); }
  mola(tr(nuc, "esc"), 0.4, [92, 92], [100, 100], { z: 0.85, w: 15 });
  vida(tl, 0.8, FIM); K(tr(tl, "op"), [[0.8, 0], [1.0, 100]], 50); borra(tl, [[0.8, 18], [1.1, 0]]);
  // contador: 10k -> 50k em 1,8 s, ease out cúbico; expressão no texto
  sg.property("ADBE Text Properties").property("ADBE Text Document").expression =
    "var p=Math.min(1,Math.max(0,(time-0.6)/1.8)); p=1-Math.pow(1-p,3); Math.round(10+40*p)+'k'";
}
```

## Pegadinhas

- Teste a expressão do texto com um quadro antes: expressão com erro vira zero sem aviso.
- O nome está com âncora à esquerda e sobrepõe o avatar no teste: ajuste a posição x do nome para 330 antes de usar.
- Prefira 2 a 3 sufixos fixos (k, mil) a números quebrados no meio da contagem.

## O que NÃO fazer

Não use o avatar, o nome nem as cores de rede social da referência: é a identidade da plataforma. Use um cartão próprio, com o logo do cliente.

## O que não dá para julgar por quadros parados

O som do contador (tique) não pôde ser julgado.

![quadros](cartao-de-perfil-contador-quadros.png)
