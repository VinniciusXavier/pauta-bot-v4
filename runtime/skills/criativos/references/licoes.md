# Lições (o quê · por quê · como evitar)

Formato: `L-nn · data · lição · motivo · como aplicar`. Lição nova entra pelo `scripts/registrar.py licao`. Lição que vira regra dura sobe para `SKILL.md` §4.

## Preferências do Vinicius (ele corrigiu direto)
- L-01 · 05/11 · **Sem ponto final** em título, CTA e apoio curto. Ele chama de "mania minha". Revise todo texto antes de renderizar.
- L-02 · 05/11 · **Sem seta de texto** (↗ →). Se usar seta, desenhar em SVG (traço fino, ponta aberta; pode ir em círculo).
- L-03 · 05/11 · **Palavra-fantasma gigante** (ex.: "OBRA" atrás do assunto) só com contexto; ficou "jogada". Prefira elemento que explique a ideia (linhas de planta, objeto).
- L-04 · 05/11 · **Título, apoio e CTA próximos** (24–40 px). Distância grande fica "esquisita". Vazio vai abaixo do bloco, não entre eles.
- L-05 · 05/11 · **Capa com pouca informação**; lista vai para o miolo. Imagem maior na capa.
- L-06 · 05/11 · **Temperatura de luz do ambiente = a do assunto** (assunto quente + cenário frio/verde parece colagem ruim).
- L-07 · 05/11 · **Variar imagem** entre peças; gerar nova quando fizer sentido (custo avisado antes).
- L-08 · 06/11 · **Contraste do texto tem que ser medido**, não só olhado. Vidro/blend deixa texto ilegível: texto fora do vidro, rótulo sólido ou véu.
- L-09 · 06/11 · **Colagem exige foto e papel reais**, não vetor; fita, ingresso, recorte rasgado escaneados.
- L-10 · 06/11 · **Grafite não é fonte**: é letra desenhada (esqueleto + camadas + escorrido). Pixel art é **cena** com paleta fixa e dithering, não fonte 8 bits em fundo escuro.
- L-11 · 06/11 · **Cor de marca é variável**: V4 e cinema não precisam ser vermelhos.
- L-12 · 06/11 · **Dar mais textura de verdade** a efeitos duotone (halftone, grão em duas camadas, poeira), não só brilho forte.
- L-13 · 06/11 · **Tema diferente por estilo** ao comparar estilos; senão o teste mede o assunto, não o estilo.

## Erros meus que viraram regra
- L-20 · 05/11 · **Motor que aceita o comando ≠ design bom.** O teste "Pulso" (screen/soft-light lavando o campo, glow duplicado) foi reprovado: sem fundo, sem assunto, sem referência. Sempre olhar o render.
- L-21 · 05/11 · **Duas peças com a mesma estrutura** (A e C da ECODEC) = uma só: variar ≥ 2 dimensões estruturais entre candidatos.
- L-22 · 06/11 · **Leitura errada da V4**: a V4 usa foto em cor natural hiper-real; vermelho só em logo, pílula, rodapé e fundos lisos. Monocromia vermelha com fumaça é do John Barroso. Confira as capturas antes de nomear o estilo de alguém.
- L-23 · 06/11 · **sepia + hue-rotate não faz vermelho**: faz laranja. Duotone de verdade por mapa de luminância.
- L-24 · 06/11 · **`mix-blend-mode: difference` em título** falha contraste (cor depende do pixel atrás). Use duas camadas recortadas.
- L-25 · 06/11 · **Peça de continuidade**: título de slide 2 batendo no rodapé; ponto focal cortado ao meio na emenda. Ponto focal inteiro de um lado.
- L-26 · 06/11 · **Citei saldo de crédito errado** porque outra sessão também gasta. Confira `account_balance` antes de falar em saldo.
- L-27 · 06/11 · **Reuso de ativo de cliente** em marca fictícia mistura estudo com trabalho: use só em demonstração declarada.

