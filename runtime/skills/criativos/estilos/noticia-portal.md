---
slug: noticia-portal
nome: Notícia de portal
status: em aprovação
origem: sessão de modelos de estilo, 08/11/2026 (formato "notícia" que o Vinicius já faz no ChatGPT para clientes)
criado: 08/11/2026
---
# Notícia de portal

## Quando serve
Novidade do setor que mexe com o cliente: imposto, lei, prazo, vacina, preço, inauguração.
Nichos: contabilidade, advocacia, saúde, automóveis, comida, marketing.

## Invariantes (o que TEM que viajar)
- perfil da marca no topo (avatar com a inicial + nome + selo de verificado em SVG + @): a marca é o "veículo"
- selo de editoria na cor da marca, em caixa alta, logo acima da manchete
- manchete Archivo 800 em caixa baixa, com UMA expressão marcada em faixa da cor da marca
- linha de fonte e data no pé (de onde veio a informação)
- foto real que prova o assunto, em cor natural
- chamada pequena ("Leia a legenda", "Arraste", "Salve") com seta SVG; nunca botão grande

## Três moldes
1. **Manchete sobre foto**: foto sangrada, véu escuro só no terço de baixo, selo + manchete + fio + fonte.
2. **Print de manchete**: cartão branco (ou creme) sobre o fundo da marca com luz; cabeçalho de perfil, manchete, foto dentro do cartão, fonte; chamada fora do cartão, centralizada.
3. **Carrossel corrido**: o fundo tem a largura de 2 slides; a foto em círculo e a faixa diagonal ficam em cima da emenda (x = 1080), então metade de cada uma aparece em cada slide. Slide 1 = manchete e preço; slide 2 = detalhes.

## Pilha de camadas (baixo → cima)
1. fundo (foto, ou cor da marca com luz/folha/janela do catálogo de fundos)
2. véu ou cartão
3. foto do cartão / círculo / faixa
4. perfil, selo, manchete, fonte, chamada
5. grão

## Tipografia · cor
Archivo 800/900 + Inter 500–700. Cor da marca só no selo, na faixa, no avatar. Faixa com texto branco (ou preto se a marca for amarela).

## Contraste e riscos
- manchete branca só sobre o véu (≥ 0,85 de preto no terço de baixo)
- a faixa marcada não pode pegar mais de 5 palavras
- nunca inventar dado: a notícia do cliente precisa de fonte real; nos exemplos as fontes são ilustrativas

## O que NÃO aparece
emoji, "URGENTE" em vermelho piscando, duas expressões marcadas, botão grande, foto genérica de banco que não prova o assunto.

## Exemplo
referencias/variacoes/t-noticia-1.jpg a t-noticia-6.jpg (gerador: scripts/variacoes-estilos.mjs t-noticia)
