# Motor de variação v2 · a receita é gerada, não escolhida

10/11/2026 · Substitui o §4 de `raciocinio-de-designer.md`. **Não testado em peça real.**

## Por que a v1 repetia
- 16 receitas eram uma lista fechada de pilhas prontas. Crescer exigia escrever receita nova à mão.
- A variação partia do layout. Sem ideia antes, duas peças do mesmo estilo saíam iguais.
- Nada lembrava o que a marca já recebeu. "Outra opção" virava o mesmo layout espelhado.

## Como funciona agora
Uma composição é uma **combinação de genes**: um valor em cada eixo abaixo. As receitas R1 a R16 continuam valendo como combinações com nome (pontos de partida), não como teto. Toda combinação aprovada ganha nome e entra no catálogo, então a lista cresce sozinha.

A escolha é raciocinada. O sorteio só desempata.

## 1. Os eixos

| Eixo | Valores |
|---|---|
| **A. Ideia** (vem de `estrategia-e-ideia.md`) | literal (mostra a coisa) · prova (dado, depoimento) · justaposição · fusão · substituição · tipográfica (a palavra é a imagem) · pergunta ou tensão · comparação · bastidor ou pessoa |
| **B. Papel do assunto** | herói · janela ou moldura · cena inteira (fundo) · detalhe ou macro · repetição em série · ausente |
| **C. Esqueleto** (onde ficam as massas) | coluna centrada · texto em cima e imagem embaixo · imagem em cima e texto embaixo · divisão vertical · divisão diagonal · cartão interno · faixa · sangria total com texto sobre · canto ancorado · grade modular · forma-contêiner (arco, círculo) · empilhado tipográfico |
| **D. Texto × imagem** | ao lado · sobre (com véu) · atravessa (sanduíche de recorte) · contorna · dentro de forma · separado por cartão |
| **E. Escala do título** | dominante (mais de 40% da altura) · equilibrado · discreto |
| **F. Voz tipográfica** | grotesca pesada · condensada em caixa-alta · serifa com itálico · mono ou técnica · manuscrito como acento · duas vozes |
| **G. Campo** | claro · escuro · cor chapada da marca · foto · duotone · degradê |
| **H. Profundidade** | plano · dois planos (sombra de contato) · cena em camadas (frente, meio, fundo) |
| **I. Acabamento** | limpo · grão · papel ou textura · meio-tom · vidro · luz volumétrica |
| **J. Gesto** (um por peça, no máximo) | nenhum · corte na borda · rotação leve · sobreposição · elemento escapando do quadro · anotação à mão · escala absurda |

B, C, D, E, G e H são **estruturais**. F, I e J são acabamento: trocar só eles não conta como variação.

## 2. Filtros (antes de combinar)
1. **Brief e tom:** o vetor de tom (E1 a E7) e a faixa de densidade (D1 a D5) de `raciocinio-de-designer.md` cortam valores. Exemplo: sério corta rotação, manuscrito e escala absurda; D1 e D2 cortam grade modular e cena em camadas.
2. **Ativos:** sem recorte limpo, sai "atravessa" e "herói recortado". Sem foto real, sai "bastidor ou pessoa". Sem número com fonte, sai "prova".
3. **Contêiner da marca:** logo, fontes e uma cor são fixos e ficam fora do motor. É o que mantém a marca reconhecível enquanto o resto varia.
4. **Compatibilidade:** "atravessa" pede H ≥ dois planos. "Ausente" (B) pede E dominante ou ideia tipográfica. "Sangria total" pede G foto. Combinação que falhar aqui é descartada, não corrigida.
5. **Memória da marca:** compare com as últimas 6 peças da marca. A peça nova difere de cada uma em **3 eixos estruturais ou mais**, sendo um deles B ou C. A ideia (A) não repete nas últimas 3.

## 3. Montar os três rafes
A ideia manda: cada mecanismo de ideia sugere papéis e esqueletos (substituição costuma pedir herói e coluna centrada; comparação pede divisão; tipográfica pede ausente e empilhado). Parta dessa sugestão e gere:

- **Segura:** o que a categoria espera, bem feito. Fica dentro do que a marca já aprovou.
- **Tensão:** no limite do tom. Muda B ou C em relação à segura.
- **Inesperada:** um esqueleto ou papel que a marca nunca usou.

Os três diferem entre si em 2 eixos estruturais ou mais. Empate entre opções válidas se resolve por sorteio com semente registrada.

Cada rafe sai com uma linha de genes e duas frases:
`A substituição · B herói · C coluna centrada · D ao lado · E discreto · G claro · H dois planos`
"Serve porque…" (cita objetivo ou tom) e "Sacrifica…". Justificativa que começa por "fica bonito" invalida o rafe.

Rafe é barato: blocos, texto real e nenhum ativo pago. Efeito e imagem só depois da escolha.

## 4. Aprender
Registre por peça: `{data, marca, ideia, genes, semente, escolhido, rejeitados:[{genes, motivo}]}`.
- Escolha: os valores escolhidos ganham peso para essa marca.
- Três escolhas coerentes: viram preferência da marca.
- Rejeição com motivo: vira regra de compatibilidade ou ajuste de tom, não proibição geral.
- Combinação aprovada: ganha nome e entra em `estilos/` como receita nova.

## 5. Limites
- Os valores dos eixos vêm das 16 receitas, das referências já lidas e de prática de ofício. Faltam referências de luxo editorial e de ilustração.
- O limite "3 eixos" e a janela de 6 peças são palpites para calibrar no piloto.
