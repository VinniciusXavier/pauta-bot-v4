# FilmCraft: corte, fala, legenda e áudio (o "Premiere")

**Regra de divisão (decisão do Vinicius, 25/10/2026):**
- **FilmCraft** faz o que é edição: importar, **cortar** (razor, ripple delete), **sincronizar com a fala** (transcrição por palavra), **legendar** (faixa de legendas + queimar no vídeo), áudio (normalizar volume), montar sequência e **exportar** (MP4, SRT, EDL/XML).
- **EffectCraft** faz o que é efeito: parallax, recorte de fundo, tracking, zoom animado, transição animada, texto cinético, motion de tela. Entrega um clipe (MP4/PNG sequence com alpha) que volta para o FilmCraft como camada.
- Legenda **simples** (frase, sem animação) é do FilmCraft. Legenda **dinâmica** (palavra por palavra, destaque, mola) é do EffectCraft, usando o tempo das palavras que o FilmCraft transcreveu.
- Fluxo típico de Reel falado: FilmCraft (cortes + transcrição + áudio) → EffectCraft (efeitos por cima) → FilmCraft (montagem final + exportação).

Tempo: **254016000000 ticks = 1 s**. Muitos comandos aceitam `seconds`, `frame` ou `timecode` no lugar de ticks.

## Receita testada (25/10/2026, FilmCraft 0.12 via MCP)
```text
media_import {paths:["C:/.../clipe.mp4"]}                          → items:[1]   (caminho absoluto)
file.newSequence {name, width:1080, height:1920, fps:30, sampleRate:48000, fromItem:1}   → sequência com o clipe em V1+A1
timeline.razor {time: <ticks>}                                     → corta V e A juntos ("cuts":2)
playhead.set {seconds:3} → timeline.selectClipAtPlayhead → edit.rippleDelete   → remove o trecho e fecha o buraco (testado: 16,2 s → 13,2 s)
captions.newTrack {format:"Subtitle", name:"PT", language:"pt"}
captions.add {text, seconds, durationSeconds}                      → uma legenda por chamada
captions.setStyle {track:"C1", font:"Manrope", size:64, color:"#FFFFFF", outline:4, outlineColor:"#000000", align:"center", anchor:"middle", margin:0.2}
file.exportMedia {path, format:"h264", burnCaptions:true, captionSidecar:"srt", loudnessLufs:-14, crf:20, wait:true}
```
Conferido no arquivo exportado: 1080×1920, H.264, **−14,1 LUFS**, legenda queimada, `saida.srt` gerado ao lado.

