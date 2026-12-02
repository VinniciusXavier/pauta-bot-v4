---
name: criativos-estudo
description: "Estuda peças reais de um cliente ou perfil (PSD, PSB, TIF do Photoshop com camadas, PNG, JPG, pasta) camada por camada, no método do Pauta: extrai textos, fontes, tamanhos, cores e logos, lê a peça como diretor de arte e junta tudo num estudo. Ao finalizar ('aprendi', 'finaliza o estudo', 'vira modelo') transforma o estudo numa skill de modelo /criativos-<cliente>. Use quando pedirem '/criativos-estudo <cliente>', 'estuda esses criativos', 'aprende o estilo desse cliente', 'lê esse PSD/TIF da marca'."
user-invocable: true
argument-hint: "<nome do cliente ou perfil> [arquivos ou pasta]"
---

# criativos-estudo · peças reais → modelo /criativos-<cliente>

Parte da família **`criativos`**. Aqui só se ESTUDA; criar peça é com `/criativos` ou `/criativos-<modelo>`.
Responda curto, em português. Limite: ~2 min por arquivo; pasta grande → peça ao Vinicius as 3–6 peças mais representativas.

## Fluxo
1. **Cliente**: pegue o nome no pedido (`/criativos-estudo novo-cliente` ou "estuda a Virtual Space"). Slug em minúsculas com
   hífen. Já existe `~/.claude/skills/criativos-<slug>`? Então é ATUALIZAÇÃO do modelo (leia o SKILL.md dele antes).
2. **Extrair** cada arquivo (não altera o original):
   `python ~/.claude/skills/criativos/scripts/extrair_ficha.py "<arquivo>" "<scratchpad>/estudo-<slug>/<n>"`
   → `peca.png` (sem a área vazia da prancheta) + `ficha.json` (dimensões, paleta, camadas, textos, fontes, tamanhos).
   PSD lê camadas completas; TIF salvo pelo Photoshop traz textos, fontes e nomes de camada; imagem só traz cor.
3. **Ler** `peca.png` E `ficha.json` com Read e escreva o estudo em JSON no formato abaixo, salvo como
   `<scratchpad>/estudo-<slug>/<n>.json`. Específico: hex, fonte, proporção, posição. Nunca genérico, sem elogio vazio.
4. **Logos**: procure PNG/SVG de logo junto dos arquivos (nomes "logo", "prancheta", "marca"). Veja qual é para fundo escuro
   (texto claro) e qual para fundo claro. Sem logo, peça o arquivo (peça sem logo real é reprovada, L-65).
5. **Mostrar** ao Vinicius em até 8 linhas: conceito, oferta real, fontes do arquivo, receita, nota e o que enfraquece.
   Ele pode corrigir ("a fonte é X", "isso não é regra"): ajuste o estudo.
6. **Finalizar** (quando ele disser "aprendi", "finaliza", "vira modelo", "pode salvar"):
   ```
   python ~/.claude/skills/criativos/scripts/criar_modelo.py <slug> --nome "<Nome>" --tipo cliente|perfil|estilo \
     --estudos <scratchpad>/estudo-<slug>/*.json --logo-escuro <png> --logo-claro <png> \
     --segmento "…" --publico "…" --tom "…" --regra "regra só deste cliente" --resumo "1 linha"
   ```
   Isso cria/atualiza `~/.claude/skills/criativos-<slug>/` (SKILL.md + estudos/ + assets/) e o índice
   `criativos/modelos/INDICE.md`. Diga em 1 linha: "Virou /criativos-<slug>".
7. **Separar regra por escopo**: o que vale só para este cliente vai em `--regra` (fica no modelo). O que vale para todos
   vai para `criativos/references/licoes.md` via `python ~/.claude/skills/criativos/scripts/registrar.py licao "…"`.
   Na dúvida, é do cliente.

## Formato do estudo (JSON, um por arquivo)
```json
{"titulo":"nome curto","arquivo":"nome do arquivo","tipo_peca":"ad feed | story | carrossel | post | outro","formato_px":"LxA",
 "pecas":0,"segmento":"1-3 palavras","objetivo":"venda, lead, autoridade…","conceito":"ideia central em 1 frase",
 "composicao":"grid, foco, hierarquia de leitura, espaço vazio, alinhamentos",
 "tipografia":[{"papel":"título|apoio|CTA|legal|preço","fonte":"…","tamanho_px":0,"peso_estilo":"…","cor":"#hex","observacao":"…"}],
 "paleta":[{"hex":"#……","funcao":"fundo|destaque|texto|detalhe"}],"tecnicas":["…"],
 "oferta":"oferta e condições reais escritas na peça (ou vazio)",
 "copy":{"headlines":["…"],"ctas":["…"],"padrao":"fórmula da copy"},
 "fotografia":"pessoas, idade, ação, luz, enquadramento, tratamento",
 "funciona":["máx 4"],"enfraquece":["máx 3"],"nota":0,"nota_motivo":"…",
 "receita":"2-4 linhas para criar uma peça NOVA com essa estrutura","adotar":["3-5"],"evitar":["2-4"],"tags":["5-10"],
 "fontes_do_arquivo":["copiadas da ficha.json"]}
```

## No Bot Design
O app faz os passos 2–5 sozinho quando o Vinicius cola o caminho do arquivo ou envia o PSD/imagem no chat
(rota `/api/estudo`). "Finaliza o estudo" no chat roda o passo 6 (rota `/api/modelo`).
