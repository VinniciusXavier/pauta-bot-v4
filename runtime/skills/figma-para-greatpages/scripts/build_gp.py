# Gera uma seção do Greatpages por arquivo a partir de src/gp-template.html (blocos <!--@@ nome -->).
# Uso: python build_gp.py  -> greatpages/01-xxx.html ... + _previa.html + _simulacao-greatpages.html
# Pastas esperadas ao lado deste script (ou copie-o para a raiz do projeto): src/, svg/, _imgur/map.json, _imgur/map_manual.json
import datetime, json, pathlib, re

base = pathlib.Path(__file__).parent
tpl = (base / 'src' / 'gp-template.html').read_text(encoding='utf-8')

# links do Imgur (fotos casadas por hash + logos casadas à mão); o que faltar vira placeholder
fotos = json.loads((base / '_imgur' / 'map.json').read_text())
links = {k: v for k, v in fotos.items() if 'marca' not in k}  # logos não casam por hash (fundo transparente)
links.update(json.loads((base / '_imgur' / 'map_manual.json').read_text()))

def img(nome):
    i = links.get(nome)
    if not i: return 'COLE-O-LINK-IMGUR-' + nome.rsplit('.', 1)[0].replace('nl-', '').upper()
    return f'https://i.imgur.com/{i}.{nome.rsplit(".", 1)[1]}'

def svg(nome):
    s = (base / 'svg' / f'{nome}.svg').read_text(encoding='utf-8')
    if not nome.startswith('marca-'): s = s.replace('fill="white"', 'fill="currentColor"')  # logos de clientes mantêm o branco
    if nome == 'nl-padrao-natlaser': s = s.replace('<svg ', '<svg preserveAspectRatio="xMinYMin slice" ', 1)
    return s

P = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"'
ICO = {
    'seta': f'<svg width="18" height="18" viewBox="0 0 24 24" {P} stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    'seta18': f'<svg width="18" height="18" viewBox="0 0 24 24" {P} stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    'seta20': f'<svg width="20" height="20" viewBox="0 0 24 24" {P} stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    'seta22': f'<svg width="22" height="22" viewBox="0 0 24 24" {P} stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    'seta-esq': f'<svg width="22" height="22" viewBox="0 0 24 24" {P} stroke-width="1.8"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    'seta-lista': f'<svg class="i-seta" viewBox="0 0 24 24" {P} stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    'mais': f'<svg class="i-mais" viewBox="0 0 24 24" {P} stroke-width="1.6"><path d="M12 5v14M5 12h14"/></svg>',
    'externo': f'<svg width="14" height="14" viewBox="0 0 24 24" {P} stroke-width="2.4"><path d="M7 17L17 7M8 7h9v9"/></svg>',
}

def num(x):
    return ('%.1f' % x).rstrip('0').rstrip('.')

def tokens(s):
    # {{u:N}} = N px do Figma escalado pela caixa (piso de 50% para não sumir em caixas pequenas)
    s = re.sub(r'\{\{u:([\d.]+)\}\}', lambda m: f'max(calc({m.group(1)}*var(--u)),{num(float(m.group(1)) * .5)}px)', s)
    # {{f:N:MIN}} = fonte N do Figma escalada, nunca menor que MIN px
    s = re.sub(r'\{\{f:([\d.]+):([\d.]+)\}\}', lambda m: f'max(calc({m.group(1)}*var(--u)),{m.group(2)}px)', s)
    s = re.sub(r'\{\{IMG:([^}]+)\}\}', lambda m: img(m.group(1)), s)
    s = re.sub(r'\{\{SVG:([^}]+)\}\}', lambda m: svg(m.group(1)), s)
    return re.sub(r'\{\{ICO:([^}]+)\}\}', lambda m: ICO[m.group(1)], s)

def css_box(s):
    # dentro do <style>: @media de largura -> @container (mede a caixa do Greatpages, não a tela)
    # vw fica vw de propósito: é usado só para o fundo vazar até a borda da tela
    def fix(m):
        return mobile_prop(m.group(0).replace('@media (max-width', '@container (max-width'))
    return re.sub(r'<style>.*?</style>', fix, s, flags=re.S)

