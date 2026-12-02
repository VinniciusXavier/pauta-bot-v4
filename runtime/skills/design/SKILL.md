---
name: design
description: "Roteador de design do Vinicius: /design lp | ui | animar | video | criativo | vetor | revisar | quebrar. Escolhe a combinação certa de skills (as dele como base; impeccable, emil-design-eng e apple-design como lente) e guarda a tabela de quem é dono de cada assunto. Use quando ele digitar /design, quando o pedido de design for ambíguo ou cruzar mais de uma skill (LP com vídeo, criativo com motion, interface com animação) ou quando duas skills discordarem. Pedido que cai claramente numa skill só vai direto para ela: vídeo → motion; criativo → criativos; vetor → vectorcraft-ilustracao; Figma no Greatpages → figma-para-greatpages."
user-invocable: true
argument-hint: "[lp | ui | animar | video | criativo | vetor | revisar | quebrar] [alvo ou pedido]"
---

# /design — um comando, várias skills, um consenso

Esta skill **não tem conteúdo próprio de design**: escolhe o modo, carrega as skills certas (ferramenta Skill) na ordem abaixo e aplica o consenso da seção 2. Diga ao Vinicius, em 1 linha, qual modo escolheu e quais skills carregou.

**Princípio:** as skills **do Vinicius são a base** (motion, criativos, criativos (modo photocraft), biblioteca-estilos, vectorcraft-ilustracao, copy-social, figma-para-greatpages). As de fora (impeccable, Emil Kowalski, apple-design) entram **como lente**: melhoram o resultado, não trocam o que ele já aprovou.

## 0. Antes de tudo (rabbit hole)
Defina em 2 linhas: **"pronto" = ?** e **limite de profundidade/tempo**. Sem isso, proponha um. Modo ambíguo: escolha o mais provável; só pergunte se errar custar caro.

## 1. Modos (primeira palavra do argumento)

| Modo | Quando | Carregar, nesta ordem |
|---|---|---|
| `lp` | landing page, página de venda, hero, seção | `impeccable` (shape/craft) → `emil-design-eng` → `apple-design` (profundidade, spring, tipografia) → `animate` (se tiver movimento) → `mobile-native` (mobile) → `break-ui` (final). LP do Figma para o Greatpages: **`figma-para-greatpages`**. Pronto de LP = Figma desktop + mobile + HTML publicado no Greatpages + validação do cliente |
| `ui` | app, dashboard, componente, formulário, tela | `impeccable` → `emil-design-eng` → `apple-design` → `pick-ui-library` (antes de criar componente do zero) → `prototype` (se houver 2+ caminhos) |
| `animar` | motion **em interface/código** (CSS, Framer, RN) | `animate` (ou `animate-expo` no React Native) → `apple-design` (spring, gesto, interrompível) → `animation-performance` se travar → `animation-vocabulary` para nomear o efeito. Achar onde animar: `find-animation-opportunities`; tirar excesso: `remove-animations` |
| `video` | vídeo, Reel, TikTok, motion de vídeo, legenda, gancho, remover fundo | **`motion`** (FilmCraft + EffectCraft; gancho e roteiro são dela, seção 6) → `copy-social` só para a legenda → referências: `motion/biblioteca/REFERENCIAS-TIKTOK.md`. **Remover fundo de pessoa:** `npx.cmd hyperframes remove-background` (ver `favoritos.md` §2) |
| `criativo` | carrossel, post, story, thumb, anúncio, banner; **ler/aprender um estilo** de referência (imagem, PSD, zip) | **`criativos`** (raciocínio, leitura da referência, catálogo vivo de estilos, autoaprendizado) → `criativos (formatos-e-ferramentas)` → `biblioteca-estilos` → `copy-social` → execução: `criativos (modo photocraft)` (PhotoCraft + Magnific). Se ele pedir o motor ("roda o motor", "3 caminhos", post de negócio em `marcas/`): **`criativos (modo motor)`** |
| `vetor` | logo, ícone, mascote, ilustração, vetorizar | `vectorcraft-ilustracao` → `biblioteca-estilos` |
| `revisar` | auditar/criticar algo que já existe | `impeccable` (critique/audit) → `review-animations` (se tem motion; base de código inteira: `improve-animations`) → `emil-design-eng` |
| `quebrar` | stress de dados/casos extremos | `break-ui` |

Sem modo: deduza pelo pedido. Combinações valem (ex.: `lp` + vídeo de fundo = `lp`, depois `video`).

## 2. Consenso: cada assunto tem UM dono
Duas skills dizem coisas diferentes? Não é "a última vence": **o dono do assunto decide**, as outras ficam de referência. Pedido explícito do Vinicius e marca/cliente (brand kit, PRODUCT.md, DESIGN.md) vencem tudo.

