# Ler um criativo e transformar em camadas

Objetivo: de **qualquer** entrada (imagem, print, PSD, zip, URL pública, GIF/vídeo), chegar a uma **ficha de camadas livres** que outro chat consegue reproduzir com outro tema. Nunca copie a peça: a ficha separa **o que viaja** (invariantes) do **que muda** (variáveis).

## 1. Roteiro por tipo de entrada

| Entrada | Como ler | Cuidados |
|---|---|---|
| **Imagem / print** (PNG, JPG, WEBP) | 1) `Read` na imagem e descreva o que vê, de baixo para cima. 2) `python scripts/ler_imagem.py <img> --out <pasta>`: paleta medida, luminância por zona, contraste do que dá, recortes de zoom (cantos, centro, rodapé). 3) Olhe os zooms para tipografia, grão, bordas e sombras. | Print de feed vem com interface (setas, bolinhas, avatar): é UI do app, não é da arte. Cor medida de PNG reduzido e comprimido é aproximada: diga "medido" ou "estimado". |
| **PSD** | `python scripts/ler_psd.py <arquivo.psd> --out <pasta>` (rode de uma pasta que não seja a do arquivo baixado): árvore real (grupos, ordem, modo de mesclagem, opacidade, estilos de camada, máscaras, objetos inteligentes, texto editável com fonte e corpo), prévia composta e miniaturas. | Camada oculta não vale; contar camadas não mede qualidade; template pode ter foto de banco que **não pode ser reutilizada**; a ordem do PSD pode não ser a ordem de leitura. Um PSD só é amostra de **um** autor. |
| **Zip** | Extrair para pasta **nova e vazia** (`unzip -q -d <pasta>`). Listar tudo. Ler `leia-me`, depois cada PSD/PNG/PDF pelos roteiros acima. | Não executar `.exe/.js/.bat`, não instalar fontes (`.ttf/.otf`) sem pedir; só registrar o nome. Rode o Python **fora** da pasta do arquivo baixado (não use `-I`: ele esconde o `psd_tools` instalado no usuário). |
| **URL pública** (Behance, Instagram, Pinterest) | Playwright em modo público (`scripts/shot.mjs` serve de base): fechar modal de cadastro, capturar slide a slide com área fixa, parar quando o hash do quadro repetir. | **Não logar**, não criar conta, não pular captcha. Se não abrir, diga e peça print. Carrossel: leia primeiro a capa e um miolo claro e um escuro; a continuidade entre slides vira variável. |
| **GIF / vídeo** | Extrair quadros (primeiro, meio, último + trocas): `ffmpeg -i x -vf fps=4 q_%03d.png`. Leia o movimento: **Formato · Tempo · Curva · Loop** (ver `motion`). | Quadro único não ensina movimento: diga que só leu a imagem. |

**Leitor tudo-em-um** (pacote da sessão fork): `python scripts/ler_criativo.py <imagem|psd|html|svg|pasta|zip> --saida leitura-nome` mede paleta (k-means), luz e variação por zona 3×3, camadas, textos editáveis e **fontes** de PSD, fontes/cores/efeitos de HTML, e escreve `ficha-rascunho.md` + `leitura.json`. Use junto com `ler_psd.py` (estilos de camada e smart objects) e `ler_imagem.py` (zooms). Comparar o PSD final editado por ele com o gerado ensina o que ele muda à mão.

## 2. A ficha (preencha todos os campos; "não sei" é resposta válida)

