---
slug: carrossel-cena-camadas
nome: Carrossel editorial escuro com cena em camadas (IA x Designers)
status: aprovado
origem: carrossel publicado pelo Vinicius em 06/11/2026 (@xavier.webp); pacote Aprendizados-Criativos (sessão fork)
criado: 06/11/2026
---
# Carrossel editorial escuro com cena em camadas ("IA x Designers")

Estilo do carrossel **publicado** pelo Vinicius (4 slides 1080×1350). É a leitura refinada de "V4 = cena em camadas" (substitui a leitura antiga "jornalístico", que ficou só em foto + título). Modelos: `Modelos-Carrossel/modelo-xavier` e `modelo-marketing` (`gerar.py` + `config.json`).

## Quando serve
Carrossel de autoridade/opinião com tese forte (ex.: "A IA vai substituir os designers?"). Uma cena surreal e fotorreal ligada ao tema, texto grande, pouca informação por slide, CTA que guia o deslize.

## Regra de ouro (1 frase)
Uma cena em camadas reais (cenário gerado → recorte → objetos 3D → título em 3 andares), texto grande e pouco por slide, e um CTA em pílula que guia o deslize.

## Invariantes (o que TEM que viajar)
- Papel 1080×1350, margens laterais 60 px, CTA a 60 px do rodapé; logo no canto superior esquerdo nos slides 1–3 (no fecho, a marca vai na barra de perfil).
- **Capa**: cenário gerado escuro azulado com luz fria; recorte do sujeito por cima do cenário; objetos 3D (ícones como IMAGENS 3D renderizadas: tile com espessura, bisel cromado, logo na frente; 4 atrás do sujeito com desfoque leve de profundidade e 1 nítido na frente; sem rastro de movimento); degradê escuro de baixo para cima; **título em 3 andares** (pequeno, gigante condensado centralizado com contorno 3 px e sombra, faixa de cor com a terceira parte); CTA pílula + grão (overlay ~13%).
- **Miolo de dados**: foto cheia relacionada, degradê só em cima e embaixo, 3 colunas de número gigante sem caixas (rótulo pequeno em caixa-alta acima), divisores finos, linha de fonte com ícone.
- **Miolo "dois lados"**: duas fotos lado a lado (escura) **ou** versão clara com dois blocos de cantos arredondados + etiqueta, "OU" em condensada entre eles (a clara venceu); faixa de cor larga com a conclusão e a fonte no mesmo bloco.
- **Fecho**: foto do "diretor" (rosto dele via personagem salvo) com robôs servindo, manuscrito (Caveat) com seta desenhada, 3 chips de vidro escuro, barra de perfil no rodapé (avatar com logo, @handle, frase curta, ícones de curtir e salvar).
- **CTA**: pílula de vidro ESCURO com borda na cor de acento; paginação em bolinhas à esquerda (ativa alongada), texto em caixa-alta no centro/direita, círculo na cor de acento com seta SVG à direita ("Deslize").
- **Vidro** sempre escuro e translúcido (nunca branco), cantos arredondados, profundidade só por desfoque/tamanho; caixas retas e do mesmo tamanho, poucas.
- Cada slide com a sua imagem (nunca a mesma em todos).

## Pilha de camadas (capa, baixo → cima; número livre)
1. fundo gerado (soft light azul no topo) · 2. recorte do sujeito · 3. ícones 3D atrás (desfoque de profundidade) · 4. ícone 3D nítido na frente · 5. degradê escuro · 6. logo · 7. título em 3 andares · 8. CTA pílula · 9. grão overlay.

