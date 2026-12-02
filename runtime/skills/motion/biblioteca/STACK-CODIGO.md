# Stack de código para motion (tweet @e1genqq, 07/11/2026)

Instalado em `C:\Users\vinni\motion-stack` (npm em `node_modules`; Python 3.12 em `.venv\Scripts\python.exe`).
**Remotion foi removido de propósito** (atrapalha o fluxo): o motor de composição e render é o **EffectCraft**, a montagem e exportação é o **FilmCraft**.
Estas libs servem para **gerar material** (frames, SVG, 3D, áudio, texto) que entra no EffectCraft/FilmCraft, ou vai direto pro Premiere.

## Como usar com cada app
- **EffectCraft**: recebe PNG/sequência de PNG, SVG, MP4 com alpha (ProRes 4444) como camadas. Anime.js, Popmotion, Vivus, Fabric, Rough, Three, glslCanvas geram esse material; a animação final (keyframes, curvas) fica no EffectCraft (regras da `motion`: nunca linear (contínuo com rampa no início e no fim), ease-out na entrada, loop perfeito).
- **FilmCraft**: recebe vídeo e áudio prontos (corte, fala, legenda, −14 LUFS, exportação). MoviePy, FFmpeg, Demucs e sherpa-onnx preparam o que entra.
- **Premiere Pro 2026**: mesmo material, importado por arquivo (MP4, MOV ProRes, sequência PNG, WAV, SRT).

## Ferramentas
| Ferramenta | Pra quê | Saída que o EffectCraft/FilmCraft/Premiere lê |
|---|---|---|
| Popmotion, Anime.js | springs, timelines, easing | valores por frame → frames PNG |
| Vivus | SVG se desenhando | frames PNG com fundo transparente |
| Fabric.js, Rough.js | gráfico em canvas, traço à mão | PNG/SVG |
| Three.js, Threlte, R3F Rapier, three-bvh-csg | cena 3D, física, booleanas | sequência PNG com alpha |
| glslCanvas | shader GLSL | frames PNG |
| howler.js | áudio no navegador | só preview |
| MoviePy (venv) | edição em lote por Python | MP4/WAV |
| FFmpeg 9.0.2 | converter e codificar | qualquer formato |
| Demucs (venv, CPU) | separar voz e instrumental | WAV (`demucs --two-stems=vocals arq.mp3`) |
| sherpa-onnx (venv) | transcrição offline (modelo PT-BR sob demanda) | texto/SRT |

Não instalados (pesados, pedir antes): Mitsuba 3, OpenColorIO, MuseTalk, OBS Studio.

## Receitas
- Alpha para o EffectCraft/Premiere: `ffmpeg -framerate 30 -i frame_%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le out.mov`
- Voz limpa: `C:\Users\vinni\motion-stack\.venv\Scripts\demucs.exe --two-stems=vocals arquivo.mp3` (roda em CPU; o PyTorch instalado não vê a GPU).
- LUT `.cube`: `ffmpeg -vf lut3d=file.cube` ou Lumetri no Premiere.
- Pip no venv: `python -m uv pip install --system-certs --python <venv python> <pacote>`.
