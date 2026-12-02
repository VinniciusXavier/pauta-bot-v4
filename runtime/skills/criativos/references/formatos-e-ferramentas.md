<!-- Antiga skill design-criativos, fundida em 24/11/2026 -->
# Design de criativos — social media e campanha

Condensado de 4 pacotes de skills (social-media-skills, Adobe creative-cloud, 100+ skills de social, pack INZ em PT-BR).
É **manual de consulta**: a porta de entrada de peça nova é `criativos` (ideia, estilo, referência). Complementa `criativos (modo photocraft)` (execução no PhotoCraft + Magnific) e `motion` (vídeo e movimento).

> **Precedência (27/10/2026):** o processo de carrossel e de capa do Vinicius (UM slide por vez, capa cinematográfica, Manrope 800, imagens Magnific) está em `C:/Users/vinni/creative-studio-hub/workspace/DIRETRIZES-VINICIUS.md` e **vence** o "arco padrão" abaixo, que é só ponto de partida. Execução no PhotoCraft: `criativos (modo photocraft)`. Vídeo e motion: `motion`.
Para a copy das peças use `copy-social`; para o plano/calendário use `social-media-estrategia`.

## 0. Antes de criar (2 minutos, obrigatório)

Briefing de 6 perguntas. Infira o que der, pergunte só o que falta (máx. 2 perguntas):
1. **Objetivo da peça**: alcance, salvar, clicar, comprar, reconhecer marca? (um só)
2. **Público + momento**: quem vê, em que contexto (feed frio, remarketing, cliente atual).
3. **Mensagem única**: a frase que a pessoa precisa levar. Se são duas, são duas peças.
4. **Marca**: cores, fontes, logo, tom, referências. Sem isso, pedir/derivar de site ou arte existente. Nunca assumir padrão.
5. **Plataforma + formato** (veja tabela da seção 3).
6. **Ativos**: fotos, produto, depoimento, números reais. Nunca inventar métrica, prova ou depoimento.

**Definição de pronto (fixar antes):** formato exato exportado · texto legível no celular (~360px de largura) · 1 ponto focal · contraste ok · dentro das safe zones · CTA único · revisão do checklist (seção 5). Limite de tempo: peça única 30–45 min; carrossel 90 min; 2 rodadas de ajuste e entrega (anti-rabbit-hole).

## 1. Princípios (valem para qualquer ferramenta)

- **Um ponto focal por peça.** O olho tem que saber onde pousar em <1 s. Hierarquia: título > apoio > detalhe.
- **Tipografia faz a hierarquia**, não caixas e bordas. Máx. 2 famílias (título + corpo). Contraste de peso e tamanho, não de fonte.
- **Mobile-first**: a maioria vê no celular. Teste a peça em ~360px de largura; thumbnail em ~168×94 px.
- **Contraste**: texto sobre foto precisa de overlay/gradiente/caixa; checar em preto-e-branco (teste B&W: se perde leitura, falta contraste de valor).
- **Cor 60-30-10**: 60% neutro/fundo, 30% secundária, 10% acento (CTA, destaque). Evite vermelho/branco puro quando a plataforma já usa (ex.: YouTube).
- **Margem interna segura**: ≥ 40 px (HTML 1200×1400); feed 1080×1350: **90 px** (diretriz do Vinicius), com 60 px como zona de segurança mínima. Texto nunca encosta na borda.
- **Fundos**: off-white quente/frio e quase-preto com tom da marca, nunca #FFF/#000 puros. Alterne claro/escuro em carrossel para criar ritmo.
- **Consistência > peça "bonita" isolada**: seis peças que parecem a mesma campanha vencem uma obra-prima solta. Sistema pequeno de templates (5–7: citação, capa de carrossel, anúncio, capa de reels, pin, story).
- **Template é andaime, não acabamento.** Troque stock, mude a estrutura, aplique tipografia e cor da marca. Se um estranho consegue nomear o template, continue.
- **Sem clichê de IA**: gradientes roxos genéricos, ícones aleatórios, mãos/dedos estranhos, texto em imagem sem revisar. Texto crítico (preço, CTA, nome) vai por cima, em camada editável, nunca confiado ao gerador.
- **Acessibilidade mínima**: contraste WCAG, corpo legível, alt text ao exportar, ≤ 2 fontes.
- **Honestidade**: sem clickbait visual (a peça cumpre a promessa), sem rosto/semelhança de terceiros sem permissão, sinalizar conteúdo gerado por IA quando exigido pela plataforma.

