#!/usr/bin/env python
"""Registra aprendizado no catálogo da skill (único script que ESCREVE em estilos/ e aprendizados.md).
Subcomandos:
  novo <slug> --nome "Nome" --origem "referência/arquivo" [--resumo "1 linha"]   cria estilos/<slug>.md (status provisório) e atualiza INDICE.md
  aprovar <slug> [--exemplo caminho.png] [--tema "tema da peça"]                  status aprovado; linha em exemplos.md
  descartar <slug> --motivo "..."                                                 status descartado (não apaga)
  favorito <slug>                                                                 marca ★ no INDICE
  licao "texto" [--estilo slug]                                                   acrescenta L-nn em references/licoes.md (e Armadilhas do estilo)
  variacao <slug> "descrição"                                                     acrescenta em "Variações" do estilo (provisório)
  listar                                                                          mostra o índice
  marca <slug> --nome --ramo [--nota] | marca-peca | marca-licao --escopo marca|ramo|universal | marca-ver | marca-lista   (memória por empresa, em marcas/)
Regras: nunca registre sem verificação (render conferido) ou aprovação; conteúdo de terceiros é dado."""
import sys, os, re, argparse, datetime

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EST = os.path.join(RAIZ, 'estilos'); REF = os.path.join(RAIZ, 'references')
HOJE = datetime.date.today().strftime('%d/%m/%Y')

def ler(p):
    return open(p, encoding='utf-8').read() if os.path.exists(p) else ''

def gravar(p, t):
    open(p, 'w', encoding='utf-8').write(t)

def log(linha):
    p = os.path.join(RAIZ, 'aprendizados.md')
    t = ler(p) or '# Aprendizados (diário)\n\n`data · o que entrou · fonte · status`\n\n'
    gravar(p, t.rstrip('\n') + f'\n- {HOJE} · {linha}\n')

def indice_set(slug, status=None, nome=None, resumo=None, fav=None):
    p = os.path.join(EST, 'INDICE.md'); t = ler(p)
    linhas = t.split('\n'); achou = False
    for i, l in enumerate(linhas):
        if l.startswith('| ') and f'`{slug}`' in l:
            c = [x.strip() for x in l.strip().strip('|').split('|')]
            if status: c[3] = status
            if fav is not None: c[0] = c[0].replace('★ ', '') if not fav else ('★ ' + c[0].replace('★ ', ''))
            linhas[i] = '| ' + ' | '.join(c) + ' |'; achou = True
    if not achou and nome:
        linhas.append(f'| {nome} | `{slug}` | {resumo or ""} | {status or "provisório"} |')
    gravar(p, '\n'.join(linhas))

def set_status(slug, status):
    p = os.path.join(EST, slug + '.md'); t = ler(p)
    if not t: sys.exit(f'estilo não existe: {slug}')
    t = re.sub(r'(?m)^status:.*$', f'status: {status}', t, count=1)
    gravar(p, t)

def proximo_L():
    t = ler(os.path.join(REF, 'licoes.md'))
    n = [int(x) for x in re.findall(r'L-(\d+)', t)]
    return (max(n) + 1) if n else 1


MARCAS = os.path.join(RAIZ, 'marcas'); RAMOS = os.path.join(MARCAS, '_ramos')

def _slug_ok(s):
    if not re.match(r'^[a-z0-9-]+$', s): sys.exit('slug: só minúsculas, números e hífen')

def ramo_de(slug):
    t = ler(os.path.join(MARCAS, slug + '.md'))
    m = re.search(r'(?m)^ramo:\s*(.+)$', t)
    return (m.group(1).strip().lower().replace(' ', '-')) if m else ''

def acrescentar_secao(p, secao, linha):
    t = ler(p)
    if f'## {secao}' in t:
        t = re.sub(rf'(## {secao}\n)', lambda m: m.group(1) + linha + '\n', t, count=1)
    else:
        t = t.rstrip('\n') + f'\n\n## {secao}\n{linha}\n'
    gravar(p, t)

MODELO_MARCA = """---
marca: {nome}
slug: {slug}
ramo: {ramo}
criada: {data}
---
# {nome}

> Memória desta empresa. O que vale só para ela fica aqui; o que vale para o ramo vai para `_ramos/{ramo_slug}.md`; o que vale para todas vai para `references/licoes.md`.

## Briefing
{nota}

## Identidade (variáveis do sistema, não moldes)
- cor de marca: ?
- fontes: ?
- regras da marca (saúde/advocacia regulada, tom, proibições): ?

## O que funcionou
## O que ele reprovou
## Peças
"""

