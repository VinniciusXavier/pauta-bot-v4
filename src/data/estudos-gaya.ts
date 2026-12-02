import type { Estudo } from '../types';

/** 12 criativos reais da Gaya estudados camada por camada (30/11/2026). */
export const ESTUDOS_GAYA: Estudo[] = [
 {
  "id": "gaya-spa-es1",
  "titulo": "Gaya Spa – Story Mês do Cliente: autopresente com foto imersiva",
  "origem": "Criativo 4 stories.png · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/1.jpg",
  "fundo": "linear-gradient(135deg, #462910 0%, #2D190A 100%)",
  "cores": [
   "#2D190A",
   "#462910",
   "#A04A2A",
   "#ECE9DF",
   "#B5957A",
   "#48492E"
  ],
  "adotar": [
   "Escurecimento quente em marrom e oliva em toda foto de story, nunca preto neutro",
   "Coluna de texto alinhada à esquerda em no máximo 60% da largura, sem cobrir rosto nem olhos",
   "Serifa display na headline e sans humanista no restante, no máximo 2 famílias",
   "Faixa sólida #A04A2A para uma única frase de objeção ou benefício",
   "Botão em pílula #ECE9DF com texto #A04A2A em caixa alta"
  ],
  "evitar": [
   "Oferta só em bold no meio do parágrafo, sem cor nem tamanho de destaque",
   "Condição de uso menor que 26px ou fora do alinhamento do bloco",
   "Botão desenhado em story sem sticker de link ou seta indicando a ação",
   "Termos vagos como 'benefício' no lugar de 'desconto' ou 'OFF'"
  ],
  "tags": [
   "gaya-spa",
   "story",
   "day-spa",
   "autocuidado",
   "mes-do-cliente",
   "desconto-pix",
   "foto-full-bleed",
   "serifa-display",
   "faixa-terracota",
   "tom-quente"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – Story Mês do Cliente: autopresente com foto imersiva",
   "tipo_peca": "story",
   "formato_px": "1080x1920",
   "pecas": 1,
   "segmento": "Day spa",
   "objetivo": "venda (agendamento com desconto via pix)",
   "conceito": "Reposicionar o vale-presente como um presente para si mesma: a cliente se dá um momento de pausa, e o autocuidado deixa de ser visto como luxo.",
   "composicao": "A foto ocupa o quadro inteiro (full bleed) e leva um escurecimento quente, puxado para marrom e oliva. Todo o texto fica numa coluna alinhada à esquerda, com margem de uns 130px, entre y≈540 e y≈1380 (de 28% a 72% da altura). A coluna usa no máximo 60% da largura e deixa o rosto da modelo livre à direita. A leitura segue esta ordem: logo pequeno, headline em serifa, faixa terracota com a frase de quebra de objeção, parágrafo com a oferta, botão claro e rodapé com a condição. O olhar começa no rosto, iluminado no alto à direita, e desce até o texto. A cabeceira de ferro em leque funciona como moldura radial atrás da cabeça. Sobram uns 28% de área escura e vazia embaixo, o que deixa espaço para sticker de link ou de enquete. Há uma incoerência: o rodapé está centralizado e o resto do bloco está alinhado à esquerda.",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "Serifa display de contraste suave e terminais orgânicos, parecida com Gloock ou Fraunces Soft (a ficha não traz camadas, então a fonte não está confirmada)",
     "tamanho_px": 58,
     "peso_estilo": "Regular, caixa alta e baixa",
     "cor": "#ECE9DF",
     "observacao": "Duas linhas com entrelinha apertada (~1.0). Combina com o 'gaya' do logo e dá o tom artesanal e acolhedor."
    },
    {
     "papel": "apoio",
     "fonte": "Sans humanista parecida com Fira Sans",
     "tamanho_px": 34,
     "peso_estilo": "Bold",
     "cor": "#ECE9DF",
     "observacao": "Fica dentro de uma faixa #A04A2A com cantos de ~12px, de 570x100px. É a frase de quebra de objeção ('O autocuidado não é um luxo!')."
    },
    {
     "papel": "apoio",
     "fonte": "Sans humanista parecida com Fira Sans",
     "tamanho_px": 34,
     "peso_estilo": "Regular, com o trecho da oferta em Bold",
     "cor": "#ECE9DF",
     "observacao": "Três linhas com entrelinha de ~1.3. Só '15% do benefício' fica em bold, sem mudar de cor."
    },
    {
     "papel": "CTA",
     "fonte": "Sans humanista parecida com Fira Sans",
     "tamanho_px": 26,
     "peso_estilo": "Bold, caixa alta, tracking +5%",
     "cor": "#A04A2A",
     "observacao": "Botão em pílula #E3DCCB/#ECE9DF de ~425x70px e raio de ~14px. Num story ele é só decorativo e precisa de um sticker de link perto."
    },
    {
     "papel": "rodapé",
     "fonte": "Sans humanista parecida com Fira Sans",
     "tamanho_px": 22,
     "peso_estilo": "Regular, com os dias em Bold",
     "cor": "#FFFFFF",
     "observacao": "Condição de uso centralizada em y≈1370. É pequena demais para uma informação que decide a compra."
    }
   ],
   "paleta": [
    {
     "hex": "#2D190A",
     "funcao": "fundo"
    },
    {
     "hex": "#462910",
     "funcao": "fundo"
    },
    {
     "hex": "#A04A2A",
     "funcao": "destaque"
    },
    {
     "hex": "#ECE9DF",
     "funcao": "texto"
    },
    {
     "hex": "#B5957A",
     "funcao": "detalhe"
    },
    {
     "hex": "#48492E",
     "funcao": "detalhe"
    }
   ],
   "tecnicas": [
    "foto full bleed com escurecimento quente em marrom e oliva (multiply ~#2D190A)",
    "faixa sólida terracota atrás da frase de quebra de objeção",
    "bold pontual na oferta dentro do parágrafo",
    "botão em pílula clara com texto terracota (inversão da faixa)",
    "bloco de texto ao lado do sujeito, sem cobrir os olhos",
    "elemento de cena (cabeceira em leque) usado como moldura radial",
    "rodapé com escassez de agenda (dias específicos)"
   ],
   "oferta": "Mês do Cliente: 15% de benefício no pagamento via pix, só para agendamentos às terças e quintas de setembro.",
   "copy": {
    "headlines": [
     "O presente que você merece se dar!",
     "O autocuidado não é um luxo!"
    ],
    "ctas": [
     "RESERVE O SEU MOMENTO"
    ],
    "padrao": "Reenquadramento emocional (o presente é para você) + quebra de objeção (não é luxo) + oferta com gatilho de data (Mês do Cliente, % via pix) + CTA de posse ('seu momento') + restrição de agenda no rodapé"
   },
   "fotografia": "Mulher adulta de 30 a 40 anos, deitada de olhos fechados e com a cabeça para trás, em estado de relaxamento durante o tratamento. Close lateral em contra-plongée, com o rosto no terço superior direito. Luz baixa e quente vinda de trás, com sombra de folhagem projetada na parede. Manta de feltro oliva no primeiro plano. O tratamento é dessaturado e quente, em âmbar, marrom e oliva, com grão leve e aspecto de frame de vídeo.",
   "funciona": [
    "A foto vende a sensação, não o serviço. A pessoa de olhos fechados e a luz âmbar passam pausa na hora, sem precisar de legenda.",
    "A paleta da imagem e a paleta do Brand Kit (#A04A2A, #ECE9DF, #48492E) parecem do mesmo mundo, então a peça fica com cara de marca e não de anúncio.",
    "A faixa terracota cria um segundo ponto de entrada e responde à objeção principal do segmento (preço/luxo) antes de mostrar a oferta.",
    "O texto alinhado à esquerda numa coluna estreita preserva o rosto e respeita as zonas seguras do story."
   ],
   "enfraquece": [
    "'15% do benefício' é ambíguo. O certo seria '15% OFF' ou '15% de desconto', e o número deveria aparecer em cor ou num tamanho maior que o do parágrafo, não só em bold.",
    "A condição (terças e quintas de setembro) está em 22px, centralizada e fora do alinhamento do bloco. É lida por último e com esforço.",
    "Num story, o botão não é clicável e não há indicação de sticker ou de 'arraste'. O logo também está pequeno (~160px) e quase some sobre a foto."
   ],
   "nota": 7,
   "nota_motivo": "Direção de arte forte e coerente com a marca, com uma foto que vende o estado emocional. Perde pontos porque a oferta fica escondida e mal redigida, a condição está escondida no rodapé e o CTA não funciona no formato.",
   "receita": "Use uma foto full bleed de uma cliente relaxada (olhos fechados, luz quente baixa) com escurecimento em #2D190A, deixando o rosto no terço superior direito. À esquerda, com margem de 130px: logo, headline em serifa de 58px em #ECE9DF com um reenquadramento emocional, faixa #A04A2A com a quebra de objeção em sans bold de 34px e parágrafo com a oferta, com o número destacado em #C9B791 ou num tamanho maior. Embaixo vão a pílula #ECE9DF com o CTA em #A04A2A e a condição em 26px, mantendo o mesmo alinhamento. Reserve os 25% inferiores para o sticker de link.",
   "adotar": [
    "Escurecimento quente em marrom e oliva em toda foto de story, nunca preto neutro",
    "Coluna de texto alinhada à esquerda em no máximo 60% da largura, sem cobrir rosto nem olhos",
    "Serifa display na headline e sans humanista no restante, no máximo 2 famílias",
    "Faixa sólida #A04A2A para uma única frase de objeção ou benefício",
    "Botão em pílula #ECE9DF com texto #A04A2A em caixa alta"
   ],
   "evitar": [
    "Oferta só em bold no meio do parágrafo, sem cor nem tamanho de destaque",
    "Condição de uso menor que 26px ou fora do alinhamento do bloco",
    "Botão desenhado em story sem sticker de link ou seta indicando a ação",
    "Termos vagos como 'benefício' no lugar de 'desconto' ou 'OFF'"
   ],
   "tags": [
    "gaya-spa",
    "story",
    "day-spa",
    "autocuidado",
    "mes-do-cliente",
    "desconto-pix",
    "foto-full-bleed",
    "serifa-display",
    "faixa-terracota",
    "tom-quente"
   ]
  }
 },
 {
  "id": "gaya-spa-es2",
  "titulo": "Gaya Spa – Aniversário com preço De/Por em moldura clássica",
  "origem": "magnific_gere-essa-imagem-em-1080x_rlCanrZxtc.png · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/2.jpg",
  "fundo": "linear-gradient(135deg, #E6D8C6 0%, #F0E3D4 100%)",
  "cores": [
   "#F0E3D4",
   "#E6D8C6",
   "#323319",
   "#2F3A22",
   "#947A59",
   "#C0AD95"
  ],
  "adotar": [
   "Barra de preço dividida: claro e riscado de um lado, verde-oliva com preço branco do outro",
   "Nome do serviço sozinho na linha, em serifada caixa alta ocupando ~85% da largura",
   "Condições da oferta sempre com ícone de linha em círculo dourado",
   "Foto do procedimento em ação, com luz quente, sangrando pela borda e fundida ao bege",
   "Dourado só em ornamentos e palavras-chave, verde-oliva no texto principal"
  ],
  "evitar": [
   "Motivo da promoção maior que o nome do serviço",
   "Mais de 6 blocos de texto ou texto menor que 18px (em 1080px de largura)",
   "Peça sem CTA e sem canal de agendamento ou vale-presente",
   "Formatos fora do padrão Meta (usar 1080x1350 ou 1080x1920)"
  ],
  "tags": [
   "day spa",
   "estética facial",
   "microagulhamento",
   "preço de-por",
   "promoção de aniversário",
   "verde-oliva e dourado",
   "moldura ornamental",
   "serifada caixa alta",
   "oferta com prazo",
   "feed 4:5"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – Aniversário com preço De/Por em moldura clássica",
   "tipo_peca": "ad feed",
   "formato_px": "896x1200 (proporção 3:4; o nome do arquivo indica que a ideia era 1080x1440)",
   "pecas": 1,
   "segmento": "Day spa estética",
   "objetivo": "venda direta de procedimento com prazo (agendamento ou voucher)",
   "conceito": "O aniversário da marca justifica um desconto com prazo em um procedimento só (microagulhamento), em clima de spa de luxo bege e dourado.",
   "composicao": "Coluna central e simétrica nos 45% de cima: logo (y≈30–135), moldura ornamental com cantos recortados e losangos de 4 pontas (y≈165–380), nome do serviço em caixa alta de ponta a ponta (y≈405–470), subtítulo entre fios horizontais e mais duas linhas de benefício. A metade de baixo vira um grid assimétrico: à esquerda, a barra de preço De/Por (x≈60–775, y≈605–738) e uma coluna de 3 ícones em círculo com divisórias finas. À direita, a foto da cliente em perfil e a mão com dermapen, que sangra pela borda direita. Fecha com uma faixa de 3 benefícios em cartão claro (y≈1045–1145) e um rodapé verde-oliva. A leitura segue esta ordem: ANIVERSÁRIO, MICROAGULHAMENTO, 200, condições. Quase não sobra respiro: só as folhas nos cantos (palmeira no alto à esquerda, ramo em marca d'água no alto à direita, folhagem embaixo) quebram a rigidez.",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "Serifada clássica de caixa alta, tipo Cinzel / Trajan Pro",
     "tamanho_px": 72,
     "peso_estilo": "SemiBold, caixa alta, degradê dourado",
     "cor": "#9A7448",
     "observacao": "'ANIVERSÁRIO' é o maior texto da peça e fica dentro da moldura. O gancho é a data comemorativa, não o serviço."
    },
    {
     "papel": "apoio",
     "fonte": "Sans geométrica, tipo Montserrat",
     "tamanho_px": 24,
     "peso_estilo": "Medium, caixa alta, tracking ~300",
     "cor": "#3A3A22",
     "observacao": "'PROMOÇÃO DE' e 'GAYA SPA' (dourado) ficam acima e abaixo da headline, como num selo."
    },
    {
     "papel": "headline",
     "fonte": "Serifada de caixa alta, tipo Cinzel / Playfair Display SC",
     "tamanho_px": 56,
     "peso_estilo": "Bold, caixa alta",
     "cor": "#2F3520",
     "observacao": "O nome do serviço ocupa quase toda a largura útil (~780px). Uma palavra longa só funciona porque é a única na linha."
    },
    {
     "papel": "apoio",
     "fonte": "Montserrat / Poppins",
     "tamanho_px": 20,
     "peso_estilo": "SemiBold, caixa alta, tracking ~100",
     "cor": "#8E6A42",
     "observacao": "O subtítulo do benefício técnico fica entre dois fios dourados finos."
    },
    {
     "papel": "apoio",
     "fonte": "Inter / Montserrat",
     "tamanho_px": 20,
     "peso_estilo": "Regular, caixa baixa, centralizado",
     "cor": "#2A2A1E",
     "observacao": "Benefício emocional em 2 linhas"
    },
    {
     "papel": "preço",
     "fonte": "Serifada didone, tipo Playfair Display / Bodoni",
     "tamanho_px": 88,
     "peso_estilo": "Regular/Medium, numerais",
     "cor": "#FFFFFF",
     "observacao": "'200' em branco no bloco verde. O '350' vem no mesmo tamanho, em verde-escuro, com risco dourado na diagonal. 'DE R$' e 'POR R$' entram empilhados em ~20px serifado."
    },
    {
     "papel": "rodapé",
     "fonte": "Montserrat",
     "tamanho_px": 18,
     "peso_estilo": "Regular caixa alta + Bold nas datas",
     "cor": "#2A2A1E",
     "observacao": "Condições ao lado de ícones de linha em círculos de ~60px com contorno dourado. Na faixa final, os benefícios aparecem em ~15px."
    }
   ],
   "paleta": [
    {
     "hex": "#F0E3D4",
     "funcao": "fundo"
    },
    {
     "hex": "#E6D8C6",
     "funcao": "detalhe"
    },
    {
     "hex": "#323319",
     "funcao": "texto"
    },
    {
     "hex": "#2F3A22",
     "funcao": "destaque"
    },
    {
     "hex": "#947A59",
     "funcao": "destaque"
    },
    {
     "hex": "#C0AD95",
     "funcao": "detalhe"
    },
    {
     "hex": "#FFFFFF",
     "funcao": "texto"
    }
   ],
   "tecnicas": [
    "moldura ornamental com cantos chanfrados e losangos de 4 pontas como selo da campanha",
    "headline em dourado com degradê sutil (efeito de metal)",
    "barra de preço dividida: metade clara com preço riscado e metade verde-oliva com o preço novo em branco",
    "preço antigo riscado em diagonal dourada",
    "fios horizontais finos ladeando o subtítulo",
    "ícones de linha em círculos com contorno dourado e divisórias de 1px",
    "foto sangrando pela borda direita e fundida ao bege com degradê",
    "folhagem desfocada nos cantos e ramo em marca d'água (opacidade ~20%)",
    "faixa de benefícios em cartão com 3 colunas e divisórias verticais",
    "luz quente de vela no canto inferior direito reforçando o clima"
   ],
   "oferta": "Microagulhamento de R$ 350 por R$ 200. Válido de 22/06 a 20/07, pagamento via Pix, agendamentos de segunda a quinta-feira.",
   "copy": {
    "headlines": [
     "Promoção de Aniversário Gaya Spa",
     "Microagulhamento",
     "Renovação e estímulo de colágeno",
     "Pele mais firme, uniforme e rejuvenescida de dentro para fora."
    ],
    "ctas": [],
    "padrao": "[Motivo da promoção] + [NOME DO SERVIÇO] + [benefício técnico] + [benefício sensorial em 1 frase] + De R$X por R$Y + 3 condições com ícone (prazo / pagamento / dias) + 3 benefícios emocionais"
   },
   "fotografia": "Mulher de ~30–40 anos, de olhos fechados e relaxada, deitada de perfil (rosto virado para a esquerda) com a cabeça sobre uma toalha enrolada. Mãos de profissional com luva branca aplicam o dermapen na testa. Luz quente e difusa, fundo desfocado com velas e plantas, tons bege e pêssego e pele suave. Recorte em plano próximo (rosto e ombro), ocupando o terço inferior direito. A imagem tem cara de IA: bonita, mas genérica.",
   "funciona": [
    "Preço De/Por bem legível: o bloco verde com '200' em branco é o ponto de maior contraste da peça",
    "As condições (prazo, Pix, dias da semana) ficam explícitas e escaneáveis com ícones, o que reduz dúvidas no direct",
    "A paleta oliva, dourado e bege conversa com o Brand Kit (#48492E, #C9B791, #ECE9DF) e passa ar de spa premium",
    "Mostrar o procedimento sendo feito (dermapen + luva) passa segurança técnica, e a expressão relaxada tira o medo da agulha"
   ],
   "enfraquece": [
    "Excesso de informação: 9 blocos de texto em uma peça de feed. A faixa de benefícios e o subtítulo poderiam sair e o miolo respiraria",
    "'ANIVERSÁRIO' compete com 'MICROAGULHAMENTO' em tamanho, e o serviço, que é o que vende, fica em segundo plano. Também não há CTA nem canal de agendamento/link",
    "O formato 896x1200 está fora do padrão (deveria ser 1080x1350 ou 1440), o texto pequeno do rodapé (~15px) some no celular e o terracota #A04A2A do kit não aparece"
   ],
   "nota": 7,
   "nota_motivo": "Oferta clara, preço com contraste forte e visual coerente com a marca. Perde pontos pela densidade de texto, pela falta de CTA, pela hierarquia dividida entre o motivo e o serviço e pelo formato fora do padrão.",
   "receita": "Fundo #F0E3D4 com folhagem desfocada nos cantos. Logo centralizado no topo e um selo/moldura dourada com o motivo da campanha em tamanho menor que o do serviço. Nome do serviço em serifada caixa alta verde #2F3A22 ocupando toda a largura, com o benefício técnico entre fios dourados logo abaixo. Na metade de baixo, a barra De (riscado) / Por (bloco verde com preço em branco), 2–3 condições com ícones em círculo à esquerda e a foto do procedimento sangrando à direita. Fechar com um CTA em pílula ('Agende pelo site' / 'Garanta seu vale-presente') no rodapé verde.",
   "adotar": [
    "Barra de preço dividida: claro e riscado de um lado, verde-oliva com preço branco do outro",
    "Nome do serviço sozinho na linha, em serifada caixa alta ocupando ~85% da largura",
    "Condições da oferta sempre com ícone de linha em círculo dourado",
    "Foto do procedimento em ação, com luz quente, sangrando pela borda e fundida ao bege",
    "Dourado só em ornamentos e palavras-chave, verde-oliva no texto principal"
   ],
   "evitar": [
    "Motivo da promoção maior que o nome do serviço",
    "Mais de 6 blocos de texto ou texto menor que 18px (em 1080px de largura)",
    "Peça sem CTA e sem canal de agendamento ou vale-presente",
    "Formatos fora do padrão Meta (usar 1080x1350 ou 1080x1920)"
   ],
   "tags": [
    "day spa",
    "estética facial",
    "microagulhamento",
    "preço de-por",
    "promoção de aniversário",
    "verde-oliva e dourado",
    "moldura ornamental",
    "serifada caixa alta",
    "oferta com prazo",
    "feed 4:5"
   ]
  }
 },
 {
  "id": "gaya-spa-es3",
  "titulo": "Gaya Spa – arco terracota + pílulas de texto (série de 3 serviços)",
  "origem": "GAYA TESTE.psd · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/3.jpg",
  "fundo": "linear-gradient(135deg, #4F5A3F 0%, #A65434 100%)",
  "cores": [
   "#A65434",
   "#4F5A3F",
   "#E6DDD0",
   "#91492D",
   "#FFFFFF",
   "#C37A66"
  ],
  "adotar": [
   "Arco terracota com logo centralizado como assinatura fixa da série",
   "Margem esquerda única para headline, pílulas e CTA",
   "Uma ideia por linha nas pílulas oliva, com o serviço em bold italic",
   "Fotos sem rosto, focadas em mãos e textura, com grade quente",
   "CTA em pílula clara com seta em círculo"
  ],
  "evitar": [
   "Headline abaixo de 60px em 1080x1350",
   "Elementos vermelhos ou saturados na foto que competem com o terracota",
   "Peça de performance sem oferta, vale-presente ou condição",
   "Hex fora do Brand Kit (#A65434 e #91492D no lugar de #A04A2A)"
  ],
  "tags": [
   "day spa",
   "arco terracota",
   "pílulas de texto",
   "SS BigBang",
   "Brevia",
   "massagem",
   "4:5",
   "série de serviços",
   "bem-estar premium",
   "agendamento"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – arco terracota + pílulas de texto (série de 3 serviços)",
   "tipo_peca": "ad feed",
   "formato_px": "1080x1350 (4:5)",
   "pecas": 3,
   "segmento": "Day spa premium",
   "objetivo": "agendamento / lead de serviço",
   "conceito": "O spa como pausa: a foto do toque terapêutico vista por um arco terracota com o logo, como se fosse uma janela, com uma promessa curta de alívio e o CTA de agendar.",
   "composicao": "O PSD tem 3 pranchetas: 01 Dia da Noiva, 02 Estética médica e 03 Massagem com pedras quentes. Só a 03 aparece no render. Ela foi analisada a fundo e as outras pelas camadas. Na 03, a foto ocupa a tela toda (sangrada) e uma moldura vetorial terracota cobre o topo, de 0 a ~635px. É um arco duplo: uma ponta em 'V' no centro, em y=0, e a curva interna abre a foto como um portal. O logo gayaSPA fica centralizado no arco (368–712 x 143–195, ~344px de largura). O bloco de texto é alinhado à esquerda com margem fixa de x=125 no terço inferior: headline em y=799–898, 3 pílulas verdes de y=915 a 1062 (largura crescente: 439, 452 e 505px, em escada), CTA em pílula clara de y=1116 a 1179 (668px de largura, seta no círculo à direita). A ordem de leitura é logo → mãos/pedra (centro óptico em ~y=600) → headline → apoio → CTA. Embaixo, ~170px ficam livres (toalha e maca). Nas pranchetas 01 e 02 o texto vai para a esquerda (x≈64–74), com headline grande de 4 linhas, foto à direita e logo pequeno no topo à esquerda (x=64–266).",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "SS BigBang Regular",
     "tamanho_px": 48,
     "peso_estilo": "Display serifada de contraste alto, caixa alta e baixa (Title Case)",
     "cor": "#FFFFFF",
     "observacao": "A ficha diz 29,2, mas no render fica ~48px (2 linhas em 99px). Nas pranchetas 01 e 02 é 62,5 na ficha (~100px), em 4 linhas estreitas. Na 02 tem mistura: 'Sua Melhor Versão, Com' em SS BigBang e 'Naturalidade.' em Brevia Light Italic do mesmo tamanho."
    },
    {
     "papel": "apoio",
     "fonte": "Brevia Light + Brevia Bold Italic",
     "tamanho_px": 24,
     "peso_estilo": "Light para o texto corrido, Bold Italic para o benefício",
     "cor": "#FFFFFF",
     "observacao": "Cada linha fica numa pílula própria, verde oliva, com cantos de ~6px. Os nomes dos serviços ('massagens terapêuticas', 'banhos de imersão...') vão em bold italic."
    },
    {
     "papel": "CTA",
     "fonte": "Brevia Bold",
     "tamanho_px": 26,
     "peso_estilo": "Bold em caixa alta",
     "cor": "#91492D",
     "observacao": "Pílula #E6DDD0 com raio total e seta num círculo de contorno terracota à direita. Nas pranchetas 01 e 02 a pílula é escura e o texto #D1C5B8."
    },
    {
     "papel": "rodapé",
     "fonte": "Logo vetorial gayaSPA",
     "tamanho_px": 52,
     "peso_estilo": "'gaya' em script geométrico minúsculo e 'SPA' em serifada caixa alta",
     "cor": "#E6DDD0",
     "observacao": "Símbolo de palmeira/estrela à esquerda. Fica centralizado sobre o terracota."
    }
   ],
   "paleta": [
    {
     "hex": "#A65434",
     "funcao": "fundo"
    },
    {
     "hex": "#4F5A3F",
     "funcao": "destaque"
    },
    {
     "hex": "#E6DDD0",
     "funcao": "destaque"
    },
    {
     "hex": "#91492D",
     "funcao": "texto"
    },
    {
     "hex": "#FFFFFF",
     "funcao": "texto"
    },
    {
     "hex": "#C37A66",
     "funcao": "detalhe"
    },
    {
     "hex": "#D1C5B8",
     "funcao": "texto"
    }
   ],
   "tecnicas": [
    "Moldura vetorial em arco que faz de janela/portal para a foto",
    "Foto sangrada com degradê por cima para segurar o texto",
    "Texto de apoio em pílulas separadas por linha, com largura em escada",
    "Palavras-chave em bold italic dentro do texto light",
    "Mistura de serifada display com itálico light na mesma headline (prancheta 02)",
    "CTA em pílula com seta dentro de círculo",
    "Mesmo grupo duplicado em Soft Light/Hard Light por cima para unificar a cor (grade quente)",
    "Preenchimento generativo para estender a foto além do quadro"
   ],
   "oferta": "",
   "copy": {
    "headlines": [
     "Uma Pausa Necessária Para o Seu Corpo e a Mente.",
     "Antes de dizer ‘Sim’, viva o seu momento.",
     "Sua Melhor Versão, Com Naturalidade."
    ],
    "ctas": [
     "AGENDE SUA SESSÃO AGORA",
     "FAÇA JÁ SUA RESERVA",
     "Agende sua avaliação estética"
    ],
    "padrao": "Headline emocional de benefício (pausa, momento, melhor versão), sem preço, seguida de 'verbo de alívio + nossos [serviço em bold] + qualificador premium (alto padrão, alta performance, excelência)' e CTA 'Agende/Faça sua reserva'."
   },
   "fotografia": "Close de procedimento (massagem com pedra quente nas costas), sem rosto: só mãos femininas de unhas nude e pele com óleo. Luz natural difusa, cortina branca ao fundo, baixa profundidade de campo. Grade quente puxada para terracota e pêssego, com uma blusa vermelha da terapeuta estourando no canto superior esquerdo. Enquadramento de cima em diagonal, com a pedra como ponto focal à direita. As pranchetas 01 e 02 indicam mulher adulta (noiva, estética) com o sujeito à direita.",
   "funciona": [
    "O arco terracota com o logo deixa a peça reconhecível sem ler o texto e funciona como sistema para a série",
    "As pílulas verdes garantem leitura sobre a pele clara sem escurecer a foto toda e trazem o oliva do Brand Kit",
    "A foto de toque com pedra comunica o serviço em 1 segundo e é sensorial, não genérica",
    "A margem esquerda fixa em x=125 alinha headline, pílulas e CTA num eixo só"
   ],
   "enfraquece": [
    "A headline em ~48px é pequena para o feed de 1080. O arco e o logo levam ~45% da altura e a promessa fica menor que a marca",
    "A blusa vermelha (#BC3825) no canto superior esquerdo briga com o terracota e puxa o olho para fora",
    "Não há oferta nem gatilho (vale-presente, preço, primeira sessão), num anúncio de performance com CTA de agendar. 'Banhos de imersão de alta performance' soa forçado"
   ],
   "nota": 7,
   "nota_motivo": "O sistema visual é sólido, de marca, e dá para replicar em série. Perde pontos como peça de performance: a headline é pequena, falta oferta ou motivo para agir agora e há ruído de cor na foto. O terracota usado (#A65434) também se desvia do Brand Kit (#A04A2A).",
   "receita": "Foto sangrada de close de procedimento (mãos, produto, textura) com grade quente. Por cima, a moldura em arco #A04A2A ocupando no máximo 35% do topo, com o logo centralizado. No terço inferior, margem esquerda fixa: headline SS BigBang de 64–72px em 2 linhas, 2–3 pílulas #48492E com Brevia Light 24px e o serviço em Bold Italic, depois o CTA em pílula #ECE9DF com Brevia Bold caixa alta #A04A2A e seta circular. Coloque uma oferta ou o vale-presente numa pílula própria.",
   "adotar": [
    "Arco terracota com logo centralizado como assinatura fixa da série",
    "Margem esquerda única para headline, pílulas e CTA",
    "Uma ideia por linha nas pílulas oliva, com o serviço em bold italic",
    "Fotos sem rosto, focadas em mãos e textura, com grade quente",
    "CTA em pílula clara com seta em círculo"
   ],
   "evitar": [
    "Headline abaixo de 60px em 1080x1350",
    "Elementos vermelhos ou saturados na foto que competem com o terracota",
    "Peça de performance sem oferta, vale-presente ou condição",
    "Hex fora do Brand Kit (#A65434 e #91492D no lugar de #A04A2A)"
   ],
   "tags": [
    "day spa",
    "arco terracota",
    "pílulas de texto",
    "SS BigBang",
    "Brevia",
    "massagem",
    "4:5",
    "série de serviços",
    "bem-estar premium",
    "agendamento"
   ],
   "fontes_do_arquivo": [
    "SSBigBang-Regular",
    "Brevia-Light",
    "Brevia-Bold",
    "Brevia-LightItalic"
   ],
   "textos_do_arquivo": [
    "Antes de\rdizer ‘Sim’,\rviva o seu\rmomento.",
    "Um protocolo exclusivo para\rvocê viver o seu Dia da Noiva\rcom calma, cuidado humanizado\re a estrutura de alto padrão do Gaya SPA",
    "FAÇA JÁ SUA RESERVA",
    "Sua Melhor\rVersão, Com",
    "Naturalidade.",
    "Suavize linhas de expressão e previna o envelhecimento com a precisão e a excelência da nossa estética médica.",
    "Agende sua avaliação estética",
    "Uma Pausa Necessária\rPara o Seu Corpo e a Mente.",
    "Liberte-se das tensões do dia a dia\rcom nossas massagens terapêuticas\re banhos de imersão de alta performance.",
    "Agende sua SESSÃO AGORA"
   ]
  }
 },
 {
  "id": "gaya-spa-es4",
  "titulo": "Gaya Spa – Mês de Aniversário: cupom Botox + Limpeza de Pele",
  "origem": "POST GAYA ANIVERSARIO.png · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/4.jpg",
  "fundo": "linear-gradient(135deg, #F4CE93 0%, #FBF1E3 100%)",
  "cores": [
   "#FBF1E3",
   "#F4CE93",
   "#DDAF79",
   "#8E4A30",
   "#48492E",
   "#C9B791"
  ],
  "adotar": [
   "Oferta sempre dentro de um cupom picotado, centralizado e com ~75% da largura",
   "Só o termo da oferta muda de cor (#48492E), nunca a frase inteira",
   "Selo circular com linha fina e estrela de 4 pontas como marca de campanha",
   "CTA em pílula #8E4A30 com sombra e verbo de posse em 1ª pessoa",
   "Logo gigante sangrando pela borda como assinatura"
  ],
  "evitar": [
   "Balões ou confetes de stock em dourado metálico saturado",
   "Foto de fundo abaixo de ~30% de opacidade quando ela não comunica nada",
   "Oferta sazonal sem prazo ou condição escrita",
   "Fechar a arte sem revisar acentos e sinais soltos"
  ],
  "tags": [
   "gaya-spa",
   "aniversario",
   "cupom-picotado",
   "cross-sell",
   "estetica",
   "paleta-terracota-creme",
   "serif-display",
   "cta-pilula",
   "oferta-percentual",
   "feed-4x5"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – Mês de Aniversário: cupom Botox + Limpeza de Pele",
   "tipo_peca": "ad feed",
   "formato_px": "1080x1350",
   "pecas": 1,
   "segmento": "day spa estética",
   "objetivo": "venda (cross-sell com desconto)",
   "conceito": "Um cupom de presente de aniversário: quem compra Botox ganha 50% OFF na Limpeza de Pele.",
   "composicao": "Coluna única centralizada em 4 blocos verticais. 1) Selo circular no topo, entre y≈0 e 290, com cerca de 32% da largura e centralizado. 2) Cupom picotado no centro óptico, entre y≈370 e 660, com 77% da largura (x≈120–955); é o maior peso visual e a primeira leitura depois do selo. 3) Botão pílula do CTA logo abaixo, entre y≈750 e 840, com ~57% da largura e sombra projetada. 4) Logotipo 'gaya' gigante, cortado pela borda inferior e alinhado à direita, funcionando como assinatura e textura. Balões dourados em diagonal (estrelas no canto superior direito, balões redondos no inferior esquerdo) emolduram a peça e levam o olho em Z até o centro. Ao fundo, foto de rosto em close com opacidade ~10–15%, quase marca d'água, só na metade de cima. Há bastante respiro entre o CTA e o rodapé (~150px) e todo o texto é centralizado.",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "Serif display de traço art nouveau, terminais curvos e 'e' com barra inclinada (família não identificada na ficha; parecida com Kaftan/Bogart/Gloock)",
     "tamanho_px": 88,
     "peso_estilo": "Regular, 3 linhas centralizadas, entrelinha ~1.0",
     "cor": "#8E4A30",
     "observacao": "O termo da oferta '50% OFF' muda de cor para verde-oliva #48492E e não ganha mais peso, só cor. Tem um sinal estranho (acento ou apóstrofo) sobre o 'na' da 2ª linha que parece erro de diagramação."
    },
    {
     "papel": "apoio",
     "fonte": "Serif de alto contraste e condensada (tipo Cormorant/Bodoni Light) em 'ANIVERSÁRIO'",
     "tamanho_px": 52,
     "peso_estilo": "Light, caixa-alta",
     "cor": "#8E4A30",
     "observacao": "Fica no meio do selo circular, cercado por linha fina de 1–2px e duas estrelinhas de 4 pontas."
    },
    {
     "papel": "rodapé",
     "fonte": "Sans geométrica (tipo Montserrat/Josefin Sans) em 'MÊS DE' e 'GAYA SPA'",
     "tamanho_px": 24,
     "peso_estilo": "Light/Regular, caixa-alta, tracking ~300",
     "cor": "#8E4A30",
     "observacao": "Faz o contraponto do serif condensado dentro do selo."
    },
    {
     "papel": "CTA",
     "fonte": "A mesma serif display da headline",
     "tamanho_px": 40,
     "peso_estilo": "Regular, caixa-alta, tracking apertado",
     "cor": "#FBF1E3",
     "observacao": "Texto claro sobre pílula #8E4A30 com raio total e sombra difusa escura (~30% de opacidade, deslocada para baixo)."
    }
   ],
   "paleta": [
    {
     "hex": "#FBF1E3",
     "funcao": "fundo"
    },
    {
     "hex": "#F4CE93",
     "funcao": "destaque"
    },
    {
     "hex": "#DDAF79",
     "funcao": "destaque"
    },
    {
     "hex": "#8E4A30",
     "funcao": "texto"
    },
    {
     "hex": "#48492E",
     "funcao": "destaque"
    },
    {
     "hex": "#C9B791",
     "funcao": "detalhe"
    }
   ],
   "tecnicas": [
    "Cupom com borda picotada (selo postal) e degradê horizontal #DDAF79 → #FED98A",
    "Palavra da oferta em cor de contraste (verde-oliva) dentro de uma headline marrom",
    "Selo circular de campanha com linha fina e estrelinhas de 4 pontas",
    "Balões metálicos dourados recortados (PNG 3D) nos cantos opostos, em diagonal",
    "Logotipo gigante sangrando pela borda inferior como assinatura",
    "Foto de rosto em close quase transparente como textura de fundo",
    "Botão pílula com sombra projetada para parecer clicável"
   ],
   "oferta": "Compre Botox e ganhe 50% OFF na Limpeza de Pele (campanha do Mês de Aniversário Gaya Spa; sem prazo nem condições escritas)",
   "copy": {
    "headlines": [
     "Compre Botox e ganhe 50% OFF na Limpeza de Pele.",
     "Mês de Aniversário Gaya Spa"
    ],
    "ctas": [
     "GARANTIR MEU DESCONTO!"
    ],
    "padrao": "Selo da ocasião + 'Compre [serviço âncora] e ganhe [X% OFF] no [serviço complementar]' + CTA de posse em 1ª pessoa ('Garantir meu…')"
   },
   "fotografia": "Close lateral de um rosto feminino adulto (~30–40 anos), de olhos fechados e relaxado, com mão tocando a face (gesto de procedimento). Luz suave e difusa, sem contraste. A foto foi dessaturada e clareada até sobrar quase só textura (~10–15% de opacidade) sobre o creme e não carrega informação. Os únicos elementos 'fotográficos' fortes são os balões metálicos de stock em 3D.",
   "funciona": [
    "A oferta está inteira em uma frase dentro de um cupom: dá para entender em 2 segundos",
    "Cor só na oferta (#48492E sobre marrom) cria um ponto de foco sem pesar",
    "A paleta creme, caramelo e terracota segura o tom premium de spa mesmo numa promoção",
    "O CTA em 1ª pessoa, num botão com cara de clicável, puxa a ação"
   ],
   "enfraquece": [
    "Os balões de stock em dourado metálico saturado (#F4CE93 brilhante) puxam a peça para festa infantil e brigam com o tom sofisticado do spa",
    "A foto de fundo está tão apagada que não mostra nem o resultado nem o procedimento; falta pele, falta rosto, falta prova",
    "Não há prazo, preço nem 'válido até' (a urgência do mês não aparece), e tem um sinal solto sobre o 'na' que parece erro"
   ],
   "nota": 6,
   "nota_motivo": "A oferta é clara e bem hierarquizada, e o cupom é um bom recurso. Perde pontos pelos balões genéricos que baixam o posicionamento, pela foto inútil, pela falta de urgência ou prazo e por um erro de diagramação visível.",
   "receita": "Fundo #FBF1E3 com um selo circular da campanha no topo (serif condensada + sans com tracking largo). No centro, um cupom picotado em degradê caramelo com a oferta em serif display #8E4A30 em 3 linhas e o número do desconto em #48492E. Abaixo, uma pílula #8E4A30 com CTA em 1ª pessoa e o logo gigante sangrando no rodapé. Troque os balões por um elemento do próprio spa (folhagem, toalha, pedras, laço de vale-presente) e use uma foto de pele real com pelo menos 40% de presença.",
   "adotar": [
    "Oferta sempre dentro de um cupom picotado, centralizado e com ~75% da largura",
    "Só o termo da oferta muda de cor (#48492E), nunca a frase inteira",
    "Selo circular com linha fina e estrela de 4 pontas como marca de campanha",
    "CTA em pílula #8E4A30 com sombra e verbo de posse em 1ª pessoa",
    "Logo gigante sangrando pela borda como assinatura"
   ],
   "evitar": [
    "Balões ou confetes de stock em dourado metálico saturado",
    "Foto de fundo abaixo de ~30% de opacidade quando ela não comunica nada",
    "Oferta sazonal sem prazo ou condição escrita",
    "Fechar a arte sem revisar acentos e sinais soltos"
   ],
   "tags": [
    "gaya-spa",
    "aniversario",
    "cupom-picotado",
    "cross-sell",
    "estetica",
    "paleta-terracota-creme",
    "serif-display",
    "cta-pilula",
    "oferta-percentual",
    "feed-4x5"
   ]
  }
 },
 {
  "id": "gaya-spa-es5",
  "titulo": "Gaya Spa – Dia dos Namorados casal de roupão",
  "origem": "1080X1350 POST 3.PNG · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/5.jpg",
  "fundo": "linear-gradient(135deg, #E2C2AC 0%, #DCAD8E 100%)",
  "cores": [
   "#DCAD8E",
   "#E2C2AC",
   "#3F4A24",
   "#906646",
   "#472E18",
   "#FFFFFF"
  ],
  "adotar": [
   "Fotos reais do espaço com roupão branco e luz quente",
   "Headline serifada grande em verde-oliva da marca",
   "Copy em paralelismo de duas frases curtas antes do CTA",
   "Tarja da data ou ocasião sobreposta ao topo da headline",
   "Logo em selo circular centralizado no topo"
  ],
  "evitar": [
   "Usar o nome da marca como headline no lugar da oferta",
   "CTA em tom próximo ao fundo, pois a pílula tem de contrastar (#A04A2A ou #12130A)",
   "Fundo pêssego e ornamentos 3D genéricos fora do Brand Kit",
   "Texto de apoio em caixa translúcida de baixo contraste"
  ],
  "tags": [
   "day spa",
   "dia dos namorados",
   "casal",
   "vale-presente",
   "serif alto contraste",
   "degradê",
   "foto real",
   "sazonal",
   "bem-estar",
   "verde-oliva"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – Dia dos Namorados casal de roupão",
   "tipo_peca": "post",
   "formato_px": "1080x1350",
   "pecas": 1,
   "segmento": "Day spa",
   "objetivo": "venda (reserva/vale-presente de data sazonal)",
   "conceito": "Casal de roupão num abraço íntimo dentro do spa; o Dia dos Namorados vira motivo para presentear com bem-estar a dois.",
   "composicao": "Grid central e simétrico em 4:5. A foto ocupa uns 70% da altura (0–950px) e se dissolve num degradê pêssego que sobe da base até mais ou menos y=700. Leitura de cima para baixo: logo em círculo branco (~120px de diâmetro, centralizado em x=540, y=115), depois o rosto do casal no terço superior-central (beijo em ~x=600, y=450), a tarja 'Dia dos namorados' (x=225–635, y=810–845), a headline 'Gaya Spa' sangrando quase a largura toda (x=70–1010, y=830–1060), a caixa de texto translúcida com cantos arredondados (x=65–1010, y=1072–1190) e por fim a pílula de CTA sobreposta à borda inferior da caixa (x=198–876, y=1165–1220). Folhagem verde-escura cortada nos cantos superior direito e inferior esquerdo emoldura a cena na diagonal. Dois objetos 3D dourados (tipo pedra/gota) aparecem nas pontas da headline. Sobra uns 130px de respiro pêssego vazio abaixo do CTA.",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "Serif display de alto contraste e hastes finas (parecida com Gloock/Bodoni Moda; o arquivo é PNG achatado, então confirme no original)",
     "tamanho_px": 260,
     "peso_estilo": "Regular, alto contraste, caixa alta e baixa",
     "cor": "#3F4A24",
     "observacao": "Usa o nome da marca como headline. O 'G' e o 'p' descem além da linha de base e sobrepõem a tarja. O impacto visual é bom, mas a frase não diz nada sobre a oferta."
    },
    {
     "papel": "apoio",
     "fonte": "Sans geométrica (estilo Montserrat)",
     "tamanho_px": 30,
     "peso_estilo": "Regular",
     "cor": "#FFFFFF",
     "observacao": "Tarja 'Dia dos namorados' em retângulo verde #3F4A24 com cantos levemente arredondados, encaixada sobre o topo da headline."
    },
    {
     "papel": "apoio",
     "fonte": "Sans geométrica (estilo Montserrat)",
     "tamanho_px": 30,
     "peso_estilo": "Regular",
     "cor": "#FFFFFF",
     "observacao": "Duas linhas centralizadas dentro de uma caixa marrom translúcida (#472E18 a ~50%) com contorno verde fino. O contraste sobre o pêssego fica no limite."
    },
    {
     "papel": "CTA",
     "fonte": "Sans geométrica (estilo Montserrat)",
     "tamanho_px": 36,
     "peso_estilo": "Bold/ExtraBold, caixa alta",
     "cor": "#FFFFFF",
     "observacao": "Pílula em degradê caramelo (#906646→#C69471) sem contorno. Como fica próxima demais da cor do fundo, perde destaque."
    }
   ],
   "paleta": [
    {
     "hex": "#DCAD8E",
     "funcao": "fundo"
    },
    {
     "hex": "#E2C2AC",
     "funcao": "fundo"
    },
    {
     "hex": "#3F4A24",
     "funcao": "destaque"
    },
    {
     "hex": "#906646",
     "funcao": "detalhe"
    },
    {
     "hex": "#472E18",
     "funcao": "detalhe"
    },
    {
     "hex": "#FFFFFF",
     "funcao": "texto"
    }
   ],
   "tecnicas": [
    "degradê pêssego subindo da base que funde a foto com a área de texto",
    "headline gigante com o nome da marca sangrando a largura",
    "tarja sólida sobreposta à headline",
    "caixa de texto translúcida arredondada com CTA em pílula encaixada na borda",
    "folhagem verde recortada nos cantos como moldura",
    "objetos 3D dourados flutuando como ornamento",
    "logo em selo circular branco no topo central"
   ],
   "oferta": "",
   "copy": {
    "headlines": [
     "Gaya Spa",
     "Dia dos namorados"
    ],
    "ctas": [
     "RESERVE SUA EXPERIÊNCIA"
    ],
    "padrao": "Data sazonal + marca. Benefício em paralelismo ('Dois corpos relaxados. Uma conexão renovada.') + verbo de presente ('Presenteie o amor de vocês com…') + CTA de reserva."
   },
   "fotografia": "Casal adulto: ela com uns 30 anos, coque e argola dourada; ele com uns 50, grisalho. Os dois usam roupão waffle branco e estão de costas ou perfil, num abraço com o rosto encostado. É uma cena real do spa, com teto de palha, parede branca com fitas de LED verticais e arranjo de helicônias à esquerda. A luz é quente e difusa, o plano é médio fechado do quadril para cima e o tratamento puxa para o pêssego/âmbar com baixa saturação. A expressão de cumplicidade transmite intimidade sem sensualidade explícita.",
   "funciona": [
    "A foto real do ambiente com casal de roupão vende a experiência e o espaço ao mesmo tempo",
    "O paralelismo 'Dois corpos relaxados. Uma conexão renovada.' é curto e emocional",
    "O degradê integra foto e texto sem caixa dura e mantém o clima acolhedor",
    "A headline serifada em verde dá status de marca premium"
   ],
   "enfraquece": [
    "Não tem oferta, preço, nem menção a vale-presente ou prazo. A headline gasta o espaço mais nobre com o nome da marca em vez do benefício",
    "O CTA em caramelo sobre fundo pêssego tem pouco contraste e não salta. A caixa translúcida também deixa o texto de apoio difícil de ler",
    "O fundo pêssego (#DCAD8E) e os ornamentos 3D dourados fogem do Brand Kit (#48492E, #C9B791, #ECE9DF, #A04A2A) e deixam a peça com cara de template genérico"
   ],
   "nota": 6,
   "nota_motivo": "A foto e o clima estão certos para a data, e a copy de apoio é boa. Mas a peça não tem gancho comercial: falta a oferta (vale-presente/pacote casal), o CTA é fraco e a paleta se desvia da marca.",
   "receita": "Use uma foto real de casal ou cliente no ambiente Gaya, com o rosto no terço superior, e funda a base num degradê para #ECE9DF ou #C9B791. Escreva a headline em serifa de alto contraste em #48492E com o BENEFÍCIO ou a oferta ('Day Spa a Dois'), deixando o nome da marca no selo. Em seguida, uma linha de apoio em paralelismo e o CTA em pílula sólida #A04A2A com texto branco, mais uma linha de condição ('Vale-presente • compre online').",
   "adotar": [
    "Fotos reais do espaço com roupão branco e luz quente",
    "Headline serifada grande em verde-oliva da marca",
    "Copy em paralelismo de duas frases curtas antes do CTA",
    "Tarja da data ou ocasião sobreposta ao topo da headline",
    "Logo em selo circular centralizado no topo"
   ],
   "evitar": [
    "Usar o nome da marca como headline no lugar da oferta",
    "CTA em tom próximo ao fundo, pois a pílula tem de contrastar (#A04A2A ou #12130A)",
    "Fundo pêssego e ornamentos 3D genéricos fora do Brand Kit",
    "Texto de apoio em caixa translúcida de baixo contraste"
   ],
   "tags": [
    "day spa",
    "dia dos namorados",
    "casal",
    "vale-presente",
    "serif alto contraste",
    "degradê",
    "foto real",
    "sazonal",
    "bem-estar",
    "verde-oliva"
   ]
  }
 },
 {
  "id": "gaya-spa-es6",
  "titulo": "Gaya Spa – Story 'Uma pausa': mão na pele e serif fina",
  "origem": "STORIES 2.png · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/6.jpg",
  "fundo": "linear-gradient(135deg, #443525 0%, #1E1A11 100%)",
  "cores": [
   "#1E1A11",
   "#443525",
   "#6A5E4F",
   "#F2C6AE",
   "#F5CBB4",
   "#F3EDE6"
  ],
  "adotar": [
   "Fotos de toque e textura, sem rosto, com tratamento quente e dessaturado",
   "Uma única palavra-benefício gigante em serif fina, com o restante em sans pequena",
   "CTA como o único elemento claro e sólido da peça",
   "Usar #ECE9DF ou #C9B791 do Brand Kit no lugar do pêssego para destaques",
   "Sempre incluir um gatilho de conversão (vale-presente, horário, preço ou data comemorativa)"
  ],
  "evitar": [
   "Tracking negativo em texto corrido: manter 0 ou mais e espaço normal entre palavras",
   "Ligaduras e kerning que deformem a headline ('umna')",
   "Exportar fora de 1080x1920",
   "Story de performance sem oferta ou motivo para agir agora"
  ],
  "tags": [
   "story",
   "spa",
   "bem-estar",
   "serif-hairline",
   "foto-sangrada",
   "pilulas",
   "close-de-maos",
   "tom-quente",
   "agendamento",
   "premium"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – Story 'Uma pausa': mão na pele e serif fina",
   "tipo_peca": "story",
   "formato_px": "941x1672 (9:16, exportado fora do padrão 1080x1920)",
   "pecas": 1,
   "segmento": "day spa",
   "objetivo": "agendamento (tráfego para reserva)",
   "conceito": "Uma massagem em close fechado e o convite emocional 'seu corpo merece uma pausa' transformam o descanso em algo que você merece, não em um serviço técnico.",
   "composicao": "Foto sangrada ocupando 100% do quadro, com o assunto (mãos massageando as costas) entre y≈25% e 60%. Eixo central único: logo num círculo branco de ~140px no topo (centro em y≈15%) e um bloco de texto centralizado entre y≈55% e 80%. A leitura desce em quatro níveis: pílula escura com o kicker, headline gigante, pílula de apoio com contorno fino e pílula CTA preenchida. Os últimos ~20% ficam vazios e escuros, o que serve de área segura para o sticker de link e a barra de resposta. Não há grid lateral, tudo está centralizado. O escurecimento global da foto faz o papel de fundo para o texto.",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "Serif display de alto contraste, fina e condensada, em caixa baixa (semelhante a Gloock Light, Hatton ou Bodoni Moda Thin). É um PNG achatado, sem metadado de fonte",
     "tamanho_px": 170,
     "peso_estilo": "light/hairline, caixa baixa, tracking apertado, quase em ligadura",
     "cor": "#F2C6AE",
     "observacao": "Ocupa ~70% da largura. O 'm' e o 'a' quase se fundem e 'uma' pode ser lido como 'umna'. É o elemento de maior peso visual"
    },
    {
     "papel": "apoio",
     "fonte": "Sans geométrica (semelhante a Urbanist, Outfit ou Poppins)",
     "tamanho_px": 34,
     "peso_estilo": "regular, tracking negativo",
     "cor": "#F3EDE6",
     "observacao": "É o kicker 'Seu corpo merece', dentro de uma pílula escura translúcida (~#2A2219 a 70%) que encosta na headline"
    },
    {
     "papel": "apoio",
     "fonte": "Mesma sans geométrica",
     "tamanho_px": 25,
     "peso_estilo": "regular, tracking muito negativo",
     "cor": "#F3EDE6",
     "observacao": "Duas linhas centralizadas numa caixa arredondada escura com contorno de 1px (~#6A5E4F). O espaçamento entre palavras fica comprimido demais"
    },
    {
     "papel": "CTA",
     "fonte": "Mesma sans geométrica",
     "tamanho_px": 31,
     "peso_estilo": "semibold/bold, tracking negativo",
     "cor": "#48492E",
     "observacao": "Pílula preenchida #F5CBB4 com brilho/sombra suave em volta. É o único bloco claro sólido, por isso puxa o clique"
    },
    {
     "papel": "rodapé",
     "fonte": "Logo Gaya: 'gaya' em serif suave e 'SPA' em serif com palmeira",
     "tamanho_px": 40,
     "peso_estilo": "logotipo",
     "cor": "#48492E / #C98A6A",
     "observacao": "Dentro de um círculo branco #FFFFFF de ~140px, centralizado no topo"
    }
   ],
   "paleta": [
    {
     "hex": "#1E1A11",
     "funcao": "fundo"
    },
    {
     "hex": "#443525",
     "funcao": "fundo"
    },
    {
     "hex": "#6A5E4F",
     "funcao": "detalhe"
    },
    {
     "hex": "#F2C6AE",
     "funcao": "destaque"
    },
    {
     "hex": "#F5CBB4",
     "funcao": "destaque"
    },
    {
     "hex": "#F3EDE6",
     "funcao": "texto"
    },
    {
     "hex": "#48492E",
     "funcao": "texto"
    },
    {
     "hex": "#FFFFFF",
     "funcao": "detalhe"
    }
   ],
   "tecnicas": [
    "foto sangrada escurecida com overlay quente (~35-45%) para servir de fundo ao texto",
    "close de mãos em ação (massagem) em vez de rosto, que gera sensação tátil",
    "contraste de pares: serif hairline gigante com sans geométrica pequena",
    "pílulas arredondadas em três estilos: escura sólida, escura com contorno e clara preenchida (CTA)",
    "headline em caixa baixa com tracking apertado, quase uma ligadura",
    "logo em selo circular branco no topo",
    "glow suave atrás da pílula do CTA",
    "zona inferior vazia reservada para o sticker de link"
   ],
   "oferta": "",
   "copy": {
    "headlines": [
     "Seu corpo merece uma pausa"
    ],
    "ctas": [
     "Agende agora sua experiência."
    ],
    "padrao": "Kicker de merecimento ('Seu corpo merece'), depois a palavra-benefício em destaque ('uma pausa'), depois uma lista do que está incluído (massagens, rituais, atmosfera) e por fim um CTA imperativo que chama o serviço de 'experiência'"
   },
   "fotografia": "Mulher adulta (25-40 anos) de bruços, costas nuas com tatuagem, e mãos de terapeuta com esmalte escuro e vermelho massageando. Close fechado e cortado, sem rostos. Pouca profundidade de campo, com o fundo desfocado. Luz natural lateral suave. Tratamento quente e dessaturado, em tons de pele âmbar e marrom, com sombras esmagadas e grão leve, num visual editorial e analógico.",
   "funciona": [
    "O close tátil de mãos na pele comunica o serviço em menos de 1 segundo, sem precisar de texto",
    "A serif hairline gigante em pêssego dá sofisticação e se separa da foto pelo tamanho, não pela cor",
    "A hierarquia de pílulas deixa claro o que é contexto, explicação e ação. O CTA claro é o único sólido",
    "O terço inferior vazio respeita a UI do Stories e a área do sticker de link"
   ],
   "enfraquece": [
    "Não há oferta, preço, vale-presente nem urgência. Para performance, o story só gera desejo e não dá motivo para agir agora",
    "O tracking negativo na sans cola as palavras ('Massagensterapêuticas', 'rituaisde') e a headline vira 'umna pausa', o que prejudica a leitura em 2 segundos",
    "O pêssego #F2C6AE está fora do Brand Kit (#C9B791, #A04A2A, #ECE9DF) e briga com o tom de pele, além de o export em 941x1672 não seguir o padrão 1080x1920"
   ],
   "nota": 7,
   "nota_motivo": "A direção de arte é madura e tem cara de marca premium, com foto e tipografia bem casadas. Perde pontos como peça de performance: falta oferta ou gancho de conversão, há erros de espaçamento que atrapalham a leitura e a paleta foge do Brand Kit.",
   "receita": "Use uma foto sangrada de mãos em ação (massagem, pedras, óleo, toalha) em close sem rosto, com overlay escuro quente de ~40%. Coloque o logo em um círculo branco no topo. Entre 55% e 80% da altura, centralize: um kicker sans em pílula escura ('Você merece'), uma palavra-benefício gigante em serif hairline caixa baixa (≈18% da largura de altura), duas linhas de apoio em caixa contornada e o CTA em pílula clara sólida com a oferta ('Vale-presente a partir de R$X | Agende'). Deixe os 20% inferiores livres para o link.",
   "adotar": [
    "Fotos de toque e textura, sem rosto, com tratamento quente e dessaturado",
    "Uma única palavra-benefício gigante em serif fina, com o restante em sans pequena",
    "CTA como o único elemento claro e sólido da peça",
    "Usar #ECE9DF ou #C9B791 do Brand Kit no lugar do pêssego para destaques",
    "Sempre incluir um gatilho de conversão (vale-presente, horário, preço ou data comemorativa)"
   ],
   "evitar": [
    "Tracking negativo em texto corrido: manter 0 ou mais e espaço normal entre palavras",
    "Ligaduras e kerning que deformem a headline ('umna')",
    "Exportar fora de 1080x1920",
    "Story de performance sem oferta ou motivo para agir agora"
   ],
   "tags": [
    "story",
    "spa",
    "bem-estar",
    "serif-hairline",
    "foto-sangrada",
    "pilulas",
    "close-de-maos",
    "tom-quente",
    "agendamento",
    "premium"
   ]
  }
 },
 {
  "id": "gaya-spa-es7",
  "titulo": "Gaya Spa – Estética médica com arco orgânico",
  "origem": "magnific_gere-a-img1-em-formato-st_BhtArgFoQR.jpeg · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/7.jpg",
  "fundo": "linear-gradient(135deg, #C9A08A 0%, #3F4A2E 100%)",
  "cores": [
   "#3F4A2E",
   "#C9A08A",
   "#D5AA93",
   "#8E4A33",
   "#FFFFFF",
   "#3D3420"
  ],
  "adotar": [
   "Arco orgânico oliva/nude como assinatura fixa da série",
   "Uma única palavra em itálico e sublinhada por headline",
   "Bold itálico só no benefício e na autoridade do texto de apoio",
   "CTA em pílula terracota com ícone de seta circular",
   "Modelo olhando para o bloco de texto"
  ],
  "evitar": [
   "Texto branco fino sobre nude claro; escurecer a área do texto com overlay de #12130A a 20–30% ou usar texto #12130A",
   "Rosto de IA 'perfeito' demais; preferir pele real ou foto do espaço Gaya",
   "CTA abaixo de 1000px em 1376 ou com menos de 44px de altura",
   "Peça sem procedimento ou oferta concreta"
  ],
  "tags": [
   "story",
   "estetica-medica",
   "day-spa",
   "arco-organico",
   "tom-sobre-tom",
   "serifa-italico",
   "cta-pilula",
   "nude-oliva",
   "lead-avaliacao",
   "gaya-spa"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – Estética médica com arco orgânico",
   "tipo_peca": "story",
   "formato_px": "768x1376 (≈9:16, gerado por IA; exportar em 1080x1920)",
   "pecas": 1,
   "segmento": "Day spa / estética",
   "objetivo": "lead (agendamento de avaliação)",
   "conceito": "Rejuvenescimento sem exagero: pele real e luminosa vende 'naturalidade' como diferencial da estética médica.",
   "composicao": "Divisão assimétrica. Uma faixa verde-oliva na borda esquerda é recortada por um grande arco (forma de cúpula/oval) que ocupa cerca de 85% da largura e cria a moldura nude. O texto fica numa coluna à esquerda alinhada à esquerda, com margem de cerca de 48px e largura de cerca de 40% da tela (x 48–330). A modelo ocupa a metade direita e sangra pela borda direita e pela inferior. A leitura segue esta ordem: logo (y≈488), headline (y≈570–700), sublinhado verde, apoio (y≈775–860) e CTA em pílula (y≈1035). O olhar da modelo vai para a esquerda, em direção ao texto. O topo (0–450px) é um respiro vazio só com o degradê nude. Fica livre a área de UI do Stories no alto, mas o CTA a 1035px está perto da zona de resposta e aceita subir uns 80px.",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "Serifada display de contraste suave com caixa alta e baixa estilizada, tipo Gloock/Fraunces Soft ou Roxborough (fonte exata não está na ficha)",
     "tamanho_px": 40,
     "peso_estilo": "Regular nas duas primeiras linhas; 'Naturalidade.' em itálico/oblíqua",
     "cor": "#FFFFFF",
     "observacao": "Três linhas em Title Case com entrelinha apertada (~1.1). A palavra-chave vem em itálico e tem embaixo uma barra arredondada verde #4A5230 de cerca de 6px de altura e cerca de 260px de largura, que faz o papel de grifo."
    },
    {
     "papel": "apoio",
     "fonte": "Sans humanista, tipo Open Sans/Nunito Sans",
     "tamanho_px": 17,
     "peso_estilo": "Regular, com trechos em Bold Italic",
     "cor": "#FFFFFF",
     "observacao": "Quatro linhas com cerca de 32 caracteres. 'previna o envelhecimento' e 'estética médica' vêm em bold itálico, ou seja, a negrita cai no benefício e na autoridade."
    },
    {
     "papel": "CTA",
     "fonte": "Sans, tipo Open Sans/Montserrat",
     "tamanho_px": 15,
     "peso_estilo": "SemiBold em caixa alta, tracking leve",
     "cor": "#F3E6DC",
     "observacao": "Pílula de cerca de 400x36px na cor #8E4A33 (terracota próxima de #A04A2A), com ícone de seta dentro de um círculo vazado à direita. Para story, ficou baixa e pequena: o ideal é 48px ou mais de altura."
    },
    {
     "papel": "rodapé",
     "fonte": "Logo gayaSPA ('gaya' em script/serifa fina e 'SPA' em serifa caixa alta)",
     "tamanho_px": 22,
     "peso_estilo": "Logotipo",
     "cor": "#FFFFFF",
     "observacao": "O logo fica acima da headline, como assinatura de abertura, e não no rodapé."
    }
   ],
   "paleta": [
    {
     "hex": "#3F4A2E",
     "funcao": "detalhe"
    },
    {
     "hex": "#C9A08A",
     "funcao": "fundo"
    },
    {
     "hex": "#D5AA93",
     "funcao": "fundo"
    },
    {
     "hex": "#8E4A33",
     "funcao": "destaque"
    },
    {
     "hex": "#FFFFFF",
     "funcao": "texto"
    },
    {
     "hex": "#3D3420",
     "funcao": "detalhe"
    }
   ],
   "tecnicas": [
    "Arco orgânico gigante que recorta o fundo em duas cores (oliva e nude)",
    "Degradê nude/pêssego em tom sobre tom com a pele da modelo, de #D9B8A4 no topo a #B07F66 embaixo",
    "Palavra-chave em itálico com sublinhado em barra arredondada na cor da marca",
    "Negrito itálico pontual no texto de apoio",
    "CTA em pílula com ícone de seta circular",
    "Modelo sangrando pela borda direita e inferior, com mão no rosto (gesto de cuidado/skincare)",
    "Olhar da modelo direcionado ao bloco de texto"
   ],
   "oferta": "",
   "copy": {
    "headlines": [
     "Sua Melhor Versão, Com Naturalidade."
    ],
    "ctas": [
     "AGENDE SUA AVALIAÇÃO ESTÉTICA"
    ],
    "padrao": "A headline usa a fórmula [Promessa aspiracional] + [objeção quebrada em itálico]. O apoio usa [Verbo de ação + dor] + [benefício preventivo em bold] + [autoridade: precisão/excelência + 'estética médica' em bold]. O CTA é de baixa fricção: avaliação, e não compra."
   },
   "fotografia": "Mulher de 25 a 30 anos, com aparência caucasiana e cabelo castanho preso para trás (slick back). Perfil 3/4 olhando para a esquerda, com a mão tocando a bochecha. Close do rosto e do ombro nu. Luz de estúdio suave e frontal-lateral, com brilho 'glass skin' nas maçãs e no nariz. Maquiagem nude, unhas nude e fundo nude, tudo monocromático quente. Imagem gerada por IA (Magnific), com pele perfeita demais.",
   "funciona": [
    "A paleta tom sobre tom (pele, fundo e CTA terracota) passa sofisticação e conversa com #C9B791/#A04A2A do brand kit",
    "O arco oliva dá assinatura de marca sem pesar e enquadra a modelo",
    "A hierarquia é limpa: logo, promessa, prova/benefício, CTA, com uma ênfase por bloco",
    "O CTA de avaliação reduz a fricção para um procedimento de ticket alto"
   ],
   "enfraquece": [
    "O texto é branco sobre nude claro (#D5AA93) e tem contraste baixo, abaixo de 2:1, então o apoio de 17px some no celular",
    "Rosto de IA genérico de banco, sem identidade Gaya, e a pele perfeita contradiz a promessa de 'naturalidade'",
    "Não tem oferta, procedimento nomeado nem urgência; o CTA é pequeno e fica baixo para story"
   ],
   "nota": 7,
   "nota_motivo": "A direção de arte é elegante e coerente com a marca, e a estrutura dá para reaproveitar. Perde pontos pela legibilidade fraca, pela foto de IA genérica e por não ter gancho de conversão (procedimento, preço ou vale-presente).",
   "receita": "Fundo verde-oliva #48492E com um arco grande em degradê nude ocupando cerca de 85% da tela. Foto em close de rosto ou corpo sangrando à direita, com o olhar voltado para o texto. Coluna de texto à esquerda: logo, headline serifada de 3 linhas com a palavra-chave em itálico e sublinhado oliva, 3 a 4 linhas de apoio com bold no benefício e pílula terracota #A04A2A com seta. Para vale-presente, trocar a promessa por ocasião ('Presenteie com uma pausa.') e o CTA por 'COMPRE O VALE-PRESENTE'.",
   "adotar": [
    "Arco orgânico oliva/nude como assinatura fixa da série",
    "Uma única palavra em itálico e sublinhada por headline",
    "Bold itálico só no benefício e na autoridade do texto de apoio",
    "CTA em pílula terracota com ícone de seta circular",
    "Modelo olhando para o bloco de texto"
   ],
   "evitar": [
    "Texto branco fino sobre nude claro; escurecer a área do texto com overlay de #12130A a 20–30% ou usar texto #12130A",
    "Rosto de IA 'perfeito' demais; preferir pele real ou foto do espaço Gaya",
    "CTA abaixo de 1000px em 1376 ou com menos de 44px de altura",
    "Peça sem procedimento ou oferta concreta"
   ],
   "tags": [
    "story",
    "estetica-medica",
    "day-spa",
    "arco-organico",
    "tom-sobre-tom",
    "serifa-italico",
    "cta-pilula",
    "nude-oliva",
    "lead-avaliacao",
    "gaya-spa"
   ]
  }
 },
 {
  "id": "gaya-spa-es8",
  "titulo": "Gaya Spa – pergunta de dor + carimbo de aniversário em fundo oliva",
  "origem": "POST GAYA FUNDO VERDE.png · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/8.jpg",
  "fundo": "linear-gradient(135deg, #DCD5C8 0%, #484B2F 100%)",
  "cores": [
   "#484B2F",
   "#DCD5C8",
   "#F3ECDF",
   "#48492E",
   "#A04A2A",
   "#9F8D77"
  ],
  "adotar": [
   "Headline em forma de pergunta que expõe a dor de adiar o autocuidado",
   "Terracota #A04A2A só no CTA",
   "Selo picotado como container da oferta (remete a vale-presente)",
   "Fotos de olhos fechados, luz quente e muito verde natural",
   "Logotipo gigante cortado no rodapé como assinatura"
  ],
  "evitar": [
   "Anunciar evento ou oportunidade sem dizer qual é o benefício concreto",
   "Deixar a ação sazonal sem prazo visível",
   "Publicar sem revisar espaços duplos e quebras de linha no texto de apoio"
  ],
  "tags": [
   "day spa",
   "bem-estar",
   "fundo oliva",
   "serif display",
   "selo picotado",
   "carrossel falso",
   "pergunta de dor",
   "aniversário da marca",
   "CTA pílula",
   "marca d'água logo"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – pergunta de dor + carimbo de aniversário em fundo oliva",
   "tipo_peca": "ad feed",
   "formato_px": "1080x1350",
   "pecas": 1,
   "segmento": "Day spa",
   "objetivo": "agendamento (conversão via WooCommerce) com gancho sazonal de aniversário",
   "conceito": "Uma pergunta que faz a pessoa admitir que vem adiando o próprio cuidado, e o Mês de Aniversário do spa como o motivo para agendar agora.",
   "composicao": "Grid central simétrico em 4 faixas horizontais sobre fundo sólido #484B2F. 1) Logo centralizado no topo (x≈470–610, y≈30–95, ~13% da largura). 2) Headline centralizada em 2 linhas (y≈170–340), com cerca de 130px de margem lateral. 3) Faixa de 3 fotos (y≈400–905): a do meio fica inteira e centralizada (≈425x365px, cantos levemente arredondados, ~8px), e as laterais sangram para fora do canvas, sugerindo um carrossel e passando a ideia de que há mais serviços. 4) Selo/cartão de borda picotada tipo selo postal (x≈145–915, y≈765–1028) sobrepõe a base das fotos em cerca de 140px e amarra as duas metades da peça. CTA em pílula centralizada (x≈230–842, y≈1087–1180) com sombra projetada suave. No rodapé, o logotipo 'gaya' gigante cortado em cream (y>1210) funciona como marca d'água e fecha a base. Ordem de leitura: headline → foto central → selo → CTA. O espaço vazio fica concentrado entre a headline e as fotos e ao redor do CTA, o que deixa a peça respirar mesmo com bastante informação.",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "Serif display de alto contraste com ligaduras estilizadas (ex.: 'nt', 'mp'), na linha da Recoleta/Gloock. A ficha não traz o nome real",
     "tamanho_px": 88,
     "peso_estilo": "Regular, caixa alta e baixa, entrelinha apertada (~1.0)",
     "cor": "#DCD5C8",
     "observacao": "O tom cream sobre o oliva tem contraste moderado e soa elegante, sem gritar. O par 'você / cuidado' fica no fim de cada linha e reforça o foco no leitor."
    },
    {
     "papel": "apoio",
     "fonte": "Sans geométrica arredondada (provável Lexend ou Poppins)",
     "tamanho_px": 34,
     "peso_estilo": "1ª linha em Bold (nome do evento), restante em Regular",
     "cor": "#48492E",
     "observacao": "Centralizado dentro do selo. O negrito só em 'O Mês de Aniversário do Gaya Spa' cria uma hierarquia interna de 2 níveis."
    },
    {
     "papel": "CTA",
     "fonte": "Mesma serif display da headline",
     "tamanho_px": 44,
     "peso_estilo": "Regular, CAIXA ALTA",
     "cor": "#F3ECDF",
     "observacao": "Pílula #A04A2A com raio total e sombra difusa (~0 12px 30px, preto a 35%). É o único elemento quente da peça, então é para onde o olho vai."
    },
    {
     "papel": "rodapé",
     "fonte": "Logotipo Gaya (lettering)",
     "tamanho_px": 300,
     "peso_estilo": "Wordmark ampliado e cortado",
     "cor": "#F3ECDF",
     "observacao": "Marca d'água cortada na borda inferior (~10% da altura visível). Assina a marca sem ocupar a hierarquia."
    }
   ],
   "paleta": [
    {
     "hex": "#484B2F",
     "funcao": "fundo"
    },
    {
     "hex": "#DCD5C8",
     "funcao": "texto"
    },
    {
     "hex": "#F3ECDF",
     "funcao": "fundo"
    },
    {
     "hex": "#48492E",
     "funcao": "texto"
    },
    {
     "hex": "#A04A2A",
     "funcao": "destaque"
    },
    {
     "hex": "#9F8D77",
     "funcao": "detalhe"
    }
   ],
   "tecnicas": [
    "fundo sólido oliva da marca, sem textura",
    "faixa de 3 fotos com as laterais sangrando (efeito carrossel em peça única)",
    "cartão com borda picotada de selo postal sobrepondo as fotos",
    "negrito parcial só no nome do evento",
    "CTA em pílula terracota com sombra projetada como único ponto de cor quente",
    "logotipo gigante cortado no rodapé como marca d'água",
    "serif display com ligaduras para dar tom sofisticado"
   ],
   "oferta": "Mês de Aniversário do Gaya Spa. A peça não traz desconto, preço, prazo nem condição.",
   "copy": {
    "headlines": [
     "Há quanto tempo você adia o seu cuidado?",
     "O Mês de Aniversário do Gaya Spa trouxe a oportunidade que faltava para você se cuidar."
    ],
    "ctas": [
     "AGENDE O SEU HORÁRIO"
    ],
    "padrao": "Pergunta de dor/culpa ('há quanto tempo você adia...') → evento sazonal como motivo ('o Mês de X trouxe a oportunidade que faltava') → CTA imperativo de agendamento"
   },
   "fotografia": "Mulheres de 25 a 35 anos, com diversidade de tom de pele e de cabelo, sempre de olhos fechados e expressão de relaxamento (banho de imersão com flores e laranja desidratada, máscara de argila, corpo enrolado em toalha com bowls de sais). Luz natural quente e difusa, com bastante verde de plantas tropicais e texturas naturais (pedra, madeira, algodão). Enquadramento em plano médio e close, com o sujeito centralizado. Tratamento quente e levemente dessaturado, coerente com o oliva e o cream.",
   "funciona": [
    "A pergunta de abertura gera identificação imediata com a dor real do público, que adia o autocuidado.",
    "Paleta fechada em oliva e cream, com o terracota só no CTA: o ponto de clique fica óbvio.",
    "A faixa de fotos com as laterais sangrando mostra variedade de serviços sem poluir.",
    "O selo picotado dá cara de 'convite/vale' e conversa com o produto de vale-presente."
   ],
   "enfraquece": [
    "Não há oferta concreta (desconto, brinde, prazo). 'A oportunidade que faltava' promete e não entrega nada, e o CTA perde força.",
    "Sem urgência nem data-limite do Mês de Aniversário.",
    "Erros de acabamento no selo: espaço duplo em 'para  você' e quebra de linha desequilibrada."
   ],
   "nota": 7,
   "nota_motivo": "Direção de arte consistente com a marca e bem hierarquizada, mas a copy chama para uma 'oportunidade' que não aparece na peça. Para performance, falta o gatilho de oferta e prazo.",
   "receita": "Fundo sólido #484B2F, logo pequeno no topo e headline-pergunta de dor em serif display cream (~88px, 2 linhas). Faixa de 3 fotos de relaxamento, com a central inteira e as laterais sangrando, e um selo picotado #F3ECDF sobreposto trazendo a oferta concreta (ex.: '20% OFF no Day Spa até 30/11' em bold). CTA em pílula #A04A2A em caixa alta e o logotipo gigante cortado no rodapé.",
   "adotar": [
    "Headline em forma de pergunta que expõe a dor de adiar o autocuidado",
    "Terracota #A04A2A só no CTA",
    "Selo picotado como container da oferta (remete a vale-presente)",
    "Fotos de olhos fechados, luz quente e muito verde natural",
    "Logotipo gigante cortado no rodapé como assinatura"
   ],
   "evitar": [
    "Anunciar evento ou oportunidade sem dizer qual é o benefício concreto",
    "Deixar a ação sazonal sem prazo visível",
    "Publicar sem revisar espaços duplos e quebras de linha no texto de apoio"
   ],
   "tags": [
    "day spa",
    "bem-estar",
    "fundo oliva",
    "serif display",
    "selo picotado",
    "carrossel falso",
    "pergunta de dor",
    "aniversário da marca",
    "CTA pílula",
    "marca d'água logo"
   ]
  }
 },
 {
  "id": "gaya-spa-es9",
  "titulo": "Gaya Spa – Story Mês do Cliente 15% PIX",
  "origem": "Criativo 3 stories.png · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/9.jpg",
  "fundo": "linear-gradient(135deg, #8D4B32 0%, #474A2E 100%)",
  "cores": [
   "#474A2E",
   "#8D4B32",
   "#CFBBB2",
   "#FFFFFF",
   "#E1DCDB",
   "#BC7B65"
  ],
  "adotar": [
   "Uma única expressão emocional em serifa dentro de uma tarja terracota por headline",
   "Oferta sempre no módulo selo (número) + cards (condições), com o negrito só nas palavras-chave",
   "Foto real do serviço, com objeto-prova visível e sem rosto",
   "Cantos de ~12px e espaçamento de 10px em todos os módulos",
   "Usar a paleta do kit: #48492E de fundo, terracota de destaque e bege nos cards"
  ],
  "evitar": [
   "Texto de apoio abaixo de 28px em story",
   "Deixar mais de 15% da altura vazia embaixo do logo",
   "Roupas ou objetos saturados na foto que concorram com o terracota da oferta"
  ],
  "tags": [
   "story",
   "day spa",
   "massagem pedras quentes",
   "desconto PIX",
   "mês do cliente",
   "foto com curva",
   "serifa + sans",
   "selo de desconto",
   "verde-oliva e terracota",
   "agendamento"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – Story Mês do Cliente 15% PIX",
   "tipo_peca": "story",
   "formato_px": "1080x1920",
   "pecas": 1,
   "segmento": "day spa",
   "objetivo": "venda (agendamento com desconto em dias de pouco movimento)",
   "conceito": "Um 'dia de descanso' como presente do Mês do Cliente: 15% de desconto no PIX para agendar em terças e quintas.",
   "composicao": "O story tem dois blocos. Em cima fica a foto sangrada, ocupando de 0 a cerca de 860px (45% da altura). Ela termina numa curva convexa, um arco verde que sobe do centro (topo em ~y 900) e desce nas laterais até ~y 1070. Embaixo vem o bloco verde chapado #474A2E com uma coluna centralizada de ~745px de largura, com margens de ~180px nas laterais. A leitura segue esta ordem: headline em 2 linhas centralizadas (y 1000–1140), depois um módulo de oferta em 2 colunas: à esquerda, um selo quadrado terracota de ~235x230px com o '15%'; à direita, 2 cards bege empilhados de ~500x110px com as condições. Abaixo vai um botão-CTA em pílula de largura total da coluna (~745x80px, y ~1455) com o texto à esquerda e um ícone de seta à direita. Por último, o logo centralizado em ~y 1600. Os ~280px de baixo (85–100% da altura) ficam vazios. Isso respeita a área da interface do Instagram, mas sobra espaço. Tudo usa cantos de raio ~12px e espaçamento de ~10px entre os módulos.",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "Sans humanista bold em caixa-alta (estimativa: Fira Sans/Overpass ExtraBold; a ficha não traz as fontes)",
     "tamanho_px": 66,
     "peso_estilo": "ExtraBold, caixa-alta, tracking levemente aberto",
     "cor": "#FFFFFF",
     "observacao": "Usada em 'SEU' e 'NESTE MÊS DO CLIENTE'. É a palavra-âncora, que dá estrutura à frase."
    },
    {
     "papel": "headline",
     "fonte": "Serifa display de alto contraste (estimativa: Gloock/Fraunces)",
     "tamanho_px": 74,
     "peso_estilo": "Regular, caixa-baixa",
     "cor": "#FFFFFF",
     "observacao": "Usada em 'dia de descanso', dentro de uma tarja terracota #8D4B32 com raio de ~14px. É a palavra emocional destacada pela troca de família tipográfica."
    },
    {
     "papel": "preço",
     "fonte": "A mesma serifa display",
     "tamanho_px": 96,
     "peso_estilo": "Regular/Light",
     "cor": "#FFFFFF",
     "observacao": "O '15%' fica dentro do selo terracota, com o kicker 'COM / BENEFÍCIO DE' em sans de 18–20px (o 'COM' em regular, o 'BENEFÍCIO DE' em bold)."
    },
    {
     "papel": "apoio",
     "fonte": "Sans com desenho quase monoespaçado (estimativa: Overpass Mono/IBM Plex Mono)",
     "tamanho_px": 24,
     "peso_estilo": "Regular, com as palavras-chave em Bold",
     "cor": "#8D4B32",
     "observacao": "Vai nos cards bege. O negrito marca a condição ('Condição especial', 'terças e quintas de setembro'). Para story, o tamanho está no limite da legibilidade."
    },
    {
     "papel": "CTA",
     "fonte": "Sans humanista bold (a mesma da headline)",
     "tamanho_px": 36,
     "peso_estilo": "Bold, caixa-baixa com a inicial maiúscula",
     "cor": "#FFFFFF",
     "observacao": "'Agende agora!' alinhado à esquerda no botão, com um ícone de seta dentro de um círculo vazado em branco à direita."
    },
    {
     "papel": "rodapé",
     "fonte": "Logo Gaya SPA (serifa + palmeira)",
     "tamanho_px": 50,
     "peso_estilo": "logotipo",
     "cor": "#E1DCDB",
     "observacao": "Centralizado, com ~160px de largura, sem nenhum outro elemento de rodapé."
    }
   ],
   "paleta": [
    {
     "hex": "#474A2E",
     "funcao": "fundo"
    },
    {
     "hex": "#8D4B32",
     "funcao": "destaque"
    },
    {
     "hex": "#CFBBB2",
     "funcao": "detalhe"
    },
    {
     "hex": "#FFFFFF",
     "funcao": "texto"
    },
    {
     "hex": "#E1DCDB",
     "funcao": "detalhe"
    },
    {
     "hex": "#BC7B65",
     "funcao": "detalhe"
    }
   ],
   "tecnicas": [
    "foto sangrada no topo terminando numa máscara curva convexa (arco) sobre o fundo chapado",
    "palavra emocional em outra família (serifa) dentro de uma tarja de cor sólida no meio de uma headline em sans caixa-alta",
    "selo quadrado de desconto em terracota com o número grande em serifa e um kicker pequeno em sans",
    "cards de condição em bege com o negrito só nas palavras-chave",
    "botão em pílula de largura total com ícone de seta circular à direita",
    "paleta de três cores (verde-oliva, terracota, bege) seguindo o Brand Kit, com o terracota escurecido (#8D4B32 contra #A04A2A no kit)",
    "foto com objeto-prova do serviço (pedras quentes) bem nítido"
   ],
   "oferta": "15% de benefício para pagamento via PIX, exclusivo para agendamentos às terças e quintas de setembro (Mês do Cliente).",
   "copy": {
    "headlines": [
     "SEU dia de descanso NESTE MÊS DO CLIENTE",
     "Com benefício de 15%"
    ],
    "ctas": [
     "Agende agora!"
    ],
    "padrao": "[Possessivo 'SEU'] + [benefício emocional em destaque] + [gancho de data comemorativa] → [número do desconto em selo] → [2 condições: forma de pagamento + janela de dias] → [CTA imperativo de agendamento]"
   },
   "fotografia": "Close de massagem com pedras quentes. Vemos as costas nuas da cliente, deitada, e as duas mãos da terapeuta (braço com tatuagem de rosa, blusa laranja vibrante) segurando as pedras pretas. O enquadramento é diagonal e fechado, sem rostos, com o produto (pedra e mão) no centro-direita. A luz é natural, difusa e lateral, vinda de uma janela com cortina branca desfocada. A pele é quente e acetinada, com o branco das toalhas preservado. O tratamento é quente e sem filtro pesado. O laranja saturado da blusa (~#F06A3A) foge da paleta da marca.",
   "funciona": [
    "A troca de família tipográfica com tarja terracota em 'dia de descanso' cria um ponto focal emocional imediato e traduz o posicionamento da marca",
    "O módulo selo + cards separa com clareza o número (15%) e as regras, e a pessoa entende a oferta em 2 segundos",
    "A foto mostra o serviço de verdade (pedras quentes, toque), sem banco de imagem genérico, e a curva faz a transição com elegância",
    "A oferta é amarrada a dias de baixa ocupação e ao PIX, o que é inteligente para o caixa do spa e cria urgência real"
   ],
   "enfraquece": [
    "Os ~280px de baixo estão vazios e o logo fica solto. Daria para subir o bloco ou aumentar a foto e os textos",
    "Os textos dos cards em ~24px e o kicker 'COM BENEFÍCIO DE' em ~18px ficam pequenos para story, em que a leitura é rápida",
    "A blusa laranja saturada da terapeuta compete com o terracota da marca e tira a atenção do selo de desconto"
   ],
   "nota": 7,
   "nota_motivo": "A hierarquia é clara, a oferta está bem estruturada e a peça é coerente com a marca. Perde pontos pelo espaço morto embaixo, pelo texto de apoio pequeno e por uma cor da foto fora da paleta.",
   "receita": "Coloque uma foto real do serviço (mãos e produto, sem rosto) sangrada nos 45% de cima, terminando num arco convexo sobre o fundo chapado #474A2E. Escreva a headline em 2 linhas com sans ExtraBold caixa-alta branca e uma expressão emocional em serifa dentro de uma tarja #8D4B32. Abaixo, monte o módulo selo terracota com o número da oferta em serifa de ~100px e 2 cards bege com as condições (negrito nas palavras-chave), depois o botão em pílula terracota com a seta. Suba tudo uns 150px e feche com o logo, sem deixar mais de 250px vazios embaixo.",
   "adotar": [
    "Uma única expressão emocional em serifa dentro de uma tarja terracota por headline",
    "Oferta sempre no módulo selo (número) + cards (condições), com o negrito só nas palavras-chave",
    "Foto real do serviço, com objeto-prova visível e sem rosto",
    "Cantos de ~12px e espaçamento de 10px em todos os módulos",
    "Usar a paleta do kit: #48492E de fundo, terracota de destaque e bege nos cards"
   ],
   "evitar": [
    "Texto de apoio abaixo de 28px em story",
    "Deixar mais de 15% da altura vazia embaixo do logo",
    "Roupas ou objetos saturados na foto que concorram com o terracota da oferta"
   ],
   "tags": [
    "story",
    "day spa",
    "massagem pedras quentes",
    "desconto PIX",
    "mês do cliente",
    "foto com curva",
    "serifa + sans",
    "selo de desconto",
    "verde-oliva e terracota",
    "agendamento"
   ]
  }
 },
 {
  "id": "gaya-spa-es10",
  "titulo": "Gaya Spa – Mês do Cliente: moldura orgânica em arcos + oferta em tarjas",
  "origem": "Criativo 1.png · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/10.jpg",
  "fundo": "linear-gradient(135deg, #48492E 0%, #934A2E 100%)",
  "cores": [
   "#934A2E",
   "#48492E",
   "#E1DBD3",
   "#FFFFFF",
   "#DA7D4B",
   "#603623"
  ],
  "adotar": [
   "Moldura orgânica em arcos na cor terracota como assinatura fixa dos ads da Gaya",
   "Headline serifada display curta, sempre branca e centralizada",
   "Oferta dentro de tarja oliva #48492E",
   "CTA em pílula clara #ECE9DF com texto terracota",
   "Fotos de toque/serviço em ação, com tom quente e sem rosto"
  ],
  "evitar": [
   "Número da oferta no mesmo corpo e cor do texto de apoio",
   "Texto fino branco sobre área clara da foto sem sombra ou véu (aplicar véu de 15–20% #12130A no miolo)",
   "Condições em corpo menor que 24px",
   "Partir uma frase em duas tarjas desconectadas"
  ],
  "tags": [
   "day spa",
   "massagem",
   "mes do cliente",
   "desconto pix",
   "moldura organica",
   "serifada display",
   "terracota",
   "oliva",
   "agenda ociosa",
   "feed 4:5"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – Mês do Cliente: moldura orgânica em arcos + oferta em tarjas",
   "tipo_peca": "ad feed",
   "formato_px": "1080x1350",
   "pecas": 1,
   "segmento": "day spa",
   "objetivo": "venda (agendamento com desconto)",
   "conceito": "Mostrar a massagem como um refúgio do mês e transformar a data comemorativa (Mês do Cliente) em motivo para agendar em dias de baixa demanda.",
   "composicao": "Grid central simétrico em 4:5. A foto ocupa quase tudo e fica recortada por uma máscara orgânica terracota: um arco côncavo no topo, que vira um canto mais grosso no alto à direita, e dois arcos convexos na base, que formam uma 'onda' de cerca de 25% da altura. O logo fica em 862–1020px x 25–105px, sobre a moldura no canto superior direito. Todo o texto está centralizado no eixo de 540px e começa só em ~46% da altura (y≈615), deixando a metade de cima para a cena das mãos. A leitura segue: kicker 'O seu mês no' → headline serifada em 2 linhas (y 660–840) → 2 tarjas oliva com a oferta (y 893–1010) → pílula de CTA clara (y 1100–1168) dentro da onda inferior → rodapé com a condição (y≈1190). O texto ocupa uma coluna de ~600px de largura, então sobra 240px de respiro de cada lado. A pele das costas, com textura bem suave, serve de 'fundo' para o texto.",
   "tipografia": [
    {
     "papel": "apoio",
     "fonte": "Sans geométrica arredondada (tipo Lexend/Nunito; o arquivo não tem fonte nomeada)",
     "tamanho_px": 38,
     "peso_estilo": "Bold",
     "cor": "#FFFFFF",
     "observacao": "Kicker 'O seu mês no' encaixado logo acima da headline. Faz a ponte entre o contexto e a promessa."
    },
    {
     "papel": "headline",
     "fonte": "Serifada display com ligaduras e terminais curvos (estilo boutique/editorial, ex.: Gloock/Bogart; não confirmada pela ficha)",
     "tamanho_px": 110,
     "peso_estilo": "Regular, entrelinha apertada (~0,8), letras se tocando ('bem-estar' com o hífen ligado)",
     "cor": "#FFFFFF",
     "observacao": "É a assinatura de marca. A serifa sinuosa passa a ideia de spa sofisticado. Use no máximo 3–4 palavras."
    },
    {
     "papel": "apoio",
     "fonte": "Mesma sans do kicker",
     "tamanho_px": 32,
     "peso_estilo": "Regular com tracking aberto (+40) e destaque em Bold Italic no benefício",
     "cor": "#FFFFFF",
     "observacao": "Fica dentro de tarjas #48492E com raio de ~6px, uma por linha, que parecem etiquetas. '15% de benefício' vai em bold itálico, sem mudar de cor."
    },
    {
     "papel": "CTA",
     "fonte": "Sans humanista/geométrica",
     "tamanho_px": 28,
     "peso_estilo": "Bold caixa-alta, tracking +20",
     "cor": "#934A2E",
     "observacao": "Pílula #E1DBD3 de 672x68px, raio ~16px, centralizada sobre a onda terracota."
    },
    {
     "papel": "rodapé",
     "fonte": "Mesma sans",
     "tamanho_px": 21,
     "peso_estilo": "Regular",
     "cor": "#FFFFFF",
     "observacao": "Condição da oferta (dias e mês) logo abaixo do CTA, sobre o terracota."
    }
   ],
   "paleta": [
    {
     "hex": "#934A2E",
     "funcao": "fundo"
    },
    {
     "hex": "#48492E",
     "funcao": "destaque"
    },
    {
     "hex": "#E1DBD3",
     "funcao": "destaque"
    },
    {
     "hex": "#FFFFFF",
     "funcao": "texto"
    },
    {
     "hex": "#DA7D4B",
     "funcao": "detalhe"
    },
    {
     "hex": "#603623",
     "funcao": "detalhe"
    }
   ],
   "tecnicas": [
    "moldura orgânica em arcos (máscara da foto) na cor terracota da marca",
    "texto aplicado direto sobre a pele, que funciona como área neutra",
    "tarjas sólidas oliva atrás de cada linha da oferta (efeito etiqueta)",
    "palavra-chave da oferta em bold itálico",
    "mistura de serifada display com sans arredondada",
    "CTA em pílula clara com texto na cor da moldura",
    "logo sobre a moldura, fora da foto"
   ],
   "oferta": "Mês do Cliente Gaya: 15% de benefício no pagamento via Pix, exclusivo para agendamentos às terças e quintas de setembro.",
   "copy": {
    "headlines": [
     "O seu mês no Refúgio de bem-estar",
     "Celebre o Mês do Cliente Gaya com 15% de benefício via Pix."
    ],
    "ctas": [
     "GARANTA O SEU HORÁRIO ESPECIAL"
    ],
    "padrao": "Kicker possessivo ('O seu…') + promessa sensorial na serifada → data comemorativa + % de benefício + meio de pagamento nas tarjas → CTA de escassez de agenda ('garanta seu horário') → restrição de dias no rodapé."
   },
   "fotografia": "Close de massagem: duas mãos femininas, com unhas naturais e um pequeno tatuado no antebraço, espalmadas nas costas de uma cliente deitada de bruços com toalha branca na cabeça. O rosto não aparece. A luz é natural lateral, quente e suave, e a pele tem brilho de óleo. A câmera fica em leve plongée, com profundidade de campo rasa e fundo desfocado (janela clara, maca). O tratamento puxa para laranja e pêssego (#E99562/#DA7D4B), em harmonia com a moldura.",
   "funciona": [
    "A moldura em arcos terracota é reconhecível e dá identidade sem precisar de mais elementos.",
    "A foto mostra o serviço em uso (as mãos trabalhando), e não só um ambiente bonito, o que torna o benefício tangível.",
    "A hierarquia é clara e o CTA se separa bem: pílula clara sobre a área terracota.",
    "A restrição de dias está explícita, o que filtra o público e cumpre a função de ocupar a agenda ociosa."
   ],
   "enfraquece": [
    "O branco sobre pele clara/pêssego dá contraste médio. 'O seu mês no' e as linhas finas da serifada perdem leitura no feed pequeno.",
    "'15%' não tem cor nem tamanho próprios. O número, que é o principal gatilho, fica no mesmo corpo do texto de apoio.",
    "O rodapé de 21px com a condição fica quase ilegível no mobile. As duas tarjas separadas quebram a frase em dois blocos."
   ],
   "nota": 7,
   "nota_motivo": "Peça bem marcada e coerente com o posicionamento premium, com foto e moldura fortes. Perde pontos porque a oferta não tem um número de destaque e o texto sobre a pele tem contraste baixo, o que reduz a performance em ad.",
   "receita": "Foto 4:5 do serviço em ação (mãos + corpo, sem rosto, luz quente) mascarada por arcos #934A2E/#A04A2A em cima e embaixo. Logo no canto superior direito, sobre a moldura. No centro, a partir de 45% da altura: kicker sans bold de 38px + headline serifada de ~110px com no máximo 4 palavras, depois a oferta em tarja #48492E com o número em destaque (#C9B791 ou maior), pílula #ECE9DF com CTA em caixa-alta e a condição em ≥24px sobre o terracota.",
   "adotar": [
    "Moldura orgânica em arcos na cor terracota como assinatura fixa dos ads da Gaya",
    "Headline serifada display curta, sempre branca e centralizada",
    "Oferta dentro de tarja oliva #48492E",
    "CTA em pílula clara #ECE9DF com texto terracota",
    "Fotos de toque/serviço em ação, com tom quente e sem rosto"
   ],
   "evitar": [
    "Número da oferta no mesmo corpo e cor do texto de apoio",
    "Texto fino branco sobre área clara da foto sem sombra ou véu (aplicar véu de 15–20% #12130A no miolo)",
    "Condições em corpo menor que 24px",
    "Partir uma frase em duas tarjas desconectadas"
   ],
   "tags": [
    "day spa",
    "massagem",
    "mes do cliente",
    "desconto pix",
    "moldura organica",
    "serifada display",
    "terracota",
    "oliva",
    "agenda ociosa",
    "feed 4:5"
   ]
  }
 },
 {
  "id": "gaya-spa-es11",
  "titulo": "Gaya Spa – Pausa sensorial com headline display rosé",
  "origem": "POST 1.png · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/11.jpg",
  "fundo": "linear-gradient(135deg, #74695B 0%, #211D11 100%)",
  "cores": [
   "#211D11",
   "#74695B",
   "#3E352D",
   "#EFC3AE",
   "#F2C9B4",
   "#F3EEE6"
  ],
  "adotar": [
   "Headline de no máximo 2 palavras em display de alto contraste, minúscula, ocupando 65–70% da largura",
   "Rosto de olhos fechados no terço central e mãos da terapeuta entrando pela borda",
   "Degradê da foto para cor sólida da marca no lugar de caixa sobre a foto",
   "Logo em selo circular centralizado no topo",
   "CTA em pill único com verbo e destino claro"
  ],
  "evitar": [
   "Pêssego/rosé fora do Brand Kit: trocar por #C9B791 ou #ECE9DF",
   "Empilhar mais de 3 camadas de texto ou mais de 1 tipo de caixa",
   "Tracking negativo no texto corrido Light",
   "CTA sem oferta ou sem canal (vale-presente/site)"
  ],
  "tags": [
   "day spa",
   "massagem",
   "bem-estar",
   "luz de velas",
   "headline display",
   "degradê para cor sólida",
   "pill CTA",
   "post 4:5",
   "premium",
   "agendamento"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya Spa – Pausa sensorial com headline display rosé",
   "tipo_peca": "post",
   "formato_px": "1122x1402 (proporção 4:5, equivale a 1080x1350)",
   "pecas": 1,
   "segmento": "Day spa",
   "objetivo": "Agendamento (lead/venda de experiência)",
   "conceito": "Mostrar o momento exato do relaxamento (olhos fechados sob as mãos da terapeuta) e transformar o descanso numa 'pausa' que a pessoa merece.",
   "composicao": "Divisão vertical em 2 blocos. Os 60% de cima são foto de ambiente com o rosto da cliente no centro óptico (y≈570, levemente à esquerda), as mãos entram pela direita e puxam o olhar até o rosto. Os 40% de baixo são uma área de texto criada por um degradê da foto para um taupe chapado (#6E6458 → #7A6F63). Tudo centralizado no eixo x=561. Leitura: logo em selo circular branco no topo (Ø≈135px, y≈125) → rosto → pill 'Seu corpo merece' → headline gigante 'uma pausa' (≈68% da largura) → caixa de apoio → pill de CTA. Margem lateral útil de ≈170px no bloco de texto. Os elementos de texto quase se encostam (gaps de 15–30px) e sobra respiro só embaixo do CTA (≈95px).",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "Display sans de alto contraste com ascendentes e descendentes longas (estilo Glamour/Bigilla Sans/Hatton). Não veio na ficha, confirmar no arquivo aberto",
     "tamanho_px": 170,
     "peso_estilo": "Regular, minúsculas, traço fino x grosso, tracking apertado",
     "cor": "#EFC3AE",
     "observacao": "É a assinatura da peça. A descendente do 'p' invade a caixa de apoio e costura os dois blocos. Usar só com 1–2 palavras."
    },
    {
     "papel": "apoio",
     "fonte": "Sans geométrica (Montserrat/Poppins) – inferido",
     "tamanho_px": 36,
     "peso_estilo": "Light, sentence case",
     "cor": "#F3EEE6",
     "observacao": "Pré-headline 'Seu corpo merece' dentro de um pill #4A4038 com ~70% de opacidade. Faz a ponte de leitura até a headline."
    },
    {
     "papel": "apoio",
     "fonte": "Sans geométrica (Montserrat/Poppins) – inferido",
     "tamanho_px": 28,
     "peso_estilo": "Light, tracking negativo, 2 linhas centralizadas",
     "cor": "#F3EEE6",
     "observacao": "Fica numa caixa arredondada #3E352D (raio ≈24px) para garantir contraste. O tracking está apertado demais e as palavras grudam ('uma atmosfera que')."
    },
    {
     "papel": "CTA",
     "fonte": "Sans geométrica (Montserrat/Poppins) – inferido",
     "tamanho_px": 32,
     "peso_estilo": "Bold/ExtraBold, tracking negativo",
     "cor": "#3B3A28",
     "observacao": "Pill #F2C9B4 com leve brilho externo. Texto em oliva escuro, próximo de #48492E do Brand Kit."
    },
    {
     "papel": "rodapé",
     "fonte": "Serif + script do logotipo (gaya / SPA)",
     "tamanho_px": 30,
     "peso_estilo": "Logo",
     "cor": "#48492E",
     "observacao": "'gaya' em oliva, 'SPA' em pêssego dentro de um círculo branco #FFFFFF. É o único branco puro da peça."
    }
   ],
   "paleta": [
    {
     "hex": "#211D11",
     "funcao": "fundo"
    },
    {
     "hex": "#74695B",
     "funcao": "fundo"
    },
    {
     "hex": "#3E352D",
     "funcao": "detalhe"
    },
    {
     "hex": "#EFC3AE",
     "funcao": "destaque"
    },
    {
     "hex": "#F2C9B4",
     "funcao": "destaque"
    },
    {
     "hex": "#F3EEE6",
     "funcao": "texto"
    },
    {
     "hex": "#48492E",
     "funcao": "texto"
    },
    {
     "hex": "#967A61",
     "funcao": "detalhe"
    }
   ],
   "tecnicas": [
    "degradê da foto para cor chapada criando zona de texto",
    "headline display gigante em minúsculas",
    "descendente da headline sobreposta à caixa de apoio",
    "pré-headline em pill translúcido",
    "texto de apoio em caixa arredondada escura semitransparente",
    "CTA em pill pêssego com glow suave",
    "logo em selo circular branco no topo",
    "foto quente à luz de velas com vapor de difusor"
   ],
   "oferta": "",
   "copy": {
    "headlines": [
     "Seu corpo merece uma pausa"
    ],
    "ctas": [
     "Agende agora sua experiência."
    ],
    "padrao": "[Sujeito + 'merece'] + [benefício emocional em 1–2 palavras, gigante] → apoio listando serviço + atmosfera → CTA imperativo 'Agende agora' + 'experiência'"
   },
   "fotografia": "Mulher de 35–45 anos de bruços na maca, olhos fechados e sorriso leve, recebendo massagem nos ombros. As mãos da terapeuta entram pelo canto superior direito e a terapeuta não aparece. Plano médio, ângulo levemente frontal. Luz quente e baixa (≈2700K) de velas e vasos de cobre, fundo de madeira escura com toalhas enroladas, folhagem e vapor de difusor. Tratamento âmbar/sépia, pele dourada, sombras marrons profundas. Estética de imagem gerada por IA ou banco premium.",
   "funciona": [
    "A expressão de entrega (olhos fechados, sorriso) vende o resultado emocional antes de qualquer texto",
    "A headline 'uma pausa' em display gigante cria hierarquia clara e um tom premium",
    "A luz de velas e o cobre constroem uma atmosfera de spa sem precisar explicar",
    "O degradê para taupe integra foto e texto sem corte seco"
   ],
   "enfraquece": [
    "O pêssego #EFC3AE e o taupe não estão no Brand Kit (#48492E, #C9B791, #A04A2A, #ECE9DF), então a peça se afasta da identidade da Gaya",
    "Sobram 4 camadas de texto empilhadas e 3 tipos de caixa (pill, caixa, pill), o que pesa o bloco inferior e aperta os espaçamentos",
    "Não há gancho comercial (vale-presente, preço, ritual específico), e o CTA genérico não diz onde agendar (link/bio/site)"
   ],
   "nota": 7,
   "nota_motivo": "Conceito e foto fortes, com hierarquia legível no feed. Perde pontos por desviar da paleta da marca, pelo excesso de contêineres de texto e pela ausência de oferta ou próximo passo concreto num cliente que vende por WooCommerce.",
   "receita": "Foto quente de cliente em estado de relaxamento (olhos fechados) ocupando os 60% de cima e degradê para cor chapada da marca (#48492E ou #12130A) nos 40% de baixo. Pré-headline curta em pill + 1–2 palavras de benefício em display gigante minúscula em #C9B791 ou #ECE9DF. Uma linha de apoio sem caixa e CTA em pill #A04A2A com ação concreta ('Presenteie com um vale', 'Agende pelo site').",
   "adotar": [
    "Headline de no máximo 2 palavras em display de alto contraste, minúscula, ocupando 65–70% da largura",
    "Rosto de olhos fechados no terço central e mãos da terapeuta entrando pela borda",
    "Degradê da foto para cor sólida da marca no lugar de caixa sobre a foto",
    "Logo em selo circular centralizado no topo",
    "CTA em pill único com verbo e destino claro"
   ],
   "evitar": [
    "Pêssego/rosé fora do Brand Kit: trocar por #C9B791 ou #ECE9DF",
    "Empilhar mais de 3 camadas de texto ou mais de 1 tipo de caixa",
    "Tracking negativo no texto corrido Light",
    "CTA sem oferta ou sem canal (vale-presente/site)"
   ],
   "tags": [
    "day spa",
    "massagem",
    "bem-estar",
    "luz de velas",
    "headline display",
    "degradê para cor sólida",
    "pill CTA",
    "post 4:5",
    "premium",
    "agendamento"
   ]
  }
 },
 {
  "id": "gaya-spa-es12",
  "titulo": "Gaya – Gift Card emocional com foto em tom âmbar",
  "origem": "criativo 2.png · lido camada por camada",
  "imagem": "/logos/estudos/gaya-spa/12.jpg",
  "fundo": "linear-gradient(135deg, #622309 0%, #380D02 100%)",
  "cores": [
   "#380D02",
   "#622309",
   "#924825",
   "#B17149",
   "#A04A2A",
   "#FFFFFF"
  ],
  "adotar": [
   "Headline em serif Didone grande + sub em sans com tracking aberto",
   "Foto de olhos fechados em plano fechado como prova do benefício",
   "Grading quente em tom único puxado para o #A04A2A",
   "Copy dirigida a quem presenteia, não a quem recebe",
   "Todo o texto no mesmo eixo central"
  ],
  "evitar": [
   "CTA translúcido no mesmo tom da foto: use pílula sólida e contrastante",
   "Texto sobre a área mais detalhada da foto sem degradê de apoio",
   "Peça sem logo e sem gatilho de data ou preço",
   "Misturar alinhamento central e à esquerda no mesmo bloco"
  ],
  "tags": [
   "gift card",
   "vale-presente",
   "day spa",
   "serif didone",
   "foto sangrada",
   "grading âmbar",
   "olhos fechados",
   "copy para quem presenteia",
   "3:4",
   "cta pílula"
  ],
  "data": "30/11",
  "usos": 0,
  "analise": {
   "titulo": "Gaya – Gift Card emocional com foto em tom âmbar",
   "tipo_peca": "ad feed",
   "formato_px": "1080x1440",
   "pecas": 1,
   "segmento": "Day spa",
   "objetivo": "venda (vale-presente / gift card)",
   "conceito": "O spa como o presente que ela realmente quer: a cliente de olhos fechados, em pleno relaxamento, é a prova do benefício.",
   "composicao": "Foto sangrada ocupando 100% da prancheta, com a leitura em coluna vertical. O bloco de texto fica no terço superior (y≈210–550), onde a foto é mais escura e mais pesada à esquerda. O rosto da modelo ocupa o centro e o centro-direita (y≈600–1100) e é o foco principal, com as mãos da terapeuta formando uma moldura. O CTA em pílula fica no rodapé (y≈1190–1265), centralizado em x≈540. Ordem de leitura: headline → subtítulo → apoio → rosto → CTA. Headline e subtítulo estão centralizados, mas o texto de apoio está alinhado à esquerda (x≈152). Não há espaço vazio de verdade: o 'respiro' vem do desfoque e da baixa luz no topo. Faltam logo e assinatura de marca.",
   "tipografia": [
    {
     "papel": "headline",
     "fonte": "Serif display de alto contraste, estilo Didone (próxima de Bodoni Moda / Playfair Display Regular; a ficha não traz a fonte)",
     "tamanho_px": 170,
     "peso_estilo": "Regular, caixa baixa com 'O' maiúsculo, tracking apertado",
     "cor": "#FFFFFF",
     "observacao": "Ocupa ~72% da largura (x≈150–930). A palavra-chave 'presente' sozinha carrega o conceito. É o elemento que dá o tom premium."
    },
    {
     "papel": "apoio",
     "fonte": "Sans neo-grotesca (Arial/Helvetica ou similar)",
     "tamanho_px": 38,
     "peso_estilo": "Regular, tracking muito aberto (~+250)",
     "cor": "#FFFFFF",
     "observacao": "Subtítulo 'que ela realmente quer', centralizado logo abaixo da headline. Funciona como segunda linha da headline: serif grande contra sans espaçada."
    },
    {
     "papel": "apoio",
     "fonte": "Sans neo-grotesca (Arial/Helvetica)",
     "tamanho_px": 26,
     "peso_estilo": "Regular com trecho em Bold, tracking ~+200",
     "cor": "#FFFFFF",
     "observacao": "Destaque em bold em 'relaxamento inesquecível'. Está alinhado à esquerda, sem relação com o eixo central do bloco de cima."
    },
    {
     "papel": "CTA",
     "fonte": "Arial/Helvetica",
     "tamanho_px": 32,
     "peso_estilo": "Bold",
     "cor": "#FFFFFF",
     "observacao": "Pílula de ~470x75px, preenchimento terracota semitransparente (~#A04A2A a 70%) com cantos totalmente arredondados. O contraste com a foto ao redor é baixo."
    }
   ],
   "paleta": [
    {
     "hex": "#380D02",
     "funcao": "fundo"
    },
    {
     "hex": "#622309",
     "funcao": "fundo"
    },
    {
     "hex": "#924825",
     "funcao": "destaque"
    },
    {
     "hex": "#B17149",
     "funcao": "detalhe"
    },
    {
     "hex": "#A04A2A",
     "funcao": "destaque"
    },
    {
     "hex": "#FFFFFF",
     "funcao": "texto"
    }
   ],
   "tecnicas": [
    "Color grading monocromático âmbar/terracota em toda a foto, puxado para o #A04A2A do brand kit",
    "Foto sangrada sem moldura, com o texto direto sobre a imagem",
    "Topo da foto escurecido e desfocado para dar leitura ao texto",
    "Mistura de serif display gigante com sans de tracking muito aberto",
    "Palavra em bold dentro do texto de apoio",
    "CTA em pílula semitransparente no tom da foto",
    "Enquadramento em plongée: rosto deitado com as mãos da terapeuta em volta"
   ],
   "oferta": "Gift Card (vale-presente). Sem preço, desconto ou prazo na peça.",
   "copy": {
    "headlines": [
     "O presente que ela realmente quer"
    ],
    "ctas": [
     "Comprar Gift Card"
    ],
    "padrao": "[O presente] + [que ela realmente quer] (insight de desejo de quem recebe) → apoio 'Surpreenda com + experiência de + benefício em bold' → CTA verbo de compra + produto"
   },
   "fotografia": "Mulher de 35 a 45 anos, deitada de olhos fechados, recebendo massagem facial e no couro cabeludo. Plano fechado e diagonal de cima (plongée), com as mãos da terapeuta em primeiro plano. Luz quente baixa, de vela ou luminária de sal, saturada em laranja, com grão leve e pouco detalhe nas altas luzes. Topo da foto (cabelo e braço da terapeuta) fora de foco. Tem clima de intimidade e transmite o benefício sem mostrar o espaço.",
   "funciona": [
    "A headline fala com quem compra o presente (o parceiro ou a família) e não com quem vai usar. É o ângulo certo para gift card.",
    "O rosto de olhos fechados com as mãos em volta mostra o relaxamento sem precisar de texto.",
    "O grading âmbar unifica a peça e conversa com o terracota #A04A2A da marca.",
    "Serif Didone grande com sans espaçada dá ar premium com pouco esforço."
   ],
   "enfraquece": [
    "O CTA em pílula terracota translúcida some na foto. Falta contraste e não há nenhum sinal de urgência, preço ou data comemorativa.",
    "Mistura de alinhamentos (bloco central + apoio à esquerda) e texto em cima da área mais cheia da foto (braço e cabelo), o que prejudica a leitura.",
    "Não tem logo Gaya e não usa os verdes e o creme do brand kit (#48492E, #ECE9DF). A peça poderia ser de qualquer spa."
   ],
   "nota": 7,
   "nota_motivo": "Conceito e foto certos para venda de vale-presente, com acabamento premium. Perde pontos pelo CTA fraco, pela falta de assinatura de marca e de oferta concreta, e pelo alinhamento inconsistente.",
   "receita": "Use uma foto sangrada 3:4 de cliente de olhos fechados recebendo um toque (rosto, costas ou pés), em plongée e com grading âmbar, deixando o terço superior escuro. Coloque a headline em serif Didone ~170px branca e centralizada, no formato 'O presente que [ela/ele/sua mãe] realmente quer', e logo abaixo o subtítulo em sans com tracking aberto. O apoio fica na mesma linha central, com o benefício em bold. No rodapé, CTA em pílula sólida #ECE9DF com texto #12130A, mais o logo Gaya e um gatilho de data (Natal, Dia das Mães).",
   "adotar": [
    "Headline em serif Didone grande + sub em sans com tracking aberto",
    "Foto de olhos fechados em plano fechado como prova do benefício",
    "Grading quente em tom único puxado para o #A04A2A",
    "Copy dirigida a quem presenteia, não a quem recebe",
    "Todo o texto no mesmo eixo central"
   ],
   "evitar": [
    "CTA translúcido no mesmo tom da foto: use pílula sólida e contrastante",
    "Texto sobre a área mais detalhada da foto sem degradê de apoio",
    "Peça sem logo e sem gatilho de data ou preço",
    "Misturar alinhamento central e à esquerda no mesmo bloco"
   ],
   "tags": [
    "gift card",
    "vale-presente",
    "day spa",
    "serif didone",
    "foto sangrada",
    "grading âmbar",
    "olhos fechados",
    "copy para quem presenteia",
    "3:4",
    "cta pílula"
   ]
  }
 }
];