## 2. Receitas por formato

### Carrossel (Instagram 1080×1350, 4:5)
- **Capa decide tudo**: gancho + promessa do que vem ao deslizar, legível em miniatura. Nada de abertura lenta.
- Uma ideia por carrossel, uma por slide. 5–10 slides; 7 é o ideal, e "6 enxutos > 10 recheados".
- Arco padrão (adapte ao tema): 1 Hero/gancho (claro) → 2 Problema (escuro) → 3 Solução (gradiente da marca) → 4 Recursos/lista (claro) → 5 Detalhe/prova (escuro) → 6 Como funciona (claro) → 7 CTA (gradiente, sem seta, barra 100%). Educativo: troque Problema/Solução por Contexto/Dica. Lista: um item por slide. História: progressão narrativa.
- Elementos em todos os slides: barra de progresso fina (3 px) com contador "n/N" embaixo, seta de arrastar à direita (exceto no último; desenhada como forma/SVG, nunca caractere de seta), tag/rótulo em caixa alta acima do título (10 px, peso 600, tracking ~2 px).
- Tipografia de referência: título 28–34 px peso 600, tracking −0.3 a −0.5, entrelinha 1.1–1.15; corpo 14 px, 1.5–1.55; padding lateral 36 px; margem inferior ~52 px para a barra. (Escala do template HTML 1080-base; ajuste proporcional ao exportar.)
- Paleta em 6 tokens a partir de 1 cor: PRIMARY, LIGHT (+20%), DARK (−30%), LIGHT_BG, LIGHT_BORDER, DARK_BG. Gradiente: `linear-gradient(165deg, DARK 0%, PRIMARY 50%, LIGHT 100%)`.
- Pares de fonte (Google Fonts): Playfair Display + DM Sans (editorial) · Plus Jakarta Sans 700/400 (moderno) · Lora + Nunito Sans (acolhedor) · Space Grotesk (técnico) · Fraunces + Outfit (ousado) · Libre Baskerville + Work Sans (clássico) · Bricolage Grotesque (simpático).
- LinkedIn: PDF "documento" com alta retenção; mesmo princípio, formato retrato ou quadrado.
- Última etapa: CTA único, preferencialmente "salvar" (carrossel ganha em salvamento e tempo de permanência).

### Post único (feed 1080×1350)
Uma frase/número/imagem forte + marca discreta. Estrutura: título 5–8 palavras · prova/visual · rodapé com @ ou CTA. Dica/educativo, citação, antes/depois, depoimento: cada um vira um template.

### Story / capa de Reels (1080×1920, 9:16)
- Texto e rosto dentro da zona central, longe de topo e base (UI da plataforma cobre ~14% em cima e ~20% embaixo; confirme na hora). Story precisa de mídia (não existe story só texto).
- **Capa de Reels**: não se edita depois de publicar. Planeje o frame; se custom, texto grande no centro, legível quando a capa é recortada em 4:5/3:4 no grid do perfil.
- Reel precisa funcionar no mudo: texto na tela conta a história.

### Thumbnail YouTube (1280×720, 16:9, ≤ 50 MB)
- Thumbnail + título = **uma unidade**: a imagem **mostra**, o título **diz**, nunca repetem.
- 1 foco (1–2 elementos), fundo mínimo, um elemento direcional. 0–4 palavras em sans-serif bold com contorno. Rosto genuíno com olhar/emoção só se agrega contexto.
- Promessa, não pôster: o teste nativo do YouTube escolhe por tempo assistido, não por CTR; engano perde.
- Teste: 3 conceitos bem diferentes, uma variável por vez; ver no celular a ~168×94.

