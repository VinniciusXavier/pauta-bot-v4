"""Recorta fundo verde chapado: alfa suave + despill + corte no bbox com margem. python chroma.py raw/x.png cut/x.png"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
r, g, b = im[..., 0], im[..., 1], im[..., 2]
# quanto o verde domina
k = g - np.maximum(r, b)
a = 1 - np.clip((k - 0.08) / 0.22, 0, 1)
a_img = Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
a = np.asarray(a_img).astype(np.float32) / 255
# despill: limita o verde à média de r e b
g2 = np.minimum(g, (r + b) / 2 + 0.02)
out = np.dstack([r, g2, b, a])
out = (np.clip(out, 0, 1) * 255).astype(np.uint8)
ys, xs = np.where(out[..., 3] > 8)
pad = 12
y0, y1 = max(0, ys.min() - pad), min(out.shape[0], ys.max() + pad)
x0, x1 = max(0, xs.min() - pad), min(out.shape[1], xs.max() + pad)
Image.fromarray(out[y0:y1, x0:x1], 'RGBA').save(dst, optimize=True)
print(dst, x1 - x0, y1 - y0)
