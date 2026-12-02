/**
 * Base de conhecimento de cada bot: os aprendizados reais do Vinicius, tirados das conversas
 * e já registrados nas skills (criativos/references/licoes.md, PLAYBOOK-CARROSSEL-VINICIUS.md,
 * MOTION-GUIDE.md, skill motion, skill figma-para-greatpages e memórias do NeuroOS).
 * Vale para todas as marcas. O que é só de um cliente fica no Brand Kit da marca.
 */
import type { AprendizadoBase, Integracao } from '../types';

const b = (id: string, bot: AprendizadoBase['bot'], regra: string, fonte: string): AprendizadoBase => ({ id, bot, regra, fonte, ativo: true });

export const BASE: AprendizadoBase[] = [
  /* ---------- Design (criativos, carrossel) ---------- */
  b('d01', 'design', 'Sem ponto final em título, CTA e apoio curto', 'criativos · L-01'),
  b('d02', 'design', 'Sem seta de texto (↗ →); seta só em SVG de traço fino', 'criativos · L-02'),
  b('d03', 'design', 'Título, apoio e CTA próximos (24–40 px); o vazio vai abaixo do bloco, nunca entre eles', 'criativos · L-04 e L-30'),
  b('d04', 'design', 'Capa com pouca informação e imagem grande; lista vai para o miolo', 'criativos · L-05'),
  b('d05', 'design', 'Temperatura de luz do cenário igual à do assunto', 'criativos · L-06'),
  b('d06', 'design', 'Contraste do texto é medido, não olhado; texto fora do vidro ou com véu', 'criativos · L-08'),
  b('d07', 'design', 'Fundo nunca chapado: luz, sombra e acabamento (grão, textura, vinheta)', 'criativos · L-50 e L-52'),
  b('d08', 'design', 'Margem de 60 px e as fontes do projeto; nunca trocar por substituta sem pedir', 'criativos · L-37'),
  b('d09', 'design', 'Display condensada fina (Morganite) só para número ou palavra gigante; Manrope no resto', 'criativos · L-36 e playbook'),
  b('d10', 'design', 'CTA de carrossel: pílula de vidro escuro, paginação em bolinhas, texto colado à seta', 'criativos · L-39 e L-60'),
  b('d11', 'design', 'Alinhamento à direita não existe; variar o tratamento do texto por slide', 'criativos · L-63'),
  b('d12', 'design', 'Copy sobre comportamento pede imagem do comportamento, não pessoa genérica sorrindo', 'criativos · L-64'),
  b('d13', 'design', 'Peça final em PSD no PhotoCraft com texto editável e camadas nomeadas; HTML é só rascunho', 'criativos · L-42 e L-58'),
  b('d14', 'design', 'O que você mudou à mão é a verdade; PSD editado por você nunca é sobrescrito', 'criativos · L-43'),
  b('d15', 'design', 'Imagem nova por peça; não reaproveitar fundo ou ícone 3D de peça anterior', 'criativos · L-07 e L-59'),
  b('d16', 'design', 'Imagens pelo Magnific, nunca Firefly; custo dito antes de gerar', 'playbook de carrossel · L-41'),
  b('d17', 'design', 'Degradê real, nunca em faixas; antes/depois só com ícones, sem escrever ANTES/DEPOIS', 'playbook de carrossel'),
  b('d18', 'design', 'Duas propostas com a mesma estrutura contam como uma: variar 2 dimensões ou mais', 'criativos · L-21'),

  /* ---------- Motion (vídeo e animação) ---------- */
  b('m01', 'motion', 'Todo pedido tem Formato · Tempo · Curva · Loop; se faltar um, sai genérico', 'MOTION-GUIDE'),
  b('m02', 'motion', 'Nunca linear: entrada ease-out 350–600 ms com overshoot leve; saída ease-in ~260 ms', 'skill motion · regras do Leonam'),
  b('m03', 'motion', 'Antecipação antes do movimento e cascata de ~80 ms entre elementos', 'MOTION-GUIDE'),
  b('m04', 'motion', 'Loop perfeito: último quadro igual ao primeiro, tudo visível desde o quadro 0', 'MOTION-GUIDE · skill motion'),
  b('m05', 'motion', 'A troca acontece só dentro do bloco; título, selos e rodapé ficam parados', 'playbook de carrossel'),
  b('m06', 'motion', 'Efeito só quando o movimento conta algo do tema; anima só o elemento da história', 'criativos · L-56'),
  b('m07', 'motion', 'Evitar wipe linear, blur pesado, faixa chapada e tudo entrando junto', 'MOTION-GUIDE'),
  b('m08', 'motion', 'Legenda de 2 a 4 palavras, um destaque por vez, na zona segura', 'skill motion'),
  b('m09', 'motion', 'Destaque é cor e brilho, nunca caixa ou grifo cortando letra', 'skill motion · regras do Leonam'),
  b('m10', 'motion', 'Gancho cumprido pelo vídeo; voz BR falada, frases curtas, sem inventar fato', 'skill motion · hooks'),
  b('m11', 'motion', 'Narração no ElevenLabs v4 com voz PT-BR listada na hora, nunca de memória', 'regra global de áudio'),
  b('m12', 'motion', 'Carrossel animado sai em MP4; Instagram não aceita GIF em carrossel', 'playbook de carrossel'),

  /* ---------- Web (landing pages) ---------- */
  b('w01', 'web', 'Pronto = Figma desktop e mobile + HTML publicado no Greatpages + validação do cliente', 'NeuroOS · definição de pronto'),
  b('w02', 'web', 'Formulário é sempre nativo do Greatpages; o HTML é só o card em volta', 'figma-para-greatpages'),
  b('w03', 'web', 'Sem faixa branca no fim: #site e .gp-page com height:auto', 'figma-para-greatpages'),
  b('w04', 'web', 'Medidas divididas pelo zoom do body do Greatpages', 'figma-para-greatpages'),
  b('w05', 'web', 'Desktop escala do Figma 1920; mobile segue o Figma 390', 'figma-para-greatpages'),
  b('w06', 'web', 'Imagens no imgbb e SVGs no código; um elemento HTML por seção', 'figma-para-greatpages'),
  b('w07', 'web', 'LP premium e densa; minimalista demais foi rejeitada como "simples"', 'playbook de carrossel · LP'),
  b('w08', 'web', 'Formulário curto (3 campos) e depoimento com foto coerente', 'playbook de carrossel · LP'),
  b('w09', 'web', 'Mobile e publicação levam 2–3× o tempo estimado: reservar antes de prometer prazo', 'NeuroOS · padrão observado'),

  /* ---------- Coordenação (todos) ---------- */
  b('c01', 'coordenacao', 'Uma solução principal e uma melhoria extra; nada de lista de alternativas', 'NeuroOS · como quero receber ajuda'),
  b('c02', 'coordenacao', 'Limite antes de começar: 1 rodada de construção + 1 de ajuste; no 3º ciclo, parar e perguntar', 'criativos · L-45'),
  b('c03', 'coordenacao', 'Definir "pronto" e regra 80/20 antes de abrir a tarefa', 'NeuroOS · o que me protege'),
  b('c04', 'coordenacao', 'Conferir a imagem antes de dizer "pronto"; render novo antes de entregar', 'playbook · L-46'),
  b('c05', 'coordenacao', 'Nada publicado, pago ou aprovado sem o dono; custo dito antes de gastar crédito', 'Estratégia do Pauta'),
  b('c07', 'coordenacao', 'Divide o pedido em tarefas por agente e diz quem faz o quê antes de começar', 'Pauta Bot · papel do líder'),
  b('c08', 'coordenacao', 'Bom dia da operação: entregas de hoje, o que espera o cliente e o que está travado (e por quê)', 'Pauta Bot · papel do líder'),
  b('c09', 'coordenacao', 'Só chama você para decidir: aprovação, gasto, publicação ou conflito entre agentes', 'Pauta Bot · papel do líder'),
  b('c10', 'coordenacao', 'Toda tarefa no Cronograma tem dono, prazo e definição de pronto', 'NeuroOS · definição de pronto'),

  /* ---------- Estratégia ---------- */
  b('e01', 'estrategia', 'Antes da copy, uma frase de posicionamento: para quem, que dor resolve e por que esta marca', 'social-media-estrategia'),
  b('e02', 'estrategia', 'Mapear 3 concorrentes diretos: promessa, oferta, prova e tom de cada um', 'social-media-estrategia'),
  b('e03', 'estrategia', 'Uma dor principal por peça; dor genérica ("economize tempo") não vale', 'copy-social'),
  b('e04', 'estrategia', 'Escrever 5 ganchos em categorias diferentes (pergunta, número, erro comum, antes/depois, contraintuitivo) e escolher 1', 'motion · ganchos'),
  b('e05', 'estrategia', 'Funil explícito: topo educa, meio prova, fundo oferta; cada peça diz em que etapa está', 'social-media-estrategia'),
  b('e06', 'estrategia', 'Prova concreta vale mais que adjetivo: número, depoimento, antes/depois ou garantia', 'copy-social'),
  b('e07', 'estrategia', 'Copy sem cara de IA: frase curta, verbo concreto, nada de "descubra", "revolucione" ou "no mundo de hoje"', 'copy-social · humanizar'),
  b('e08', 'estrategia', 'CTA único e específico por peça ("Chama no WhatsApp", não "Saiba mais")', 'copy-social'),
  b('e09', 'estrategia', 'Objeção principal respondida na própria peça (preço, prazo, confiança)', 'copy-social'),
  b('e10', 'estrategia', 'Entregar a copy já dividida para Design e Motion: título, apoio, CTA e legenda', 'Pauta Bot · passagem de bastão'),

  /* ---------- Tráfego ---------- */
  b('t01', 'trafego', 'Nunca publicar nem aumentar verba sem autorização; dizer o teto por dia antes', 'Estratégia do Pauta · gasto'),
  b('t02', 'trafego', 'Um objetivo por campanha (venda, lead ou mensagem); não misturar', 'gestão de tráfego · base'),
  b('t03', 'trafego', 'Estrutura: público frio, morno (engajou/visitou) e remarketing quente, cada um com sua mensagem', 'gestão de tráfego · base'),
  b('t04', 'trafego', 'Testar no mínimo 3 criativos por conjunto; variar o gancho antes de variar a cor', 'criativos · teste A/B'),
  b('t05', 'trafego', 'Esperar ~7 dias ou 50 resultados antes de julgar um conjunto; não mexer todo dia', 'gestão de tráfego · aprendizado'),
  b('t06', 'trafego', 'Métrica que importa é custo por resultado e retorno; curtida e alcance não decidem', 'gestão de tráfego · métricas'),
  b('t07', 'trafego', 'Cortar criativo com CTR baixo e custo 2× acima da média depois do período de teste', 'gestão de tráfego · otimização'),
  b('t08', 'trafego', 'Formato certo por posicionamento: 4:5 no feed, 9:16 em stories e reels, área segura respeitada', 'criativos · specs'),
  b('t09', 'trafego', 'Toda LP de anúncio com pixel e evento conferidos antes de subir verba', 'figma-para-greatpages · publicação'),
  b('t10', 'trafego', 'Relatório semanal curto: gasto, resultados, custo por resultado, o que mudou e próximo teste', 'Pauta Bot · rotina'),

  /* ---------- Social Media ---------- */
  b('s01', 'social', 'Calendário semanal com mix: educar, provar, engajar e vender (não só oferta)', 'estudio-instagram · pauta'),
  b('s02', 'social', 'Cada post com objetivo, formato, gancho, legenda e horário definidos antes de pedir a arte', 'estudio-instagram · pauta'),
  b('s03', 'social', 'Legenda: primeira linha é gancho; parágrafos curtos; CTA no fim', 'copy-social · legenda'),
  b('s04', 'social', 'Hashtags poucas e do nicho (3 a 5); nada de lista genérica', 'copy-social · legenda'),
  b('s05', 'social', 'Reels com gancho nos 3 primeiros segundos e legenda na tela', 'motion · ganchos'),
  b('s06', 'social', 'Carrossel: capa promete, slides entregam um ponto por vez, último slide chama para ação', 'criativos · carrossel'),
  b('s07', 'social', 'Postar nos horários com mais gente do perfil; sem dado, testar 2 horários e comparar', 'social-media-estrategia'),
  b('s08', 'social', 'Responder comentários e DMs do dia; dúvidas repetidas viram pauta', 'social-media-estrategia'),
  b('s09', 'social', 'Nada vai ao ar sem aprovação do cliente pelo Portal', 'Pauta Bot · portal do cliente'),
  b('s10', 'social', 'Revisão mensal: 3 posts que mais funcionaram, por quê, e o que repetir', 'social-media-estrategia'),
  b('c06', '*', 'Português do Brasil, direto e sem jargão; termo técnico explicado em uma frase', 'CLAUDE.md global'),
];

