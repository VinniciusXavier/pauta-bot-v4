#!/usr/bin/env python3
"""Trava do mapa de efeitos por cena (motion-effectcraft).

Uso:
  python3 mapa_efeitos.py modelo <roteiro.json> [--saida mapa_de_efeitos.json]
  python3 mapa_efeitos.py checar <mapa_de_efeitos.json> [--roteiro roteiro.json]

`modelo` gera um mapa em branco, uma linha por cena do roteiro.
`checar` reprova (exit 1) mapa que não usa o cardápio e as alternativas, imprime a tabela
em Markdown para colar na conversa e, se passar, grava `.mapa_ok` com o hash do mapa.
Só usa a biblioteca padrão.
"""
import hashlib, json, os, re, sys

RAIZ = os.path.dirname(os.path.abspath(__file__))
CATALOGO = os.path.join(RAIZ, "catalogo_efeitos.json")
LIMITE_BASICO = 0.40
MAX_USOS = 2
PLACEHOLDER = "PREENCHER"

GENERICAS = [
    "fica bom", "ficar bom", "mais dinâmico", "mais dinamico", "dinâmico", "fica bonito", "mais bonito",
    "fica legal", "fica melhor", "mais moderno", "chama atenção", "chama a atenção", "mais visual",
    "mais interessante", "fica mais", "dá destaque", "da destaque", "porque sim", "variar", "para variar",
]
COSTURAS_VAZIAS = {"corte", "corte seco", "fade", "nada", "n/a", "na", "-", "—", "tbd", "igual", "normal", "padrão"}
CAMPOS = ["entrada", "durante", "saida_costura", "efeito_id", "receita_arquivo", "justificativa", "sfx"]


def carregar_catalogo():
    with open(CATALOGO, encoding="utf-8") as f:
        return {e["id"]: e for e in json.load(f)["efeitos"]}


def norm(caminho):
    """Caminho da receita relativo à skill, sem ./ e sem barra dupla."""
    c = os.path.expanduser(caminho.strip())
    if os.path.isabs(c):
        try:
            c = os.path.relpath(os.path.realpath(c), os.path.realpath(RAIZ))
        except ValueError:
            pass
    return os.path.normpath(c)


def resumo(txt, n=90):
    txt = " ".join(str(txt or "").split())
    return txt if len(txt) <= n else txt[: n - 1].rstrip() + "…"


