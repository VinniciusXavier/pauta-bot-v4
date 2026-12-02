"""Extrai os quadros de um vídeo de referência e monta folhas de contato para o Claude olhar. Não usa API.
Uso: python3 quadros_referencia.py <video> <pasta_saida> [--fps 4] [--corte 0.30]
Gera em <pasta_saida>:
  estrutura-01.png, estrutura-02.png ...  quadros a 4 fps com o segundo de cada um (a estrutura do vídeo)
  troca-<segundo>.png                      15 fps em volta de cada troca de cena (como a transição acontece)
  resumo.json                              duração, tamanho, trocas de cena e cortes por minuto
Precisa de ffmpeg, ffprobe e Pillow."""
import json, os, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw


def roda(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def folha(itens, saida, colunas=8):
    """itens = [(rotulo, caminho)]. Monta uma imagem só, com o rótulo em cada quadro."""
    ims = [(r, Image.open(c)) for r, c in itens]
    w, h = ims[0][1].size
    col = min(colunas, len(ims)); lin = (len(ims) + col - 1) // col
    tela = Image.new("RGB", (col * w, lin * (h + 18)), "#111111")
    d = ImageDraw.Draw(tela)
    for i, (r, im) in enumerate(ims):
        x, y = (i % col) * w, (i // col) * (h + 18)
        tela.paste(im, (x, y + 18)); d.text((x + 4, y + 3), r, fill="#FFFFFF")
    tela.save(saida)


def extrai(video, pasta, fps, inicio=None, dur=None, largura=240):
    cmd = ["ffmpeg", "-loglevel", "error", "-y"]
    if inicio is not None:
        cmd += ["-ss", f"{max(0, inicio):.3f}", "-t", f"{dur:.3f}"]
    cmd += ["-i", video, "-vf", f"fps={fps},scale={largura}:-2", os.path.join(pasta, "q%05d.png")]
    roda(cmd)
    return sorted(os.path.join(pasta, f) for f in os.listdir(pasta) if f.endswith(".png"))


def main():
    a = sys.argv[1:]
    if len(a) < 2:
        sys.exit(__doc__)
    video, saida = a[0], a[1]
    fps = float(a[a.index("--fps") + 1]) if "--fps" in a else 4.0
    corte = float(a[a.index("--corte") + 1]) if "--corte" in a else 0.30
    os.makedirs(saida, exist_ok=True)

    info = json.loads(roda(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                            "stream=width,height:format=duration", "-of", "json", video]).stdout)
    dur = float(info["format"]["duration"]); st = info["streams"][0]

    # estrutura: 4 fps, 48 quadros por folha
    tmp = tempfile.mkdtemp()
    qs = extrai(video, tmp, fps)
    itens = [(f"{i / fps:.2f}s", q) for i, q in enumerate(qs)]
    for n in range(0, len(itens), 48):
        folha(itens[n:n + 48], os.path.join(saida, f"estrutura-{n // 48 + 1:02d}.png"))

    # trocas de cena: onde o quadro muda muito de um para o outro
    r = roda(["ffmpeg", "-i", video, "-vf", f"select='gt(scene,{corte})',showinfo", "-f", "null", "-"])
    trocas = sorted({round(float(t), 2) for t in re.findall(r"pts_time:([0-9.]+)", r.stderr)})
    for t in trocas[:40]:
        tp = tempfile.mkdtemp()
        q = extrai(video, tp, 15, inicio=t - 0.4, dur=0.8)
        if q:
            ini = max(0, t - 0.4)
            folha([(f"{ini + i / 15:.2f}s", c) for i, c in enumerate(q)], os.path.join(saida, f"troca-{t:07.2f}s.png"), colunas=6)

    resumo = {"video": os.path.basename(video), "duracao_s": round(dur, 2), "largura": st["width"], "altura": st["height"],
              "formato": "vertical" if st["height"] > st["width"] else "horizontal",
              "trocas_de_cena_s": trocas, "cortes_por_minuto": round(len(trocas) / dur * 60, 1) if dur else 0,
              "duracao_media_da_cena_s": round(dur / (len(trocas) + 1), 2)}
    json.dump(resumo, open(os.path.join(saida, "resumo.json"), "w"), ensure_ascii=False, indent=1)
    print(json.dumps(resumo, ensure_ascii=False))
    print("folhas em", saida)


if __name__ == "__main__":
    main()
