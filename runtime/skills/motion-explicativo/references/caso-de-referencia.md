# Caso de referência: Reel "Motion feito com IA" (27/11/2026)

Padrão de construção para copiar; o conteúdo, a marca (fontes, cores, voz) e as imagens são do Vinicius e **não** entram em outro projeto.

Pasta do caso: `C:\Users\vinni\Desktop\XAVIER.WEBP\POSTS\2026-11-27 - Reel Motion feito com IA\` — `02 - Arquivos\Arquivos da IA\video\index.html` (código do filme, 63 KB), `mapa_de_efeitos.json`, `assets\` (raw e cut), `Editaveis\ROTEIRO.md`, `Editaveis\audio\mix.json`.

## Números
- 41,9 s, 1080×1920, 60 fps = 2.514 quadros, render ≈ 15 min; MP4 CRF 16, 286 MB; mix em −14,9 LUFS.
- 11 cenas, 11 efeitos diferentes, 1 efeito básico (trava aprovada).
- 24 imagens novas (Nano Banana 2.1, ≈ 50 créditos cada ≈ 1.200) + 6 que já existiam; 18 viraram recortes em camadas na frente e atrás.
- Um evento novo a cada 1 a 2 s, no tempo da palavra falada.

## Estrutura de cada cena no mapa
`cena · fala · entrada · durante · saida_costura · efeito_id · receita_arquivo · justificativa · sfx · impacto`. A **saída de uma cena é a entrada da próxima** (costura): whip-pan que separa camadas em Z, mergulho entre cartões, fragmentos que abrem o mural, câmera entrando num cartão que vira a cena seguinte, celular que gira e vira parede, zoom-through numa porta, descida por linha-trilha, pull-back que revela a timeline, cortina que fecha, recuo que desfaz o caminho (loop).

## O que o dono mais pediu (vale como critério)
- "A cada 2 s uma coisa nova": texto mexendo, câmera, objeto.
- Movimento **que leva o olhar a algum lugar**, não "só para movimentar".
- **Trilha bem montada do elemento**: a câmera segue um caminho único.
- Parallax em várias camadas e **muita imagem**; montagens no PhotoCraft quando ajudar (a capa saiu em camadas, PSD editável).
- Versão anterior reprovada por **falta de dinamismo** (tudo muito parado).

## Como foi feito (ordem)
Referências (4 vídeos, quadros e folha) → roteiro v1 com 3 ganchos e nota → aprovação → voz (ElevenLabs) → imagens em lote → recortes por chroma → mapa de efeitos com trava → código 2.5D → quadros-chave → correções (texto cortado, quadro 0 incompleto, sobreposição) → render completo → mix (voz + trilha + SFX) → capa no PhotoCraft → MP4.