| Assunto | Dono | Observação (conflito conhecido) |
|---|---|---|
| Movimento **em interface (código)** | `emil-design-eng` + `animate` | Sempre ease-out, saída mais rápida que a entrada, UI < 300 ms, mola em gesto. **Não** usar a regra "saída ease-in" aqui (Emil: ease-in deixa a interface lenta). |
| Movimento **em vídeo/peça** | `motion` + regra global do Vinicius | Entrada 350–600 ms, saída ~260 ms ease-in, mola ζ≈0,7, nunca linear, loop. As regras de UI do Emil servem só de princípio. |
| Física de gesto, sheet, drag, material translúcido | `apple-design` | Concorda com Emil: mola que mantém velocidade e é interrompível. |
| Ousadia visual de LP (venda) | `impeccable` (modo Persuade) | `emil-design-eng` segura o excesso: polimento sim, efeito por reflexo não. |
| UI de uso diário (app, painel) | `emil-design-eng` | Restrição vence ousadia. |
| Carrossel, capa, peça estática | `criativos (formatos-e-ferramentas)` + `DIRETRIZES-VINICIUS.md` (creative-studio-hub/workspace) | As diretrizes vencem o "arco padrão" da skill. |
| Estilo por segmento (cores, fontes, receitas) | `biblioteca-estilos` | |
| Escolher/ler/criar/evoluir um **estilo** de criativo; ler referência (PSD, zip, imagem); lições e catálogo de estilos | `criativos` | Ele decide e aprende; `biblioteca-estilos` dá a receita por segmento e `criativos (modo photocraft)` executa. As lições dele (`references/licoes.md`) valem como regra do Vinicius. |
| Fonte | marca do cliente → diretrizes do Vinicius (Manrope/Inter) → `impeccable` | A lista "overused-font" do impeccable é aviso, não proibição, quando Vinicius ou o cliente escolheram a fonte. |
| Glow/brilho | UI: sem glow (`emil-design-eng`). Vídeo: destaque é cor + brilho (`motion`) | Mídia diferente, regra diferente. |
| Casos extremos de dados | `break-ui` | |
| **Entrada** de criativo estático ("faz um criativo", referência, "no estilo de") | `criativos` | `criativos (modo motor)` só quando ele pede o motor ou é post único de negócio em `marcas/`, sem referência. `criativos (modo photocraft)` executa; `criativos (formatos-e-ferramentas)` e `biblioteca-estilos` são consulta. |
| Specs, safe zones, receita por formato, tutoria de Photoshop/Canva/Figma | `criativos (formatos-e-ferramentas)` | Não é porta de entrada de peça nova. |
| Montagem em PSD, retoque, troca de fundo, análise de imagem enviada | `criativos (modo photocraft)` | |
| Margem em peça 1080×1350 | `DIRETRIZES-VINICIUS.md`: **90 px** | 60 px é só a zona de segurança mínima (e a margem das peças V4, lição do `criativos`). |
| Gancho e roteiro de vídeo curto | `motion` (seção 6, `motion/hooks/`) | `copy-social` seção 1 vale para texto (legenda, carrossel, LinkedIn). |
| Pauta da semana, calendário e números de um perfil de Reels | `estudio-instagram` | `social-media-estrategia` fica com plano de cliente, pilares, campanha, KPIs e relatório. |
| Texto de legenda, carrossel, LinkedIn, e-mail, anúncio, bio | `copy-social` | |
| LP nova do zero (Figma ou HTML) | identidade do modelo `criativos-<cliente>`; Figma pelo PluginOS (`get_status` primeiro: plugin PluginOS Bridge aberto no Figma desktop); sem Figma conectado, entrega HTML com `<section data-secao>` por dobra, pronto para virar blocos do Greatpages | No Bot Design: bot Web (`/api/web` e "Mandar para o Figma"). |
| Figma → HTML no Greatpages | `figma-para-greatpages` (v2.1, Imgur) | Vence as antigas `figma-lp-greatpages` e `figma-imgbb-upload` (só no claude.ai). |
| Provedor de imagem, áudio e modelo | CLAUDE.md global | Imagem: Magnific (Firefly ou Imagen só se ele pedir). Áudio: ElevenLabs v4 PT-BR. Antigravity: Gemini 3.8 Flash; Argon só se ele pedir. |
| Delegar trabalho pesado | `antigravity-agents` (MCP `antigravity`) | Comandos do plugin `antigravity:*` e a skill `model-hierarchy` só quando ele chamar pelo nome. |

Conflito que não está na tabela: aplique o dono óbvio, avise em 1 linha e **acrescente a linha aqui** (a tabela é a memória do consenso).

## 3. Execução
- Divisão com o Antigravity (build, testes, mudança mecânica): skill `antigravity-agents`.
- Confira olhando o resultado renderizado, nos tamanhos reais, antes de dizer "pronto".
- Imagem gerada: Magnific (Firefly ou Imagen nunca por conta própria; só se o Vinicius pedir na conversa). Áudio: ElevenLabs v4 PT-BR (CLAUDE.md global).
- Entrega curta: o que fez → o que adotou de cada skill → 1 melhoria extra.

## 4. Manutenção
Skill nova que caiba num modo? Uma linha na tabela 1. Skill nova que discorde de outra? Uma linha na tabela 2. Não copie conteúdo de outras skills para cá.
