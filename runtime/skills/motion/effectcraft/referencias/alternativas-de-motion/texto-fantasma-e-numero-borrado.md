# Texto fantasma: rótulo cinza, frase vermelha e saída borrada esticada

Referência de estudo: Reel Dfdc4fRSg9O (estudado em 08/11/2026; ver `~/Downloads/Estudio/_referencias/2026-11-08 - ref Dfdc4fRSg9O/ANALISE.md`). Só a técnica foi aprendida; formas, texto e cores são próprios. Os quadros ao lado (`texto-fantasma-e-numero-borrado-quadros.png`) são do meu teste no EffectCraft 0.14.

## O que é

Num fundo branco um número grande em vermelho entra desfocado, sobe 40 px e assenta em 0,38 s. Um rótulo cinza pequeno ("fantasma") aparece primeiro, depois a frase em vermelho. Quando a ideia termina, tudo desfoca (0 para 34 px), estica na horizontal de 100% para 118% (achatando 4% na vertical) e apaga em 0,4 s. A próxima ideia nasce no mesmo lugar com o mesmo padrão.

## Quando usar

No v2, para um número com contexto ("+30 marcas confiaram em mim") ou uma frase curta de prova. Em tutorial, serve para o resultado de cada passo ("3 minutos", "+30%"). Em vez de pop de mola, o ritmo é suave e limpo: use quando a cena vizinha já tem muita energia.

## Parâmetros

- Entrada de cada linha: posição +40 px para 0 em 0,38 s com ease out (influência 70), desfoque 30 px para 0 em 0,36 s, opacidade 0 para 100 em 0,20 s. Escalonamento: número em 0,20 s, rótulo 0,25 s depois, frase 0,30 s depois.
- Saída: escala [100,100] para [118,96] em 0,4 s, opacidade 100 para 0, desfoque 0 para 34 px. Rótulo e frase saem 0,06 s antes do número.
- Hierarquia: número 330 px Bold vermelho, rótulo 34 px Medium cinza, frase 52 px Semibold vermelha; tracking -40 no número.
- Certeza: alta no tempo e no desfoque; média na esticada (a referência parece ter um desfoque direcional, que fica meio no meio das letras).

## Código que funcionou

Inclua a base: `#include "/Users/leonamalves/.claude/skills/motion-effectcraft/lib/base.jsx"`, defina `W1 = 1080; H1 = 1920; FIM = 3.4;` e use os helpers de `efeitos_ref.jsx` (nova, fundo, posiciona, sombra, achaBlur). Arquivo completo e testado: `efeitos_ref.jsx` nesta pasta.

```js
function C() {
  nova("C_texto_fantasma"); fundo([0.98, 0.98, 0.98]);
  var n = texto("+30", { size: 330, style: "Bold", font: "SF Pro Display", cor: VERM, nome: "num", tracking: -40 }); posiciona(n, 540, 880);
  var lab = texto("marcas han", { size: 34, style: "Medium", cor: CINZA, nome: "lab" }); posiciona(lab, 540, 1090);
  var fr = texto("confiado en mí", { size: 52, style: "Semibold", cor: VERM, nome: "fr" }); posiciona(fr, 540, 1160);
  // entrada: sobe 40 px e desfoca 30 -> 0 em 0,35 s; o rótulo cinza chega 0,12 s antes; a frase entra 0,25 s depois
  var ent = [[n, 0.2], [lab, 0.45], [fr, 0.75]];
  for (var i = 0; i < ent.length; i++) { var l = ent[i][0], t = ent[i][1]; var y = tr(l, "pos").value[1]; K(tr(l, "pos"), [[t, [540, y + 40]], [t + 0.38, [540, y]]], 70); K(tr(l, "op"), [[t, 0], [t + 0.2, 100]], 50); borra(l, [[t, 30], [t + 0.36, 0]]); }
  // saída: borrão forte + esticada horizontal 100 -> 118% + apaga em 0,4 s (número 0,08 s depois do resto)
  var sai_ = [[n, 2.2], [lab, 2.14], [fr, 2.14]];
  for (i = 0; i < sai_.length; i++) {
    l = sai_[i][0]; t = sai_[i][1];
    K(tr(l, "esc"), [[t, [100, 100]], [t + 0.4, [118, 96]]], 70);
    K(tr(l, "op"), [[t, 100], [t + 0.4, 0]], 70);
    var b = achaBlur(l);
    b.property(1).setValueAtTime(t, 0); b.property(1).setValueAtTime(t + 0.4, 34);
  }
  // segunda frase: mesmo padrão, depois da saída
  var l2 = texto("de edición", { size: 58, style: "Semibold", cor: VERM, nome: "f2" }); posiciona(l2, 540, 1000);
  var lab2 = texto("en mi criterio", { size: 34, style: "Medium", cor: CINZA, nome: "lab2" }); posiciona(lab2, 540, 930);
  var e2 = [[lab2, 2.65], [l2, 2.8]];
  for (i = 0; i < e2.length; i++) { l = e2[i][0]; t = e2[i][1]; y = tr(l, "pos").value[1]; vida(l, t, FIM); K(tr(l, "pos"), [[t, [540, y + 40]], [t + 0.38, [540, y]]], 70); K(tr(l, "op"), [[t, 0], [t + 0.2, 100]], 50); borra(l, [[t, 30], [t + 0.36, 0]]); }
  vida(n, 0, 2.7); vida(lab, 0, 2.7); vida(fr, 0, 2.7);
}
```

## Pegadinhas

- O desfoque de entrada já existe na camada: ache o Gaussian Blur por matchName (função achaBlur) e acrescente chaves de saída em vez de criar outro efeito.
- Gaussian não é direcional: a esticada em X faz o papel do borrão de velocidade. Se precisar de direcional de verdade, teste "CC Radial Fast Blur" ou faça no Hyperframes.
- Se a próxima frase ocupa o mesmo lugar, limite a vida da camada anterior (vida(n, 0, 2.7)), senão uma fica por trás da outra.

## O que NÃO fazer

Não use o itálico/gradiente do número da referência: é identidade do criador. Não deixe o rótulo cinza na tela depois que a frase vermelha entrou na entrada seguinte.

## O que não dá para julgar por quadros parados

O brilho vermelho em degradê do número da referência não foi reproduzido (só cor chapada). O italico também não.

![quadros](texto-fantasma-e-numero-borrado-quadros.png)