## Modelos do Codex (melhorias que viraram lição)
- L-30 · **Vazio vai abaixo do bloco de texto**, nunca entre título, apoio e CTA (Arco).
- L-31 · **Modelo aprovado não é isento do checklist** (ponto final, seta, CTA de ação) antes de virar modelo do app.
- L-32 · **Em modelo de medidas fixas, manda o espaço entre blocos**: título que ganha linha empurra o resto.
- L-33 · **Evidência desenhada** (gráfico) leva crédito "real" ou "ilustrativo".
- L-34 · **Estilo que pede foto não se resolve com vetor**.

## Do curso (design-alto-padrão)
- O estilo é da **pessoa/referências**, não do kit. Nada sem intenção: cada elemento tem motivo. Luz com fonte. "Ver se não poluiu." Corrija vendo o render ao lado da referência.
- L-35 · 06/11/2026 · O estilo V4 é CENA EM CAMADAS (cenário gerado + recorte + objetos + título em 3 andares) com vidro em várias profundidades e hierarquia forte; foto + texto 'não parece V4'. Complementa a L-22 (cor natural na foto): a capa V4 tem cenário, recorte e objetos, não só foto.
- L-36 · 06/11/2026 · Display condensada FINA (Morganite) para números e palavra gigante; Bebas é grossa demais ('Bebas é muito grossa'). Manrope para o resto: o peso do display tem que combinar com o corpo.
- L-37 · 06/11/2026 · Respeitar margem de 60 px e as fontes do projeto; nunca trocar por substitutas (Georgia, Ink Free) sem pedir. Entregar as fontes na pasta: a instalação é dele ('eu instalo').
- L-38 · 06/11/2026 · Ícones de ferramentas = imagens 3D REAIS renderizadas (three.js ou gerador), nunca CSS 3D; sem rastro/desfoque de movimento; só desfoque de profundidade nos de trás.
- L-39 · 06/11/2026 · CTA de carrossel = pílula de vidro ESCURO com paginação em bolinhas, texto em caixa-alta e círculo com seta SVG à direita (direção do deslize). Vidro nunca branco: 'glass muito branco' não.
- L-40 · 06/11/2026 · Caixas retas, do mesmo tamanho e poucas; texto ao lado do número (2–3 linhas); sem caixas inclinadas; muito espaço vazio incomoda.
- L-41 · 06/11/2026 · Rosto dele só via personagem salvo (Magnific id 2463138) ou foto que ele enviou; foto com outra pessoa fica de fora. Cada slide com imagem própria; custo dito antes de gerar.
- L-42 · 06/11/2026 · Todo PSD sai com camadas de TEXTO reais (type layers) e as fontes do projeto; conferir contagem de `TySh`. Ele edita no Photoshop.
- L-43 · 06/11/2026 · O que ele muda à mão é a verdade: slide 3 claro com 'OU', títulos leves com negrito só na parte-chave, CTA em caixa-alta. PSDs finais editados por ele nunca são sobrescritos (copiar antes de regerar).
- L-44 · 06/11/2026 · Setas laterais das capturas de Instagram são UI do app, não design: não reproduzir.
- L-45 · 06/11/2026 · Rabbit hole: 1 rodada de construção + 1 de ajuste; no terceiro ciclo sem aprovação, parar e perguntar.
- L-46 · 06/11/2026 · Dado/pesquisa citado: dizer o que só foi confirmado por imprensa ou sem tamanho de amostra; logo sempre do arquivo oficial; re-renderizar tudo antes de entregar (PNG antigo ≠ HTML atual).
- L-47 · 07/11/2026 · Clássico de agência: sem coração nem enfeite de data comemorativa ('ficou parecendo coisa dos namorados'); em marca que não é pessoal, o selo leva a marca e não um nome de pessoa.
- L-48 · 08/11/2026 · O Arco editorial não é sobre o arco, é sobre a BORDA (referência Behance de interiores): imagem ou textura dentro de forma bem arredondada (cápsula ou retângulo r≥60), fio fino que nasce na borda e amarra forma e texto, título fino com uma palavra em peso alto, CTA em pílula com ícone de traço. O fundo nunca fica vazio: cor sólida da marca ou foto sangrada com véu. Foto real de banco (prévia do stock Magnific, sem custo para estudo) vale mais que imagem genérica reaproveitada ('o arco foi o pior, brisou')
- L-49 · 08/11/2026 · Moldura arredondada: a imagem PREENCHE a forma inteira (nada de faixa de cor + traço em cima da cápsula); pílula de CTA sempre centralizada no eixo quando o texto é centralizado. Família no Behance (galeria 207645339) também tem: objeto recortado (planta) rompendo a borda do cartão, carrossel com painel e fio contínuos entre slides, 'Arraste para o lado' com seta de traço, símbolo (casa) recortado dentro da textura
- L-50 · 08/11/2026 · Fundo nunca chapado: use material com luz (papel amassado, linho, cetim, base de corte com sombra de folha, degradê com grão, vidro canelado). Pack em criativos-ia/referencias/fundos. A textura entra em CINZA e se mistura com a cor da marca (multiply no claro; soft-light ou screen no escuro), então o fundo não prende a peça na cor do pack. Escolha pelo sentido: grade (base de corte) com Swiss e dados, linho com casa e saúde, papel com arte e institucional, vidro canelado e grão com tecnologia e esporte ('os fundos estão muito sem graça, sem vida')
- L-51 · 08/11/2026 · Recorte de fundo: PhotoCraft local (photocraft-cli run IMG --cmd layer.removeBackground --out X.png, 2,5 s, grátis) quando o objeto contrasta com o fundo; Magnific images_remove_background (3 créditos) para branco no branco, cabelo ou vidro (o PhotoCraft perdeu as flores brancas da planta)
- L-52 · 08/11/2026 · Fundo sólido nunca chapado: luz (de onde vem) + sombra (janela/folha/forma) + acabamento (grão/borda/vinheta). Catálogo em referencias/fundos/CATALOGO.md, função fundoVivo.
- L-53 · 08/11/2026 · Recorte: PhotoCraft local falha em jaleco/terno sobre fundo claro de escritório; para retrato de nicho (médico, dentista, advogado) use Magnific images_remove_background direto (3 créditos).
- L-54 · 08/11/2026 · Carrossel corrido: fundo com N×1080 px e deslocamento por slide; a peça-ponte (foto em círculo, faixa) fica na emenda; texto e número nunca na emenda nem sobre a foto.
- L-55 · 08/11/2026 · Variação de pessoa se descreve por COMPOSIÇÃO (1 pessoa, 2 pessoas, pessoa + logo, só mãos, sem pessoa) e AÇÃO (segurar, rasgar, apontar, abrir, manipular), nunca por identidade (CEO, famoso). Quem é a pessoa é variável.
- L-56 · 08/11/2026 · Efeito animado só quando o movimento conta algo do tema; não repetir o mesmo efeito por vício. Anima só o elemento que conta a história (na 6x1 só os avatares se mexem).
- L-57 · 08/11/2026 · Elemento de rede social (avatar, curtida, repost) segue a IDV real do app medida no original: avatar sem borda branca, selo roxo sem contorno, coração solto em degradê rosa-laranja. Não inventar borda, sombra nem círculo em volta do ícone.
- L-58 · 08/11/2026 · Peça final (capa, carrossel, notícia) é montada em PSD no PhotoCraft, com texto editável e camadas nomeadas, e o PNG sai do PSD. HTML só como rascunho de layout, nunca como entrega.
- L-59 · 08/11/2026 · Não reaproveitar imagem de fundo nem ícone 3D que já apareceram em peça dele (ex.: bg-telas, robo-mesa, ícones ps/cl/fg/wp/pr do carrossel IA x Designers). Peça nova = imagem e ícone novos (gerar com custo dito e OK). Só repete depois de muito tempo.
- L-60 · 08/11/2026 · Na pílula de CTA, o texto fica colado ao botão de seta (à direita, ao lado dele), e não centralizado longe. O tom geral da peça puxa para o vermelho da marca, e a cor da história fica como detalhe.
- L-61 · 08/11/2026 · Pesos do título em 3 andares e do CTA, tirados do PSD final editado por ele (IA x Designers 01-capa): kicker Manrope Regular 46 (tracking −20), palavra gigante Morganite Book 424 com contorno + sombra, apoio Manrope Medium 56 (−25) em #FF3B3F, CTA Manrope Medium 30 (+5) alinhado à direita e terminando ~14 px antes do botão. Nada de ExtraBold nesses textos.
- L-62 · 09/11/2026 · Não repetir a mesma estrutura de texto por vício (ex.: título em 3 andares em toda capa). Antes de escrever, escolha no MAPA-DE-CAMADAS (T1–T10) a estrutura que serve ao tema e enxugue: capa = 1 frase dividida em 2 camadas + CTA. Objeto da cena tem que estar INTEGRADO ao cenário (o design descola dentro do próprio monitor, com a mão recortada na frente), nunca flutuando por cima da pessoa sem relação física. CTA com a primeira letra maiúscula ("Veja como funciona").
- L-63 · 18/11/2026 · Alinhamento à DIREITA não existe no estilo dele. Variar o carrossel não é só trocar esquerda/centro: é trocar o TRATAMENTO do texto por slide, tirado das refs (V4 capa: linha pequena → palavra gigante → pílula; V4 miolo: frase normal com destaque em caixa + manuscrito com seta; V4 "QUATRO MITOS": frase normal com palavra-chave em CAIXA-ALTA vermelha; Web Lab: etiqueta em caixa vermelha + palavra/número gigante; editorial: sans pesada + serifa itálica vermelha colada; John Barros: caixa-alta pesada com 2ª linha vermelha). Maioria centralizada, nunca dois slides seguidos com o mesmo tratamento + posição, e a fórmula "caixa-alta + 2ª linha vermelha" no máximo em 1 slide. (Carrossel JPEG XL, @xavier.webp.)
- L-64 · 24/11/2026 · Quando a copy é sobre um comportamento (adiar, esquecer), a imagem tem que mostrar o comportamento (ex.: pilha de notificações 'adiado'), não uma pessoa genérica sorrindo. Foto de banco solta sobre o arco ficou simples demais (veio de laboratorio-oswaldo-cruz-juina)
- L-65 · 27/11/2026 · Logo REAL do cliente sempre na peça (o arquivo que ele mandou, na versão certa para o fundo), nunca sigla ou nome digitado no lugar. Sem logo = peça reprovada. (Virtual Space, Bot Design)
- L-66 · 27/11/2026 · Fontes iguais às da referência aprovada do cliente, lidas das camadas do arquivo, incluindo caixa (alta/baixa) e espaçamento. Fonte "provável" não vale quando há arquivo; a fonte de cada cliente fica no modelo dele (criativos-<slug>).
- L-67 · 27/11/2026 · CTA em UMA linha só (até ~4 palavras); se quebrar, encurte o texto, não o botão. (Virtual Space, Bot Design)
- L-68 · 27/11/2026 · Sem cara de "IA slop": nada de selo-pílula, chips com bolinha ou círculo decorativo que a referência do cliente não usa; siga a receita das peças aprovadas. Foto gerada tem de parecer foto real de campanha (pele com textura, cena simples, sujeito do lado oposto ao texto); se ficar com cara de IA, refazer ou usar foto real.
- L-69 · 30/11/2026 · Elemento de Natal desenhado em vetor (laço, fita, estrela chapada) sobre foto real fica barato e fora do brand: Natal premium precisa ser fotográfico (luz, bokeh, objeto real) e integrado à foto (veio de gaya-spa)
- L-70 · 30/11/2026 · Cormorant usa números estilo antigo (1 vira ı, 10 parece Io): códigos, preços e % em Montserrat (veio de gaya-spa)