def mobile_prop(css):
    # no mobile, cada px do Figma 390 vira N*var(--um): o bloco escala junto com a largura do celular
    abre = '@container (max-width:767px){'
    i = css.find(abre)
    while i != -1:
        ini = i + len(abre); prof = 1; j = ini
        while prof:
            prof += {'{': 1, '}': -1}.get(css[j], 0); j += 1
        miolo = re.sub(r'(-?\d+(?:\.\d+)?)px', lambda m: m.group(0) if abs(float(m.group(1))) < 2 else f'calc({m.group(1)}*var(--um))', css[ini:j - 1])
        # reserva (sem JS): vale pela largura do container; com JS (.nl-ok) quem manda é a classe .nl-m
        reserva = re.sub(r'\.nl-lp(?=[\s\[.])', '.nl-lp:not(.nl-ok)', miolo)
        classe = re.sub(r'\.nl-lp(?=[\s\[.])', '.nl-lp.nl-m', miolo)
        bloco = abre + reserva + '}\n/* mobile ligado pelo JS */\n' + classe
        css = css[:i] + bloco + css[j:]
        i = css.find(abre, i + len(bloco))
    return css

partes = re.split(r'<!--@@ ([\w-]+) -->\n', tpl)
blocos = dict(zip(partes[1::2], partes[2::2]))
base_html = blocos.pop('base')
out = base / 'greatpages'; out.mkdir(exist_ok=True)
nomes = {}  # opcional: {'01-hero': 'Hero', ...} para o comentário do topo de cada arquivo
previa = []
for chave, html in blocos.items():
    versao = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    cab = (f'<!-- LP · {nomes.get(chave, chave)} · versão {versao} · cole num elemento HTML do Greatpages.\n'
           '     Troque TODOS os HTMLs juntos: versões misturadas quebram (o CSS/JS base de um sobrescreve o outro). -->\n')
    final = cab + css_box(tokens(base_html + html)) + '\n<script>window.nlObserva&&nlObserva()</script>\n'
    (out / f'{chave}.html').write_text(final, encoding='utf-8')
    previa.append(final)
    print(chave, len(final.encode()) // 1024, 'KB', 'placeholders:', len(re.findall(r'COLE-O-LINK', final)))
doc = ('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
       '<title>Prévia Greatpages Natlaser</title><style>body{margin:0;background:#fff}.gp-box{width:100%}</style></head><body>\n'
       + '\n'.join(f'<div class="gp-box">{p}</div>' for p in previa) + '\n</body></html>')
(out / '_previa.html').write_text(doc, encoding='utf-8')
# simula o Greatpages: cada elemento numa caixa de 1200px centralizada, dentro de uma seção que corta o excesso
alturas = [600] * 20  # altura inicial na simulação; o JS (nlEstica) acerta sozinho
form_falso = ('<div class="gp-el" style="left:591px;top:267px;width:507px;height:317px"><form style="display:grid;gap:10px;font:14px Arial">'
              '<input placeholder="Nome" style="height:40px"><input placeholder="E-mail" style="height:40px"><input placeholder="Empresa" style="height:40px">'
              '<button style="height:44px;background:#ea5b18;color:#fff;border:0">Enviar</button></form></div>')
secoes = []
for i, p in enumerate(previa):
    extra = form_falso if 'data-nl="form"' in p and False else ''
    secoes.append(f'<div class="gp-sec" style="height:{alturas[i]}px"><div class="gp-box">'
                  f'<div class="gp-el" style="left:0;top:0;width:1200px;height:{alturas[i]}px">{p}</div>{extra}</div></div>')
gp = ('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      '<title>Simulação Greatpages</title><style>body{margin:0;background:#fff}.gp-sec{overflow:hidden;position:relative}'
      '.gp-box{width:1200px;height:100%;margin:0 auto;position:relative}.gp-el{position:absolute;overflow:hidden}</style></head><body>\n'
      + '\n'.join(secoes) + '\n</body></html>')
(out / '_simulacao-greatpages.html').write_text(gp, encoding='utf-8')
