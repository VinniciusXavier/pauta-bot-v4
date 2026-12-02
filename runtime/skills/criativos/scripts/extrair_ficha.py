"""Ficha técnica de uma referência (mesmo método do estudo-psd do Pauta).

Uso: python extrair_ficha.py <arquivo> <pasta_saida>
Gera <pasta_saida>/peca.png (miniatura, lado maior 1600) e <pasta_saida>/ficha.json com:
dimensões, paleta dominante e, quando houver, camadas, textos, fontes, tamanhos e cores.
- PSD/PSB: psd_tools (camadas completas).
- TIF salvo pelo Photoshop com camadas: textos e fontes lidos do bloco de camadas + imagem composta.
- PNG/JPG/WEBP: só imagem e paleta.
Não altera o arquivo original.
"""
import collections, json, os, re, struct, sys

from PIL import Image

Image.MAX_IMAGE_PIXELS = None
MAX = 1600


def paleta(img):
    p = img.convert("RGB").resize((96, 96)).quantize(8).convert("RGB")
    return ["#%02x%02x%02x" % c for c, _ in collections.Counter(list(p.getdata())).most_common(8)]


def recortar(img):
    """Tira a área vazia (branca) da prancheta: sobra só onde há peça."""
    from PIL import ImageChops

    rgb = img.convert("RGB")
    fundo = Image.new("RGB", rgb.size, rgb.getpixel((0, 0)))
    caixa = ImageChops.difference(rgb, fundo).convert("L").point(lambda v: 255 if v > 18 else 0).getbbox()
    return rgb.crop(caixa) if caixa and (caixa[2] - caixa[0]) * (caixa[3] - caixa[1]) < 0.9 * rgb.width * rgb.height else rgb


def salvar(img, saida):
    img = recortar(img)
    img.thumbnail((MAX, MAX))
    img.save(os.path.join(saida, "peca.png"))
    return img


def camadas_psd(layer, nivel=0, out=None, lim=300):
    out = [] if out is None else out
    for l in layer:
        if len(out) >= lim:
            break
        d = {"nome": l.name, "tipo": l.kind, "visivel": l.is_visible(), "caixa": list(l.bbox), "nivel": nivel}
        if l.kind == "type":
            try:
                d["texto"] = l.text[:300]
                st = l.engine_dict["StyleRun"]["RunArray"][0]["StyleSheet"]["StyleSheetData"]
                fs = l.resource_dict["FontSet"]
                d["fonte"] = str(fs[st.get("Font", 0)]["Name"]).strip("'")
                d["tamanho"] = round(float(st.get("FontSize", 0)), 1)
                fc = st.get("FillColor", {}).get("Values")
                if fc and len(fc) >= 4:
                    d["cor"] = "#%02x%02x%02x" % tuple(int(max(0, min(1, x)) * 255) for x in fc[1:4])
            except Exception:
                pass
        if l.blend_mode and str(l.blend_mode) != "BlendMode.NORMAL":
            d["blend"] = str(l.blend_mode).split(".")[-1]
        out.append(d)
        if l.is_group():
            camadas_psd(l, nivel + 1, out, lim)
    return out


def textos_do_bloco(d):
    """Textos, fontes e nomes de camada dentro do bloco de camadas do Photoshop (TIF com camadas)."""
    nomes = []
    for m in re.finditer(rb"inul|luni", d):
        le = m.group() == b"inul"
        i = m.end()
        try:
            n = struct.unpack("<I" if le else ">I", d[i + 4:i + 8])[0]
            if 0 < n < 200:
                nomes.append(d[i + 8:i + 8 + 2 * n].decode("utf-16-le" if le else "utf-16-be", errors="replace"))
        except Exception:
            pass
    textos = []
    for t in re.findall(rb"/Text \(\xfe\xff((?:[^\\)]|\\.)*?)\)", d):
        s = t.replace(b"\\(", b"(").replace(b"\\)", b")").replace(b"\\\\", b"\\")
        s = s.decode("utf-16-be", errors="replace").replace("\r", " / ").strip(" /")
        if s and s not in textos:
            textos.append(s[:400])
    fontes = collections.Counter(
        f.decode("utf-16-be", errors="replace")
        for f in re.findall(rb"/Name \(\xfe\xff(.*?)\)", d)
    )
    fontes = [f for f, _ in fontes.most_common() if not re.match(r"(Adobe|Photoshop|RGB|Myriad)", f)]
    tamanhos = sorted({round(float(x), 1) for x in re.findall(rb"/FontSize ([\d.]+)", d)}, reverse=True)[:12]
    return {"camadas_nomes": nomes[:200], "textos": textos[:80], "fontes": fontes[:12], "tamanhos_fonte": tamanhos}


def main():
    arq, saida = sys.argv[1], sys.argv[2]
    os.makedirs(saida, exist_ok=True)
    ext = os.path.splitext(arq)[1].lower()
    ficha = {"arquivo": os.path.basename(arq), "tipo": ext.strip(".")}
    if ext in (".psd", ".psb"):
        from psd_tools import PSDImage

        psd = PSDImage.open(arq)
        ficha.update({"w": psd.width, "h": psd.height})
        img = psd.composite()
        ficha["camadas"] = camadas_psd(psd)
        fontes = collections.Counter(c["fonte"] for c in ficha["camadas"] if c.get("fonte"))
        ficha["fontes"] = [f for f, _ in fontes.most_common(12)]
        ficha["textos"] = [c["texto"] for c in ficha["camadas"] if c.get("texto")][:80]
    else:
        img = Image.open(arq)
        ficha.update({"w": img.width, "h": img.height})
        bloco = getattr(img, "tag_v2", {}).get(37724) if ext in (".tif", ".tiff") else None
        if bloco:
            ficha.update(textos_do_bloco(bloco))
    if img is None:
        raise SystemExit("Não consegui gerar a imagem do arquivo.")
    mini = salvar(img, saida)
    ficha["paleta"] = paleta(mini)
    ficha["miniatura"] = f"{mini.width}x{mini.height}"
    json.dump(ficha, open(os.path.join(saida, "ficha.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({"ok": True, "w": ficha["w"], "h": ficha["h"]}))


if __name__ == "__main__":
    main()
