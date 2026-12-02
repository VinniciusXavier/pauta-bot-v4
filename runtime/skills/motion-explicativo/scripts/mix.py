"""Mixagem: voz + trilha sintetizada (com ducking) + SFX alinhados pelo pico.
python mix.py <config.json> <saida.wav>
config: {"voice": path, "dur": s, "bpm": 118, "music_db": -24, "events": [[t, "Pop/Pop 1.mp3", gain_db], ...]}
"""
import sys, json, subprocess, os
import numpy as np

SR = 48000
SFX = os.environ.get('SFX_DIR', 'C:/Users/vinni/Developer/artcraft/assets_box/SFX/')   # pasta dos SFX; troque por SFX_DIR

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()

def db(x): return 10 ** (x / 20)

def music(dur, bpm, seed=7):
    n = int(dur * SR); t = np.arange(n) / SR
    beat = 60 / bpm
    out = np.zeros((n, 2), np.float32)
    rng = np.random.default_rng(seed)
    # acordes (Am - F - C - G), pad suave
    chords = [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 261.63, 329.63], [196.0, 246.94, 293.66]]
    bar = beat * 4
    for i in range(int(dur / bar) + 1):
        s, e = int(i * bar * SR), min(n, int((i + 1) * bar * SR))
        if s >= n: break
        tt = t[s:e] - i * bar
        env = np.minimum(1, tt / 0.4) * np.minimum(1, (bar - tt) / 0.4)
        for f in chords[i % 4]:
            w = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.003 * tt)) * env * 0.05
            out[s:e, 0] += w; out[s:e, 1] += np.sin(2 * np.pi * f * 1.002 * tt) * env * 0.05
        # baixo em colcheias
        bf = chords[i % 4][0] / 2
        for k in range(8):
            ks = s + int(k * beat / 2 * SR); ke = min(e, ks + int(beat / 2 * SR))
            if ks >= n: break
            kt = np.arange(ke - ks) / SR
            out[ks:ke] += (np.sin(2 * np.pi * bf * kt) * np.exp(-kt * 9) * 0.16)[:, None]
    # kick em todo tempo, hat no contratempo
    for k in range(int(dur / beat) + 1):
        ks = int(k * beat * SR)
        if ks >= n: break
        L = min(n - ks, int(0.25 * SR)); kt = np.arange(L) / SR
        f = 50 + 90 * np.exp(-kt * 30)
        out[ks:ks + L] += (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-kt * 14) * 0.5)[:, None]
        hs = ks + int(beat / 2 * SR)
        if hs < n:
            L = min(n - hs, int(0.05 * SR))
            hat = rng.standard_normal(L) * np.exp(-np.arange(L) / SR * 90) * 0.06
            hat = np.diff(np.concatenate([[0], hat]))
            out[hs:hs + L] += hat[:, None]
    # fade curto nas pontas para o loop não estalar
    f = int(0.03 * SR); out[:f] *= np.linspace(0, 1, f)[:, None]; out[-f:] *= np.linspace(1, 0, f)[:, None]
    return out / (np.abs(out).max() + 1e-9)

def saw(f, t, nh=10, det=0.0):
    w = np.zeros_like(t)
    for k in range(1, nh + 1):
        if f * k > 9000: break
        w += np.sin(2 * np.pi * f * (1 + det) * k * t) / k
    return w

