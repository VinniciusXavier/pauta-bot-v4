"""Mede onde fica o pico de cada efeito sonoro, para posicionar o efeito pelo pico e não pelo início do arquivo.

Uso: python3 pico_sfx.py ~/Developer/fanloop-video/public/sfx/*.mp3
Na mixagem, o efeito de um evento no tempo t entra em t - pico (um whoosh com pico em 0,40 s entra 0,40 s antes da troca).
"""
import array, subprocess, sys

TAXA, JANELA = 48000, 480  # envelope de 10 ms

for f in sys.argv[1:]:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(TAXA), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    a = array.array("f"); a.frombytes(raw)
    melhor, soma, onde = 0.0, 0.0, 0
    for i, v in enumerate(a):
        soma += abs(v)
        if i >= JANELA: soma -= abs(a[i - JANELA])
        if soma > melhor: melhor, onde = soma, i - JANELA // 2
    print(f"{f.split('/')[-1]:24s} dura {len(a) / TAXA:5.2f} s   pico em {max(0, onde) / TAXA:5.3f} s")