def hash_mapa(mapa):
    return hashlib.sha256(json.dumps(mapa, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def cmd_modelo(args):
    if not args:
        sys.exit("uso: mapa_efeitos.py modelo <roteiro.json> [--saida arquivo]")
    rot_path = args[0]
    saida = os.path.join(os.path.dirname(os.path.abspath(rot_path)), "mapa_de_efeitos.json")
    if "--saida" in args:
        saida = args[args.index("--saida") + 1]
    rot = json.load(open(rot_path, encoding="utf-8"))
    cenas = rot.get("cenas") or []
    if not cenas:
        sys.exit("roteiro sem 'cenas'")
    if os.path.exists(saida):
        sys.exit(f"{saida} já existe; apague ou use --saida para não perder o que foi preenchido")
    linhas = []
    for i, c in enumerate(cenas, 1):
        linhas.append({
            "cena": i,
            "parte": c.get("parte", ""),
            "fala": resumo(c.get("fala", "")),
            "entrada": f"{PLACEHOLDER}: como a cena nasce da anterior" if i > 1 else f"{PLACEHOLDER}: como o vídeo abre",
            "durante": f"{PLACEHOLDER}: o que se move enquanto a fala corre",
            "saida_costura": f"{PLACEHOLDER}: como sai e entrega para a próxima" if i < len(cenas) else f"{PLACEHOLDER}: como o vídeo fecha",
            "efeito_id": "",
            "receita_arquivo": "",
            "justificativa": f"{PLACEHOLDER}: por que ESTE efeito serve a ESTA fala",
            "sfx": "",
            "camera_modo": "leitura | cinematografico",
            "impacto": False,
        })
    mapa = {
        "_leia": "Escolha efeito_id em catalogo_efeitos.json; receita_arquivo é o caminho da receita relativo à skill. "
                 "Regras: ver mapa_efeitos.py checar. impacto=true obriga sfx. Peça simples de propósito: preencha simplicidade_intencional com o motivo (dispensa cota de alternativa e limite de básico; nunca coloque técnica só para cumprir cota).",
        "roteiro": os.path.abspath(rot_path),
        "titulo": rot.get("titulo", ""),
        "simplicidade_intencional": "",
        "cenas": linhas,
    }
    with open(saida, "w", encoding="utf-8") as f:
        json.dump(mapa, f, ensure_ascii=False, indent=1)
    print(f"mapa em branco: {saida} ({len(linhas)} cenas). Preencha e rode: python3 {os.path.basename(__file__)} checar {saida}")


def vazio(v):
    v = str(v or "").strip()
    return v == "" or v.upper().startswith(PLACEHOLDER)


def checar(mapa, cat, roteiro=None):
    """Devolve lista de (cena|None, regra, sugestão)."""
    erros = []
    cenas = mapa.get("cenas") or []
    if not cenas:
        return [(None, "mapa sem cenas", "gere com `modelo`")]
    if roteiro is not None:
        n = len(roteiro.get("cenas") or [])
        if n != len(cenas):
            erros.append((None, f"o roteiro tem {n} cenas e o mapa tem {len(cenas)}", "uma linha por cena do roteiro, nenhuma a mais ou a menos"))
    usos, vistos_basico, alternativa_usada = {}, 0, False
    anterior = None
    for k, c in enumerate(cenas):
        n = c.get("cena", k + 1)
        eid = str(c.get("efeito_id") or "").strip()
        rec = str(c.get("receita_arquivo") or "").strip()
        ef = cat.get(eid)
        for campo in ("entrada", "durante", "saida_costura", "justificativa"):
            if vazio(c.get(campo)):
                erros.append((n, f"campo '{campo}' vazio ou ainda no texto do modelo",
                              "diga como a cena nasce da anterior e como entrega para a próxima" if campo in ("entrada", "saida_costura") else f"preencha '{campo}'"))
        for campo in ("entrada", "saida_costura"):
            v = str(c.get(campo) or "").strip().lower().rstrip(".")
            if v and not vazio(v) and (v in COSTURAS_VAZIAS or len(v) < 12):
                erros.append((n, f"costura '{campo}' genérica ({v!r})", "descreva o movimento: o que sai, o que entra e em que direção ou velocidade"))
        j = str(c.get("justificativa") or "").strip().lower()
        if j and not vazio(j):
            if any(g in j for g in GENERICAS):
                erros.append((n, "justificativa genérica ('fica bom', 'mais dinâmico' e parentes)", "ligue o efeito à fala: o que na frase pede este movimento"))
            elif len(j) < 40:
                erros.append((n, "justificativa curta demais (menos de 40 caracteres)", "uma frase inteira, citando a palavra ou a ideia da fala que o efeito serve"))
        modo = str(c.get("camera_modo") or "").strip().lower()
        if modo and modo not in ("leitura", "cinematografico", "cinematográfico"):
            erros.append((n, f"camera_modo '{modo}' inválido", "use 'leitura' (câmera parada durante o texto) ou 'cinematografico' (push-in/truck/parallax no plano)"))
        if not eid:
            erros.append((n, "faltou efeito_id", "escolha um id de catalogo_efeitos.json"))
        elif ef is None:
            erros.append((n, f"efeito_id '{eid}' não está no catálogo", "use um id existente; efeito novo entra primeiro no catálogo, com receita"))
        if not rec:
            erros.append((n, "faltou receita_arquivo", "aponte o .md da receita (campo 'receita' do catálogo)"))
        else:
            if not os.path.isfile(os.path.join(RAIZ, norm(rec))):
                erros.append((n, f"receita_arquivo não existe: {rec}", "caminho relativo à pasta da skill"))
            elif ef is not None and norm(rec) != norm(ef["receita"]):
                erros.append((n, f"receita_arquivo ({rec}) não é a do efeito '{eid}' ({ef['receita']})", "use a receita do catálogo"))
        if ef is not None:
            if not ef.get("base"):
                usos[eid] = usos.get(eid, 0) + 1
                if eid == anterior:
                    erros.append((n, f"o efeito '{eid}' repete o da cena anterior", "um efeito diferente por cena; escolha outro do cardápio"))
            if ef.get("basico"):
                vistos_basico += 1
            if ef.get("alternativa"):
                alternativa_usada = True
            if (ef.get("impacto") or c.get("impacto") is True) and vazio(c.get("sfx")):
                erros.append((n, "cena com impacto sem sfx", "diga o som e o pico (woosh na troca, pop na entrada, bass no impacto)"))
        anterior = eid if eid else None
    for eid, q in usos.items():
        if q > MAX_USOS:
            erros.append((None, f"o efeito '{eid}' aparece {q} vezes (máximo {MAX_USOS}, fora o texto cinético base)", "troque as repetições por outros do cardápio"))
    simples = str(mapa.get("simplicidade_intencional") or "").strip()
    if simples and len(simples) < 30:
        erros.append((None, "simplicidade_intencional sem motivo claro (menos de 30 caracteres)", "diga por que a peça é simples de propósito (ex.: tipográfico de leitura, marca sóbria)"))
    if cenas and not simples and vistos_basico / len(cenas) > LIMITE_BASICO:
        pct = round(100 * vistos_basico / len(cenas))
        erros.append((None, f"{vistos_basico} de {len(cenas)} cenas ({pct}%) usam efeito básico (limite {int(LIMITE_BASICO*100)}%)",
                      "troque cartão, pílula, carimbo e janela por câmera, morph, texto fantasma, costura de inundação"))
    if not alternativa_usada and not simples:
        erros.append((None, "nenhuma cena usa efeito de referencias/alternativas-de-motion", "use ao menos um dos 6 (ids que começam com alt_)"))
    return erros


def tabela(mapa, cat):
    out = ["| Cena | Fala | Entrada | Durante | Saída/costura | Efeito | Receita | Justificativa | SFX |", "|---|---|---|---|---|---|---|---|---|"]
    esc = lambda s: str(s or "").replace("|", "/").replace("\n", " ")
    for c in mapa.get("cenas", []):
        eid = c.get("efeito_id") or "?"
        marca = " (básico)" if cat.get(eid, {}).get("basico") else (" (alternativa)" if cat.get(eid, {}).get("alternativa") else "")
        out.append("| {} | {} | {} | {} | {} | {}{} | {} | {} | {} |".format(
            c.get("cena"), esc(c.get("fala")), esc(c.get("entrada")), esc(c.get("durante")), esc(c.get("saida_costura")),
            esc(eid), marca, esc(c.get("receita_arquivo")), esc(c.get("justificativa")), esc(c.get("sfx"))))
    return "\n".join(out)


def cmd_checar(args):
    if not args:
        sys.exit("uso: mapa_efeitos.py checar <mapa_de_efeitos.json> [--roteiro roteiro.json]")
    caminho = args[0]
    mapa = json.load(open(caminho, encoding="utf-8"))
    roteiro = None
    if "--roteiro" in args:
        roteiro = json.load(open(args[args.index("--roteiro") + 1], encoding="utf-8"))
    cat = carregar_catalogo()
    erros = checar(mapa, cat, roteiro)
    print(tabela(mapa, cat))
    selo = os.path.join(os.path.dirname(os.path.abspath(caminho)), ".mapa_ok")
    if erros:
        if os.path.exists(selo):
            os.remove(selo)
        print(f"\nREPROVADO: {len(erros)} problema(s). Corrija o mapa e rode de novo.\n")
        for cena, regra, sug in erros:
            print(f"- {'Cena ' + str(cena) if cena is not None else 'Vídeo'}: {regra}. Sugestão: {sug}.")
        sys.exit(1)
    h = hash_mapa(mapa)
    with open(selo, "w") as f:
        f.write(h + "\n")
    cenas = mapa["cenas"]
    nb = sum(1 for c in cenas if cat[c["efeito_id"]].get("basico"))
    print(f"\nAPROVADO pelo checar. {len(cenas)} cenas, {nb} básicas, {len({c['efeito_id'] for c in cenas})} efeitos distintos. Selo: {selo}")
    print("Lembrete: o checar valida o que foi DECLARADO. Cole a tabela na conversa com o texto aprovado e só então monte; ao final, confira os quadros com conferir_quadros.py.")


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ("modelo", "checar"):
        sys.exit(__doc__)
    {"modelo": cmd_modelo, "checar": cmd_checar}[sys.argv[1]](sys.argv[2:])


if __name__ == "__main__":
    main()
