# Bot Design · exploração visual dos agentes

> Só exploração. Nada foi aplicado ao app. Mockups lado a lado: [mockups.html](mockups.html) (abre no navegador).
> `branding/` ainda não existia quando este estudo foi feito: alinhar com o logo e o launcher quando eles chegarem.

## 1. Diagnóstico (como está hoje)

**Onde mora**
- `src/components/MausAvatar.tsx`: um único SVG para todos. Cursor do mouse com dois olhos, preenchido por gradiente radial de 3 paradas.
- `src/lib/mausBody.ts`: 9 cores possíveis (`MausColor`). O gradiente é a mesma cor clareada 52% e escurecida 42%.
- `src/data/seed.ts`: 4 agentes. Web = `blue`, Design = `pink`, Motion = `teal`, Coordenação = `purple`.
- Uso: chat (22 px e 16 px), painel (40 px), lista de versões (14 px), seletor de bot (26 px). Animações: `flutuar` quando trabalha, `piscar` nos olhos.
- Interface: Manrope, skins `daylight` e `midnight`, acento azul `#126fd4`.

**Padrões que funcionam**
- O cursor com olhos é uma boa ideia: une "ferramenta de design" e "personagem". Vale manter como âncora.
- Um componente só, com cor por parâmetro: barato de evoluir.
- Já existe estado `working` e piscada: a base de uma linguagem de movimento.

**Limitações**
- A cor é a **única** diferença entre agentes. Para quem tem daltonismo, rosa, roxo e azul quase se confundem, e a 14 px os 4 viram a mesma mancha.
- O gradiente automático (claro→cor→escuro) dá cara de "botão 3D genérico", sem material.
- A cor do agente não aparece no resto da interface (card, bolha, chips): o agente só existe no ícone.
- Não há nada que conte a **função** (LP, criativo, vídeo, coordenação).
- Roxo em Coordenação puxa para o clichê de IA roxa.

**Oportunidades**
- Dar um segundo traço de identidade além da cor (marca de função, textura, aura ou movimento).
- Levar o agente para o card e o chat (borda, nome colorido, halo), não só para o avatar.
- Definir um **material** próprio da marca: é isso que diferencia o app de outros produtos de IA.

## 2. Estratégia

- **Uma silhueta e muitos materiais.** O cursor fica igual em todas as direções. O que muda é o tratamento. Assim a marca escala para 10 ou 20 agentes sem perder a família.
- **Cada agente tem dois sinais de identidade:** a cor e mais um (forma, textura, aura ou movimento). Nunca só a cor.
- **Testar a 14 px antes de aprovar.** Efeito que some no tamanho pequeno é decoração, não identidade. Por isso cada direção tem uma versão reduzida, sem brilho nem textura.
- **Fugir do clichê de IA:** nada de roxo neon, brilho forte, esfera de plasma nem cérebro de circuito.

**Referências pesquisadas** (estilo, sem copiar marcas; levantadas do repertório, sem busca na web nesta sessão):
- Assistentes de produto com mascote de forma única e variação por cor ou estado (ícones de copiloto em ferramentas de código e de design).
- Avatares gerados por "aura" ou gradiente (os orbes de assistente de voz, os avatares em gradiente estilo Vercel/Boring Avatars): identidade pela luz, não pela forma.
- Glassmorphism contido do visionOS e do macOS (materiais translúcidos com borda clara de 1 px).
- Risografia, retícula e neo-brutalismo editorial (pôsteres, interfaces como Gumroad e Figma Config).
- Interfaces de ferramenta técnica (Linear, Raycast, terminais): linha fina, grade e monoespaçada.
- Gradiente com grão (capas de música, branding de estúdios criativos 2024–2026).

## 3. Propostas

Agentes nas tabelas: **Web · Design · Motion · Coordenação**.

### A · Vidro em camadas
- **Conceito:** o agente é uma peça de vidro colorido sobre a interface. Mostra profundidade e qualidade premium, como uma ferramenta Apple, sem neon.
- **Referências:** materiais do visionOS, ícones do macOS Big Sur em diante, vidro fosco de 1 px.
- **Paleta (claro / base / sombra):** Web `#7FB2FF / #2F6FE0 / #0D2C66` · Design `#FF9DBF / #D9467F / #5E1232` · Motion `#7FE3CF / #109E8A / #063F38` · Coordenação `#C9B6FF / #6E55C9 / #261A55`. Fundo `#101317 → #1D2733`.
- **Tipografia:** Manrope (já está no app), 600 nos nomes.
- **Formas e texturas:** gradiente diagonal, reflexo no terço de cima, contorno branco a 45%, sombra borrada da própria cor.
- **Como se diferenciam:** pela cor e pelo matiz da sombra. Fraco a 14 px.
- **Aplicação:** *avatar* com vidro completo; *ícone* (≤16 px) só com o gradiente; *card* com fundo translúcido, `backdrop-filter` e borda de 1 px; *chat* com bolhas de vidro e o nome na cor do agente; *interface* com painéis em camadas.
- **Prós:** sofisticado, combina com a skin `midnight`, o código atual muda pouco.
- **Contras e riscos:** é a tendência mais copiada do momento, então envelhece rápido. `backdrop-filter` pesa em listas longas e no modo claro perde força. Não resolve o daltonismo.