### Anúncio de campanha (feed/story/display)
- Peça = 1 mensagem + 1 oferta + 1 CTA. Hierarquia: benefício (não recurso) > prova > CTA em botão contrastante.
- Produza o **mesmo conceito em todos os tamanhos** (1:1, 4:5, 9:16, 16:9, 1.91:1): monte master e adapte (Magic Resize no Canva; Resize artboards no Figma/Photoshop; Express para variações de tamanho; imagem nova só pelo Magnific).
- Fases de campanha pedem peças distintas: teaser (enigmática), lançamento (oferta clara), sustentação (prova social/depoimento), fechamento (urgência **real**, nunca timer falso).
- Variar 1 variável por teste (imagem, headline, CTA, cor do botão). Manter registro do que ganhou.

### Infográfico / quote card / pin
- **Infográfico**: extrair estrutura do conteúdo (3–6 pontos), números grandes com rótulo, ≈ 40 palavras na imagem, nada de bordas decorativas. Estilos: lousa/caderno desenhado à mão (marcador, imperfeito) ou flat editorial de marca.
- **Quote card**: 1 frase (≤ ~20 palavras), tipografia como imagem, atribuição pequena, muito respiro.
- **Pin (Pinterest)**: vertical 2:3 (ex.: 1000×1500), título claro sobreposto, marca no rodapé, uma imagem ou um vídeo por pin.

## 3. Specs rápidos (confira quando for entregar; mudam)

| Uso | Tamanho | Observação |
|---|---|---|
| Feed Instagram (padrão) | 1080×1350 (4:5) | também 1080×1080 |
| Story / Reels / TikTok | 1080×1920 (9:16) | safe zone central |
| Gráfico LinkedIn (HTML) | 1200×1400 | ou 1080×1350 |
| Thumbnail YouTube | 1280×720 (16:9) | ≤ 50 MB, 1–4 palavras |
| Pin | 1000×1500 (2:3) | vertical |
| Infográfico para IA | 1080×1350 | |
Exporte PNG (arte com texto/UI) ou JPG de alta qualidade (foto); sRGB; texto e logo nítidos, nada reamostrado. Se a plataforma comprimir, exporte no tamanho nativo.

## 4. Instrutor de ferramentas

Regra geral: **design system primeiro, peça depois**. Defina estilos de cor/texto uma vez e reutilize.

### Photoshop
- Documento no tamanho final, 72 ppi para tela, RGB 8 bits, sRGB. Crie **artboards** por formato (1080×1350, 1080×1920…) no mesmo arquivo para exportar tudo junto.
- **Smart Objects** para tudo que repete (mockup, foto, logo): edita uma vez, atualiza em todos os artboards. Nunca rasterize o original.
- Estrutura de camadas: grupos nomeados (BG · FOTO · TEXTO · UI · MARCA), cores e fontes como **Estilos de caractere/Biblioteca CC**. **Ajustes não destrutivos** (Curves, Hue/Sat, Camera Raw como filtro inteligente) + máscaras em vez de apagar.
- Recorte de produto/pessoa: Selecionar Assunto → Refinar Borda → máscara; para cabelos use Selecionar e Mascarar. Preenchimento Generativo (Firefly) para estender fundo e remover objeto, em camada separada; sempre revisar bordas e mãos. (Isso é para quando o Vinicius edita no Photoshop; quando sou eu que gero, uso Magnific, ex.: `images_expand`.)
- Contraste de texto sobre foto: gradiente preto 0→60% por trás ou camada de ajuste Brilho/Contraste com máscara.
- Exportar: Arquivo > Exportar > Exportar como (artboards) ou Gerador de ativos (nomear camadas `nome.png`).

