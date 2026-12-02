<!-- Antiga skill criativos-motor, fundida em 24/11/2026 -->
# criativos-motor · do pedido ao PSD

Pasta do motor: `C:\Users\vinni\Desktop\APPS IA\Curso para fazer criativo\piloto-psicologo` (sem git; copie antes de mudança grande). Rode os comandos de dentro dela.
**Quando é o motor:** ele pediu o motor, ou é post único 1080×1350 de um negócio, sem referência visual. Veio referência, "no estilo de", carrossel, capa ou story: pare e use `criativos`.
**Pronto** = 3 rafes sem problema no relatório + 1 arte final (PSD e PNG) que você **olhou**. **Sem limite fixo**: pode refinar e criar layout ou direção nova no meio do pedido quando a peça pedir. Só avise quando passar de 2 rodadas sem aprovação, para ele decidir se continua.

## 1. Fluxo (não pule a ordem)
1. **Briefing do negócio.** Se a marca não existe em `marcas/`, faça as perguntas de `motor/ramos.mjs` (`PERGUNTAS`): nome, ramo, o que vende, quem é o cliente, o que o post precisa fazer, jeito da marca, cor (opcional), o que é proibido (opcional). Pergunte tudo de uma vez; não deduza o ramo. Crie a marca com `criarMarca(respostas, 'marcas')`. Marca que já existe mantém cor e fonte.
2. **Pedido** em uma frase, nas palavras do cliente.
3. **Rodar**: `node motor/criar.mjs "<pedido>" --marca marcas/<id>.json` (cerca de 3 min). Sai em `saida/motor/<execução>/`: `resumo.json`, `saida/rafe-N-*.png|psd`.
4. **Olhar os 3 PNGs** (Read) e ler `problemas` de cada rafe. Problema no relatório ou algo feio na imagem: corrija a causa (seção 4) e rode de novo; não entregue com ressalva escondida.
5. **Mostrar os 3 caminhos** (segura, tensão, inesperada) com "serve porque / abre mão de". O Vinicius ou o cliente escolhe.
6. **Imagem** (se o rafe pede retrato, objeto ou cena): diga o custo antes (cerca de 65 créditos + 3 do recorte) e espere o OK. Com OK: `finalizar({ pastaExecucao, rafe, gerarImagem: true })` (o Opus escreve o prompt; o Magnific gera e recorta) ou envie uma foto com `--ativo retrato=caminho`.
7. **Final**: `finalizar` aplica luz, vinheta, grade de cor, textura e grão. Olhe o PNG em tamanho real e pequeno. Entregue PSD + PNG, 1 linha do que adotou, 1 melhoria.