## Fala → corte → legenda automática [testado 25/10/2026, FilmCraft 0.12 com `--features whisper`]
Modelo: `whisper-base` (293 MB) em `C:/Users/vinni/AppData/Roaming/FilmCraft/models/whisper-base/` (baixado do Hugging Face, SHA-256 conferido). O `filmcraft-cli` **original não tinha a feature `whisper`**; recompilei (`cargo build --release -p filmcraft-cli --features whisper`) e instalei em `.cargo/bin` (o sem Whisper ficou em `creative-studio-hub/backup-bin-2026-10-24/`). **Vale depois de reiniciar o Claude** (o MCP carrega o exe na abertura).
Receita testada (também roda direto pela CLI: `filmcraft-cli run roteiro.jsonl`, um `{"id","params"}` por linha):
```jsonl
{"id":"file.import","params":{"path":"C:/.../fala.mp4"}}
{"id":"file.newSequence","params":{"name":"t","width":1080,"height":1920,"fps":30,"sampleRate":48000,"fromItem":1}}
{"id":"transcript.generate","params":{"items":[1],"model":"whisper-base","language":"pt","diarize":false}}
{"id":"transcript.removePauses","params":{"minSeconds":0.3,"keepSeconds":0.1}}
{"id":"transcript.createCaptions","params":{"maxChars":28,"lines":2,"minSeconds":0.8,"maxSeconds":3,"name":"PT"}}
{"id":"captions.export","params":{"path":"C:/.../auto.srt"}}
```
Resultado no teste (fala de 14 s em português): idioma `pt` detectado, 24 palavras com início/fim, **12 s** para transcrever, `removePauses` cortou 3 pausas (2,3 s) e fechou os buracos, 5 legendas geradas e SRT exportado. `transcript.inspect` devolve `words[{text,start,end}]` em ticks → converta para segundos para o `palavras.json` do EffectCraft. `transcript.removeFillers {fillers:["né","tipo","então"]}` e `transcript.search/select/extract/lift` existem (não rodei).
**Erros do Whisper base que a skill deve corrigir antes de exportar:**
- **Nome de marca/termo técnico:** "FilmCraft" saiu "filme Cret". Revise o texto (`captions.setText {caption, text}`) ou passe um glossário; para vídeo de cliente, use `whisper-small` (969 MB, ~4× mais lento) se precisar de mais acerto.
- **`diarize:false`** (sem isso inventou 2 "speakers" numa fala de uma voz só).
- **Quebra de linha ruim:** `createCaptions` corta no meio da frase ("corta e / legenda", "no tempo / certo"). Ajuste `maxChars` (32–38 em vertical) e use `captions.split/merge` para acertar; ou gere a legenda dinâmica no EffectCraft com as palavras.
Alternativa sem Whisper do FilmCraft: Whisper local (`faster-whisper`) e `transcript.set {item, transcript:{language, words:[{text,start,end}]}}`.

## Pegadinhas (verificadas)
| Problema | Contorno |
|---|---|
| `sequence_inspect` e `doc_inspect` devolvem JSON enorme (efeitos de cada clipe) | para durações use `project_inspect` (compacto: duração da sequência em ticks); use o inspect completo só para achar ids |
| `command_list` sem `filter` ou com filtro largo (`export`, `sequence.`) despeja dezenas de comandos | sempre filtro curto e específico; `enabled_only:true` |
| A sequência nasceu com **sample rate 22050** (herdou do WAV de teste) | passe `sampleRate:48000` em `file.newSequence` |
| `timeline.razor` corta vídeo **e** áudio (cuts:2); `selectClipAtPlayhead` seleciona o par ligado | é o comportamento certo para cortar fala; para cortar só um, passe `track` |
| Exportar 1080×1920 H.264 **leva ~13× a duração** (13 s → 171 s, 2,3 fps, CPU) | prévia em meia resolução (`width:540,height:960`) e o final só depois do "sim"; use `export.queue.add` e `wait:false` para não travar |
| Contorno (`outline:4`) da legenda queimada sai com "pontinhas" nas letras | use `outline` baixo (2) ou `background:true` com `backgroundColor:"#000000bf"`; confira no quadro antes de exportar tudo |
| Fonte variável (Manrope) na legenda | `font:"Manrope"` pegou o peso Regular; se precisar de negrito, teste `captions.setStyle` com a fonte já em negrito ou use legenda dinâmica no EffectCraft |
| `captions.*` aparecem desabilitados | só habilitam com uma **sequência ativa** (`file.newSequence` ou `sequence.open {item}`) |
| Caminho de importação | `media_import` pede caminho **absoluto**; `captions.import`/`file.exportMedia` aceitam o caminho completo |
| MCP rodando versão antiga depois da atualização | reiniciar o Claude (os MCPs carregam o `.exe` na abertura) |

## Outras coisas que o FilmCraft sabe (conferidas no catálogo)
Quadro congelado (`file.exportFrame`), exportar EDL/FCPXML/OTIO/AAF (`file.exportInterchange`), presets e fila de exportação (`export.presets.*`, `export.queue.*`), exportar só áudio (formatos wav/aac/flac), `loudnessLufs`, `alpha:true` (MOV/PNG com transparência), `range:"inOut"`, modelos de gráfico (`graphics.template.export`), caption → gráfico (`graphics.upgradeCaption`).
