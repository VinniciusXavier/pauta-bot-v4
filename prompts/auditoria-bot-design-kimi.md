# Prompt — Auditoria do Bot Design (para o Kimi K3)

> Abra o Kimi K3 com acesso à pasta `C:\Users\vinni\.gemini\antigravity\scratch\bot-design` e cole tudo abaixo.

---

Você é um revisor sênior de produto, design e engenharia. Sua tarefa é avaliar a **qualidade do Bot Design**. Não
é para consertar: é para medir, apontar problemas com prova e dizer o que mais melhora o resultado. Responda em
português do Brasil, direto e sem jargão (se precisar de um termo técnico, explique em poucas palavras).

## O que é o Bot Design

É um app local (React + Vite, porta 5178) usado por um designer de agência (V4 Company) para produzir peças de
clientes conversando com bots:

- **Criativo**: posts e anúncios em 4:5, 1:1, 9:16, 16:9 ou tamanho personalizado, com readaptação de formato.
- **Motion**: roteiro e produção de vídeo de verdade, com locução ElevenLabs v4 em PT-BR.
- **Web**: landing pages e qualquer peça em HTML, com regras contra "cara de IA" (skill unslop).
- **Figma**: o conector oficial do Figma **lê** um link (Figma → HTML ou blocos do Greatpages); o PluginOS
  **desenha e edita** no Figma desktop (só LP, site e interface, nunca criativo).
- **Marca**: importa logo e manual (arquivo ou pasta), vetoriza imagem e tem o modo "Sem cliente".

Não existe servidor próprio: os plugins do Vite (`*-plugin.ts` na raiz) fazem o papel de backend e rodam o
`claude -p` sem interface, com skills e conectores.

Mapa:

| Arquivo | Papel |
|---|---|
| `vite.config.ts` | ordem dos plugins |
| `criativo-plugin.ts` | prompt e motor do criativo (`montarPrompt`, `rodarClaude`) |
| `producao-plugin.ts` | produção de vídeo |
| `motores-plugin.ts` | Web, Figma (PluginOS) e o restante dos motores |
| `extras-plugin.ts` | importar marca, vetorizar, ler o Figma, status do Figma desktop, arquivos estáticos |
| `imagem-plugin.ts`, `skills-plugin.ts` | imagem e skills ao vivo |
| `src/lib/engine.ts` | roteador: decide qual bot e qual motor atende cada mensagem |
| `src/lib/motores.ts`, `src/lib/marcaKit.ts` | chamadas do front para o backend, acompanhamento de tarefas longas |
| `src/App.tsx` | fluxo do chat, retomada de vídeo após recarregar |
| `src/components/*` | Chat, Panel (formatos, importar kit, "Sem cliente"), Previews (renderização dos posts), Views (Figma) |
| `src/data/*` | marcas e clientes (`clientes-expert.ts`, `clientes-blackops.ts`, `clientes-growth.ts`), integrações |

## Limites (não quebre)

- **Só leitura.** Não edite, apague nem formate nenhum arquivo. Não instale pacotes.
- **Sem gasto.** Não dispare geração de imagem, vídeo, voz, Magnific nem nada que consuma crédito. Se precisar ver
  um resultado, use o que já existe em `public/` (`lps/`, `videos/`, `vetores/`, `logos/`).
- **Não publique nada** e não abra arquivos do Figma de clientes.
- **Dados de cliente são privados.** Não copie telefone, e-mail, CNPJ/CPF, chave ou token para o relatório.
  Se achar algum desses dados no código ou nos dados, aponte o arquivo e a linha, mas **sem repetir o valor**.
- Pode rodar `npx tsc --noEmit` e `npm run dev` para olhar o app no navegador.

## O que avaliar (nota de 0 a 10 em cada item, com prova)

1. **Qualidade do que sai.** Abra as LPs em `public/lps/*/index.html` em 1920, 1366 e 390 px, os vídeos em
   `public/videos/` e os criativos que o app renderiza. Parece trabalho de designer sênior ou cara de IA genérica?
   Hierarquia, tipografia, contraste, respiro, consistência com a marca, mobile.
2. **Fidelidade à marca.** Os prompts realmente forçam logo, paleta, fontes e regras do cliente? O que acontece
   quando o cliente não tem logo ou tem dado "estimado"? O modo "Sem cliente" escolhe um estilo coerente?
3. **Roteamento** (`engine.ts`). Pedidos ambíguos caem no bot certo? Teste mentalmente, ou rodando a função, pelo
   menos 15 frases reais. Exemplos:
   - "faz um story disso";
   - "manda pro Figma" com um criativo aberto;
   - um link do Figma com "greatpages";
   - "vetoriza esse logo";
   - "troca pra 1:1";
   - "faz um reels de 15s".
4. **Prompts dos motores.** Clareza, contradições, instruções que brigam entre si, contexto demais ou de menos,
   formato de saída em JSON frágil, o que acontece se o modelo responder fora do formato (`extrairJSON`).
5. **Robustez.** Tarefas longas: tempo limite, servidor que reinicia no meio, recarregar a página, duas tarefas
   ao mesmo tempo, conector desconectado, Figma fechado. O usuário sempre recebe uma mensagem clara?
6. **Segurança e privacidade.** Caminho de arquivo vindo do front (`/api/entrada`, `pasta`, `caminho`) pode ler
   fora das pastas permitidas? Comandos montados com texto do usuário? Chaves em arquivo (devem ficar só em
   variável de ambiente)?
7. **Experiência de uso.** O chat mostra progresso útil? As mensagens de erro dizem o que fazer? O painel é claro
   para quem não programa?
8. **Código.** Duplicação, funções gigantes, tipos frouxos (`any`) em pontos críticos, código morto. Só aponte o
   que afeta o resultado ou a manutenção. Ignore preferências de estilo.

## Formato do relatório

1. **Resumo em 5 linhas**: a nota geral e os 3 problemas que mais pioram o resultado.
2. **Tabela de notas** dos 8 itens, com uma frase de justificativa em cada.
3. **Problemas**, do mais grave para o menos grave, até 25 itens. Em cada um:
   - gravidade (crítico, alto, médio ou baixo);
   - `arquivo:linha`;
   - o que acontece;
   - como reproduzir;
   - correção sugerida (1 a 3 frases, sem reescrever o arquivo).
4. **Top 5 melhorias** que mais aumentam a qualidade das peças, em ordem de impacto por esforço.
5. **O que está bom** e não deve ser mexido (máximo 5 itens).

Separe sempre **o que você verificou** (rodou, abriu, leu a linha) do **que é suposição**. Não invente número de linha.