Pelo site: `site/Abrir.cmd` (http://127.0.0.1:4310). Mesmo fluxo, com o formulário "Novo negócio".

## 2. Quem faz o quê (não troque os papéis)
| Etapa | Quem | Onde |
|---|---|---|
| Estratégia, 6 ideias, prompt de imagem | Claude Opus (`claude-opus-5-5`) pela API; sem chave, login do Claude Code; reserva Gemini Flash high com aviso | `motor/ia.mjs` |
| Escolha da estrutura | **código**, nunca IA: distância em 6 eixos contra as últimas 12 peças da marca (`JANELA` em `criar.mjs`, cerca de 4 pedidos) | `escolherEstruturas` em `motor/criar.mjs` |
| Textos dos espaços | Antigravity `gemini-3.8-flash-medium` | `executor` |
| Imagem | Magnific (API com chave no `.env`; no chat, o MCP) | `motor/magnific.mjs` |
| Montagem e conferência | PhotoCraft CLI + relatório de `bounds` | `montar.mjs` |
Chaves em `.env` (`ANTHROPIC_API_KEY`, `MAGNIFIC_API_KEY`): nunca imprimir, copiar nem colocar em código. O rodapé do `resumo.json` (`modelos`) diz quem respondeu de verdade; repasse isso, não suponha.

## 3. De onde vem a variedade (leia antes de mexer)
Uma peça = **ideia × estrutura × direção de arte**. As três mudam a cada rafe.
- **Ideia** → 6 ideias, cada uma com um mecanismo diferente entre 8 (literal, justaposição, fusão, substituição, tipográfica, pergunta, comparação, pessoa); ficam 3 diferentes.
- **Estrutura** → `motor/esqueletos/` (hoje 10): onde cada coisa fica. A memória `marcas/<id>.memoria.json` impede repetir.
- **Direção de arte** → `motor/direcoes.mjs` (hoje 26): paleta, par de fontes, tratamento de fundo (papel, raios, xadrez, listras, grade, moldura, brilho, arco, bolhas), estilo da foto e grão. Vem da skill `biblioteca-estilos` (360 referências reais em 22 ramos). `POR_SEGMENTO` lista as direções de cada ramo, da 1ª escolha às alternativas. Os 3 rafes saem em 3 direções diferentes, e diferentes das 3 últimas da marca.
- A marca guarda só nome, ramo, briefing, regras e, se tiver, `corFixa` (entra como cor principal em qualquer direção). Cor e fonte **nunca** vêm de uma peça pronta.

Estudo de referência: sempre **antes** de criar direção nova. Leia a receita em `biblioteca-estilos/SKILL.md`, olhe 2 ou 3 miniaturas do ramo (`creative-studio-hub/criativos-ia/referencias/miniaturas/`) e só então escreva a direção. Referência nova do Vinicius passa por `criativos ler` e vira direção ou layout, não ajuste solto.
Se o resultado parecer repetido: (1) confira se o ramo tem 4 direções ou mais; (2) confira se há layout suficiente para a ideia; (3) só então olhe a memória. Não mexa no sorteio.

Fontes: as 23 famílias do Google Fonts que a biblioteca recomenda foram instaladas em 12/11/2026 (Bebas Neue, Playfair Display, Bodoni Moda, Fraunces, Archivo e Archivo Black, Space Mono, Space Grotesk, Oswald, Abril Fatface, Cormorant Garamond, DM Serif Display, DM Sans, Poppins, Nunito, Libre Baskerville, Baloo 2, Fredoka, Bangers, Shrikhand, Pacifico, Caveat, Syne), além de Anton, Montserrat, Manrope e IBM Plex Sans. Fonte que não existe cai numa genérica **sem avisar**: teste com uma folha de fontes antes de usar nome novo. Script (Pacifico, Caveat) nunca em caixa-alta. Quem abrir o PSD em outro computador precisa das mesmas fontes.

## 4. Regras duras
- Fato não se inventa: preço, número, depoimento, endereço, telefone. Ramo regulado (saúde, advocacia) segue as `regras` da marca.
- Espaçamento e tipografia moram só em `motor/regras.mjs` (margem 90 e segurança 60, grade de 8, distâncias título/apoio/chamada, corpo mínimo 26). Ajuste lá; nunca num layout isolado.
- Sem ponto final em título e apoio. Texto nunca por cima do produto. Pessoa gerada é fictícia.
- PSD editado à mão pelo Vinicius nunca é sobrescrito: gere outra execução.
- Relatório limpo não basta: **olhe o PNG**. O conferidor mede caixas, não gosto.

## 5. Crescer o motor
- **Layout novo**: copie um arquivo de `motor/esqueletos/`, declare `id, descricao, genes{B,C,D,E,H}, campos, mecanismos, precisa, estilos, slots, montar()`, use as medidas de `regras.mjs` e registre em `index.mjs`. Teste: `node motor/criar.mjs "<pedido>" --sem-ia motor/fixtures/<x>.json --forcar <id>,<outro>,<outro>` e olhe o PNG com texto curto e com texto no limite.
- **Direção de arte nova**: acrescente em `DIRECOES` (origem na biblioteca, paleta `[fundoClaro, fundoEscuro, tinta, marca, acento, acentoClaro, creme]` com **acento diferente da cor da marca**, fontes, fundo, estilo da foto, grão) e ligue em `POR_SEGMENTO`. Teste em fundo claro, escuro e na cor.
- **Ramo novo**: acrescente em `RAMOS` (`motor/ramos.mjs`: rótulo, regras, regulado) e em `POR_SEGMENTO` com 4 direções ou mais.
- **Profundidade (o Vinicius cobrou em 12/11/2026: peça sem isso fica chapada)**: toda arte final precisa de (1) uma fonte de luz declarada e a mesma em todas as camadas; (2) sombra dupla no assunto e nos cartões (uma larga e macia, uma curta e dura) mais sombra de contato; (3) volume nos recipientes com `sombraInterna` e mancha de luz presa na forma (`clipar`); (4) brilho quente atrás do assunto (`brilho` ou mancha em `screen`); (5) três planos, com elemento de primeiro plano grande e desfocado (`desfocar` 16–24) e um de trás com desfoque leve (4–5); (6) partículas pequenas (farinha, brasa); (7) vinheta leve, fraca em fundo claro (0,14) e mais forte no escuro (0,5). Campos em `montar.mjs`; exemplo completo em `variacao-behance/cenas.mjs`. O assunto principal nunca é desfocado.
- **Técnica de acabamento** (relevo de papel, pessoa na frente da palavra): `criativos/references/psd-direto.md`.
- Feedback do Vinicius sobre uma peça vira regra em `regras.mjs` ou lição em `criativos/references/licoes.md`, não um ajuste solto.

## 6. Limites conhecidos (diga, não esconda)
- Layouts do motor são mais simples que peças feitas à mão.
- Contraste: os layouts escolhem texto claro ou escuro pelo fundo, mas nem todos foram conferidos em todas as 26 paletas. Olhe cada rafe; texto apagado se corrige no layout com `melhorTexto`/`corLegivel`.
- Técnicas da biblioteca ainda sem layout: colagem com borda de adesivo, objeto no lugar da letra, palavra vazada atrás do sujeito, papel rasgado.
- Remoção de fundo pela API pede URL pública; foto enviada pelo usuário precisa vir recortada ou é usada inteira.
- Nenhum PSD foi aberto no Adobe Photoshop ainda; só lido com `psd_tools`.

## 7. Fluxo novo: base + ficha por marca (16/11/2026)
O motor é BASE e não carrega estilo. O estilo e a aprovação moram na ficha da marca. Um modelo cria (Sonnet 5.5 alto), outro julga (Gemini). Use este fluxo quando a marca tem peça aprovada ou quando o Vinicius pedir "pelo fluxo novo"; o das seções 1 a 6 (esqueletos) continua existindo em `motor/criar.mjs`.

Tudo roda em `C:\Users\vinni\Desktop\APPS IA\Curso para fazer criativo\piloto-psicologo`:

| Para | Comando |
|---|---|
| Rodar do pedido ao PSD sozinho | `node motor/fluxo.mjs --marca <id> --pedido "..." [--textos t.json] [--ativos <pasta>] [--formato 4x5\|1x1\|9x16] [--rodadas 2]` |
| Criar/atualizar a ficha pelas peças aprovadas | `node motor/ficha.mjs <id> --refs <pasta>` (sem `--refs` nasce vazia) |
| Registrar foto real do cliente / lição | `node motor/ficha.mjs <id> --real "..."` · `--licao "..."` |
| Julgar uma peça | `node motor/banca.mjs <png> --cena <cena.json> --ficha marcas/<id>.ficha.json [--recusas "a; b"] [--so-prompt]` |
| Tirar lição do PSD que o Vinicius ajustou | `node motor/licao.mjs <original.psd> <ajustado.psd> --marca <id>` |
| Ler o histórico da banca | `node motor/analista.mjs <banca-historico.jsonl> --ficha marcas/<id>.ficha.json` |
| Recorte limpo com máscara | `node motor/recortar.mjs <foto> --mascara <m.png> --saida <out.png>` |
| Conferir fontes / custo | `node motor/fontes.mjs --marca <id>` · `node motor/custo.mjs imagem=2 segmentar=1` |

Regras deste fluxo:
- Peça aprovada pelo cliente/designer vale nota 9 e é a régua. Não imponha estilo por cima da ficha.
- Item obrigatório do briefing é conferido por código (`cena.contrato`). Fato não se inventa.
- Banca aprova com mínima 7 e média 8, no máximo 2 rodadas. Nunca mexa na nota de corte nem escreva veredito à mão. O criador pode recusar pedido que quebre contrato, manual ou ficha, registrando o motivo.
- Recorte só por máscara de segmentação, nunca por cor. A API pública do Magnific não segmenta por palavras: a máscara vem do conector (`images_segment`, 35 créditos) e entra em `recortar.mjs --mascara`.
- Texto: uma camada por bloco com `trechos` (negrito/cor por faixa) e tarja com `"trecho": {...}`; ver cabeçalho do `montar.mjs`.
- Lição e análise NUNCA gravam na ficha sozinhas: imprimem o comando e o Vinicius aprova.
- Regras de fonte e cor da marca para a banca: `marcas/<id>.regras.json`.

Limites conhecidos (diga, não esconda):
- O criador roda pelo `agy` sem sandbox e com permissão total; o fluxo protege os arquivos do motor por hash, mas ele pode executar comandos na máquina.
- Criador lento (2 a 25 min por chamada) e consome a cota do `agy`; dois fluxos em paralelo esgotaram a cota em 16/11.
- Sem ativo e sem ficha, a banca reprova pedindo foto (forno-da-vila tirou 6,8 com peça tipográfica).
- O PSD grava a Archivo sem os eixos de largura e peso: ao editar o título no Photoshop a fonte pode voltar ao desenho comum. Não confirmado no Photoshop.
- Formatos 1x1 e 9x16 existem no comando mas não foram testados.
Handoff completo: `C:\Users\vinni\Desktop\APPS IA\Handoffs\Motor de Criativos\Handoff Motor de Criativos - 2026-11-15.md`.

