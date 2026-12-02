"""Assiste vídeos de referência com o Gemini (imagem e som) e devolve a análise de motion de cada um, em JSON.
analisar_referencias.py <pasta_videos> <pasta_saida> [--modelo gemini-3.1-pro-preview] [--max N]
Para cada <id>.mp4 grava <pasta_saida>/<id>.json. Pula o que já tem JSON (dá para retomar).
Opcional: serve para descrever também o SOM da referência. A chave vem da variável GEMINI_API_KEY."""
import json, os, subprocess, sys, time, urllib.request

PROMPT = """Você é um motion designer sênior analisando um vídeo que o designer enviou como referência de estilo para um motion novo.
Assista o vídeo inteiro, com o som, e descreva com precisão de editor o que acontece. Use segundos (ex.: 12.4) e seja específico: cores em hex aproximado, fontes (serifada, sem serifa, peso, caixa), tamanhos relativos, direção e duração de cada movimento.

Responda só com JSON:
{
 "duracao_s": "duração do vídeo",
 "estrutura": [{"de": 0.0, "ate": 3.2, "o_que": "gancho: fala do convidado + ..."}],
 "cortes_por_minuto": 0,
 "transicoes": [{"tipo": "corte seco | zoom com borrão | whip | flash | glitch | máscara | outro", "quantas_vezes": 0, "como": "detalhe técnico", "exemplo_s": 0.0}],
 "tipografia": {"fontes": "...", "como_o_texto_entra": "...", "como_sai": "...", "destaque_de_palavra": "cor, caixa, grifo, sublinhado...", "posicao": "..."},
 "graficos_e_assets": [{"o_que": "seta de giz, grifo a pincel, recorte de pessoa, cartão de foto, print, logo, mapa, número animado...", "como_anima": "...", "exemplo_s": 0.0}],
 "pessoas": "como os convidados e personagens aparecem (recorte, contorno, nome, moldura)",
 "camera_e_zoom": "zoom contínuo, estalos, tremidas, punch-in, com valores aproximados",
 "cor_e_fundo": "fundos, paleta, texturas, overlays (light leak, grão, film burn), lente RGB",
 "som": "trilha, SFX (whoosh, bass, riser, hit, pop), em que momentos, silêncio dramático",
 "easing": "como as coisas se movem: mola com quique, ease in-out, linear; dê exemplos",
 "tecnicas_de_retencao": ["gancho em X s", "pergunta aberta", "corte no clímax", "..."],
 "o_que_e_unico_neste": "o que este teaser faz que os outros episódios provavelmente não fazem",
 "nota_de_qualidade_motion": 0,
 "efeitos_para_copiar": [{"nome": "nome curto", "segundo": 0.0, "receita": "como reproduzir: duração, easing, escala, cor, som"}]
}"""


def chave():
    k = os.environ.get("GEMINI_API_KEY", "").strip()
    if not k:
        sys.exit("defina GEMINI_API_KEY (ou pule esta ferramenta: quadros_referencia.py funciona sem chave)")
    return k


def enviar(caminho, key):
    tam = os.path.getsize(caminho)
    req = urllib.request.Request("https://generativelanguage.googleapis.com/upload/v1beta/files", method="POST",
                                 data=json.dumps({"file": {"display_name": os.path.basename(caminho)}}).encode(),
                                 headers={"x-goog-api-key": key, "X-Goog-Upload-Protocol": "resumable", "X-Goog-Upload-Command": "start",
                                          "X-Goog-Upload-Header-Content-Length": str(tam), "X-Goog-Upload-Header-Content-Type": "video/mp4",
                                          "Content-Type": "application/json"})
    url = urllib.request.urlopen(req, timeout=60).headers["X-Goog-Upload-URL"]
    up = urllib.request.Request(url, method="POST", data=open(caminho, "rb").read(),
                                headers={"X-Goog-Upload-Command": "upload, finalize", "X-Goog-Upload-Offset": "0", "Content-Length": str(tam)})
    f = json.load(urllib.request.urlopen(up, timeout=600))["file"]
    while f.get("state") == "PROCESSING":
        time.sleep(5)
        f = json.load(urllib.request.urlopen(urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/{f['name']}", headers={"x-goog-api-key": key}), timeout=60))
    if f.get("state") != "ACTIVE":
        raise RuntimeError(f"arquivo não ficou ativo: {f.get('state')}")
    return f


def analisar(caminho, modelo, key):
    f = enviar(caminho, key)
    body = {"contents": [{"parts": [{"file_data": {"mime_type": "video/mp4", "file_uri": f["uri"]}}, {"text": PROMPT}]}],
            "generationConfig": {"responseMimeType": "application/json"}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent", method="POST",
                                 data=json.dumps(body).encode(), headers={"x-goog-api-key": key, "Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=900))
    texto = "".join(p.get("text", "") for p in r["candidates"][0]["content"]["parts"])
    try:
        urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/{f['name']}", method="DELETE",
                                                      headers={"x-goog-api-key": key}), timeout=30)
    except Exception:
        pass
    return json.loads(texto[texto.index("{"):texto.rindex("}") + 1]), r.get("usageMetadata", {})


def main():
    a = sys.argv[1:]
    pasta, saida = a[0], a[1]
    modelo = a[a.index("--modelo") + 1] if "--modelo" in a else "gemini-3.1-pro-preview"
    maximo = int(a[a.index("--max") + 1]) if "--max" in a else 999
    os.makedirs(saida, exist_ok=True)
    key = chave()
    feitos = 0
    for nome in sorted(os.listdir(pasta)):
        if not nome.endswith(".mp4") or feitos >= maximo:
            continue
        alvo = os.path.join(saida, nome[:-4] + ".json")
        if os.path.exists(alvo):
            continue
        try:
            dados, uso = analisar(os.path.join(pasta, nome), modelo, key)
            dados["_uso"] = uso
            json.dump(dados, open(alvo, "w"), ensure_ascii=False, indent=1)
            print("ok", nome, uso.get("totalTokenCount"), flush=True)
        except Exception as e:
            print("falhou", nome, str(e)[:200], flush=True)
        feitos += 1


if __name__ == "__main__":
    main()
