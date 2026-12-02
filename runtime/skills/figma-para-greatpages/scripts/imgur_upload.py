"""Sobe imagens para o Imgur e troca os placeholders COLE-O-LINK-IMGUR-* nos HTMLs.

Uso:
  python imgur_upload.py PASTA_DAS_IMAGENS [--html ARQ.html ...] [--album NOME]

- Precisa de um Client ID do Imgur (grátis): https://api.imgur.com/oauth2/addclient
  (tipo "Anonymous usage without user authorization"). Guarde em uma das opções:
    variável de ambiente IMGUR_CLIENT_ID, ou arquivo ~/.imgur_client_id (só o ID).
- Guarda o resultado em PASTA/imgur-links.json (nome do arquivo -> link direto) e não sobe de novo
  o que já está lá. Rodar de novo é seguro.
- Com --html, troca src="COLE-O-LINK-IMGUR-NOME" pelo link; NOME = nome do arquivo sem extensão,
  sem o prefixo "nl-", em maiúsculas (ex.: nl-marca-unimed.png -> COLE-O-LINK-IMGUR-MARCA-UNIMED).
"""
import argparse, base64, json, os, pathlib, re, sys, time, urllib.parse, urllib.request

EXT = {'.jpg', '.jpeg', '.png', '.gif', '.webp'}


def client_id():
    cid = os.environ.get('IMGUR_CLIENT_ID')
    arq = pathlib.Path.home() / '.imgur_client_id'
    if not cid and arq.exists():
        cid = arq.read_text().strip()
    if not cid:
        sys.exit('Falta o Client ID do Imgur: defina IMGUR_CLIENT_ID ou crie ~/.imgur_client_id')
    return cid


def enviar(cid, caminho, titulo):
    dados = urllib.parse.urlencode({
        'image': base64.b64encode(caminho.read_bytes()).decode(),
        'type': 'base64', 'name': caminho.name, 'title': titulo,
    }).encode()
    req = urllib.request.Request('https://api.imgur.com/3/image', data=dados,
                                 headers={'Authorization': f'Client-ID {cid}'})
    for tentativa in range(3):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                d = json.load(r)['data']
                return d['link'], d.get('deletehash')
        except urllib.error.HTTPError as e:
            if e.code == 429 and tentativa < 2:  # limite de taxa: espera e tenta de novo
                time.sleep(30); continue
            raise SystemExit(f'Erro {e.code} ao subir {caminho.name}: {e.read()[:200]!r}')


def placeholder(nome):
    return 'COLE-O-LINK-IMGUR-' + re.sub(r'^nl-', '', pathlib.Path(nome).stem).upper()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('pasta')
    ap.add_argument('--html', nargs='*', default=[])
    ap.add_argument('--album', default='', help='título usado nas imagens (organização)')
    a = ap.parse_args()

    pasta = pathlib.Path(a.pasta)
    registro = pasta / 'imgur-links.json'
    links = json.loads(registro.read_text()) if registro.exists() else {}
    novos = [p for p in sorted(pasta.iterdir()) if p.suffix.lower() in EXT and p.name not in links]
    if novos:
        cid = client_id()
        for p in novos:
            link, apagar = enviar(cid, p, a.album or p.stem)
            links[p.name] = {'link': link, 'deletehash': apagar}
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
