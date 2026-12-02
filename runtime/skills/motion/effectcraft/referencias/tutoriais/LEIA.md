# Cardápio de técnicas aprendidas em tutoriais (27/10/2026)

Cada técnica foi refeita **por script** no EffectCraft 0.14 e conferida só por quadros do `folha.py` (sem render).
Os testes ficam em `~/Developer/artcraft/tutoriais/` e `~/Developer/artcraft/camera3d/`. Abra o .md da técnica antes de usar: lá estão os valores, o JSX que funcionou e as pegadinhas.

| Quero… | Técnica | Arquivo |
|---|---|---|
| Câmera passando entre recortes, com profundidade | Câmera 2,5D: PNG em Z, câmera com DOF presa a nulo, easy ease | `camera-primeiros-testes.md` §1, `camera-3d.md` |
| Grudar texto ou logo num vídeo filmado | `track.camera` → `camera.points` → `camera.createFromSolve` com `target {center, normal}` escolhido à mão | `camera-primeiros-testes.md` §2, `camera-3d.md` |
| Voar de foto em foto e parar de frente em cada uma | Nulo + câmera de um nó (`layer.newCamera` oneNode), "look at" por expressão | `camera-3d-pt.md` |
| Rack focus, dolly zoom (vertigem), órbita | `camera.linkFocusToLayer`, lente 15→135 mm recuando, `camera.orbitNull` | `camera-3d.md` |
| Mapa com a câmera indo de cidade em cidade e rota se desenhando | Mapa inclinado a 160%, voo pesado pelo comprimento do trecho | `camera-3d-pt.md` |
| Tremor de impacto | Transform + wiggle com decaimento; frequência 15–25 (200 vira ruído) | `camera-3d.md`, `camera-3d-pt.md` |
| Texto/forma 3D com extrusão, luz e sombra | Advanced 3D, luz pontual + ambiente, cor lateral por animador de texto | `camera-3d.md`, `geral.md` |
| Quique Apple (texto, número, forma) | Expressão "inertial bounce"; ease de saída 8% e chegada 85–92% | `apple-saas.md` |
| Letras caindo uma a uma com quique | Animador de texto por letra | `apple-saas.md` |
| Ilha Dinâmica (ponto vira pílula com conteúdo) | Anima o tamanho do retângulo, não a escala | `apple-saas.md` |
| Fundo degradê vivo estilo SaaS | 3 manchas de cor + desfoque alto, maiores que o quadro | `apple-saas.md` |
| Frase palavra por palavra / palavra que entra grande e desfocada | Atraso de 0,07 s; zoom-blur que segue encolhendo | `apple-saas.md` |
| Presets prontos de texto e transição | `layer.applyTextPreset` (8) e `anim.applyBuiltinPreset` (46) | `geral.md` |
| Vidro fosco | Camada de ajuste com blur + track matte arredondado + película branca 24% | `geral.md` |
| Reflexo passando (light sweep) | CC Light Sweep | `geral.md`, `glow-anime.md` |
| Logo que se desenha e se preenche | Trim Path 0→100 + offset, máscara com feather (pré-compor), escala 190→100% | `logo-e-recursos.md` |
| Palavra que brilha, número que reluz, estrela "pchim" | `brilhoCamadas`, `glint`, `reflexo`, `poeira`, `grao2D` (lib pronta) | `glow-anime.md` + `~/Developer/artcraft/tutoriais/glow/brilho_anime.jsx` |
| Troca de cena voando pela câmera | Pico de velocidade no meio da troca, fundo grande atrás de tudo | `logo-e-recursos.md` §9 |

## Alternativas de motion (Reel de referência, 08/11/2026)

Pasta irmã: `../alternativas-de-motion/` (abra o `README.md`). Efeitos testados por script: estouro branco para cartão de celular, texto fantasma com saída borrada esticada, ícones ligados por linha que escorregam, cartão de perfil com contador, título empilhado atrás da pessoa e palavra gigante em estalo. **Consulte a tabela ao escolher o efeito de cada cena e varie: um efeito diferente por cena.**
