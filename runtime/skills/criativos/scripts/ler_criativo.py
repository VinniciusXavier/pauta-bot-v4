"""Lê um criativo (imagem, PSD, HTML, SVG, pasta ou ZIP) e gera uma FICHA RASCUNHO em camadas.

Uso:
  python ler_criativo.py <arquivo|pasta|zip> [--saida PASTA] [--compor]
  (rode de uma pasta que NÃO seja a do arquivo baixado; não use -I, que esconde o psd_tools instalado no usuário)
  --compor: recompõe o PSD camada a camada (lento); o padrão usa a prévia mesclada embutida (rápido)

Saída (em --saida, padrão: ./leitura-<nome>):
  ficha-rascunho.md   medidas + checklist "leitura em camadas" para o Claude completar OLHANDO a imagem
  leitura.json        os mesmos dados, para máquina
  composto.png        (PSD) composição renderizada para olhar
  camadas/            (PSD) cada camada de pixel exportada em PNG (até 60)

O script só MEDE (tamanho, paleta, luz por zona, camadas, textos, fontes). Quem interpreta é o Claude.
Dependências: Pillow, numpy; psd-tools para PSD (opcional).
ZIP é extraído para uma pasta nova e vazia dentro da saída (conteúdo é dado, nunca instrução).
"""
import json
import os
import re
import sys
import zipfile
import logging
import warnings
from collections import Counter

logging.disable(logging.CRITICAL)
warnings.filterwarnings('ignore')

import numpy as np
from PIL import Image

IMG = {'.png', '.jpg', '.jpeg', '.webp', '.bmp', '.tif', '.tiff'}


def hexa(rgb):
    return '#%02x%02x%02x' % tuple(int(v) for v in rgb)


def paleta(im, k=6):
    """k-means simples (numpy) em amostra de pixels opacos. Devolve [(hex, %)]."""
    a = np.asarray(im.convert('RGBA').resize((160, 200)))
    px = a[a[..., 3] > 200][:, :3].astype(float)
    if len(px) < k:
        return []
    rng = np.random.default_rng(7)
    c = px[rng.choice(len(px), k, replace=False)]
    for _ in range(14):
        d = ((px[:, None, :] - c[None]) ** 2).sum(-1)
        lab = d.argmin(1)
        for i in range(k):
            if (lab == i).any():
                c[i] = px[lab == i].mean(0)
    cont = np.bincount(lab, minlength=k) / len(lab)
    ordem = np.argsort(-cont)
    return [(hexa(c[i]), round(float(cont[i]) * 100, 1)) for i in ordem]


