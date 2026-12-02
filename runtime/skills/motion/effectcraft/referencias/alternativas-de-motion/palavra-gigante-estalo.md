# Palavra gigante que estala no peito e legenda de uma palavra por vez

Referência de estudo: Reel Dfdc4fRSg9O (estudado em 08/11/2026; ver `~/Downloads/Estudio/_referencias/2026-11-08 - ref Dfdc4fRSg9O/ANALISE.md`). Só a técnica foi aprendida; formas, texto e cores são próprios. Os quadros ao lado (`palavra-gigante-estalo-quadros.png`) são do meu teste no EffectCraft 0.14.

## O que é

Uma palavra enorme (a marca ou o assunto) aparece de uma vez sobre a pessoa, a 106% do tamanho, e assenta em 0,1 s. Por cima dela, a legenda de uma palavra só em branco pequeno troca em corte seco a cada 0,3 s. Em outros momentos, a palavra é um número ("100"). No fim, apaga em 0,2 s.

## Quando usar

No v2 e no motion-vox, para marcar a palavra-chave da frase numa cena de pessoa falando. Em explicativo, é a 'palavra que vira título' na troca de assunto. Respeita a regra de uma palavra de destaque por frase.

## Parâmetros

- Palavra 250 px Bold, cor de destaque, tracking -45, centro-baixo (y 1330 na tela de 1920). Entra no quadro exato: escala 106% para 100% em 0,1 s com ease out, desfoque 6 px para 0.
- Legenda de uma palavra: 40 px Bold branco, no mesmo centro, corte seco a cada 0,3 s (na referência cada palavra dura de 0,25 a 0,5 s).
- Saída: opacidade 100 para 0 entre 2,8 s e 3,0 s.

## Código que funcionou

Inclua a base: `#include "/Users/leonamalves/.claude/skills/motion-effectcraft/lib/base.jsx"`, defina `W1 = 1080; H1 = 1920; FIM = 3.4;` e use os helpers de `efeitos_ref.jsx` (nova, fundo, posiciona, sombra, achaBlur). Arquivo completo e testado: `efeitos_ref.jsx` nesta pasta.

```js
function G() {
  nova("G_palavra_estalo"); fundo([0.40, 0.30, 0.22]);
  var corpo = forma("rect", 800, 1000, "#13100e", { raio: 280, nome: "corpo" }); posiciona(corpo, 540, 1500);
  var cab = forma("ellipse", 330, 420, "#8a5a3d", { nome: "cab" }); posiciona(cab, 540, 800);
  var big = texto("CLAUDE", { size: 250, style: "Bold", cor: ROSA, nome: "big", tracking: -45 }); posiciona(big, 540, 1330);
  vida(big, 0.5, FIM);
  K(tr(big, "esc"), [[0.5, [106, 106]], [0.6, [100, 100]]], 70); K(tr(big, "op"), [[0.5, 100], [2.8, 100], [3.0, 0]], 40);
  borra(big, [[0.5, 6], [0.6, 0]]);
  var pals = ["code", "para", "crear", "este", "estilo"]; // legenda de uma palavra, corte seco a cada 0,3 s
  for (var i = 0; i < pals.length; i++) { var w = texto(pals[i], { size: 40, style: "Bold", cor: BRANCO, nome: "w" + i, tracking: 0 }); posiciona(w, 540, 1330); vida(w, 0.5 + i * 0.3, 0.5 + (i + 1) * 0.3); }
}
```

## Pegadinhas

- A legenda pequena precisa passar por cima da palavra gigante; ordem das camadas: gigante embaixo, legenda em cima.
- A pessoa da referência passa a mão por cima da palavra (mão na frente do texto): isso é recorte; sem recorte, a palavra fica por cima da mão, o que é aceitável.
- Não animar com mola longa: o estalo é seco.

## O que NÃO fazer

Não use mais de uma palavra gigante na mesma cena. Não use a palavra 'Claude' da referência como assinatura: é a marca de quem postou.

## O que não dá para julgar por quadros parados

Oclusão pela mão, SFX do estalo e o 'bump' de câmera não puderam ser julgados.

![quadros](palavra-gigante-estalo-quadros.png)