## Variáveis (muda por marca/tema)
Cor de destaque (vermelho #E30B11 no original; é variável do sistema, vem do `config.json`), tema, cenário, sujeito, ícones/objetos, texto, logo.

## Tipografia · cor · proporção
Morganite Book (números e palavra gigante, ~424 px na capa), Manrope 500–800 (resto; **títulos em peso leve com negrito só na parte-chave** na versão final dele), Caveat SemiBold (manuscrito). Preto azulado #05070c, branco, vermelho de destaque (texto #ff3b3f, tom escuro #9c070b).

## Luz e desfoque
Luz fria; soft light azul no topo; desfoque só de **profundidade** nos objetos de trás; vidro em várias profundidades; grão overlay 13%.

## Erro certo
O título em 3 andares quebra o eixo: a palavra gigante passa por cima do sujeito e do cenário; a faixa de cor sai do bloco à direita.

## Contraste e riscos
Branco sobre cena escura com degradê; faixa vermelha com texto branco; numeral gigante sem caixa precisa de degradê atrás; medir. Fonte da pesquisa citada em dado: WEF Future of Jobs 2025 só confirmado por imprensa (PDF deu 403); pesquisa Môre/Ibpad sem tamanho de amostra: dizer isso ao entregar.

## O que NÃO aparece
Setas laterais das capturas (UI do Instagram, não design); foto + texto simples sem camadas ("não parece V4"); ponto final em título/CTA; seta de texto; palavra gigante sem contexto; caixas inclinadas ou em excesso; CTA longe do texto; mesma imagem em todos os slides; rastro de movimento nos ícones; 3D em CSS no lugar de imagem 3D.

## Armadilhas
- Logo errada (VINX no lugar de VIN): usar sempre o arquivo oficial do portfólio.
- PNG antigo ≠ HTML atual: re-renderizar tudo antes de entregar.
- `filter` no elemento 3D do CSS achata a espessura (só vale em invólucro com `perspective`).
- **PSDs finais editados por ele** (`IA-vs-Designers/psd/`: 01-capa, 02-dados, 03b-blocos-claro, 04-fecho) foram salvos de novo no Photoshop em 06/11; cópia em `psd/finais-editados-pelo-vinicius/`. **Não rodar `montar_psd2.py` sem copiar** (sobrescreve as edições). Eles são a verdade do final: ler com `scripts/ler_criativo.py` e comparar com o gerado mostra o que ele muda à mão.

## Variações
- (06/11, aprovado) slide 3 escuro × claro: claro venceu. CTA editorial (itálico + seta fina) × pílula: pílula venceu.

## Exemplo
`C:\Users\vinni\Documents\Codex\2026-11-04\produto-estudio-de-criativos-ia\outputs\IA-vs-Designers\_carrossel.png` (e as 4 peças + `psd/`); modelos em `outputs\Modelos-Carrossel\`. Personagem dele: Magnific id 2463138 (`outputs\Personagem-Xavier\`).
- (armadilha 06/11/2026) Display condensada FINA (Morganite) para números e palavra gigante; Bebas é grossa demais ('Bebas é muito grossa'). Manrope para o resto: o peso do display tem que combinar com o corpo.
- (armadilha 06/11/2026) Respeitar margem de 60 px e as fontes do projeto; nunca trocar por substitutas (Georgia, Ink Free) sem pedir. Entregar as fontes na pasta: a instalação é dele ('eu instalo').
- (armadilha 06/11/2026) Ícones de ferramentas = imagens 3D REAIS renderizadas (three.js ou gerador), nunca CSS 3D; sem rastro/desfoque de movimento; só desfoque de profundidade nos de trás.
- (armadilha 06/11/2026) CTA de carrossel = pílula de vidro ESCURO com paginação em bolinhas, texto em caixa-alta e círculo com seta SVG à direita (direção do deslize). Vidro nunca branco: 'glass muito branco' não.
- (armadilha 06/11/2026) Caixas retas, do mesmo tamanho e poucas; texto ao lado do número (2–3 linhas); sem caixas inclinadas; muito espaço vazio incomoda.
- (armadilha 06/11/2026) Rosto dele só via personagem salvo (Magnific id 2463138) ou foto que ele enviou; foto com outra pessoa fica de fora. Cada slide com imagem própria; custo dito antes de gerar.
- (armadilha 06/11/2026) Todo PSD sai com camadas de TEXTO reais (type layers) e as fontes do projeto; conferir contagem de `TySh`. Ele edita no Photoshop.
- (armadilha 06/11/2026) O que ele muda à mão é a verdade: slide 3 claro com 'OU', títulos leves com negrito só na parte-chave, CTA em caixa-alta. PSDs finais editados por ele nunca são sobrescritos (copiar antes de regerar).
