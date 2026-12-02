#!/usr/bin/env python
"""Halftone (meio-tom) a 45° gerado no próprio PNG, preservando o alfa. Use antes de aplicar o duotone por SVG filter.
Uso: python halftone.py <entrada> <saida.png> [--celula 16] [--forca 0.4] [--angulo 45]
 --celula: lado da célula em px da imagem ORIGINAL (16 em 1856 px de largura ≈ 9 px na peça de 1080).
 --forca: mistura do ponto com a luz original (0 = só luz, 1 = só pontos).
Motivo: CSS radial-gradient sobre o elemento cria retângulo de pontos fora do recorte, e mask-image com file:// é bloqueado."""
import argparse, numpy as np
from PIL import Image, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('entrada'); ap.add_argument('saida')
ap.add_argument('--celula', type=int, default=16); ap.add_argument('--forca', type=float, default=0.4); ap.add_argument('--angulo', type=float, default=45)
a = ap.parse_args()
im = Image.open(a.entrada).convert('RGBA')
A = np.array(im).astype(float); alfa = A[..., 3]
lum = (0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]) / 255
ls = np.array(Image.fromarray((lum * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float) / 255
H, W = lum.shape
yy, xx = np.mgrid[0:H, 0:W].astype(float)
ang = np.deg2rad(a.angulo); c = a.celula
u = (xx * np.cos(ang) + yy * np.sin(ang)) / c
v = (-xx * np.sin(ang) + yy * np.cos(ang)) / c
d = np.sqrt((u - np.round(u)) ** 2 + (v - np.round(v)) ** 2)
r = np.sqrt(np.clip(ls, 0, 1)) * 0.62
pontos = np.clip((r - d) * c * 0.9 + 0.5, 0, 1)
out = np.clip(((lum * (1 - a.forca) + pontos * a.forca) - 0.5) * 1.25 + 0.5, 0, 1)
g = (out * 255).astype('uint8')
Image.fromarray(np.dstack([g, g, g, alfa.astype('uint8')]), 'RGBA').save(a.saida)
print('ok', a.saida)
