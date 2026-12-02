"""Grifos a pincel com tremida (estilo dos Símbolos do Box do Editor): círculo, sublinhado, risco e seta.
Cada um vira uma sequência PNG branca com alfa: N quadros se desenhando + 3 quadros de tremida em loop.
Uso: python3 grifos_pincel.py saida_dir"""
import math, random, sys, os
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1]
SS = 2                     # supersampling
DRAW = 18                  # quadros se desenhando (0,3 s a 60 fps)
BOIL = 3                   # variações da tremida

def suaviza(pts, n=500):
    # Catmull-Rom amostrado de forma uniforme
    res = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(24):
            t = k / 24; t2, t3 = t * t, t * t * t
            res.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(2)))
    res.append(pts[-1])
    # reamostra por comprimento
    L = [0]
    for i in range(1, len(res)): L.append(L[-1] + math.dist(res[i], res[i - 1]))
    tot = L[-1]; out = []; j = 0
    for k in range(n):
        s = tot * k / (n - 1)
        while j < len(L) - 2 and L[j + 1] < s: j += 1
        f = (s - L[j]) / max(1e-6, L[j + 1] - L[j])
        out.append((res[j][0] + (res[j + 1][0] - res[j][0]) * f, res[j][1] + (res[j + 1][1] - res[j][1]) * f))
    return out

def pincel(dr, pts, larg, frac, seed):
    """Desenha o traço até a fração frac com cerdas (pincel seco) e ponta afinada."""
    rnd = random.Random(seed)
    n = max(2, int(len(pts) * frac))
    cerdas = [(rnd.uniform(-1, 1), rnd.uniform(0.3, 1.0), rnd.uniform(0.55, 1.0), rnd.random() * 100) for _ in range(46)]
    for i in range(n):
        u = i / (len(pts) - 1)
        x, y = pts[i]
        # direção e normal
        a = pts[max(0, i - 1)]; b = pts[min(len(pts) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; dl = math.hypot(dx, dy) or 1
        nx, ny = -dy / dl, dx / dl
        # ponta afinada: começa fina, engrossa e afina no fim; pressão oscila
        taper = min(1, u / 0.12) * min(1, (1 - u) / 0.22) ** 0.7
        w = larg * (0.35 + 0.65 * taper) * (0.85 + 0.15 * math.sin(u * 23 + seed))
        for off, sz, alpha, ph in cerdas:
            # cerda falha em trechos (efeito de pincel seco), mais nas pontas
            seca = 0.5 + 0.5 * math.sin(u * 40 + ph) * math.sin(u * 13 + ph * 0.7)
            if seca < (0.22 + 0.4 * (1 - taper)) * (1.25 - sz): continue
            r = max(1, w * 0.16 * sz)
            jit = rnd.uniform(-0.06, 0.06)
            px, py = x + nx * (off + jit) * w * 0.5, y + ny * (off + jit) * w * 0.5
            dr.ellipse([px - r, py - r, px + r, py + r], fill=int(255 * alpha))

def treme(pts, seed, amp):
    rnd = random.Random(seed)
    ph = [rnd.random() * 6.28 for _ in range(4)]
    return [(x + amp * math.sin(i * 0.031 + ph[0]) + amp * 0.5 * math.sin(i * 0.11 + ph[1]),
             y + amp * math.cos(i * 0.027 + ph[2]) + amp * 0.5 * math.sin(i * 0.09 + ph[3])) for i, (x, y) in enumerate(pts)]

def render(nome, W, H, tracos, larg, amp=3.5):
    """tracos: lista de (pontos de controle, inicio, fim) em fração do tempo de desenho."""
    os.makedirs(f"{OUT}/{nome}", exist_ok=True)
    caminhos = [(suaviza([(x * SS, y * SS) for x, y in t[0]]), t[1], t[2], (t[3] if len(t) > 3 else 1.0)) for t in tracos]
    k = 0
    def quadro(prog, seed):
        im = Image.new("L", (W * SS, H * SS), 0); dr = ImageDraw.Draw(im)
        for idx, (pts, a, b, fw) in enumerate(caminhos):
            f = max(0, min(1, (prog - a) / (b - a)))
            if f <= 0: continue
            f = 1 - (1 - f) ** 2.2        # ease-out
            pincel(dr, treme(pts, seed * 7 + idx, amp * SS), larg * SS * fw, f, seed * 13 + idx)
        im = im.filter(ImageFilter.GaussianBlur(0.45 * SS)).resize((W, H), Image.LANCZOS)
        rgba = Image.new("RGBA", (W, H), (255, 255, 255, 0)); rgba.putalpha(im)
        return rgba
    for i in range(DRAW):
        quadro((i + 1) / DRAW, i % BOIL).save(f"{OUT}/{nome}/g_{k:04d}.png"); k += 1
    for j in range(BOIL):
        quadro(1.0, j).save(f"{OUT}/{nome}/g_{k:04d}.png"); k += 1
    print(nome, k, "quadros")

# círculo: começa às 1h, anti-horário, passa do ponto inicial e sai um pouco pra fora
W, H = 1000, 460; cx, cy, rx, ry = 500, 235, 430, 175; pc = []
for i in range(15):
    t = math.pi / 3 + i / 14 * 2 * math.pi * 1.12
    k = 0.94 + 0.05 * math.sin(i * 1.7) + 0.06 * i / 14
    pc.append((cx + math.cos(t) * rx * k, cy - math.sin(t) * ry * k))
render("circulo", W, H, [(pc, 0, 1)], 50)
# sublinhado: sobe um pouco pra direita e faz um ganchinho no fim
render("sub", 1000, 200, [([(30, 130), (250, 118), (520, 104), (780, 92), (930, 84), (965, 96)], 0, 1)], 56)
# risco: reto, com leve ondulação
render("risco", 1000, 160, [([(20, 92), (260, 80), (500, 84), (740, 72), (980, 66)], 0, 1)], 62)
# seta em S, da esquerda-baixo pra direita-cima, com a ponta desenhada por último
haste = [(90, 610), (150, 470), (300, 420), (380, 300), (470, 190), (575, 110)]
render("seta", 700, 700, [(haste, 0, 0.7), ([(596, 92), (530, 84), (462, 82)], 0.7, 0.86, 0.6), ([(596, 92), (586, 158), (576, 222)], 0.8, 1, 0.6)], 40)
