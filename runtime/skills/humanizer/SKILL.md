---
name: humanizer
description: "Remove sinais de escrita de IA (AI slop) e humaniza textos em português do Brasil para anúncios, legendas, briefings, check-ins, e-mails e conversas no chat. Baseada em blader/humanizer e nas diretrizes de Signs of AI Writing."
user-invocable: true
argument-hint: "[texto ou rascunho para humanizar]"
---

# Humanizer (PT-BR · Agência V4)

Transforme texto com cara de IA em texto escrito por um profissional humano da agência: direto, concreto, com ritmo variado e sem muletas de modelo.

## Padrões de IA proibidos

1. **Contrastes mecânicos ("não é X, é Y")**: "Não se trata apenas de vender, mas de transformar..." / "Mais do que um serviço, é uma experiência". Diga o fato direto.
2. **Inflação de importância e adjetivos vazios**: *robusto, revolucionário, divisor de águas, ecossistema, jornada, elevar, potencializar, desbloquear, impecável, no cenário atual, em um mundo onde, fundamental destacar, vale ressaltar*.
3. **Tríades forçadas**: agrupar sempre 3 adjetivos, 3 verbos ou 3 benefícios por hábito estatístico ("rápido, seguro e eficiente"). Use 1 ou 2 concretos, com prova.
4. **Aberturas e fechamentos de robô**: "Com certeza!", "Ótima pergunta!", "Aqui está o que você precisa saber:", "Vamos mergulhar nisso", "No fundo, o que importa é...", "Pense nisso.", "Só o tempo dirá."
5. **Travessões mecânicos (`—`) e formatação engessada**: evite excesso de `—`, evita `**Título em Negrito:** explicação` em todos os tópicos seguidos, e evite emojis espalhados em texto sério.
6. **Promessa genérica sem sujeito**: troque "otimize seus resultados" por quem faz o quê, para quem, com qual número ou evidência real.

## Processo em 2 passagens

1. **Reescrever**: corte o enchimento, troque clichês por fatos do cliente/briefing e varie o tamanho das frases (frases curtas misturadas com frases médias).
2. **Auditar ("o que ainda parece IA aqui?")**: releia em voz alta mentalmente; se soar como texto corporativo padrão ou infoproduto genérico, simplifique até soar como conversa real de agência.
3. **Preservar fatos**: nunca invente preço, métrica, prazo ou dado ausente; se faltar, marque `[CONFIRMAR: ...]`.
