# Transição: estouro branco para cartão de celular

Referência de estudo: Reel Dfdc4fRSg9O (estudado em 08/11/2026; ver `~/Downloads/Estudio/_referencias/2026-11-08 - ref Dfdc4fRSg9O/ANALISE.md`). Só a técnica foi aprendida; formas, texto e cores são próprios. Os quadros ao lado (`transicao-estouro-para-cartao-quadros.png`) são do meu teste no EffectCraft 0.14.

## O que é

A cena cheia (a pessoa filmada) desfoca com força e estoura para branco em cerca de 0,45 s. No corte, o mundo vira um fundo quase branco e a mesma imagem reaparece dentro de um cartão de celular arredondado, com sombra, uma pílula escura embaixo e a marca em cima. O cartão nasce desfocado, a 86% do tamanho, e assenta com mola leve. Serve de ponte entre o "mundo real" e a "tela editada".

## Quando usar

Use no v2 quando a fala muda de "como é" para "como ficou" ou de um depoimento filmado para um resultado mostrado em tela. Em explicativo e tutorial, é a cena que mostra o antes (tela cheia) e depois (dentro do cartão). Só uma vez por vídeo: é uma troca grande.

## Parâmetros

- Cena que sai: desfoque gaussiano 0 para 46 px entre 0,60 s e 0,80 s e para 70 px em 0,95 s, com um sólido branco subindo de 0 a 70% em 0,55 a 0,85 s e a 100% em 0,97 s. Certeza média: a referência faz isso em 6 a 8 quadros a 15 fps.
- Cartão: 560 por 1000 px (52% da largura), raio 40, sombra preta 55%, distância 30, suavização 70. Entra em t0 = 0,95 s com escala 86% para 100% por mola (zeta 0,78, w 17), subindo 30 px, desfoque 38 px para 0 em 0,34 s e opacidade 0 para 100 em 0,12 s.
- Marca em cima do cartão e pílula com ponto vermelho embaixo (ambas entram junto, mesma curva).
- Na referência o cartão aparece uns 0,07 s depois da última imagem cheia, com o fundo já branco. O branco não é pausa: é a própria exposição estourando.

## Código que funcionou

Inclua a base: `#include "/Users/leonamalves/.claude/skills/motion-effectcraft/lib/base.jsx"`, defina `W1 = 1080; H1 = 1920; FIM = 3.4;` e use os helpers de `efeitos_ref.jsx` (nova, fundo, posiciona, sombra, achaBlur). Arquivo completo e testado: `efeitos_ref.jsx` nesta pasta.

```js
function cartao(cx, cy, w, h) { var c = forma("rect", w, h, "#202024", { raio: 40, nome: "cartao" }); posiciona(c, cx, cy); sombra(c, 30, 70, 55); return c; }

function pilula(txt, cx, cy) {
  var p = forma("rect", 190, 54, "#111114", { raio: 100, nome: "pil" }); posiciona(p, cx, cy);
  var d = forma("ellipse", 16, 16, VERM, { nome: "pd" }); posiciona(d, cx - 52, cy);
  var t = texto(txt, { size: 28, style: "Semibold", cor: BRANCO, nome: "pt" }); posiciona(t, cx + 14, cy);
  return [p, d, t];
}

function A() {
  nova("A_estouro_cartao"); fundo([0.98, 0.98, 0.98]);
  // cena cheia (escura quente) que desfoca e estoura para branco
  var v = comp.layers.addSolid([0.30, 0.22, 0.18], "cheia", W1, H1, 1);
  var vv = forma("ellipse", 420, 520, "#0f0e10", { nome: "sujeito" }); posiciona(vv, 540, 1080);
  var bl1 = borra(v, [[0.60, 0], [0.80, 46], [0.95, 70]]); var bl2 = borra(vv, [[0.60, 0], [0.80, 46], [0.95, 70]]);
  var br = comp.layers.addSolid([1, 1, 1], "estouro", W1, H1, 1);
  K(tr(br, "op"), [[0.55, 0], [0.85, 70], [0.97, 100]], 70);
  vida(v, 0, 0.97); vida(vv, 0, 0.97); br.inPoint = 0.5; br.outPoint = 1.0;
  var t0 = 0.95;
  var logo = texto("Marca", { size: 64, style: "Semibold", cor: INK, nome: "logo" }); posiciona(logo, 540, 330);
  var cart = cartao(540, 1000, 560, 1000);
  var conteudo = forma("rect", 480, 800, "#2a2a30", { raio: 28, nome: "conteudo" }); posiciona(conteudo, 540, 980);
  var pil = pilula("Editado", 540, 1440);
  var g = [logo, cart, conteudo].concat(pil);
  for (var i = 0; i < g.length; i++) {
    var l = g[i]; vida(l, t0, FIM);
    K(tr(l, "op"), [[t0, 0], [t0 + 0.12, 100]], 55);
    borra(l, [[t0, 38], [t0 + 0.34, 0]]);
  }
  // o cartão cresce de 86% a 100% com mola leve e sobe 24 px; o conteúdo vai junto
  var nuc = nulo(540, 1000); for (i = 0; i < g.length; i++) { if (g[i] !== logo) { g[i].parent = nuc; } }
  nuc.threeDLayer = false;
  mola(tr(nuc, "esc"), t0, [86, 86], [100, 100], { z: 0.78, w: 17 });
  mola(tr(nuc, "pos"), t0, [540, 1030], [540, 1000], { z: 0.78, w: 17 });
}
```

## Pegadinhas

- Prender o conteúdo ao nulo do cartão e animar escala e posição do nulo (como em Prender a um grupo animado compensa escala, de pegadinhas-effectcraft.md): depois de prender, zere escala e giro do filho.
- O desfoque tem que sumir antes do fim da mola, senão o texto da marca fica "mole" por 0,3 s a mais.
- Não deixe a camada cheia viva depois do estouro (vida até 0,97 s), ou ela aparece por trás da sombra do cartão.
- Chave de posição depois da mola faz o objeto escapar: não adicione.

## O que NÃO fazer

Não use whip com giro nem empurrão lateral na saída da cena cheia (v2 recusou). Não deixe o cartão chegar sem desfoque: o desfoque que some é o que faz a costura parecer uma lente focando. Não repita no mesmo vídeo.

## O que não dá para julgar por quadros parados

O estouro de luz é só desfoque mais branco. Não dá para julgar por quadros parados a sensação do SFX (um whoosh curto e uma chiada de luz); na referência não ouvi SFX porque não analisei o áudio em separado.

![quadros](transicao-estouro-para-cartao-quadros.png)
