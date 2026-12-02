# Título empilhado em duas linhas, a segunda atrás da cabeça

Referência de estudo: Reel Dfdc4fRSg9O (estudado em 08/11/2026; ver `~/Downloads/Estudio/_referencias/2026-11-08 - ref Dfdc4fRSg9O/ANALISE.md`). Só a técnica foi aprendida; formas, texto e cores são próprios. Os quadros ao lado (`titulo-empilhado-atras-da-pessoa-quadros.png`) são do meu teste no EffectCraft 0.14.

## O que é

Uma palavra grande em branco entra no topo com estalo (quase corte seco, 2 a 3 quadros), e 0,3 s depois uma segunda palavra em cor de destaque aparece logo abaixo, mas atrás da cabeça da pessoa filmada. Uma estrela de 8 pontas gira sem parar ao lado. No fim, as linhas apagam.

## Quando usar

No v2, é o título da cena na versão com pessoa falando (motion-vox) ou, no EffectCraft, como tela de apresentação de um conceito ("ESTILO / EDIÇÃO"). Em tutorial, para abrir cada seção com o nome do passo. A profundidade (texto atrás da cabeça) é o que dá o ar de produção cara.

## Parâmetros

- Linha 1: 190 px Bold branco, tracking -45, entra em t com opacidade 0 para 100 em 0,07 s, escala 84% para 100% por mola (zeta 0,62, w 17), sobe 30 px (zeta 0,7, w 16), desfoque 8 px para 0 em 0,12 s. Linha 2 entra 0,32 s depois, mesma curva.
- Ordem das camadas: linha 2 embaixo, corpo e cabeça acima, linha 1 acima de tudo. O que faz o 'atrás' é a ordem, não o efeito.
- Estrela: pop de 0 para 100% (zeta 0,5, w 14) em 1,2 s, giro contínuo 90 graus por segundo por expressão (time*90). Na referência o asterisco gira mais devagar (certeza baixa).
- Saída: opacidade 100 para 0 em 0,5 s, sem movimento.

## Código que funcionou

Inclua a base: `#include "/Users/leonamalves/.claude/skills/motion-effectcraft/lib/base.jsx"`, defina `W1 = 1080; H1 = 1920; FIM = 3.4;` e use os helpers de `efeitos_ref.jsx` (nova, fundo, posiciona, sombra, achaBlur). Arquivo completo e testado: `efeitos_ref.jsx` nesta pasta.

```js
function F() {
  nova("F_titulo_atras_da_pessoa"); fundo([0.78, 0.62, 0.48]);
  var l2 = texto("EDICIÓN", { size: 190, style: "Bold", cor: ROSA, nome: "l2", tracking: -45 }); posiciona(l2, 540, 560);
  var corpo = forma("rect", 760, 900, "#16120f", { raio: 260, nome: "corpo" }); posiciona(corpo, 540, 1560);
  var cabeca = forma("ellipse", 330, 420, "#8a5a3d", { nome: "cabeca" }); posiciona(cabeca, 540, 640);
  var l1 = texto("ESTILO", { size: 190, style: "Bold", cor: BRANCO, nome: "l1", tracking: -45 }); posiciona(l1, 540, 400);
  var estr = forma("star", 120, 120, ROSA, { nome: "estr" }); posiciona(estr, 900, 410);
  var ls = [[l1, 0.3, 400], [l2, 0.62, 560]];
  for (var i = 0; i < ls.length; i++) { var l = ls[i][0], t = ls[i][1], y = ls[i][2]; vida(l, t, FIM);
    K(tr(l, "op"), [[t, 0], [t + 0.07, 100]], 40);
    mola(tr(l, "esc"), t, [84, 84], [100, 100], { z: 0.62, w: 17 });
    mola(tr(l, "pos"), t, [540, y + 30], [540, y], { z: 0.7, w: 16 });
    borra(l, [[t, 8], [t + 0.12, 0]]);
    K(tr(l, "op"), [[2.6, 100], [3.1, 0]], 60); }
  vida(estr, 1.2, FIM); mola(tr(estr, "esc"), 1.2, [0, 0], [100, 100], { z: 0.5, w: 14 });
  tr(estr, "rot").expression = "time*90"; // gira sem parar, 90 graus por segundo
  K(tr(estr, "op"), [[2.6, 100], [3.1, 0]], 60);
}
```

## Pegadinhas

- Na pessoa real o 'atrás' exige um recorte (matte) da pessoa; no teste usei uma forma. Sem recorte, só dá com a pessoa filmada e um matte de IA (rembg) ou Roto do EffectCraft.
- Não aplique escala 84% por mola e posição por mola com pivôs diferentes: a âncora do texto fica no centro (função texto da base).
- Entrada em 2 a 3 quadros: se passar de 0,12 s vira "fade", e a graça é o estalo.

## O que NÃO fazer

Não use a cor laranja nem a fonte da referência; use a paleta do perfil (vermelho da marca no destaque, SF Pro). Não deixe os dois títulos do mesmo tamanho: hierarquia (a segunda linha pode ser 8% maior, como na referência, ou colorida).

## O que não dá para julgar por quadros parados

Matte real da pessoa não foi testado. Com a pessoa em vídeo, a cabeça se mexe e o corte precisa acompanhar.

![quadros](titulo-empilhado-atras-da-pessoa-quadros.png)