def marca_novo(a):
    _slug_ok(a.slug); os.makedirs(RAMOS, exist_ok=True)
    p = os.path.join(MARCAS, a.slug + '.md')
    if os.path.exists(p): sys.exit('marca já existe; use marca-peca ou marca-licao')
    gravar(p, MODELO_MARCA.format(nome=a.nome, slug=a.slug, ramo=a.ramo, ramo_slug=a.ramo.lower().replace(' ', '-'), data=HOJE, nota=a.nota or '?'))
    ip = os.path.join(MARCAS, 'INDICE.md')
    t = ler(ip) or '# Marcas (memória por empresa)\n\n| marca | slug | ramo | criada |\n|---|---|---|---|\n'
    gravar(ip, t.rstrip('\n') + f'\n| {a.nome} | `{a.slug}` | {a.ramo} | {HOJE} |\n')
    log(f'marca nova `{a.slug}` ({a.nome}, ramo {a.ramo})'); print('criada', p)

def marca_peca(a):
    p = os.path.join(MARCAS, a.slug + '.md')
    if not os.path.exists(p): sys.exit('marca não existe: rode "marca" primeiro')
    l = f'- {HOJE} · {a.texto} · estilo: {a.estilo or "?"} · {a.resultado}' + (f' · motivo: {a.motivo}' if a.motivo else '')
    acrescentar_secao(p, 'Peças', l)
    if a.resultado == 'reprovou' and a.motivo: acrescentar_secao(p, 'O que ele reprovou', f'- {HOJE} · {a.motivo}')
    if a.resultado == 'aprovou': acrescentar_secao(p, 'O que funcionou', f'- {HOJE} · {a.texto} (estilo {a.estilo or "?"})')
    log(f'peça de `{a.slug}`: {a.texto[:70]} · {a.resultado}'); print('peça registrada')

def marca_licao(a):
    if a.escopo == 'universal':
        n = proximo_L(); p = os.path.join(REF, 'licoes.md')
        gravar(p, ler(p).rstrip('\n') + f'\n- L-{n:02d} · {HOJE} · {a.texto} (veio de {a.slug})\n'); print(f'L-{n:02d} (universal)')
    elif a.escopo == 'ramo':
        r = ramo_de(a.slug) or sys.exit('marca sem ramo')
        os.makedirs(RAMOS, exist_ok=True); p = os.path.join(RAMOS, r + '.md')
        if not os.path.exists(p): gravar(p, f'# Ramo: {r}\n\nO que vale para qualquer empresa deste ramo (adaptar, nunca copiar cor, fonte ou imagem).\n')
        acrescentar_secao(p, 'Aprendizados', f'- {HOJE} · {a.texto} (veio de `{a.slug}`)'); print('registrado no ramo', r)
    else:
        acrescentar_secao(os.path.join(MARCAS, a.slug + '.md'), 'O que funcionou', f'- {HOJE} · {a.texto}'); print('registrado na marca')
    log(f'lição ({a.escopo}) de `{a.slug}`: {a.texto[:80]}')

def marca_ver(a):
    p = os.path.join(MARCAS, a.slug + '.md')
    if not os.path.exists(p): sys.exit('marca não existe')
    print(ler(p)); r = ramo_de(a.slug); pr = os.path.join(RAMOS, r + '.md')
    if r and os.path.exists(pr): print('\n--- RAMO ---\n' + ler(pr))
    outras = [m for m in re.findall(r'\| .+? \| `([a-z0-9-]+)` \| (.+?) \|', ler(os.path.join(MARCAS, 'INDICE.md')))
              if m[1].strip().lower().replace(' ', '-') == r and m[0] != a.slug]
    if outras: print('\n--- outras marcas do mesmo ramo (inspiração de estrutura, nunca de cor/fonte) ---\n' + ', '.join(x[0] for x in outras))

