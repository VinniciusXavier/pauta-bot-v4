"""Transforma estudo(s) de criativo em uma skill de MODELO: ~/.claude/skills/criativos-<slug>/.

Uso:
  python criar_modelo.py <slug> --nome "Virtual Space Telecom" --tipo cliente \
      --estudos estudo1.json [estudo2.json ...] \
      [--logo-escuro logo_para_fundo_escuro.png] [--logo-claro logo_para_fundo_claro.png] \
      [--segmento "..."] [--publico "..."] [--tom "..."] [--regra "regra só deste modelo" ...] [--resumo "1 linha"]

  python criar_modelo.py <slug> --so-indice --nome "..." --tipo perfil --resumo "1 linha"   (skill escrita à mão)

Cada estudo é o JSON do formato do criativos-estudo (conceito, composicao, tipografia, paleta, tecnicas, oferta, copy,
fotografia, funciona, enfraquece, nota, receita, adotar, evitar, tags, fontes_do_arquivo, textos_do_arquivo).
Gera SKILL.md, copia os estudos para estudos/ e as logos para assets/, e atualiza criativos/modelos/INDICE.md.
Rodar de novo com o mesmo slug ATUALIZA o modelo (mantém a seção "Regras aprendidas" já escrita).
"""
import argparse, datetime, json, os, re, shutil, sys

SKILLS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
INDICE = os.path.join(SKILLS, 'criativos', 'modelos', 'INDICE.md')
MARCA_REGRAS = '## Regras aprendidas (só deste modelo)'


def uniq(xs, n=None):
    out = []
    for x in xs:
        x = str(x).strip()
        if x and x.lower() not in {o.lower() for o in out}:
            out.append(x)
    return out[:n] if n else out


def ler_estudos(caminhos):
    est = []
    for c in caminhos:
        j = json.load(open(c, encoding='utf-8'))
        est.append(j.get('analise', j))
    return est


