# Gera os SVGs das 3 direções de logo do Bot Design (desenho à mão, sem IA).
# Uso: python branding/_build/gerar.py   (depois rode render.ps1 para os PNGs)
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'logo'))
FONT = "'Inter','Segoe UI','Helvetica Neue',Arial,sans-serif"

# Cada símbolo é desenhado numa caixa 64x64. fg = cor principal, ac = acento.
def sim_modulo(fg, ac):
    # 2x2 de módulos: 3 blocos sólidos + 1 "cursor" de acento (o agente trabalhando)
    return (f'<rect x="6" y="6" width="24" height="24" rx="5" fill="{fg}"/>'
            f'<rect x="34" y="6" width="24" height="24" rx="5" fill="{fg}"/>'
            f'<rect x="6" y="34" width="24" height="24" rx="5" fill="{fg}"/>'
            f'<circle cx="46" cy="46" r="12" fill="{ac}"/>')

def sim_monograma(fg, ac):
    # b + d com bojo compartilhado: duas hastes + cúpula com dois olhos = rosto de robô sem clichê.
    # ac=None -> olhos vazados (versão monocromática real, sem segunda cor)
    olhos = 'M19 46a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM35 46a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z'
    dome = 'M15 60V43a17 17 0 0 1 34 0v17z'
    out = (f'<rect x="4" y="4" width="11" height="56" rx="5.5" fill="{fg}"/>'
           f'<rect x="49" y="4" width="11" height="56" rx="5.5" fill="{fg}"/>')
    if ac is None:
        return out + f'<path d="{dome}{olhos}" fill-rule="evenodd" fill="{fg}"/>'
    return out + f'<path d="{dome}" fill="{fg}"/><path d="{olhos}" fill="{ac}"/>'

def sim_corte(fg, ac):
    # marcas de corte de gráfica (o "pronto pra imprimir/publicar") + ponto do agente
    w = 7
    return (f'<path d="M6 22V6h16M42 6h16v16M58 42v16H42M22 58H6V42" fill="none" stroke="{fg}" stroke-width="{w}" stroke-linecap="square"/>'
            f'<circle cx="32" cy="32" r="9" fill="{ac}"/>')

DIRECOES = {
    'a-modulo': dict(sim=sim_modulo, ink='#14110F', paper='#F4F1EA', ac='#FF5A1F', ac_dark='#FF6B33',
                     nome='Módulo'),
    'b-monograma': dict(sim=sim_monograma, ink='#10302A', paper='#F3F0E6', ac='#E8B341', ac_dark='#F2C14E',
                        nome='Monograma'),
    'c-corte': dict(sim=sim_corte, ink='#1A1D24', paper='#F5F6F8', ac='#2F5BFF', ac_dark='#5B7CFF',
                    nome='Corte'),
}

def svg(w, h, body, bg=None):
    b = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{b}{body}</svg>\n'

def logo(simbolo, fg):
    # símbolo 64 + respiro 18 + palavra
    txt = (f'<text x="84" y="44" font-family="{FONT}" font-size="34" font-weight="700" '
           f'letter-spacing="-1" fill="{fg}">bot<tspan font-weight="400">design</tspan></text>')
    return f'<g>{simbolo}</g>{txt}'

def app_icon(simbolo, bg):
    # ícone de app/launcher: símbolo em placa arredondada
    return f'<rect width="64" height="64" rx="14" fill="{bg}"/><g transform="translate(10 10) scale(0.6875)">{simbolo}</g>'

for slug, d in DIRECOES.items():
    pasta = os.path.join(ROOT, slug)
    os.makedirs(pasta, exist_ok=True)
    s = d['sim']
    variantes = {
        'simbolo-claro': svg(64, 64, s(d['ink'], d['ac'])),             # para fundo claro
        'simbolo-escuro': svg(64, 64, s(d['paper'], d['ac_dark'])),     # para fundo escuro
        'simbolo-mono-preto': svg(64, 64, s('#000', '#000')),
        'simbolo-mono-branco': svg(64, 64, s('#fff', '#fff')),
        'logo-claro': svg(300, 64, logo(s(d['ink'], d['ac']), d['ink'])),
        'logo-escuro': svg(300, 64, logo(s(d['paper'], d['ac_dark']), d['paper'])),
        'logo-mono-preto': svg(300, 64, logo(s('#000', '#000'), '#000')),
        'logo-mono-branco': svg(300, 64, logo(s('#fff', '#fff'), '#fff')),
        'app-icon': svg(64, 64, app_icon(s(d['paper'], d['ac_dark']), d['ink'])),
    }
    # mono do monograma/módulo: acento some se for igual ao fg -> usar recorte (olhos vazados)
    if slug == 'b-monograma':
        for cor, suf in (('#000', 'preto'), ('#fff', 'branco')):
            variantes[f'simbolo-mono-{suf}'] = svg(64, 64, s(cor, None))
            variantes[f'logo-mono-{suf}'] = svg(300, 64, logo(s(cor, None), cor))
    for nome, conteudo in variantes.items():
        with open(os.path.join(pasta, nome + '.svg'), 'w', encoding='utf-8') as f:
            f.write(conteudo)
    print('ok', slug)
