"""Mixagem do Reel da Red Bull (24/10): voz (Gemini 3.8 TTS, Charon) + riser até o fim do gancho + trilha que entra no impacto,
com ducking + whoosh nas trocas de tela, swoosh nas entradas, glitch só nos destaques e impacto no carimbo. Tempos vêm da saída do medemiti.jsx."""
import os, subprocess, re
P = os.path.dirname(os.path.abspath(__file__))
A = os.path.expanduser("~/Downloads/Estudio/2026-10-24 - Red Bull/audio")
SFX = os.path.expanduser("~/Developer/fanloop-video/public/sfx")
TRILHA = os.path.expanduser("~/Developer/fanloop-video/public/sfx/trilha_coffee.mp3")
FIM, GANCHO = 48.95, 4.45
s = open(f"{P}/saida_script.txt").read()
lista = lambda k: [float(x) for x in re.search(k + r" ([-\d.,]+)", s).group(1).split(",") if x]
GLITCH, ENTR, SAIDAS = lista("glitches"), lista("entradas"), lista("saidas")
B = os.path.expanduser("~/Developer/artcraft/assets_box/SFX")   # SFX do Box do Editor
WOOSH, WBASS, POP, POPP, BASS = f"{B}/Woosh/Woosh 5.mp3", f"{B}/Woosh Bass/Woosh Bass 5.wav", f"{B}/Pop/Pop 1.mp3", f"{B}/Pop/Pop 4.wav", f"{B}/Bass/Bass 2.wav"
ev = [(f"{B}/Riser/Riser 5.mp3", GANCHO - 1.7, 0.45), (BASS, GANCHO, 0.55)] + [(BASS, t, v) for t, v in [(6.34, 0.4), (13.9, 0.5), (17.16, 0.65), (20.08, 0.5), (20.78, 0.5), (23.08, 0.45), (34.57, 0.45), (39.55, 0.6)]]
for t in SAIDAS: ev.append((WOOSH, t - 0.08, 0.38))
for t in ENTR:
    if t not in SAIDAS and all(abs(t - b) > 0.2 for b in SAIDAS): ev.append((POPP, t - 0.02, 0.22))
for t in GLITCH:
    if t > 0.1 and abs(t - 0.48) > 0.05: ev.append((f"{SFX}/glitch.mp3", t, 0.24))
for t in [2.78, 7.9, 8.58, 9.62, 12.28, 18.95, 28.92, 30.44, 36.29, 40.43, 41.8]: ev.append((POP, t, 0.32))
for t in [16.0, 18.21, 27.85, 30.42, 37.1]: ev.append((WBASS, t - 0.15, 0.45))            # transições grandes (film burn, light leak)
ev += [(f"{B}/Counter+Level/Counter 1.wav", 13.9, 0.45), (f"{B}/Typing/Typing 3.mp3", 19.18, 0.4),
       (f"{B}/Click+Camera/Câmera 1.mp3", 27.12, 0.5), (f"{B}/Success/Success 5.mp3", 39.55, 0.4)]
ev.append((f"{P}/sfx/oof.wav", 29.98, 1.0)); ev.append((f"{P}/sfx/oof.wav", 3.62, 1.0))
ev.append((f"{P}/sfx/hit.wav", 29.96, 0.9)); ev.append((f"{P}/sfx/hit.wav", 3.6, 0.9))   # hit do Minecraft junto do dano
ent = ["-i", f"{A}/voz_final2.wav", "-i", TRILHA]
for f, _, _ in ev: ent += ["-i", f]
fl = [f"[0:a]aresample=48000,apad=whole_dur={FIM},volume=1.25[voz]", "[voz]asplit=2[v1][chave]",
      f"[1:a]aresample=48000,atrim=0:{FIM - GANCHO},volume=0.5,afade=t=in:d=0.05,afade=t=out:st={FIM - GANCHO - 1.5}:d=1.5,adelay={int(GANCHO*1000)}|{int(GANCHO*1000)},apad=whole_dur={FIM}[m0]",
      "[m0][chave]sidechaincompress=threshold=0.035:ratio=7:attack=12:release=300[mus]"]
nomes = []
for i, (f, t, vol) in enumerate(ev):
    cut = ",atrim=0:0.22,afade=t=out:st=0.14:d=0.08" if f.endswith("glitch.mp3") else ""
    fl.append(f"[{i+2}:a]aresample=48000{cut},volume={vol},adelay={int(max(0,t)*1000)}|{int(max(0,t)*1000)}[s{i}]"); nomes.append(f"[s{i}]")
fl.append(f"{''.join(nomes)}amix=inputs={len(nomes)}:normalize=0[sfx]")
fl.append(f"[v1][mus][sfx]amix=inputs=3:normalize=0,atrim=0:{FIM},loudnorm=I=-14:TP=-1.5:LRA=11[saida]")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *ent, "-filter_complex", ";".join(fl), "-map", "[saida]", "-ar", "48000", f"{P}/mix.wav"], check=True)
print("ok", len(ev), "efeitos")