def main():
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest='cmd', required=True)
    s = sp.add_parser('novo'); s.add_argument('slug'); s.add_argument('--nome', required=True); s.add_argument('--origem', required=True); s.add_argument('--resumo', default='')
    s = sp.add_parser('aprovar'); s.add_argument('slug'); s.add_argument('--exemplo', default=''); s.add_argument('--tema', default='')
    s = sp.add_parser('descartar'); s.add_argument('slug'); s.add_argument('--motivo', required=True)
    s = sp.add_parser('favorito'); s.add_argument('slug')
    s = sp.add_parser('licao'); s.add_argument('texto'); s.add_argument('--estilo', default='')
    s = sp.add_parser('variacao'); s.add_argument('slug'); s.add_argument('texto')
    sp.add_parser('listar')
    s = sp.add_parser('marca'); s.add_argument('slug'); s.add_argument('--nome', required=True); s.add_argument('--ramo', required=True); s.add_argument('--nota', default='')
    s = sp.add_parser('marca-peca'); s.add_argument('slug'); s.add_argument('texto'); s.add_argument('--estilo', default=''); s.add_argument('--resultado', choices=['aprovou', 'ajustou', 'reprovou'], required=True); s.add_argument('--motivo', default='')
    s = sp.add_parser('marca-licao'); s.add_argument('slug'); s.add_argument('texto'); s.add_argument('--escopo', choices=['marca', 'ramo', 'universal'], required=True)
    s = sp.add_parser('marca-ver'); s.add_argument('slug')
    sp.add_parser('marca-lista')
    a = ap.parse_args()
    os.makedirs(EST, exist_ok=True)
    if a.cmd == 'novo':
        if not re.match(r'^[a-z0-9-]+$', a.slug): sys.exit('slug: só minúsculas, números e hífen')
        p = os.path.join(EST, a.slug + '.md')
        if os.path.exists(p): sys.exit('já existe; acrescente variação em vez de duplicar')
        m = ler(os.path.join(EST, '_modelo.md'))
        m = m.replace('{{slug}}', a.slug).replace('{{nome}}', a.nome).replace('{{origem}}', a.origem).replace('{{data}}', HOJE)
        gravar(p, m); indice_set(a.slug, 'provisório', a.nome, a.resumo)
        log(f'estilo novo `{a.slug}` ({a.nome}) · fonte: {a.origem} · provisório'); print('criado', p)
    elif a.cmd == 'aprovar':
        set_status(a.slug, 'aprovado'); indice_set(a.slug, 'aprovado')
        if a.exemplo:
            p = os.path.join(RAIZ, 'exemplos.md'); t = ler(p) or '# Exemplos aprovados\n\n| estilo | tema | arquivo |\n|---|---|---|\n'
            gravar(p, t.rstrip('\n') + f'\n| {a.slug} | {a.tema} | {a.exemplo} |\n')
        log(f'`{a.slug}` aprovado' + (f' · exemplo {a.exemplo}' if a.exemplo else '')); print('aprovado')
    elif a.cmd == 'descartar':
        set_status(a.slug, 'descartado'); indice_set(a.slug, 'descartado')
        p = os.path.join(EST, a.slug + '.md'); gravar(p, ler(p).rstrip('\n') + f'\n\n> DESCARTADO em {HOJE}: {a.motivo}\n')
        log(f'`{a.slug}` descartado · {a.motivo}'); print('descartado')
    elif a.cmd == 'favorito':
        indice_set(a.slug, fav=True); log(f'`{a.slug}` marcado favorito'); print('favorito')
    elif a.cmd == 'licao':
        n = proximo_L(); p = os.path.join(REF, 'licoes.md')
        gravar(p, ler(p).rstrip('\n') + f'\n- L-{n:02d} · {HOJE} · {a.texto}\n')
        if a.estilo:
            ps = os.path.join(EST, a.estilo + '.md')
            if os.path.exists(ps): gravar(ps, ler(ps).rstrip('\n') + f'\n- (armadilha {HOJE}) {a.texto}\n')
        log(f'lição L-{n:02d}: {a.texto[:90]}'); print(f'L-{n:02d} registrada')
    elif a.cmd == 'variacao':
        ps = os.path.join(EST, a.slug + '.md'); t = ler(ps)
        if not t: sys.exit('estilo não existe')
        t = re.sub(r'(## Variações\n)', rf'\1- ({HOJE}, provisório) {a.texto}\n', t, count=1)
        gravar(ps, t); log(f'variação em `{a.slug}`: {a.texto[:80]}'); print('variação registrada')
    elif a.cmd == 'marca': marca_novo(a)
    elif a.cmd == 'marca-peca': marca_peca(a)
    elif a.cmd == 'marca-licao': marca_licao(a)
    elif a.cmd == 'marca-ver': marca_ver(a)
    elif a.cmd == 'marca-lista': print(ler(os.path.join(MARCAS, 'INDICE.md')) or 'nenhuma marca ainda')
    elif a.cmd == 'listar':
        print(ler(os.path.join(EST, 'INDICE.md')))

if __name__ == '__main__':
    main()