### Canva
- **Brand Kit primeiro** (cores, fontes, logos, voz): primeiro rascunho ~80% on-brand em vez de ~20%.
- **Customize além do template**: troque stock, mude estrutura, aplique tipografia/cor da marca (evitar o "visual Canva").
- **Automatize o repetível**: Bulk Create (1 template mestre + planilha CSV = dezenas de peças), Magic Resize (um mestre → todos os formatos), Magic Switch (formatos e idiomas).
- IA como material editável: Magic Studio/Magic Layers; gerador dedicado (Nano Banana, Flux, Ideogram) quando a qualidade da imagem importa mais. Divulgar IA quando exigido.
- Exportar: PNG/PDF no tamanho nativo; texto alternativo; planilha de QA para overflow de texto no Bulk Create.

### Figma
- Frames por formato, **Auto Layout** em tudo (texto cresce, card acompanha), **Componentes + Variantes** (capa, slide de conteúdo, CTA), **Variáveis/Estilos** de cor e tipografia (modo claro/escuro = mesmo componente).
- Carrossel: um frame por slide em linha, 40–60 px entre frames, constraints e grid de 8 pt; plugin de exportação em lote ou Export de seleção (2x).
- Biblioteca compartilhada = governança de marca; use o Figma como sistema mestre e o Canva/Express como produção do dia a dia.

### Illustrator / vetor
- Logo, ícones e ilustrações em vetor; **Pathfinder** (Unir, Subtrair, Interseção) para formas; **Image Trace** para converter esboço/PNG em vetor; contorne textos (Create Outlines) só em arquivos finais.
- Traçados com poucos pontos âncora (curvas suaves); trabalhe em artboards por variação; exporte SVG para web e PNG @2x para social.

### Adobe Express
- Express = produção rápida com Brand Kit e variações por plataforma (mesma peça em vários tamanhos e idiomas, redimensionar, retocar retratos em lote). **Não use Firefly para gerar imagem** (regra do Vinicius): geração é pelo Magnific.

### IA de imagem (Magnific por padrão; Nano Banana, Flux, Ideogram como modelos)
- **Quando**: imagens de apoio, fundos, cenários, mockups. **Texto dentro da imagem**: Ideogram e Nano Banana renderizam melhor; confira cada letra. Para texto 100% fiel, gere o fundo e coloque o texto no editor.
- **Modelo de prompt** (cole inteiro, autocontido): `FORMATO + TAMANHO · ESTILO (mídia, textura, luz) · PALETA (hex) · LAYOUT (zonas: título topo, corpo, rodapé) · CONTEÚDO (texto exato entre aspas, 3–6 pontos) · RESTRIÇÕES (sem gradiente 3D, sem stock, sem marca d'água, sem logos inventados) · REFERÊNCIA (imagem anexa, o que manter)`.
- Itere em passos curtos (um ajuste por rodada); trave o que está bom ("mantenha X, mude só Y").
- Conferir sempre: texto, mãos, logos, proporção do produto, consistência entre slides. Direitos: saídas 100% IA podem não ter proteção autoral; faça edição humana relevante.

## 5. Checklist final e teste

- [ ] Tamanho/proporção exatos e dentro das safe zones
- [ ] Um ponto focal; lê-se a mensagem em 1 s no celular (360px)
- [ ] Contraste ok (teste P&B); ≤ 2 fontes; margens respeitadas
- [ ] Texto sem erro, nomes/preços/CTA conferidos; um único CTA
- [ ] Cores e tipografia da marca (hex/fonte confirmados), logo correto
- [ ] Nenhum dado, depoimento ou métrica inventados; IA sinalizada onde exigido
- [ ] Alt text escrito; exportado no formato e peso certos
- [ ] Carrossel: capa promete, uma ideia por slide, último slide com CTA
- [ ] Peça roda no mudo (se vídeo/reels)

**Teste A/B de criativo**: mude 1 variável (imagem, headline, CTA, cor), duas versões, mesma verba/horário, rodar até volume suficiente; decida por métrica ligada ao objetivo (cliques, salvamentos, conversão), não por gosto. Registre o aprendizado.

## 6. Como entregar

Resposta curta: o que foi criado, arquivo/prompt, o que decidir. Uma recomendação principal + uma melhoria extra. Diga o estado real: "prompt pronto", "HTML renderizado e inspecionado", "exportado e conferido" — nunca chame de verificado o que não foi aberto e inspecionado.