### B · Pigmento
- **Conceito:** o agente é feito de tinta, não de luz. Grão de papel e gradiente quente aproximam o app de um ateliê de criação, que é o que ele é.
- **Referências:** gradientes com grão de capas de disco, papelaria de estúdio, impressão em offset.
- **Paleta (tinta / luz):** Web `#3D6BE0 / #F2B46B` · Design `#E0457B / #F6C28B` · Motion `#1F9C86 / #E9D27A` · Coordenação `#6A4FC2 / #E79A86`. Fundo creme `#F3EEE7`, tinta `#231F1C`, cartão `#FFFAF3`.
- **Tipografia:** Manrope na interface e uma serifa de título (Fraunces ou Instrument Serif) só em títulos grandes.
- **Formas e texturas:** gradiente radial com ponto de luz quente, ruído fractal de 50% dentro do corpo, olhos creme em vez de branco.
- **Como se diferenciam:** pela cor e pela "luz" (cada agente tem um tom de luz próprio). Fraco a 14 px.
- **Aplicação:** *avatar* com grão; *ícone* sem grão, só o gradiente; *card* creme com sombra quente e suave; *chat* com bolhas de papel; *interface* com skin `daylight` quente.
- **Prós:** muito autoral, foge totalmente da estética de IA e conversa com criativo e branding.
- **Contras e riscos:** no tema escuro perde a graça. O grão em SVG custa processamento se houver muitos avatares. Pode parecer "marca de café" se exagerar.

### C · Sinal técnico
- **Conceito:** o agente é um instrumento de precisão. Contorno em linha, 1 acento por agente e um **ícone de função** dentro do corpo: tela (Web), camadas (Design), play (Motion), nós ligados (Coordenação).
- **Referências:** Linear, Raycast, terminais, desenho técnico, painéis de controle.
- **Paleta:** Web `#4C8DFF` · Design `#FF5C8A` · Motion `#2BD4B4` · Coordenação `#B49BFF`. Fundo `#0B0D0C`, card `#111413`, linha `#FFFFFF14`.
- **Tipografia:** Manrope na interface e monoespaçada (JetBrains Mono ou Cascadia, já no `--fonte-mono`) em status, chips e logs.
- **Formas e texturas:** linha de 7 px, grade de 24 px no fundo, glow de 18% só atrás do agente, cantos de 3 a 6 px.
- **Como se diferenciam:** cor + ícone de função. **É a única direção que funciona sem cor** (daltonismo, impressão, escala de cinza).
- **Aplicação:** *avatar* com contorno e ícone; *ícone* (≤16 px) com contorno grosso, sem ícone interno; *card* escuro e reto com acento na borda; *chat* com texto do agente em monoespaçada leve e nome na cor do acento; *interface* com grade sutil e estados em texto (`gerando…`, `pronto`).
- **Prós:** a mais legível e escalável (ícone novo = agente novo), lê como ferramenta séria, ótima para a equipe interna.
- **Contras e riscos:** fria; pode parecer app de desenvolvedor e não de criação. Muito monoespaçado cansa. O ícone interno some abaixo de 20 px.

### D · Ateliê editorial
- **Conceito:** o agente é um adesivo impresso. Cor chapada, contorno grosso, sombra deslocada e retícula. Personalidade forte, cara de estúdio de design.
- **Referências:** risografia, pôster suíço, neo-brutalismo (Gumroad, Figma Config), quadrinhos.
- **Paleta:** Web `#2E5BFF` · Design `#FF4F7B` · Motion `#00A88F` · Coordenação `#7A4DFF`. Papel `#ECE8DF`, cartão `#F7F4EE`, tinta `#1A1A1A`.
- **Tipografia:** Manrope 700–800 em títulos apertados (−2%), com um destaque display opcional (Space Grotesk ou Bricolage Grotesque).
- **Formas e texturas:** contorno de 6 px, sombra sólida a +9 px, retícula com ângulo próprio por agente (15°, 45°, 75°, 30°).
- **Como se diferenciam:** cor + ângulo da retícula (sutil). Bom a 14 px graças ao contorno.
- **Aplicação:** *avatar* adesivo; *ícone* contorno + cor; *card* com borda preta e sombra deslocada de 4 px; *chat* com bolhas de borda preta; *interface* clara, com divisórias marcadas.
- **Prós:** memorável, ótimo em print e em apresentação para cliente, legível.
- **Contras e riscos:** estilo forte demais para uso diário de horas. Briga com o criativo do cliente na tela de preview. O neo-brutalismo já está saturando.

