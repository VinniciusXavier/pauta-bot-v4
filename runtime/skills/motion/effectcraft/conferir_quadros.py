#!/usr/bin/env python3
"""Monta a folha de contato por cena e o checklist de conferência visual (motion-effectcraft).

Uso:
  python3 conferir_quadros.py <mapa_de_efeitos.json> <pasta_de_quadros> [--saida pasta] [--colunas 5]

Os quadros-chave de cada cena ficam na pasta com o número da cena no nome (cena_03_a.png, c03-1.png)
ou em subpastas numeradas (03/). O script NÃO verifica movimento: ele só junta os quadros de cada cena,
escreve o efeito esperado no topo e gera o checklist. Quem confere é uma pessoa, olhando.
Recusa rodar se o mapa mudou depois do `checar` (sem .mapa_ok ou com hash diferente).
Precisa de Pillow.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mapa_efeitos import carregar_catalogo, hash_mapa

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    sys.exit("precisa de Pillow (pip install pillow)")

EXT = (".png", ".jpg", ".jpeg", ".webp")
PADRAO = re.compile(r"(?:cena|scene|c)[ _-]?0*(\d+)", re.I)


def fonte(tam):
    for p in ("/System/Library/Fonts/Helvetica.ttc", "/System/Library/Fonts/Supplemental/Arial.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, tam)
    return ImageFont.load_default()


def quadros_por_cena(pasta):
    achados = {}
    for raiz, _, arqs in os.walk(pasta):
        for a in sorted(arqs):
            if not a.lower().endswith(EXT):
                continue
            rel = os.path.relpath(os.path.join(raiz, a), pasta)
            m = PADRAO.search(rel) or re.match(r"0*(\d+)[/\\]", rel)
            if m:
                achados.setdefault(int(m.group(1)), []).append(os.path.join(raiz, a))
    return achados


def quebra(txt, fnt, largura, draw):
    linhas, atual = [], ""
    for p in str(txt).split():
        t = (atual + " " + p).strip()
        if draw.textlength(t, font=fnt) <= largura:
            atual = t
        else:
            linhas.append(atual)
            atual = p
    return linhas + ([atual] if atual else [])


def folha(cena, ef, quadros, caminho, colunas):
    W = 360
    ims = []
    for q in quadros:
        im = Image.open(q).convert("RGB")
        im = im.resize((W, int(im.height * W / im.width)))
        ims.append((os.path.basename(q), im))
    h = max(i.height for _, i in ims) if ims else 200
    col = min(colunas, max(1, len(ims)))
    lin = max(1, (len(ims) + col - 1) // col)
    f1, f2 = fonte(22), fonte(16)
    tmp = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    texto = [f"CENA {cena['cena']}  |  EFEITO ESPERADO: {cena['efeito_id']}  ({ef['nome']})",
             f"Entrada: {cena['entrada']}", f"Durante: {cena['durante']}", f"Saída/costura: {cena['saida_costura']}",
             f"SFX: {cena.get('sfx') or '-'}"]
    larg = W * col
    linhas = []
    for k, t in enumerate(texto):
        linhas += quebra(t, f1 if k == 0 else f2, larg - 24, tmp)
    topo = 20 + 26 * (1 if linhas else 0) + 21 * max(0, len(linhas) - 1) + 14
    S = Image.new("RGB", (larg, topo + (h + 24) * lin), (18, 18, 20))
    d = ImageDraw.Draw(S)
    y = 12
    for k, t in enumerate(linhas):
        d.text((12, y), t, fill=(255, 214, 10) if k == 0 else (235, 235, 235), font=f1 if k == 0 else f2)
        y += 26 if k == 0 else 21
    for i, (nome, im) in enumerate(ims):
        x, yy = (i % col) * W, topo + (i // col) * (h + 24)
        S.paste(im, (x, yy + 24))
        d.text((x + 6, yy + 4), nome, fill=(160, 200, 255), font=f2)
    S.save(caminho, quality=88)


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    mapa_path, pasta = sys.argv[1], sys.argv[2]
    saida = sys.argv[sys.argv.index("--saida") + 1] if "--saida" in sys.argv else os.path.join(pasta, "conferencia")
    colunas = int(sys.argv[sys.argv.index("--colunas") + 1]) if "--colunas" in sys.argv else 5
    mapa = json.load(open(mapa_path, encoding="utf-8"))
    selo = os.path.join(os.path.dirname(os.path.abspath(mapa_path)), ".mapa_ok")
    if not os.path.exists(selo) or open(selo).read().strip() != hash_mapa(mapa):
        sys.exit("RECUSADO: o mapa não passou no `mapa_efeitos.py checar` ou mudou depois dele. Rode o checar de novo.")
    cat = carregar_catalogo()
    por_cena = quadros_por_cena(pasta)
    os.makedirs(saida, exist_ok=True)
    check, faltam = ["# Checklist de conferência visual", "",
                     "Marque só depois de OLHAR a folha da cena. O script não verifica movimento.", ""], []
    for c in mapa["cenas"]:
        n = c["cena"]
        ef = cat[c["efeito_id"]]
        qs = por_cena.get(n, [])
        check += [f"## Cena {n}: {c['efeito_id']} ({ef['nome']})", f"Fala: {c['fala']}", ""]
        if qs:
            arq = os.path.join(saida, f"folha_cena_{n:02d}.jpg")
            folha(c, ef, qs, arq, colunas)
            check.append(f"Folha: {arq} ({len(qs)} quadros)")
        else:
            faltam.append(n)
            check.append("SEM QUADROS: gere os quadros-chave desta cena (folha.py) antes de entregar.")
        check += [
            f"- [ ] O efeito '{c['efeito_id']}' aparece de fato nos quadros (e não um cartão, pílula ou carimbo no lugar).",
            f"- [ ] A entrada bate com o mapa: {c['entrada']}",
            f"- [ ] A costura para a próxima cena bate com o mapa: {c['saida_costura']}",
            "- [ ] Texto legível, dentro da zona segura, sem sobreposição.",
            "- [ ] Não repete o efeito da cena vizinha nem a abertura do Reel anterior.", ""]
    cl = os.path.join(saida, "checklist_conferencia.md")
    open(cl, "w", encoding="utf-8").write("\n".join(check))
    print(f"folhas e checklist em {saida}")
    if faltam:
        print(f"ATENÇÃO: cenas sem quadros: {faltam}. Não diga que está pronto.")
        sys.exit(1)
    print("Agora OLHE cada folha e marque o checklist. Pronto só depois disso.")


if __name__ == "__main__":
    main()