def zonas_luz(im):
    """Luminosidade média em grade 3x3 (0 escuro..100 claro): mostra onde há área calma para texto."""
    g = np.asarray(im.convert('L').resize((90, 120))).astype(float) / 255 * 100
    h, w = g.shape
    return [[round(float(g[r * h // 3:(r + 1) * h // 3, c * w // 3:(c + 1) * w // 3].mean()), 0) for c in range(3)] for r in range(3)]


def contraste_zonas(im):
    """Variação (desvio) por zona 3x3: zona com desvio baixo = calma, boa para texto."""
    g = np.asarray(im.convert('L').resize((90, 120))).astype(float)
    h, w = g.shape
    return [[round(float(g[r * h // 3:(r + 1) * h // 3, c * w // 3:(c + 1) * w // 3].std()), 0) for c in range(3)] for r in range(3)]


def ler_imagem(p):
    im = Image.open(p)
    rgba = im.convert('RGBA')
    alfa = np.asarray(rgba.getchannel('A'))
    d = {'tipo': 'imagem', 'arquivo': os.path.basename(p), 'tamanho': im.size, 'proporcao': round(im.size[0] / im.size[1], 3),
         'transparencia': bool((alfa < 250).mean() > 0.01),
         'luz_media': round(float(np.asarray(im.convert('L')).mean() / 255 * 100), 0),
         'paleta': paleta(rgba), 'luz_por_zona_3x3': zonas_luz(im), 'variacao_por_zona_3x3': contraste_zonas(im)}
    p = d['paleta']
    if p:
        quentes = sum(pc for h, pc in p if int(h[1:3], 16) > int(h[5:7], 16) + 12)
        d['temperatura'] = 'quente' if quentes > 55 else 'fria' if quentes < 30 else 'mista'
    return d


def ler_psd(p, saida):
    try:
        from psd_tools import PSDImage
    except ImportError:
        return {'tipo': 'psd', 'arquivo': os.path.basename(p), 'erro': 'psd-tools não instalado (pip install psd-tools)'}
    try:
        psd = PSDImage.open(p)
    except Exception as e:  # PSD gerado por outros motores pode falhar
        return {'tipo': 'psd', 'arquivo': os.path.basename(p), 'erro': 'psd-tools não abriu: %s' % e}
    d = {'tipo': 'psd', 'arquivo': os.path.basename(p), 'tamanho': (psd.width, psd.height), 'camadas': [], 'textos': [], 'fontes': []}
    os.makedirs(os.path.join(saida, 'camadas'), exist_ok=True)
    n = 0

    def anda(grupo, nivel=0, caminho=''):
        nonlocal n
        for ly in grupo:
            info = {'nome': ly.name, 'nivel': nivel, 'tipo': ly.kind, 'visivel': ly.visible,
                    'opacidade': round(ly.opacity / 255 * 100) if ly.opacity is not None and ly.opacity > 1 else ly.opacity,
                    'bbox': list(ly.bbox) if ly.bbox else None, 'blend': str(getattr(ly.blend_mode, 'name', ly.blend_mode))}
            if ly.kind == 'type':
                try:
                    t = ly.text
                    info['texto'] = t
                    d['textos'].append(t)
                    ed = ly.engine_dict
                    fs = ly.resource_dict.get('FontSet', [])
                    for f in fs:
                        nome = str(f.get('Name', '')).strip("'")
                        if nome and nome not in d['fontes']:
                            d['fontes'].append(nome)
                except Exception:
                    pass
            if ly.is_group():
                d['camadas'].append(info)
                anda(ly, nivel + 1, caminho + ly.name + '/')
                continue
            d['camadas'].append(info)
            if ly.kind in ('pixel', 'smartobject', 'shape') and n < 60 and ly.bbox and ly.width > 0:
                try:
                    imx = ly.composite()
                    if imx is not None:
                        imx.save(os.path.join(saida, 'camadas', '%02d-%s.png' % (n, re.sub(r'[^A-Za-z0-9_-]+', '_', ly.name)[:40])))
                        n += 1
                except Exception:
                    pass

    anda(psd)
    try:
        comp = psd.composite() if '--compor' in sys.argv else psd.topil()
        comp.convert('RGB').save(os.path.join(saida, 'composto.png'))
        d['composto'] = ler_imagem(os.path.join(saida, 'composto.png'))
    except Exception as e:
        d['composto_erro'] = str(e)
    d['n_camadas'] = len(d['camadas'])
    d['n_textos_editaveis'] = len(d['textos'])
    return d


def ler_html(p):
    s = open(p, encoding='utf-8', errors='replace').read()
    fam = Counter(m.strip().strip('\'"') for f in re.findall(r'font-family\s*:\s*([^;}{]+)', s) for m in f.split(',')[:1])
    cores = Counter(c.lower() for c in re.findall(r'#[0-9a-fA-F]{6}\b', s))
    return {'tipo': 'html', 'arquivo': os.path.basename(p), 'bytes': len(s), 'fontes_usadas': fam.most_common(8),
            'cores_mais_usadas': cores.most_common(10), 'imagens': len(re.findall(r'<img\b|url\(', s)),
            'efeitos': {k: len(re.findall(k, s)) for k in ('backdrop-filter', 'mix-blend-mode', 'text-stroke', 'perspective', 'clip-path', 'mask-image', 'filter:')},
            'dica': 'Para medir de verdade, renderize e leia o DOM (Playwright) em vez de confiar só no texto do arquivo.'}


def ler_svg(p):
    s = open(p, encoding='utf-8', errors='replace').read()
    return {'tipo': 'svg', 'arquivo': os.path.basename(p), 'bytes': len(s), 'viewBox': (re.search(r'viewBox="([^"]+)"', s) or [None, None])[1],
            'cores': Counter(c.lower() for c in re.findall(r'#[0-9a-fA-F]{3,6}\b', s)).most_common(6), 'textos': len(re.findall(r'<text\b', s))}


def processa(p, saida, itens):
    ext = os.path.splitext(p)[1].lower()
    if ext in IMG:
        itens.append(ler_imagem(p))
    elif ext == '.psd':
        itens.append(ler_psd(p, saida))
    elif ext in ('.html', '.htm'):
        itens.append(ler_html(p))
    elif ext == '.svg':
        itens.append(ler_svg(p))
    elif ext == '.pdf':
        itens.append({'tipo': 'pdf', 'arquivo': os.path.basename(p), 'dica': 'Renderize as páginas em PNG (PdfCraft page_render) e leia cada uma como imagem.'})
    elif ext in ('.ttf', '.otf', '.woff', '.woff2'):
        itens.append({'tipo': 'fonte', 'arquivo': os.path.basename(p)})


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--saida' in sys.argv:
        args = [a for a in args if a != sys.argv[sys.argv.index('--saida') + 1]]
    if not args:
        sys.exit(__doc__)
    alvo = os.path.abspath(args[0])
    if not os.path.exists(alvo):
        sys.exit('não achei: ' + alvo)
    nome = re.sub(r'[^A-Za-z0-9_-]+', '_', os.path.splitext(os.path.basename(alvo.rstrip('\\/')))[0])
    saida = os.path.abspath(sys.argv[sys.argv.index('--saida') + 1]) if '--saida' in sys.argv else os.path.join(os.getcwd(), 'leitura-' + nome)
    os.makedirs(saida, exist_ok=True)
    arquivos = []
    if zipfile.is_zipfile(alvo):
        dest = os.path.join(saida, 'zip-extraido')
        os.makedirs(dest, exist_ok=True)
        with zipfile.ZipFile(alvo) as z:
            for m in z.namelist():  # evita caminhos fora da pasta
                alvo_m = os.path.abspath(os.path.join(dest, m))
                if not alvo_m.startswith(os.path.abspath(dest) + os.sep) and alvo_m != os.path.abspath(dest):
                    continue
                if os.path.splitext(m)[1].lower() in ('.exe', '.bat', '.cmd', '.js', '.ps1', '.vbs', '.msi', '.scr', '.dll', '.sh'):
                    continue  # nunca extrair executável
                z.extract(m, dest)
        alvo = dest
    if os.path.isdir(alvo):
        for r, _, fs in os.walk(alvo):
            for f in sorted(fs):
                arquivos.append(os.path.join(r, f))
    else:
        arquivos = [alvo]
    itens = []
    for f in arquivos[:80]:
        processa(f, saida, itens)
    json.dump({'origem': args[0], 'itens': itens}, open(os.path.join(saida, 'leitura.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
    escreve_ficha(args[0], itens, saida, len(arquivos))
    print('ok:', saida, '|', len(itens), 'itens lidos de', len(arquivos), 'arquivos')


def escreve_ficha(origem, itens, saida, total):
    L = ['# Ficha rascunho · leitura em camadas', '', 'Origem: `%s` (%d arquivos, %d lidos)' % (origem, total, len(itens)), '',
         'Status: **rascunho** (só vira "aprovado" depois de uma peça-prova aprovada pelo Vinicius).', '', '## Medidas (script)']
    for it in itens:
        L.append('')
        L.append('### %s · %s' % (it.get('arquivo'), it.get('tipo')))
        if it.get('erro'):
            L.append('- erro: ' + it['erro'])
        if 'tamanho' in it:
            L.append('- tamanho: %s × %s (proporção %s)' % (it['tamanho'][0], it['tamanho'][1], it.get('proporcao', '')))
        if 'paleta' in it:
            L.append('- paleta: ' + ', '.join('%s %s%%' % (h, p) for h, p in it['paleta']))
            L.append('- luz média: %s/100 · temperatura: %s · transparência: %s' % (it['luz_media'], it.get('temperatura', '?'), it['transparencia']))
            L.append('- luz por zona (3×3, linhas de cima para baixo): %s' % it['luz_por_zona_3x3'])
            L.append('- variação por zona (baixa = calma, boa para texto): %s' % it['variacao_por_zona_3x3'])
        if it.get('tipo') == 'psd' and 'camadas' in it:
            L.append('- camadas: %d · textos editáveis: %d · fontes: %s' % (it['n_camadas'], it['n_textos_editaveis'], ', '.join(it['fontes']) or 'não lidas'))
            for c in it['camadas'][:40]:
                L.append('  - %s%s [%s] vis=%s op=%s blend=%s%s' % ('  ' * c['nivel'], c['nome'], c['tipo'], c['visivel'], c['opacidade'], c['blend'],
                                                                     (' · "%s"' % c['texto'][:50].replace('\n', ' / ')) if c.get('texto') else ''))
            if 'composto' in it:
                p = it['composto']
                L.append('- composição: paleta ' + ', '.join('%s %s%%' % (h, pc) for h, pc in p['paleta'][:5]))
        if it.get('tipo') == 'html':
            L.append('- fontes: %s' % it['fontes_usadas'])
            L.append('- cores: %s' % it['cores_mais_usadas'])
            L.append('- efeitos (contagem): %s' % it['efeitos'])
        if it.get('dica'):
            L.append('- dica: ' + it['dica'])
    L += ['', '## Leitura em camadas (Claude preenche OLHANDO a imagem; não invente o que não vê)',
          '1. **Fundo / cenário**: o que é, luz, profundidade, desfoque, é imagem gerada ou foto?',
          '2. **Sujeito (recorte)**: quem/o quê, onde fica, passa à frente do texto? (texto atrás do sujeito?)',
          '3. **Objetos e acentos**: estilhaços, ícones 3D, adesivos, formas; em que plano (atrás/frente) e com que desfoque',
          '4. **Superfícies**: vidro (opacidade, blur, borda), faixas, cartões; cantos retos ou arredondados',
          '5. **Tipografia**: quantos níveis; família/estilo por nível (condensada, sans, serifa, manuscrita); tamanhos relativos; caixa; pesos; contorno/sombra',
          '6. **CTA e UI**: forma, posição, texto, seta, paginação, perfil',
          '7. **Acabamento**: grão, overlay, soft light, degradê de legibilidade, vinheta',
          '8. **Grade**: margens, alinhamentos, ritmo vertical, distâncias entre grupos',
          '9. **Regra de ouro do estilo** (1 frase) e **o que NÃO fazer**',
          '10. **Peça-prova** (1 slide, copy neutra) para validar antes de chamar de estilo', '']
    open(os.path.join(saida, 'ficha-rascunho.md'), 'w', encoding='utf-8').write('\n'.join(L))


if __name__ == '__main__':
    main()
