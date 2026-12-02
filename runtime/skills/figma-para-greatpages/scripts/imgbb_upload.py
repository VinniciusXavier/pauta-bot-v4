"""Sobe imagens para o imgbb e troca os placeholders COLE-O-LINK-IMGUR-* nos HTMLs.

Uso:
  python imgbb_upload.py PASTA_DAS_IMAGENS [--html ARQ.html ...]

- Chave da API (grátis em https://api.imgbb.com): variável de ambiente IMGBB_API_KEY
  (Windows: setx IMGBB_API_KEY "chave", depois reabrir o terminal/app) ou arquivo ~/.imgbb_api_key.
  A chave NUNCA vai dentro de skill, HTML ou repositório.
- Guarda o resultado em PASTA/imgbb-links.json (nome do arquivo -> link direto) e não sobe de novo
  o que já está lá. Rodar de novo é seguro.
- Com --html, troca COLE-O-LINK-IMGUR-NOME pelo link; NOME = nome do arquivo sem extensão,
  sem o prefixo "nl-", em maiúsculas (ex.: nl-marca-unimed.png -> COLE-O-LINK-IMGUR-MARCA-UNIMED).
  (O prefixo IMGUR foi mantido de propósito para não quebrar o build_gp.py.)
"""
import argparse, base64, json, os, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request

EXT = {'.jpg', '.jpeg', '.png', '.gif', '.webp'}


def api_key():
    k = os.environ.get('IMGBB_API_KEY')
    arq = pathlib.Path.home() / '.imgbb_api_key'
    if not k and arq.exists():
        k = arq.read_text().strip()
    if not k:
        sys.exit('Falta a chave do imgbb: defina IMGBB_API_KEY (setx IMGBB_API_KEY "chave") ou crie ~/.imgbb_api_key')
    return k


def enviar(key, caminho):
    dados = urllib.parse.urlencode({
        'key': key, 'name': caminho.stem,
        'image': base64.b64encode(caminho.read_bytes()).decode(),
    }).encode()
    for tentativa in range(3):
        try:
            with urllib.request.urlopen('https://api.imgbb.com/1/upload', dados, timeout=120) as r:
                d = json.load(r)
            if not d.get('success'):
                raise SystemExit(f'imgbb recusou {caminho.name}: {d}')
            return d['data']['url'], d['data'].get('delete_url')
        except urllib.error.HTTPError as e:
            if e.code == 429 and tentativa < 2:
                time.sleep(30); continue
            raise SystemExit(f'Erro {e.code} ao subir {caminho.name}: {e.read()[:200]!r}')


def placeholder(nome):
    return 'COLE-O-LINK-IMGUR-' + re.sub(r'^nl-', '', pathlib.Path(nome).stem).upper()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('pasta')
    ap.add_argument('--html', nargs='*', default=[])
    a = ap.parse_args()

    pasta = pathlib.Path(a.pasta)
    registro = pasta / 'imgbb-links.json'
    links = json.loads(registro.read_text()) if registro.exists() else {}
    novos = [p for p in sorted(pasta.iterdir()) if p.suffix.lower() in EXT and p.name not in links]
    if novos:
        key = api_key()
        for p in novos:
            link, apagar = enviar(key, p)
            links[p.name] = {'link': link, 'delete_url': apagar}
            registro.write_text(json.dumps(links, indent=2, ensure_ascii=False))
            print(f'ok  {p.name} -> {link}')
    print(f'{len(links)} imagens no registro ({len(novos)} novas).')

    for h in a.html:
        arq = pathlib.Path(h); txt = arq.read_text(encoding='utf-8'); n = 0
        for nome, info in links.items():
            ph = placeholder(nome)
            if ph in txt:
                txt = txt.replace(ph, info['link']); n += 1
        arq.write_text(txt, encoding='utf-8')
        sobra = sorted(set(re.findall(r'COLE-O-LINK-IMGUR-[\w-]+', txt)))
        print(f'{arq.name}: {n} trocados' + (f'; ainda faltam {sobra}' if sobra else ''))


if __name__ == '__main__':
    main()
