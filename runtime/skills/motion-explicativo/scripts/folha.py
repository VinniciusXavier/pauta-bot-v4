"""Folha de contato: python folha.py <pasta> <saida.jpg> [colunas] [largura]"""
import sys, re
from pathlib import Path
from PIL import Image, ImageDraw

d = Path(sys.argv[1]); out = sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
w = int(sys.argv[4]) if len(sys.argv) > 4 else 300
key = lambda p: float(re.sub(r'[^0-9.]', '', p.stem) or 0)
files = sorted(d.glob('*.jpg'), key=key)
h = int(w * 1920 / 1080)
rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (w + 8), rows * (h + 34)), (60, 60, 60))
dr = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB').resize((w, h))
    x, y = (i % cols) * (w + 8), (i // cols) * (h + 34)
    sheet.paste(im, (x, y))
    dr.text((x + 6, y + h + 8), f.stem, fill=(255, 255, 255))
sheet.save(out, quality=88)
print(out, len(files))