### E · Aura de personalidade
- **Conceito:** todos os agentes têm o **mesmo corpo grafite**. O que identifica cada um é a aura de 2 cores atrás dele e o jeito de se mexer. Família muito coesa, e a personalidade vem da luz e do movimento.
- **Referências:** orbes de assistentes de voz, avatares em gradiente, iluminação de estúdio (luz de recorte).
- **Paleta (aura A → B):** Web `#3E7BFA → #7FD3FF` · Design `#F0508A → #FFB37A` · Motion `#16B39A → #C6F26B` · Coordenação `#8A6CF0 → #F0A8E0`. Corpo `#4A4752 → #1D1B22`, fundo `#0C0B0E`.
- **Tipografia:** Manrope.
- **Formas e texturas:** halo radial suave (sem neon: máx. 90% no centro, caindo para 0), contorno com gradiente da aura.
- **Movimento por personalidade:** Web desliza na horizontal, Design gira leve, Motion pulsa no ritmo, Coordenação faz uma órbita lenta. Ease-out para entrar, nada linear, respeitando `prefers-reduced-motion`.
- **Como se diferenciam:** par de cores + movimento. Médio a 14 px (o contorno colorido segura).
- **Aplicação:** *avatar* com aura; *ícone* só o contorno colorido; *card* com a aura vazando no canto; *chat* com aura pequena atrás do avatar só quando o agente está falando ou trabalhando; *interface* em que a aura vira o estado (acesa = trabalhando).
- **Prós:** escala bem (agente novo = par de cores novo), une estado e identidade, sofisticada sem neon.
- **Contras e riscos:** é a mais perto do "orbe de IA"; se exagerar no brilho vira clichê. Depende de movimento, que no estático perde parte da personalidade. Corpo grafite some no tema escuro sem a aura.

## 4. Comparativo rápido

| | Originalidade | Legível a 14 px | Sem cor (daltonismo) | Escala para +agentes | Custo para aplicar |
|---|---|---|---|---|---|
| A Vidro | média | fraca | não | boa | baixo |
| B Pigmento | alta | fraca | não | boa | médio |
| C Sinal | média | **ótima** | **sim** | **ótima** | médio |
| D Ateliê | alta | boa | parcial | boa | médio |
| E Aura | média-alta | média | parcial (movimento) | ótima | médio |

## 5. Recomendação

**Híbrido C + E**: a estrutura do *Sinal técnico* com o acabamento da *Aura*.
- Corpo do cursor com **contorno na cor do agente** e **ícone de função** dentro (de C): resolve legibilidade, daltonismo e escala.
- **Aura suave** atrás só quando o agente está trabalhando ou falando (de E): dá profundidade e vira indicador de estado, no lugar do `flutuar` atual.
- Trocar o roxo saturado da Coordenação por `#B49BFF` (lavanda) ou por um âmbar `#E8A93B` para fugir do clichê de IA.
- Manter Manrope; usar monoespaçada só em status.
- Se o logo que está saindo em `branding/` for mais quente e autoral, o plano B é **B Pigmento** na skin clara.

## 6. Próximo passo (aguarda aprovação do Vinicius)

1. Vinicius escolhe a direção (ou o híbrido) olhando o `mockups.html`. Limite: 15 min.
2. Comparar com o logo e o launcher de `branding/` assim que existirem e ajustar a paleta.
3. Só depois: implementar no `MausAvatar` (ícone de função + aura por estado) e levar a cor do agente para o card e o chat. **Critério de pronto:** os 4 agentes distinguíveis a 14 px em escala de cinza e nas duas skins.

## 7. Decisão atual (29/11/2026, aguardando o OK final)

- **Formato:** família Ferramentas, no estilo **B · Pigmento**. Arquivo de referência: `galeria-v4.html`.
- **Web:** janela com barra grafite e 3 luzes.
- **Design:** pena com topo reto, ombros em curva para dentro e quinas vivas onde começa o bico; base com cantos arredondados; corte fino do topo até a bolinha.
- **Motion:** keyframe com rastro. No hover desliza para a direita e a cor não gira.
- **Coordenação:** prancheta sem checks. O prendedor fica em cima e recorta o corpo com folga, sem sombra atrás.
- **Cores padrão aprovadas (cor · luz):** Web `#3D6BFF · #F2B46B`, Design `#FF5A1F · #FFD08A`, Motion `#1FB873 · #E9D27A`, Coordenação `#F2B705 · #F6C28B`.
- **Interação:** estados inspirados na skill /pets (parado, olhar, hover, trabalhando, esperando, revisando, concluiu e erro), detalhados na própria galeria.