def music_house(dur, bpm=122, seed=11):
    """Trilha eletrônica (house/tech) com kick, clap, hats, baixo pumping, pad e arpejo."""
    n = int(dur * SR); t = np.arange(n) / SR
    beat = 60 / bpm; bar = beat * 4
    rng = np.random.default_rng(seed)
    L = np.zeros(n, np.float32); R = np.zeros(n, np.float32)
    # Am - F - C - G (1 compasso cada)
    roots = [110.0, 87.31, 130.81, 98.0]
    chords = [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [261.63, 329.63, 392.0], [196.0, 246.94, 293.66]]
    phase = (t % beat) / beat
    side = 1 - 0.75 * np.exp(-(t % beat) / 0.11)          # sidechain
    def add(s, sig, gl=1.0, gr=1.0):
        a = int(s * SR)
        if a >= n: return
        b = min(n, a + len(sig)); L[a:b] += sig[:b - a] * gl; R[a:b] += sig[:b - a] * gr
    nb = int(dur / beat) + 1
    for k in range(nb):
        s = k * beat
        # kick
        kt = np.arange(int(0.35 * SR)) / SR
        f = 46 + 110 * np.exp(-kt * 35)
        kick = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-kt * 9) * 0.9
        kick[:int(0.004 * SR)] += rng.standard_normal(int(0.004 * SR)) * 0.25
        add(s, kick)
        # clap no 2 e 4
        if k % 2 == 1:
            ct = np.arange(int(0.18 * SR)) / SR
            nz = np.diff(np.concatenate([[0], rng.standard_normal(len(ct))]))
            env = np.exp(-ct * 22) + 0.6 * np.exp(-np.maximum(0, ct - 0.012) * 40) * (ct > 0.012) + 0.5 * np.exp(-np.maximum(0, ct - 0.024) * 40) * (ct > 0.024)
            add(s, nz * env * 0.22, 0.9, 1.0)
        # hats: 16 avos fechados + aberto no contratempo
        for j in range(4):
            hs = s + j * beat / 4
            ht = np.arange(int(0.04 * SR)) / SR
            hz = np.diff(np.diff(np.concatenate([[0, 0], rng.standard_normal(len(ht))])))
            g = 0.05 if j % 2 == 0 else 0.035
            if j == 2:
                ht = np.arange(int(0.16 * SR)) / SR
                hz = np.diff(np.diff(np.concatenate([[0, 0], rng.standard_normal(len(ht))])))
                add(hs, hz * np.exp(-ht * 18) * 0.06, 0.8, 1.0)
            else:
                add(hs, hz * np.exp(-ht * 120) * g, 1.0, 0.8)
    # baixo no contratempo (pumping)
    for i in range(int(dur / bar) + 1):
        r = roots[i % 4] / 2 * 2  # A2..
        for j in range(4):
            s = i * bar + j * beat + beat / 2
            bt = np.arange(int(beat * 0.45 * SR)) / SR
            sig = saw(r, bt, 6) * np.minimum(1, bt / 0.005) * np.exp(-bt * 6) * 0.22
            add(s, sig)
        # pad (saw desafinada, ataque lento)
        pt = np.arange(int(bar * SR)) / SR
        env = np.minimum(1, pt / 0.25) * np.minimum(1, (bar - pt) / 0.15)
        pad = sum(saw(f, pt, 8, d) for f in chords[i % 4] for d in (-0.004, 0.004)) * env * 0.035
        a = int(i * bar * SR); b = min(n, a + len(pad))
        if a < n:
            L[a:b] += pad[:b - a] * side[a:b] * 1.0; R[a:b] += pad[:b - a] * side[a:b] * 0.85
        # arpejo em 16 avos (pluck)
        notes = [c * 2 for c in chords[i % 4]]
        pat = [0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 2, 1, 0, 2]
        for j, p in enumerate(pat):
            s = i * bar + j * beat / 4
            at = np.arange(int(0.18 * SR)) / SR
            sig = (np.sin(2 * np.pi * notes[p] * at) + 0.4 * np.sin(2 * np.pi * notes[p] * 2 * at)) * np.exp(-at * 22) * 0.06
            add(s, sig, 0.7 + 0.3 * (j % 2), 1.0 - 0.3 * (j % 2))
    out = np.stack([L, R], 1)
    f = int(0.03 * SR); out[:f] *= np.linspace(0, 1, f)[:, None]; out[-f:] *= np.linspace(1, 0, f)[:, None]
    return out / (np.abs(out).max() + 1e-9)

def main():
    cfg = json.load(open(sys.argv[1], encoding='utf-8'))
    dur = cfg['dur']; n = int(dur * SR)
    mix = np.zeros((n, 2), np.float32)
    v = load(cfg['voice'])[:n]
    mix[:len(v)] += v
    # envelope da voz para ducking
    env = np.abs(v).mean(1)
    win = int(0.15 * SR); env = np.convolve(env, np.ones(win) / win, 'same')
    env = np.pad(env, (0, n - len(env)))
    duck = 1 - 0.55 * np.clip(env / (env.max() * 0.25 + 1e-9), 0, 1)
    if cfg.get('music_db') is not None:
        gen = music_house if cfg.get('style') == 'house' else music
        m = gen(dur, cfg.get('bpm', 118)) * db(cfg['music_db'])
        mix += m * duck[:, None]
    for t0, f, g in cfg['events']:
        s = load(SFX + f) * db(g)
        peak = int(np.argmax(np.abs(s).mean(1)))
        start = int(t0 * SR) - peak
        a, b = max(0, start), min(n, start + len(s))
        if b > a: mix[a:b] += s[a - start:b - start]
    # --stems PASTA: grava voz, trilha (já com ducking) e efeitos separados, para montar no FilmCraft
    if '--stems' in sys.argv:
        pasta = sys.argv[sys.argv.index('--stems') + 1]; os.makedirs(pasta, exist_ok=True)
        vv = np.zeros((n, 2), np.float32); vv[:len(v)] += v
        mm = m * duck[:, None] if cfg.get('music_db') is not None else np.zeros((n, 2), np.float32)
        ss = mix - vv - mm
        for nome, sig in (('voz', vv), ('trilha', mm), ('efeitos', ss)):
            pcm_s = (np.clip(sig, -1, 1) * 32767).astype('<i2').tobytes()
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', os.path.join(pasta, nome + '.wav')], input=pcm_s, check=True)
        print('faixas em', pasta)
    mix = np.clip(mix, -1, 1)
    pcm = (mix * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', str(SR), sys.argv[2]], input=pcm, check=True)
    print('ok', sys.argv[2])

main()