/* ---------- Integrações (as mesmas do Pauta) ---------- */

export const INTEGRACOES: Integracao[] = [
  // Estúdio local, sem custo
  { id: 'photocraft', nome: 'PhotoCraft', grupo: 'Estúdio local', papel: 'Imagem e PSD em camadas', status: 'local', custo: 'grátis', bots: ['design'] },
  { id: 'figcraft', nome: 'FigCraft', grupo: 'Estúdio local', papel: 'Design de interfaces', status: 'local', custo: 'grátis', bots: ['web', 'design'] },
  { id: 'vectorcraft', nome: 'VectorCraft', grupo: 'Estúdio local', papel: 'Vetor, ícone e logo', status: 'local', custo: 'grátis', bots: ['design'] },
  { id: 'effectcraft', nome: 'EffectCraft', grupo: 'Estúdio local', papel: 'Motion graphics', status: 'local', custo: 'grátis', bots: ['motion'] },
  { id: 'filmcraft', nome: 'FilmCraft', grupo: 'Estúdio local', papel: 'Edição de vídeo', status: 'local', custo: 'grátis', bots: ['motion'] },
  { id: 'deckcraft', nome: 'DeckCraft', grupo: 'Estúdio local', papel: 'Apresentações .pptx', status: 'local', custo: 'grátis', bots: ['coordenacao'] },
  // Oficiais
  { id: 'figma', nome: 'Figma desktop', grupo: 'Estúdio local', papel: 'Desenha e edita no seu Figma aberto (PluginOS)', status: 'local', bots: ['web', 'design'], dominio: 'figma.com' },
  { id: 'airtable', nome: 'Airtable', grupo: 'Oficiais', papel: 'Bases de clientes e controle', status: 'falta', bots: ['coordenacao'], dominio: 'airtable.com' },
  // IA com crédito
  { id: 'magnific', nome: 'Magnific', grupo: 'IA com crédito', papel: 'Imagem, vídeo, 3D e upscale', status: 'falta', custo: 'crédito', bots: ['design', 'motion'], dominio: 'magnific.ai' },
  { id: 'elevenlabs', nome: 'ElevenLabs v4', grupo: 'IA com crédito', papel: 'Voz PT-BR e trilha', status: 'falta', custo: 'crédito', bots: ['motion'], dominio: 'elevenlabs.io' },
  // Publicação
  { id: 'meta', nome: 'Meta (rota nativa)', grupo: 'Publicação', papel: 'Instagram e Facebook com PIN, post aprovado e hash conferido', status: 'falta', bots: ['coordenacao'], dominio: 'meta.com' },
  { id: 'zernio', nome: 'Zernio', grupo: 'Publicação', papel: 'Só agendar post já aprovado', status: 'falta', bots: ['coordenacao'], dominio: 'zernio.com' },
  // Composio (mesmo catálogo do Pauta)
  ...(
    [
      ['gmail', 'Gmail', 'Ler, responder e organizar e-mails', 'Comunicação', 'gmail.com', ['coordenacao']],
      ['googlecalendar', 'Google Calendar', 'Consultar e agendar reuniões', 'Produtividade', 'calendar.google.com', ['coordenacao']],
      ['googledrive', 'Google Drive', 'Pastas e arquivos do cliente', 'Arquivos', 'drive.google.com', ['web', 'design', 'motion', 'coordenacao']],
      ['googledocs', 'Google Docs', 'Ler e editar briefings', 'Produtividade', 'docs.google.com', ['web', 'coordenacao']],
      ['googlesheets', 'Google Sheets', 'Planilhas de controle', 'Produtividade', 'sheets.google.com', ['web', 'coordenacao']],
      ['notion', 'Notion', 'Páginas e bases de conhecimento', 'Produtividade', 'notion.so', ['coordenacao']],
      ['slack', 'Slack', 'Canais e atualizações de equipe', 'Comunicação', 'slack.com', ['coordenacao']],
      ['github', 'GitHub', 'Issues e repositórios', 'Desenvolvimento', 'github.com', ['web']],
      ['trello', 'Trello', 'Quadros e cartões', 'Produtividade', 'trello.com', ['coordenacao']],
      ['asana', 'Asana', 'Tarefas e cronogramas', 'Produtividade', 'asana.com', ['coordenacao']],
      ['linear', 'Linear', 'Issues e sprints', 'Desenvolvimento', 'linear.app', ['coordenacao']],
      ['hubspot', 'HubSpot', 'Contatos e negócios', 'Vendas & CRM', 'hubspot.com', ['coordenacao']],
      ['salesforce', 'Salesforce', 'Registros de CRM', 'Vendas & CRM', 'salesforce.com', ['coordenacao']],
      ['stripe', 'Stripe', 'Pagamentos e faturas', 'Financeiro', 'stripe.com', ['coordenacao']],
      ['discord', 'Discord', 'Mensagens de comunidade', 'Comunicação', 'discord.com', ['coordenacao']],
      ['twitter', 'X (Twitter)', 'Perfis e posts', 'Social', 'x.com', ['design']],
      ['reddit', 'Reddit', 'Pesquisar discussões', 'Social', 'reddit.com', ['design', 'motion']],
      ['dropbox', 'Dropbox', 'Entregas de mídia', 'Arquivos', 'dropbox.com', ['design', 'motion']],
      ['jira', 'Jira', 'Tickets e quadros', 'Desenvolvimento', 'atlassian.com', ['coordenacao']],
      ['sentry', 'Sentry', 'Erros de aplicação', 'Desenvolvimento', 'sentry.io', ['web']],
      ['posthog', 'PostHog', 'Métricas e funis', 'Analytics', 'posthog.com', ['web']],
      ['zapier', 'Zapier', 'Automações com outros apps', 'Automação', 'zapier.com', ['coordenacao']],
    ] as const
  ).map(([id, nome, papel, categoria, dominio, bots]): Integracao => ({ id, nome, grupo: 'Composio', categoria, papel, status: 'falta', dominio, bots: [...bots] })),
];
