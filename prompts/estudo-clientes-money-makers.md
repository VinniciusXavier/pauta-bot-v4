# Prompt — Estudo dos clientes do time Money Makers para o Bot Design

> Cole tudo abaixo numa sessão nova do Claude Code aberta em
> `C:\Users\vinni\.gemini\antigravity\scratch\bot-design`. Modelo recomendado: Opus, esforço alto.

---

Você vai estudar os clientes do time **Money Makers** da V4 Borges & Co e deixar cada um pronto no Bot Design:
logo, cores, fontes, variações, jeito de trabalhar e como o account fala. Responda em português, direto, sem jargão.

## Onde estão os arquivos

Raiz (Google Drive no computador, **só leitura**):
`G:\Drives compartilhados\Time - V4 Borges&Co\1. Áreas\3. Operações\1. Projetos\1. Money Makers\`

- `01. Expert\` (15 clientes)
- `02. Black Ops\` (14 clientes)
- `03. Growth Hack\` (11 clientes)

A maioria dos clientes segue este padrão. Alguns fogem dele (Virtual Space Telecom, Magna Tech, Colégio Bento Quirino), e aí você procura pelo nome:

| O que | Onde |
|---|---|
| Identidade visual | `4.0 Documentos Gerais\4.3 Design\4.3.1 Identidade Visual` e `4.7 Compartilhada\IDENTIDADE VISUAL` |
| Criativos de anúncio | `4.3 Design\4.3.3 Criativos` |
| Briefings | `4.3 Design\4.3.4 Briefings`, `1. Documentos Importantes`, `5. Campanhas\4. Briefings` |
| Social media | `4.6 Social Media\` (4.6.1 Pré-pauta, 4.6.2 Pauta, 4.6.4 Copy, 4.6.5 Criativos) e `4.7 Compartilhada\SM` |
| Copy | `4.2 Copy\` (Manual de Copy, Copys) |

Os arquivos `.gdoc`, `.gsheet` e `.gslides` são só atalhos: o conteúdo não está no disco. Leia esses arquivos
pelo conector do Google Drive, buscando pelo nome do arquivo. Se o conector não estiver disponível, anote o arquivo como
pendente. Não invente o conteúdo.

## Ordem (obrigatória)

1. **Expert: criativos.** Identidade visual, criativos de anúncio e briefings de cada cliente do time Expert.
2. **Expert: social media.** Volte em cada cliente do Expert e estude pauta, copy e criativos de social media.
   Compare com os anúncios: o que muda de layout, tom e frequência.
3. **Black Ops**: mesma coisa (criativos e depois social media).
4. **Growth Hack**: mesma coisa.

Termine e confira um time inteiro antes de começar o próximo. Ao fim de cada time, mande um resumo curto e siga.

## O que o Bot Design já tem (atualize, não recrie)

- Os clientes já estão cadastrados em `src/data/clientes-expert.ts`, `clientes-blackops.ts` e `clientes-growth.ts`,
  no tipo `Marca` de `src/types.ts`. Muitas cores estão marcadas como "estimado", várias listas `regras` estão vazias
  e quase nenhum cliente tem `logo`. Seu trabalho é aprofundar esse cadastro com evidência.
- Mantenha o `id` de cada cliente: o app e o histórico dependem dele.
- **O que o Vinicius já aprovou vence o manual.** Regras e aprendizados que já existem no cadastro, a skill
  `~/.claude/skills/criativos-virtual-space` e os kits de `public/logos/atlas-coberturas-kit-*` não podem ser
  sobrescritos. Se o arquivo discordar deles, anote o conflito e não troque nada.

## Método por cliente (limite: cerca de 25 min por cliente)

Use a skill `criativos-estudo` (leia `~/.claude/skills/criativos-estudo/SKILL.md`) e o extrator dela:
`python ~/.claude/skills/criativos/scripts/extrair_ficha.py "<arquivo>" "<scratchpad>/estudo-<id>/<n>"`.
Ele gera `peca.png` e `ficha.json` com camadas, textos, fontes, tamanhos e cores. Abra a `peca.png` e olhe a peça
de verdade: não estude só pelo nome do arquivo.

Amostra: o manual de marca (se houver), os arquivos de logo e as **6 a 10 peças mais recentes** de anúncio. Depois,
mais 4 a 6 peças de social media. Prefira PSD a PNG, porque o PSD traz as fontes reais.

Extraia:

1. **Logo.** Ache o arquivo original (AI, SVG, PDF, PNG). Gere dois PNGs transparentes e recortados:
   `public/logos/<id>-fundo-escuro.png` (versão clara) e `public/logos/<id>-fundo-claro.png` (versão escura), e
   preencha `logo` no cadastro. Se só existir uma versão, gere só ela e diga isso. Não redesenhe nem "melhore"
   o logo.
2. **Cores.** A fonte de verdade é, nesta ordem: manual → arquivo vetorial do logo → camadas do PSD → amostra da
   imagem. Coloque o hex e o papel de cada cor (fundo, título, destaque, botão). Escreva "(estimado)" só quando a
   cor vier da amostra da imagem.
3. **Fontes.** Use o nome real tirado do manual ou das camadas do PSD, com peso (ex.: "Montserrat ExtraBold").
   Se a fonte não for do Google Fonts, diga qual Google Font chega mais perto.
4. **Variações.** Versões do logo, paletas por campanha, sublinhas e produtos com cor própria.
5. **Jeito de trabalhar.** Vá para `estudos` e `regras`: layouts que se repetem, onde ficam logo e CTA, tratamento
   de foto (recorte, fundo, véu), hierarquia do título, selos e preço, densidade de texto, o que muda entre feed,
   story e social. Seja específico ("título em caixa-alta à esquerda, 2 linhas, destaque em #FFCD00"). Nada genérico.
6. **Tom e como o account fala** (lendo os briefings): o que costuma pedir, como escreve, o nível de detalhe, o que
   cobra e repete, palavras e promessas que usa, o que já foi recusado. Vá para `tom` e `aprendizados`
   (`origem: 'estudo'`, `bot: '*'` ou o bot certo).
7. **Arquivos.** Liste em `arquivos` os que serviram de base (nome e tipo).

Além do cadastro, escreva uma ficha de evidência por cliente em
`estudos-clientes/<time>/<id>.md`: o que foi visto, de qual arquivo veio cada dado, conflitos e pendências.

## Regras que não podem ser quebradas

- **Drive só leitura.** Não mova, renomeie, apague nem edite nada no `G:\`. Trabalhe em cópias no scratchpad.
- **Privacidade.** Nunca leve para o cadastro, as fichas ou os prompts: telefone, e-mail, CNPJ/CPF, endereço de
  pessoa, senha, token ou nome de pessoa do cliente. Não abra pastas "Acessos", "Senhas", "Financeiro" ou
  "Contratos".
- **Sem inventar.** Dado sem evidência fica como 'A definir' (o padrão que o cadastro já usa).
- **Sem gasto e sem publicação.** Não gere imagem, não use créditos e não poste nada.
- **Não edite** `C:\Users\vinni\NeuroOS\brain\SUPER-CEREBRO.md`.
- Não mude o código do app, só os arquivos de dados, `public/logos/` e `estudos-clientes/`.

## Conferência antes de dizer que terminou

1. `npx tsc --noEmit` sem erro.
2. `npm run dev` (porta 5178). Abra o app, troque para 3 clientes de cada time e confira se logo, cores e fontes
   aparecem certos no painel e num criativo de teste (gerado pelo próprio app, sem custo de imagem).
3. Abra cada PNG de logo gerado e confira se tem fundo transparente, está recortado e é legível no fundo certo.

## Entrega final (curta)

Uma tabela por time com estas colunas: cliente · logo (ok/falta) · cores (manual/PSD/estimado) · fontes (reais/sugeridas) ·
nº de regras · pendências. Depois os conflitos com o que já tinha sido aprovado e a lista do que precisa do Vinicius
(arquivo que falta, dúvida de marca).
