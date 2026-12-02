#!/usr/bin/env python
"""Recorte local (sem enviar a imagem a nenhum serviço). Gera PNG com alfa.
Uso:
  python recortar.py <entrada> <saida.png> --modo cor        # fundo liso (estúdio branco/cinza): distância à cor das bordas
  python recortar.py <entrada> <saida.png> --modo grabcut    # fundo colorido (ex.: parede vermelha com logo): sementes + GrabCut
Opções: --limiar 22 (modo cor) · --fundo-hsv "h0,h1,smin,vmin" (grabcut: matiz do fundo a excluir; vermelho = "0,8,120,90" e "170,180,...")
        --logo-claro (grabcut: marcar pixels claros e pouco saturados no terço superior como fundo; tira logo branco atrás da cabeça)
        --nucleo "x0,y0,x1,y1" (frações 0–1 do corpo que SEMPRE fica) --retangulo "x0,y0,x1,y1" (onde a pessoa está)
        --erodir 1 (px, contra halo) --suave 5 (desfoque do alfa)
Depois: abra o PNG sobre um fundo escuro E um claro para checar halo, buracos e cabelo.
Requer: opencv-python, numpy, pillow."""
import argparse, numpy as np, cv2
from PIL import Image

def fracs(s, d):
    return [float(x) for x in s.split(',')] if s else d

def maior_componente(m):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n <= 1: return m
    k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
    return (lab == k).astype(np.uint8)

def preencher(m):
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    f = np.zeros_like(m); cv2.drawContours(f, cs, -1, 1, -1); return f

def modo_cor(im, limiar):
    h, w = im.shape[:2]
    bd = np.concatenate([im[:30].reshape(-1, 3), im[-30:].reshape(-1, 3), im[:, :30].reshape(-1, 3), im[:, -30:].reshape(-1, 3)])
    bg = np.median(bd, axis=0)
    d = np.abs(im.astype(int) - bg).max(axis=2)
    m = (d > limiar).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    return preencher(maior_componente(m))

def modo_grabcut(im, a):
    bgr = cv2.cvtColor(im, cv2.COLOR_RGB2BGR); h, w = im.shape[:2]
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    fundo = np.zeros((h, w), bool)
    if a.fundo_hsv:
        for faixa in a.fundo_hsv.split(';'):
            h0, h1, smin, vmin = [int(x) for x in faixa.split(',')]
            fundo |= (hsv[..., 0] >= h0) & (hsv[..., 0] <= h1) & (hsv[..., 1] > smin) & (hsv[..., 2] > vmin)
    logo = np.zeros((h, w), bool)
    if a.logo_claro:
        yy = np.mgrid[0:h, 0:w][0]
        logo = (hsv[..., 1] < 45) & (hsv[..., 2] > 150) & (yy < h * .36)
    x0, y0, x1, y1 = fracs(a.retangulo, [.12, .05, .88, 1.0])
    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    sub = np.zeros((h, w), bool); sub[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)] = True
    mask[sub & ~fundo & ~logo] = cv2.GC_PR_FGD
    mask[fundo] = cv2.GC_BGD; mask[logo] = cv2.GC_BGD
    mask[:int(y0 * h), :] = cv2.GC_BGD; mask[:, :int(x0 * w)] = cv2.GC_BGD; mask[:, int(x1 * w):] = cv2.GC_BGD
    nx0, ny0, nx1, ny1 = fracs(a.nucleo, [.3, .45, .7, .95])
    mask[int(ny0 * h):int(ny1 * h), int(nx0 * w):int(nx1 * w)] = cv2.GC_FGD
    cx0, cy0, cx1, cy1 = fracs(a.cabeca, [.43, .22, .57, .36])
    mask[int(cy0 * h):int(cy1 * h), int(cx0 * w):int(cx1 * w)] = cv2.GC_FGD
    bgm = np.zeros((1, 65)); fgm = np.zeros((1, 65))
    cv2.grabCut(bgr, mask, None, bgm, fgm, 10, cv2.GC_INIT_WITH_MASK)
    m = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return preencher(maior_componente(m))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('entrada'); ap.add_argument('saida'); ap.add_argument('--modo', choices=['cor', 'grabcut'], default='cor')
    ap.add_argument('--limiar', type=int, default=22); ap.add_argument('--fundo-hsv', default=None)
    ap.add_argument('--logo-claro', action='store_true'); ap.add_argument('--retangulo', default=None)
    ap.add_argument('--nucleo', default=None); ap.add_argument('--cabeca', default=None)
    ap.add_argument('--erodir', type=int, default=1); ap.add_argument('--suave', type=int, default=5)
    a = ap.parse_args()
    im = np.array(Image.open(a.entrada).convert('RGB'))
    m = modo_cor(im, a.limiar) if a.modo == 'cor' else modo_grabcut(im, a)
    alfa = (m * 255).astype(np.uint8)
    if a.erodir > 0: alfa = cv2.erode(alfa, np.ones((2 * a.erodir + 1, 2 * a.erodir + 1), np.uint8))
    k = a.suave | 1
    if k > 1: alfa = cv2.GaussianBlur(alfa, (k, k), 0)
    Image.fromarray(np.dstack([im, alfa]), 'RGBA').save(a.saida)
    ys, xs = np.where(alfa > 128)
    print(f'ok: {a.saida} · caixa do assunto x {xs.min()}–{xs.max()}, y {ys.min()}–{ys.max()} de {im.shape[1]}×{im.shape[0]}')

if __name__ == '__main__':
    main()