def indice_set(slug, nome, tipo, resumo):
    os.makedirs(os.path.dirname(INDICE), exist_ok=True)
    cab = ('# Modelos de criativo (skills criativos-*)\n\n'
           'Cada modelo é uma skill própria (`/criativos-<slug>`) com identidade, receita e regras SÓ daquele cliente ou perfil.\n'
           'Use para criar peça do próprio cliente ou "no modelo de X" para outro cliente (aí só a ESTRUTURA viaja).\n'
           'Novo modelo nasce do `/criativos-estudo` ao finalizar ("aprendi", "finaliza o estudo").\n\n'
           '| Modelo | Skill | Tipo | Em uma linha | Atualizado |\n|---|---|---|---|---|\n')
    linhas = []
    if os.path.exists(INDICE):
        linhas = [l for l in open(INDICE, encoding='utf-8').read().splitlines() if l.startswith('| ') and not l.startswith('| Modelo') and '`criativos-' in l]
    linhas = [l for l in linhas if f'`criativos-{slug}`' not in l]
    hoje = datetime.date.today().strftime('%d/%m/%Y')
    linhas.append(f'| {nome} | `criativos-{slug}` | {tipo} | {resumo} | {hoje} |')
    open(INDICE, 'w', encoding='utf-8').write(cab + '\n'.join(sorted(linhas)) + '\n')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('slug')
    ap.add_argument('--nome', required=True)
    ap.add_argument('--tipo', default='cliente', choices=['cliente', 'perfil', 'estilo'])
    ap.add_argument('--estudos', nargs='*', default=[])
    ap.add_argument('--logo-escuro')
    ap.add_argument('--logo-claro')
    ap.add_argument('--segmento', default='')
    ap.add_argument('--publico', default='')
    ap.add_argument('--tom', default='')
    ap.add_argument('--regra', action='append', default=[])
    ap.add_argument('--resumo', default='')
    ap.add_argument('--so-indice', action='store_true')
    a = ap.parse_args()

    slug = re.sub(r'[^a-z0-9-]', '', a.slug.lower())
    if not slug:
        sys.exit('slug inválido')
    if a.so_indice:
        indice_set(slug, a.nome, a.tipo, a.resumo or '-')
        print(json.dumps({'ok': True, 'indice': INDICE}))
        return
    if not a.estudos:
        sys.exit('passe --estudos (ou --so-indice)')

    dest = os.path.join(SKILLS, f'criativos-{slug}')
    os.makedirs(os.path.join(dest, 'estudos'), exist_ok=True)
    os.makedirs(os.path.join(dest, 'assets'), exist_ok=True)
    est = ler_estudos(a.estudos)
    for c in a.estudos:
        shutil.copy(c, os.path.join(dest, 'estudos', os.path.basename(c)))
    principal = max(est, key=lambda e: len(json.dumps(e, ensure_ascii=False)))

    logos = []
    for papel, origem in (('fundo-escuro', a.logo_escuro), ('fundo-claro', a.logo_claro)):
        if origem and os.path.exists(origem):
            nome = f'logo-{papel}{os.path.splitext(origem)[1].lower()}'
            shutil.copy(origem, os.path.join(dest, 'assets', nome))
            logos.append(f'- Para {papel.replace("-", " ")}: `assets/{nome}` (arquivo original do cliente; nunca redesenhar nem trocar por texto)')

    # Regras já aprendidas são mantidas ao atualizar o modelo
    antigas = ''
    skill_md = os.path.join(dest, 'SKILL.md')
    if os.path.exists(skill_md):
        m = re.search(re.escape(MARCA_REGRAS) + r'\n([\s\S]*?)(?=\n## |\Z)', open(skill_md, encoding='utf-8').read())
        antigas = m.group(1).strip() if m else ''
    regras = antigas.splitlines() if antigas else []
    hoje = datetime.date.today().strftime('%d/%m/%Y')
    regras += [f'- {hoje} · {r}' for r in a.regra if r.strip() and r.strip() not in antigas]

    pal_all = []
    seen_hex = set()
    for e in est:
        for p in (e.get('paleta') or []):
            hx = str(p.get('hex', '')).upper()
            if hx and hx not in seen_hex:
                seen_hex.add(hx)
                pal_all.append(p)
    pal = pal_all or (principal.get('paleta') or [])

    tip_all = []
    seen_tip = set()
    for e in est:
        for t in (e.get('tipografia') or []):
            key = (str(t.get('papel', '')).lower(), str(t.get('fonte', '')).lower())
            if key not in seen_tip:
                seen_tip.add(key)
                tip_all.append(t)
    tip = tip_all or (principal.get('tipografia') or [])

    fontes = uniq(sum([e.get('fontes_do_arquivo') or [] for e in est], []))
    copy = principal.get('copy') or {}
    adotar = uniq(sum([e.get('adotar') or [] for e in est], []), 12)
    evitar = uniq(sum([e.get('evitar') or [] for e in est], []), 12)
    tecnicas = uniq(sum([e.get('tecnicas') or [] for e in est], []), 14)
    receitas_feed = uniq([e.get('receita', '') for e in est if 'story' not in str(e.get('tipo_peca', '')).lower() and '1080x1920' not in str(e.get('formato_px', ''))], 3)
    receitas_story = uniq([e.get('receita', '') for e in est if 'story' in str(e.get('tipo_peca', '')).lower() or '1080x1920' in str(e.get('formato_px', ''))], 3)
    receitas = uniq([e.get('receita', '') for e in est], 4)
    ofertas = uniq([e.get('oferta', '') for e in est if e.get('oferta')], 4)
    headlines = uniq(sum([(e.get('copy') or {}).get('headlines') or [] for e in est], []), 12)
    ctas = uniq(sum([(e.get('copy') or {}).get('ctas') or [] for e in est], []), 8)
    resumo = a.resumo or principal.get('conceito', '')[:140]
    desc = (f'Modelo de criativo {a.nome} ({principal.get("tipo_peca", "peça")}, {principal.get("segmento", a.segmento)}): '
            f'identidade, receita, tipografia, oferta e regras SÓ deste {a.tipo}, tirados das peças aprovadas. '
            f'Use para criativo de {a.nome} ou quando pedirem "no modelo/estilo {a.nome}" para outro cliente '
            f'(aí só a estrutura viaja). O processo é o da skill criativos.')

    md = f'''---
name: criativos-{slug}
description: "{desc.replace('"', "'")}"
user-invocable: true
argument-hint: "[pedido do criativo] ou [cliente novo] para usar este modelo em outro cliente"
---

# criativos-{slug} · modelo {a.nome}

> Variação da skill **`criativos`** (o processo: estratégia → ideia → rafe → montagem → medir → registrar).
> Este arquivo só traz o que é DESTE {a.tipo}. Regras universais ficam em `criativos/references/licoes.md`.

## Como usar
- **Peça de {a.nome}**: siga a receita, a identidade e as regras abaixo. Oferta e textos legais daqui são reais (podem ir na peça).
- **"No modelo {a.nome}" para outro cliente**: viaja a ESTRUTURA (grid, hierarquia, papéis da tipografia, tipo de foto, card/selo,
  densidade). NÃO viaja: logo, cores, fontes de marca, oferta, textos e fotos. Use a identidade do cliente novo.
- Antes de entregar: confira a seção "Evitar" e as "Regras aprendidas".

## Identidade
- Segmento: {a.segmento or principal.get('segmento', '')}
- Público: {a.publico or '-'}
- Tom: {a.tom or '-'}
- Fontes (lidas das camadas do arquivo): {', '.join(fontes) or '-'}
- Paleta: {' · '.join(f"{p.get('hex')} ({p.get('funcao')})" for p in pal) or '-'}
{chr(10).join(logos) if logos else '- Logo: ainda não cadastrada (peça sem logo real é reprovada: pedir o arquivo)'}

## Receita (para peça nova)
{chr(10).join(f'- **Feed:** {r}' for r in receitas_feed) if receitas_feed else ''}
{chr(10).join(f'- **Story:** {r}' for r in receitas_story) if receitas_story else ''}
{chr(10).join(f'- {r}' for r in receitas) if not (receitas_feed or receitas_story) else ''}

## Composição
{principal.get('composicao', '-')}

## Tipografia por papel
| Papel | Fonte | Tamanho (1080 px) | Estilo | Cor | Nota |
|---|---|---|---|---|---|
{chr(10).join(f"| {t.get('papel','')} | {t.get('fonte','')} | {t.get('tamanho_px','')} | {t.get('peso_estilo','')} | {t.get('cor','')} | {str(t.get('observacao','')).replace('|','/')} |" for t in tip)}

## Técnicas
{chr(10).join(f'- {t}' for t in tecnicas)}

## Copy
- Padrão: {copy.get('padrao', '-')}
- Títulos aprovados: {' · '.join(f'"{h}"' for h in headlines) or '-'}
- CTAs aprovados: {' · '.join(f'"{c}"' for c in ctas) or '-'}

## Oferta real (só para {a.nome})
{chr(10).join(f'- {o}' for o in ofertas) if ofertas else '-'}

## Fotografia
{principal.get('fotografia', '-')}

## Adotar
{chr(10).join(f'- {x}' for x in adotar)}

## Evitar
{chr(10).join(f'- {x}' for x in evitar)}

{MARCA_REGRAS}
{chr(10).join(regras) if regras else '- (nenhuma ainda; reprovação ou ajuste do Vinicius neste modelo entra aqui)'}

## Estudos de origem
{chr(10).join(f"- `estudos/{os.path.basename(c)}` · nota {e.get('nota', '?')}/10 · {e.get('nota_motivo', '')}" for c, e in zip(a.estudos, est))}
'''
    open(skill_md, 'w', encoding='utf-8').write(md)
    indice_set(slug, a.nome, a.tipo, resumo.replace('|', '/'))
    # Espelha automaticamente entre ~/.claude/skills e ~/.agents/skills para Codex/Antigravity/Claude/PautaBot.
    home = os.path.expanduser('~')
    for alt_root in (os.path.join(home, '.claude', 'skills'), os.path.join(home, '.agents', 'skills')):
        if os.path.normcase(os.path.abspath(alt_root)) != os.path.normcase(os.path.abspath(SKILLS)) and os.path.isdir(alt_root):
            alt_dest = os.path.join(alt_root, f'criativos-{slug}')
            if os.path.exists(alt_dest):
                shutil.rmtree(alt_dest, ignore_errors=True)
            shutil.copytree(dest, alt_dest)
            alt_ind = os.path.join(alt_root, 'criativos', 'modelos', 'INDICE.md')
            os.makedirs(os.path.dirname(alt_ind), exist_ok=True)
            shutil.copyfile(INDICE, alt_ind)
    print(json.dumps({'ok': True, 'skill': f'criativos-{slug}', 'pasta': dest}, ensure_ascii=False))


if __name__ == '__main__':
    main()