```
FICHA · <nome curto> · fonte: <arquivo/URL> · lido em <data> · confiança: medido | deduzido
1. Função: o que a peça vende/diz em 1 frase; tom (E1–E7 −2..+2) e densidade (D1–D5).
2. Estrutura: formato, grade, eixo (central/esquerda/diagonal), margens, hierarquia (1º, 2º, 3º olhar), onde o texto vive.
3. Pilha de camadas (de baixo para cima, sem número fixo). Para cada uma: papel (fundo/luz/assunto/tipografia/acento/efeito/textura/marca) · técnica (HTML ou PSD) · motivo.
4. Imagem: tipo (foto natural, IA, 3D, ilustração, recorte), tratamento (duotone, grão, halftone), corte, quem é o foco.
5. Tipografia por PAPEL (display, apoio, micro, acento), não só pelo nome da fonte; pesos; caixa; tracking; teste em peça lado a lado se a fonte for incerta.
6. Cor: 3–5 hex medidos + proporção (ex.: 60/30/10); regra de uso (onde a cor de acento aparece); temperatura.
7. Luz e desfoque: de onde vem a luz; quais desfoques (profundidade, vidro, névoa, bokeh, overspray) e quanto (px).
8. Textura/acabamento: grão, papel, halftone, riscos, sombras; o que dá "cara de impresso".
9. O ERRO CERTO: a única quebra intencional (medida: "o recorte passa 140 px da borda").
10. Invariantes (o que TEM que viajar) × Variáveis (o que muda por marca/tema).
11. O que NÃO aparece (lista do que a referência evita: janela, selo, emoji, glow…): impede de poluir.
12. Riscos: contraste, legibilidade em 360 px, direitos (foto de banco, marca de terceiro).
13. Regra de ouro do estilo em UMA frase + peça-prova (1 slide, copy neutra) para validar antes de chamar de estilo.
```
Modelo salvo: `estilos/_modelo.md`. Se a ficha descreve um estilo ainda não catalogado, siga `auto-aprendizado.md`.

## 3. Transformar em camadas livres (do ficheiro à execução)
1. Liste as camadas da ficha na ordem de baixo para cima. **Não force um número**: junte o que é o mesmo papel, separe o que tem motivos diferentes.
2. Para cada camada, escolha a técnica: HTML (`mix-blend-mode`, `backdrop-filter`, `clip-path`, SVG filter) ou PSD (estilos de camada, modos, máscaras); ver `tecnicas.md`.
3. Defina **invariantes** (grade, hierarquia, função da imagem, tom, acabamento) e **variáveis** (marca, tema, imagem, paleta, texto).
4. Aplique a **regra das 5 etapas**: base → revisão → efeitos → revisão → textura. Efeito só entra depois da base aprovada.
5. Renderize, olhe, meça contraste, compare lado a lado com a referência: **a estrutura bate, o conteúdo não**.

## 4. O que fazer com a ficha
- **Recriar em outro tema** (transferência): `transferencia-de-composicao.md`.
- **Gerar variações** do mesmo estilo (≥ 2 dimensões estruturais diferentes entre si).
- **Extrair estilo novo** para o catálogo: `auto-aprendizado.md`.
- **Virar preset de app**: o estilo vira dado (tom em faixa, pilha, tratamento, desfoque, proibições, checagens).

## Refer�ncia em v�deo do YouTube (transcrever)
1. Abra o v�deo no navegador do app (`navigate` com a URL `watch?v=�`).
2. Rode no `javascript_tool`: clique no bot�o "Mostrar transcri��o" (`aria-label` cont�m "transcri") e leia `transcript-segment-view-model` (cada um tem tempo + texto). O endere�o direto de legenda (`timedtext`) volta vazio: n�o use.
3. Para v�deo longo, filtre as frases com palavras de t�cnica (blur, opacity, blend, mode, glow, layer style, mask, curves, levels, gradient, %, pixels) e leia por trechos de 3 a 4 mil caracteres.
4. Transforme em receita com n�mero, rode no PhotoCraft, olhe o PNG e s� ent�o registre como ?. O transcrito autom�tico erra termos ("flash de sincroniza��o" = Rear Sync): confira no cat�logo.
Ressalva: s� v�deos com legenda; sem legenda, a fonte � o texto da descri��o ou os quadros (`ffmpeg` em folha de contato).
