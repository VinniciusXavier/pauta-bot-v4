# Baixa miniaturas do Imgur e casa com as imagens locais (upload/) por hash visual
import sys, os, io, json, urllib.request, concurrent.futures as cf
from PIL import Image
ids = sys.argv[2].split(',')
dest = sys.argv[1]; local = sys.argv[3]
def get(i):
    p = os.path.join(dest, i + '.jpg')
    if not os.path.exists(p):
        req = urllib.request.Request(f'https://i.imgur.com/{i}l.jpg', headers={'User-Agent': 'Mozilla/5.0'})
        try:
            with urllib.request.urlopen(req, timeout=30) as r: open(p, 'wb').write(r.read())
        except Exception as e: return i, None
    return i, p
def h(path):
    im = Image.open(path).convert('L').resize((16, 16), Image.LANCZOS)
    px = list(im.getdata()); m = sum(px) / len(px)
    return [1 if x > m else 0 for x in px], im.size
with cf.ThreadPoolExecutor(12) as ex: got = dict(ex.map(get, ids))
rem = {}
for i, p in got.items():
    if p:
        try:
            im = Image.open(p); rem[i] = (h(p)[0], im.size)
        except Exception: pass
loc = {}
for f in sorted(os.listdir(local)):
    if f.lower().endswith(('.jpg', '.png')):
        im = Image.open(os.path.join(local, f)); loc[f] = (h(os.path.join(local, f))[0], im.size)
out = {}
for f, (hb, sz) in loc.items():
    best = min(rem.items(), key=lambda kv: sum(a != b for a, b in zip(hb, kv[1][0])), default=None)
    if best:
        d = sum(a != b for a, b in zip(hb, best[1][0]))
        ar_l = sz[0] / sz[1]; ar_r = best[1][1][0] / best[1][1][1]
        out[f] = (best[0], d, round(ar_l, 2), round(ar_r, 2))
for f, v in out.items(): print(f, v)
print('remote ok:', len(rem))
json.dump({f: v[0] for f, v in out.items()}, open(os.path.join(dest, 'map.json'), 'w'))
