# Máquina de conteúdo 100% com IA (live do Leonam Alves, 24/10/2026)

Resumo dos 20 slides (PDF de insidersai.com.br) e da descrição da live. O vídeo em si não foi assistido (sem transcrição disponível); isto é só o que está nos slides.

## A tese
Um Reel por dia, durante 30 dias, **sem aparecer e sem editor**, por uma máquina de 3 agentes. A parte do humano: **aprovar o roteiro, escolher o gancho e dar o play/postar.** Custo: centavos por vídeo.

## Os 3 agentes, em sequência
| # | Agente | Lê | Entrega | Ferramenta |
|---|---|---|---|---|
| 1 | **Pauta da semana** | números dos últimos posts (alcance, envios, salvos, tempo médio), o que o dono já recusou e por quê, o que acontece na semana | calendário até o fim da próxima semana; por dia: tipo do post + pauta em uma frase. **Regra: nunca dois cases de empresa seguidos** | Claude (Projeto com as regras de voz) + **Windsor.ai** |
| 2 | **Roteiro** | a pauta aprovada, banco de hooks, regras de voz | 3–4 ganchos com nota; roteiro cena por cena (fala + tela), até 130 palavras (~50 s); legenda com pedido de envio. **Todo número com fonte** (rascunho dizia "30 milhões", a fonte dizia 7,7 milhões). **Sem cara de IA**: lista de proibidas + checagem antes de mostrar | Claude com busca na web (ou Firecrawl) + skills Estúdio e Banco de Hooks |
| 3 | **Vídeo** | roteiro aprovado | narração, tempo de cada palavra, imagens, motion por código, trilha e SFX, mixagem | Gemini TTS, Whisper local, Gemini Image/Google Flow, **EffectCraft + Claude Code**, biblioteca de áudio do YouTube, ffmpeg |

## Linha do tempo (12 passos)
Antes da voz: 1 números (Windsor) → 2 pauta da semana (Claude + Estúdio, compara cada post com a média) → 3 pesquisa (confere cada número na fonte) → 4 ganchos (Banco de Hooks, 4 opções com nota) → 5 roteiro e legenda (cena a cena + checagem anti-IA) → 6 **você aprova** (escolhe o gancho e corta o que não é a sua cara).
Depois da aprovação: 7 voz (Gemini TTS, jeito de falar descrito em texto) → 8 tempo das palavras (Whisper) → 9 imagens (Gemini Image/Flow) → 10 vídeo de IA se precisar (Flow/Magnific, 5–8 s por imagem) → 11 motion (EffectCraft + skill Motion; o Claude escreve o código de cada tela) → 12 som e render (ffmpeg; você confere e dá o play).

## Custo
Claude Pro US$ 20/mês (pauta, roteiro e Claude Code) · voz Gemini TTS: centavos por vídeo · imagens Gemini: centavos por imagem · EffectCraft e Whisper: grátis · vídeo de IA (Veo, Kling) só quando a pauta pede (o filme do BK custou uns R$ 150).

## O que os números ensinaram (comparado à média dos Reels dele)
- **3× de alcance**: gancho com ferramenta conhecida ("Eu aposentei de vez o Figma, o Photoshop e o After Effects").
- **6× de envios**: o mesmo post. Vídeo que **mostra como faz** é o que as pessoas mandam para alguém.
- **½ do alcance**: quando o gancho fala de "IA" de forma genérica. A palavra sozinha afasta.

## As 5 regras que mantêm a máquina sem cara de IA
1. O gancho é seu: a máquina sugere quatro, você escolhe ou reescreve.
2. Roteiro aprovado **antes** da voz (refazer texto é barato, refazer vídeo não).
3. Número só com fonte; se não achou, sai do roteiro.
4. Uma ideia por tela; o texto entra no tempo em que é falado.
5. Leia em voz alta; se soar como anúncio, reescreva mais simples.

## Conectores citados
Windsor.ai (números do Instagram no Claude) · Claude no Chrome (Google Flow, Instagram) · Firecrawl (pesquisa e leitura de páginas) · Apify (baixa Reels e perfis de referência, MCP) · Gemini API Docs (MCP) · Magnific (imagem/vídeo por créditos) · Figma · Canva.

## Comece hoje (plano de 3 dias)
Dia 1: crie um Projeto no Claude, cole suas regras de voz e 3 posts que deram certo, conecte o Windsor. Dia 2: peça a pauta da semana; recuse o que não for a sua cara **e diga o porquê** (ele aprende; vira `licoes.md`). Dia 3 em diante: um roteiro por dia; grave a voz e monte no EffectCraft com o Claude Code (ou no CapCut, se não quiser código).

## Os 3 prompts dos agentes (dos slides, para adaptar)
**Agente 1, pauta da semana:** "Você é o estrategista do meu Instagram. Eu posto um Reel por dia, sem aparecer. Puxe pelo Windsor os números dos meus últimos 30 posts (alcance, envios, salvos, tempo médio). 1) Em até 5 linhas, diga o que puxou alcance, o que gerou envio e o que derrubou. 2) Monte o calendário até o fim da próxima semana: dia, tipo (case ou bastidor) e a pauta numa frase. 3) Regras: nunca dois cases de empresa seguidos; case de marca que todo mundo conhece; bastidor só do que eu faço de verdade."

**Agente 2, roteiro:** "Escreva o roteiro do Reel de [dia]: [pauta]. Me dê 4 ganchos; cada um começa por algo que a pessoa reconhece em 2 segundos e vira na mesma frase; nota de 0 a 100 e o porquê. Roteiro em cenas (fala e o que aparece na tela), no máximo 130 palavras. Pesquise cada número na web e cite a fonte; se não achar, tire. Escreva como eu falo (regras no Projeto). Nada de 'revolucionário', 'no mundo de hoje', travessão. No fim, a legenda pronta e um pedido de envio: 'manda esse vídeo pra quem…'."

**Agente 3, vídeo (no Claude Code):** "Monte este roteiro aprovado como motion vertical (1080×1920, 60 fps) no EffectCraft. A narração está em voz.wav; use o Whisper para o tempo de cada palavra. Cada palavra entra no tempo em que é falada, com mola e ease in-out. Nada linear. Uma ideia por tela; a tela nova cobre a anterior. Marca citada aparece com a logo; número aparece com a frase inteira. Me mostre os quadros-chave antes. Não renderize: abra o projeto para eu conferir."

**Teste rápido (empresa no chat):** pesquisar uma notícia dos últimos 12 meses com fonte; 4 ganchos de até 15 palavras com nota; roteiro de 45 s (até 120 palavras) em cenas; legenda terminando com "manda esse vídeo pra quem…".

## O que NÃO está nos slides
Os arquivos das skills em si (vieram dos 3 repositórios do Leonam), a gravação da live, e os números reais do perfil dele além dos 3 exemplos acima.
