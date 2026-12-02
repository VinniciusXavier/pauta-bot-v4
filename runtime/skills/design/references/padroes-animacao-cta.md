# Padrões de animação, CTA e scroll para LP (HTML/CSS/JS puro)

Tirado de React Bits (reactbits.dev), CTA Gallery (cta.gallery) e Scrolltide (scrolltide.co) em 27/11/2026.
Os nomes vêm dos sites; a técnica em JS/CSS puro é a reprodução sugerida. [B] barato · [M] moderado · [P] pesado (evitar em LP).

## Texto (React Bits)
- **Split Text** (hero, benefícios): letra/palavra em `<span>`, opacity + translateY, delay ~30ms por item, disparo por IntersectionObserver. [B]
- **Blur Text** (hero): blur(10px)→0 + opacity + translateY em cascata; poucas palavras. [B/M]
- **Rotating Text** (hero, troca público/benefício): setInterval troca classe; rotateX com perspective no pai, 600ms. [B]
- **Text Type** (slogan curto): setTimeout adiciona caracteres; cursor `::after` piscando. [B]
- **Count Up** (prova, números): rAF de 0 ao alvo com easeOutCubic, `toLocaleString('pt-BR')`, disparo no observer. [B]
- **Scroll Reveal** (benefícios, como funciona): opacity + blur ligados ao progresso do scroll (rAF). [M]
- **Shiny Text** (CTA final, título de oferta): gradiente com background-clip:text, background-size 200%, animar background-position. [B]

## Movimento e componentes (React Bits)
- **Animated Content / Fade Content** (qualquer bloco): classe `.reveal` via observer, filhos com `--i` para atraso; desconectar após revelar. [B]
- **Magnet** (botão principal): pointermove puxa o botão uma fração da distância; volta com cubic-bezier com overshoot. Só 1 elemento. [M]
- **Glare Hover** (cards, card de oferta): `::before` com gradiente que segue `--x/--y`. [B]
- **Star Border** (botão de compra): conic-gradient girando no contorno; no máx. 2-3 elementos. [B]
- **Pill Nav** (cabeçalho): indicador que desliza com translateX até o link ativo. [B]
- **Stepper** (como funciona): passos com barra de progresso em scaleX. [B]
- **Scroll Stack** (benefícios como cartas): cards `position:sticky` com top escalonado; os de trás reduzem scale/opacity. [M]
- **Spotlight Card** (grade de benefícios, planos): radial-gradient em `var(--x) var(--y)` no pointermove. [B]
- **Counter/odômetro** (preço, números que mudam): coluna de dígitos com translateY. [B]

## Fundos (React Bits; usar versão CSS)
- **Aurora** (hero): 2-3 divs com radial-gradient + blur(80px) movendo devagar. [B em CSS / P no WebGL original]
- **Dot Grid** (hero, prova): radial-gradient com background-size. [B]
- **Noise** (hero, CTA): SVG feTurbulence num `::after`, opacity baixa, sem animar. [B]
- **Particles**: só com justificativa, 30-60 partículas em canvas pausado fora da tela. [P]

## CTA (categorias do CTA Gallery)
- **Button**: hover/focus consistente, transform leve, contraste AA.
- **Call-to-Buy** (oferta): preço + selo de garantia + botão acima da dobra + microcopy de confiança abaixo do botão.
- **Download** (isca): botão com ícone e formato/tamanho do arquivo embaixo.
- **Form** (CTA final): 1 campo + botão, label real, validação nativa (no Greatpages o form é nativo).
- **Modal/Pop-up**: `<dialog>` com showModal, foco preso, Esc fecha.
- **Navigation**: botão no header que aparece depois que o hero sai da tela.
- **Newsletter**: e-mail + botão em linha, sucesso no lugar sem recarregar.
- **Pricing/Subscription**: plano recomendado em destaque, toggle mensal/anual (`role="switch"`).

## Scroll e momentos de assinatura (Scrolltide)
- **Letras que afrouxam ao carregar** (hero): letter-spacing negativo → normal nos spans. [B]
- **Contador em chip de status** (hero/prova): Count Up. [B]
- **Botão que vira campo de e-mail** (CTA): anima max-width e troca conteúdo com opacity. [B]
- **Preço em odômetro** (oferta). [B]
- **Wordmark que acende sob o cursor** / **texto que troca no hover** (rodapé, CTA final): duas camadas trocando opacity. [B/M]
- **Câmera que empurra devagar** (hero, CTA): scale 1→1.06 em 20-30s. [B]
- **Wordmark gigante sangrando na borda** (rodapé): font-size em vw, overflow hidden. [B]
- **Elemento que segue o cursor** (hero com produto): rotate/translate suave com rAF; desligar em touch. [M]

## Regras de uso
- Hero: 1 texto animado (Split ou Blur) + 1 fundo CSS (Aurora simples ou Noise). Sem canvas pesado.
- Um único momento assinatura por página (Scroll Stack, Count Up, marquee de logos ou câmera lenta).
- Pointer-follow só em `(hover:hover) and (pointer:fine)`. Tudo desliga em `prefers-reduced-motion: reduce`.
- Animar transform, opacity, filter e clip-path; nunca width/top em muitos elementos.
