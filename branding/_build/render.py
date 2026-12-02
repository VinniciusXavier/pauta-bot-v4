# Renderiza os SVGs em PNG com o Edge headless (sem dependências novas) e reduz com Pillow.
# Uso: python branding/_build/render.py
import os, glob, subprocess, tempfile
from PIL import Image

EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'logo'))
TMP = tempfile.mkdtemp()

def shot(svg_path, w, h, out):
    html = os.path.join(TMP, 'r.html')
    uri = 'file:///' + svg_path.replace('\\', '/')
    open(html, 'w', encoding='utf-8').write(
        f'<html><body style="margin:0;background:transparent"><img src="{uri}" style="width:{w}px;height:{h}px;display:block"></body></html>')
    subprocess.run([EDGE, '--headless=new', '--disable-gpu', '--hide-scrollbars',
                    '--default-background-color=00000000', f'--window-size={w},{h}',
                    f'--screenshot={out}', 'file:///' + html.replace('\\', '/')],
                   check=True, capture_output=True, timeout=60)
    im = Image.open(out).convert('RGBA').crop((0, 0, w, h)); im.save(out)
    return im

for svg in sorted(glob.glob(os.path.join(ROOT, '*', '*.svg'))):
    pasta = os.path.join(os.path.dirname(svg), 'png'); os.makedirs(pasta, exist_ok=True)
    base = os.path.splitext(os.path.basename(svg))[0]
    if base.startswith('logo'):
        shot(svg, 1200, 256, os.path.join(pasta, base + '.png'))
    else:
        big = shot(svg, 1024, 1024, os.path.join(pasta, base + '-1024.png'))
        for s in (256, 32, 16):
            big.resize((s, s), Image.LANCZOS).save(os.path.join(pasta, f'{base}-{s}.png'))
    print('png', os.path.relpath(svg, ROOT))
