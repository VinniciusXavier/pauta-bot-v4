#!/usr/bin/env python3
"""Fatia uma imagem em N camadas por profundidade para parallax 2.5D (EffectCraft).

Uso:
  python parallax_camadas.py foto.png mapa_profundidade.png saida_dir [--camadas 5] [--feather 3] [--dilate 6]
                             [--cam-dist 1500] [--z-range 1400] [--metodo kmeans|quantil]

Entrada: o mapa de profundidade em tons de cinza. A polaridade e detectada (--perto auto): no teste de 25/10 o `images_depth_map`
do Magnific veio com PERTO = ESCURO, ao contrario do que a descricao da ferramenta diz; confira sempre com --perto. Saida: layer_00_longe.png ... layer_NN_perto.png (RGBA, mesmo tamanho da foto) + camadas.json
com Z sugerido, escala de compensacao e o deslocamento maximo de camera.

Como funciona (tecnica de "layered depth image" simplificada):
  1. divide a profundidade em N faixas (k-means 1D ou quantis); a camada 0 e a mais distante;
  2. cada camada tem a PROPRIA faixa com cor original; onde ficaria o que esta mais perto (o buraco), a cor e preenchida
     com o pixel valido mais proximo + leve desfoque, para nao aparecer vazio quando a camera anda;
  3. o alfa de cada camada cobre sua faixa e tudo que e mais perto (feather suave), a camada de tras nunca fica furada;
  4. camadas mais proximas sobrepoem as de tras: a camera revela apenas o que foi preenchido.
Dependencias: numpy, Pillow, scipy (sem OpenCV).
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi


def kmeans_1d(v, k, iters=40):
    qs = np.linspace(0.05, 0.95, k)
    c = np.quantile(v, qs)
    for _ in range(iters):
        idx = np.abs(v[:, None] - c[None, :]).argmin(1)
        nc = np.array([v[idx == j].mean() if np.any(idx == j) else c[j] for j in range(k)])
        if np.allclose(nc, c, atol=1e-4):
            break
        c = nc
    return np.sort(c)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("foto"); ap.add_argument("profundidade"); ap.add_argument("saida")
    ap.add_argument("--camadas", type=int, default=5)
    ap.add_argument("--feather", type=float, default=3.0, help="suavizacao da borda do alfa (px)")
    ap.add_argument("--dilate", type=int, default=6, help="px que o buraco cresce para esconder a franja da camada da frente")
    ap.add_argument("--cam-dist", type=float, default=1500.0, help="distancia da camera ate o Z=0 (unidades do EffectCraft)")
    ap.add_argument("--z-range", type=float, default=1400.0, help="distancia Z entre a camada mais perto e a mais longe")
    ap.add_argument("--metodo", choices=["kmeans", "quantil"], default="kmeans")
    ap.add_argument("--perto", choices=["auto", "claro", "escuro"], default="auto",
                    help="no mapa de profundidade, o PERTO e claro ou escuro? auto = o topo da imagem (ceu) costuma ser o mais longe")
    a = ap.parse_args()

    img = Image.open(a.foto).convert("RGB")
    W, H = img.size
    rgb = np.asarray(img).astype(np.float32)
    dimg = Image.open(a.profundidade)
    # o Magnific entrega o mapa em 16 bits (modo I;16): convert("L") estoura e vira quase tudo branco. Normalize pelo maximo.
    d = np.asarray(dimg).astype(np.float32)
    if d.ndim == 3:
        d = d[..., 0]
    d = d / max(float(d.max()), 1.0)
    d = np.asarray(Image.fromarray((d * 65535).astype(np.uint16)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 65535.0
    d = ndi.gaussian_filter(d, 1.5)                       # mapa de profundidade sai ruidoso nas bordas
    lo, hi = np.percentile(d, 1), np.percentile(d, 99)
    d = np.clip((d - lo) / max(hi - lo, 1e-6), 0, 1)      # perto = 1

    topo, base = float(d[: max(1, H // 12)].mean()), float(d[-max(1, H // 12):].mean())
    perto_claro = (a.perto == "claro") or (a.perto == "auto" and topo < base)
    if not perto_claro:
        d = 1.0 - d                                       # o Magnific/Depth Anything 3 entregou PERTO ESCURO no teste de 25/10
    print("mapa lido como perto=%s (topo=%.2f base=%.2f)" % ("claro" if perto_claro else "escuro", topo, base))

    n = max(2, a.camadas)
    if a.metodo == "kmeans":
        centros = kmeans_1d(d.ravel()[:: max(1, d.size // 200000)], n)
        cortes = (centros[:-1] + centros[1:]) / 2
    else:
        cortes = np.quantile(d, np.linspace(0, 1, n + 1)[1:-1])
    faixa = np.digitize(d, cortes)                        # 0 = mais longe ... n-1 = mais perto

    os.makedirs(a.saida, exist_ok=True)
    meta = {"foto": os.path.basename(a.foto), "largura": W, "altura": H, "camDist": a.cam_dist, "camadas": []}
    nomes = lambda i: "longe" if i == 0 else ("perto" if i == n - 1 else "meio%d" % i)

    for i in range(n):
        propria = faixa == i
        mais_perto = faixa > i
        buraco = ndi.binary_dilation(mais_perto, iterations=a.dilate) if a.dilate else mais_perto
        valido = ~buraco & (faixa <= i)
        if valido.sum() < 50:
            valido = ~buraco
        # preenche o buraco com o pixel valido mais proximo
        if buraco.any() and valido.any():
            _, (iy, ix) = ndi.distance_transform_edt(~valido, return_indices=True)
            cor = rgb[iy, ix]
            cor = np.where(buraco[..., None], cor, rgb)
            suave = np.stack([ndi.gaussian_filter(cor[..., c], 6) for c in range(3)], -1)
            cor = np.where(buraco[..., None], suave, cor)
        else:
            cor = rgb
        # alfa: faixa propria + tudo que e mais perto, com borda suave; a mais longe e opaca
        cobre = (faixa >= i)
        alfa = np.ones((H, W), np.float32) if i == 0 else ndi.gaussian_filter(cobre.astype(np.float32), a.feather)
        if i > 0:
            alfa = np.clip(alfa * 1.0, 0, 1)
        # onde ha conteudo mais perto, a camada continua opaca (esta escondida por quem esta na frente)
        out = np.dstack([np.clip(cor, 0, 255), alfa * 255]).astype(np.uint8)
        arq = "layer_%02d_%s.png" % (i, nomes(i))
        Image.fromarray(out, "RGBA").save(os.path.join(a.saida, arq))

        prof = float(d[propria].mean()) if propria.any() else float(i) / (n - 1)
        z = (1.0 - prof) * a.z_range                      # perto = Z 0, longe = Z grande
        escala = (a.cam_dist + z) / a.cam_dist * 100      # compensa a camada menor ao afastar
        meta["camadas"].append({"arquivo": arq, "profundidade": round(prof, 3), "z": round(z, 1),
                                "escalaPct": round(escala, 1), "pixels": int(propria.sum())})
        print(arq, "z=%.0f escala=%.0f%% pixels=%d" % (z, escala, propria.sum()))

    # deslocamento maximo da camera sem revelar a borda: a camada mais longe tem folga de escala
    maior = max(c["escalaPct"] for c in meta["camadas"]) / 100
    meta["dollyMaxPx"] = round(W * (maior - 1) / 2 * 0.8, 1)
    meta["dica"] = "camera x de -dolly/2 a +dolly/2, Point of Interest acompanhando, ease in-out; z da camera = -camDist"
    json.dump(meta, open(os.path.join(a.saida, "camadas.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("dolly maximo sugerido: %.0f px" % meta["dollyMaxPx"])


if __name__ == "__main__":
    sys.exit(main())
