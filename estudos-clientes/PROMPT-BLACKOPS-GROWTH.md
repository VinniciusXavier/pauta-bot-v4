# Prompt: estudo dos clientes Black Ops e Growth Hack (Bot Design)

Responda em português, direto. Você vai estudar os clientes dos times **Black Ops** e **Growth Hack** da V4 Borges & Co e aprofundar o cadastro deles no Bot Design. O time Expert já está sendo feito em outro chat: **não mexa em `clientes-expert.ts`**.

## Onde
- Projeto: `C:\Users\vinni\.gemini\antigravity\scratch\bot-design`
- Drive (SÓ LEITURA): `G:\Drives compartilhados\Time - V4 Borges&Co\1. Áreas\3. Operações\1. Projetos\1. Money Makers\`
  - `02. Black Ops\` (14 clientes) → cadastro em `src/data/clientes-blackops.ts`
  - `03. Growth Hack\` (11 clientes) → cadastro em `src/data/clientes-growth.ts`
- Pastas de cada cliente: `4.0 Documentos Gerais\4.3 Design\4.3.1 Identidade Visual`, `4.7 Compartilhada\IDENTIDADE VISUAL`, `4.3 Design\4.3.3 Criativos`, `4.3 Design\4.3.4 Briefings`, `4.6 Social Media`, `4.7 Compartilhada\SM`, `4.2 Copy`.
- Social media também fica em `G:\Drives compartilhados\Time - V4 Borges&Co\1. Áreas\3. Operações\2. Social Media\`: use `03. Laboratório Oswaldo Cruz`, `06. adm.doctor`, `17. Incasa Móveis`, `24. Fertela`, `27. DXI` (e `00. Finalizados` se tiver outro cliente seu).
- `.gdoc/.gslides/.gsheet` são atalhos vazios: leia pelo conector do Google Drive (buscar pelo título). Sem conector: anote como pendente.

## Ordem
Black Ops inteiro (criativos → social media), resumo curto, depois Growth Hack.

## Por cliente (limite ~25 min)
1. **Logo**: ache SVG/AI/PDF/PNG original. Gere PNG transparente recortado (sem redesenhar):
   `public/logos/<id>-fundo-escuro.png` (versão clara) e `public/logos/<id>-fundo-claro.png` (versão escura).
   SVG e AI abrem com PyMuPDF (`pymupdf.open(arq)`, AI com `filetype='pdf'`), render com `alpha=True`, depois recorte pelo canal alfa.
   Preencha `logo: { fundoEscuro: '/logos/<id>-fundo-escuro.png', fundoClaro: '/logos/<id>-fundo-claro.png' }`. Se só houver uma versão, só ela.
2. **Cores** (ordem de confiança): manual → `fill` do SVG/vetor → camadas do PSD → amostra da imagem (só aí escreva "(estimado)"). Hex + papel (fundo, título, destaque, botão).
3. **Fontes**: nome real (manual ou camadas do PSD) com peso, ex. "Montserrat ExtraBold". Se não for Google Fonts, diga a mais próxima.
   Extrator: `python ~/.claude/skills/criativos/scripts/extrair_ficha.py "<arquivo>" "<scratchpad>/estudo-<id>/<n>"` → `peca.png` + `ficha.json` (fontes, textos). Prefira PSD < 200 MB; TIF gigante demora.
4. **Peças**: 6–10 anúncios recentes + 4–6 de social media. OLHE as imagens (junte em prancha para economizar). Nada de estudar só pelo nome.
5. **Regras** (array `regras`): específicas e visuais — posição de logo e CTA, hierarquia do título, cor do destaque, tratamento de foto, selos/preço, diferença feed × story × social. Ex.: "título caixa-alta centralizado, 2–3 linhas, palavra-chave em #F5CD08 itálico".
6. **Tom e account** (lendo briefings): campo `tom` + `aprendizados` com `{ id: '<id>-apN', bot: '*' | 'design', regra, origem: 'estudo', ativo: true }`.
7. **Arquivos**: liste em `arquivos` o que serviu de base (`tipo`: imagem | pdf | psd | doc | planilha | outro).
8. **Ficha** em `estudos-clientes/<blackops|growth>/<id>.md`: o que viu, de qual arquivo veio cada dado, anúncio × social, conflitos, pendências.

Exemplo pronto para copiar o formato: cliente `catarinaco` em `src/data/clientes-expert.ts` e `estudos-clientes/expert/catarinaco.md`.

## Regras que não podem ser quebradas
- Mantenha o `id` de cada cliente.
- O que já existe aprovado (regras e aprendizados já no cadastro, kits `public/logos/atlas-coberturas-kit-*`) não se sobrescreve. Se discordar, anote o conflito na ficha.
- Drive só leitura: não mova, renomeie, apague nem edite nada no G:\. Trabalhe em cópias.
- Privacidade: nada de telefone, e-mail, CNPJ/CPF, endereço de pessoa, senha, token ou nome de pessoa do cliente. Não abra pastas "Acessos", "Senhas", "Financeiro", "Contratos".
- Sem evidência = 'A definir'. Sem gerar imagem, sem gastar créditos, sem postar.
- Não mude o código do app; só `src/data/clientes-blackops.ts`, `src/data/clientes-growth.ts`, `public/logos/` e `estudos-clientes/`.

## Conferência
- `npx tsc --noEmit` sem erro.
- Abra cada PNG de logo: fundo transparente, recortado, legível no fundo certo.
- (Se puder) `npm run dev` na porta 5178, troque para 3 clientes de cada time e confira logo, cores e fontes no painel.

## Entrega
Tabela por time: cliente · logo (ok/falta) · cores (manual/vetor/PSD/estimado) · fontes (reais/sugeridas) · nº de regras · pendências. Depois os conflitos e o que precisa do Vinicius.
