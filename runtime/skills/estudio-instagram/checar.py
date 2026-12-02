#!/usr/bin/env python3
"""Reprova vícios de texto de IA, antes de o roteiro ou a legenda chegarem ao Vinicius (lista base do Leonam Alves, adaptada).
  checar.py roteiro.json   (o JSON do roteiro com "gancho", "cenas" e opcionalmente "legenda")
  checar.py - < texto.txt
Sai com código 1 e lista os problemas; 0 quando passa."""
import json, re, sys

PROIBIDAS = [
    r"\bn[ãa]o [ée] (s[óo] )?(sobre )?[^.,;!?]{1,40}[,.]? [ée] ", r"\bn[ãa]o [ée] sobre\b", r"\bimagin[ea]\b", r"sabe o que [ée] mais", r"\be o melhor:", r"\bspoiler\b",
    r"isso muda tudo", r"game ?changer", r"revolucion[áa]ri", r"no mundo de hoje", r"a verdade [ée] que", r"\bdivisor de [áa]guas\b", r"\bpr[óo]ximo n[íi]vel\b",
    r"\bjornada\b", r"\bpoderos[oa]\b", r"\bincr[íi]vel\b", r"\bdesbloque", r"\bsem mais delongas\b", r"\bvamos l[áa]\b", r"\bsimples assim\b",
    r"\btem (muita |muitas? )?(empresa|empresas|gente|pessoa|pessoas|neg[óo]cio)s? (que |pagando|achando|fazendo|usando|vendendo|comprando)", r"\bmuita gente\b", r"\bmuitas empresas\b", r"\bt[ãa]o vendendo\b", r"\bv[ãa]o te vender\b",
    # jargao de empresa: acrescente aqui o que o cliente nao deve falar em voz alta
    r"\btop performers?\b", r"\bsquad\b",
]
EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿]")

def problemas_da_fala(t, onde, legenda=False):
    out = []
    if "—" in t or " – " in t: out.append(f"{onde}: travessão")
    for p in PROIBIDAS:
        if legenda and p in (r"\btop performers?\b", r"\bsquad\b"):
            continue  # na legenda o contexto da empresa pode aparecer
        if re.search(p, t, re.I): out.append(f"{onde}: padrão proibido «{re.search(p, t, re.I).group(0)}»")
    frases = [f.strip() for f in re.split(r"(?<=[.!?])\s+", t) if f.strip()]
    seguidas = 0
    for f in frases:
        seguidas = seguidas + 1 if len(f.split()) <= 4 else 0
        if seguidas >= 3:
            out.append(f"{onde}: três frases curtas empilhadas"); break
    if sum(f.endswith("?") for f in frases) >= 2: out.append(f"{onde}: perguntas retóricas em série")
    if not legenda and EMOJI.search(t): out.append(f"{onde}: emoji na fala")
    if re.search(r"\b\w+, \w+ e \w+\b", t) and re.search(r"(mente|ível|ado|ante|oso)\b.*(mente|ível|ado|ante|oso)\b.*(mente|ível|ado|ante|oso)\b", t):
        out.append(f"{onde}: trio de adjetivos")
    return out

def checar(r):
    out = problemas_da_fala(r.get("gancho", ""), "gancho")
    for i, c in enumerate(r.get("cenas", []), 1):
        out += problemas_da_fala(c.get("fala", ""), f"cena {i}")
        if len(c.get("fala", "").split()) > 40: out.append(f"cena {i}: fala longa demais pra um fôlego")
    if r.get("legenda"): out += problemas_da_fala(r["legenda"], "legenda", legenda=True)
    palavras = sum(len(c.get("fala", "").split()) for c in r.get("cenas", []))
    if palavras > 130: out.append(f"roteiro com {palavras} palavras: passa de ~50 s falados")
    return out

if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "-"
    bruto = sys.stdin.read() if arg == "-" else open(arg, encoding="utf-8").read()
    try:
        r = json.loads(bruto)
    except json.JSONDecodeError:
        r = {"cenas": [{"fala": bruto}]}
    p = checar(r)
    print("\n".join(p) if p else "passou")
    sys.exit(1 if p else 0)
