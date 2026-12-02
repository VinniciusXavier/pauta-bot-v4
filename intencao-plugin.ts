/**
 * Cérebro conversacional do PautaBot: entende o pedido com contexto real da marca,
 * do cérebro (check-ins, estratégia, materiais), dos briefings e do histórico da conversa.
 *
 * - POST /api/intencao  { texto, bot, marca, peca?, estudos, documentos, anexos, historico, tarefas?, andamento? }
 *   → { acao, botDestino?, pedido, mote?, estudoId?, pergunta?, opcoes?, resposta?, sugestoes?, motor?, modelo? }
 *
 * Usa modelo rápido de conversa (Claude Sonnet 5.5 ou Haiku 5.5 via papel: 'chat'),
 * deixando o Claude Opus 5.5 para a execução pesada (criativos, LPs, vídeos, estratégia e PhotoCraft).
 */
import type { Plugin } from 'vite';
import { contextoRapidoCerebro } from './cerebro-plugin';
import { rodarTexto } from './motor-ia';
import { blocoHumanizerUnslop } from './regras-skills';
import { rotuloAgencia } from './runtime-config';

export type BotId = 'web' | 'design' | 'motion' | 'coordenacao' | 'estrategia' | 'trafego' | 'social';

export type AcaoIntencao =
  | 'responder'        // conversa fluida, dúvida, alinhamento, diagnóstico, resumo (SEM criar peça)
  | 'perguntar'        // falta 1 decisão crítica que NÃO está no histórico, briefing ou cérebro
  | 'criar'            // peça nova (design, web, motion)
  | 'ajustar'          // mexer na peça aberta
  | 'aplicar_estudo'   // usar estudo salvo do repertório
  | 'briefing'         // executar briefing da conversa
  | 'referencia'       // imagens enviadas como referência visual
  | 'estudar'          // estudar peça/pasta e guardar no repertório
  | 'produzir_psd'     // gerar arte final PSD + PNG no PhotoCraft CLI
  | 'planejar'         // plano da semana (Pauta / coordenacao)
  | 'especialista'     // entrega real de Estratégia, Tráfego ou Social Media (Opus 5.5)
  | 'documento'        // Check-in mensal/quinzenal ou Briefing padrão V4 (PDF/HTML)
  | 'finalizar_modelo' // transformar estudos da marca em modelo oficial (criativos-<slug>)
  | 'cadastrar_clientes'; // criar 1+ clientes pelo chat, ler a pasta de cada um e virar modelo

export interface Intencao {
  acao: AcaoIntencao;
  botDestino?: BotId;
  tipoDoc?: 'checkin' | 'briefing_criativos' | 'briefing_lp' | 'briefing_video';
  pedido: string;
  mote?: string;
  estudoId?: string;
  pergunta?: string;
  opcoes?: string[];
  resposta?: string;
  sugestoes?: string[];
  motor?: string;
  modelo?: string;
  clientes?: ClienteNovo[];
}

export interface ClienteNovo { nome: string; segmento?: string; publico?: string; tom?: string; oferta?: string; links?: string[]; pastas?: string[]; estudar?: boolean }

const ACOES: AcaoIntencao[] = [
  'responder',
  'perguntar',
  'criar',
  'ajustar',
  'aplicar_estudo',
  'briefing',
  'referencia',
  'estudar',
  'produzir_psd',
  'planejar',
  'especialista',
  'documento',
  'finalizar_modelo',
  'cadastrar_clientes',
];

const BOTS: BotId[] = ['web', 'design', 'motion', 'coordenacao', 'estrategia', 'trafego', 'social'];

const PERFIL_BOT: Record<BotId, string> = {
  coordenacao: 'Pauta (coordenação): braço direito operacional. Lê o momento do cliente, check-ins, briefings e tarefas do eKyte, organiza prioridades e divide o trabalho entre o time. Só chama o usuário para decidir aprovação, gasto, publicação ou conflito.',
  design: 'Design: diretor de arte sênior. Cria posts, carrosséis e anúncios fiéis à marca (paleta, fontes, logo, estudos reais) e produz arte final editável em PSD + PNG no PhotoCraft.',
  web: 'Web: designer e dev front-end sênior. Estrutura LPs de alta conversão, peças HTML e fluxos Figma desktop 1920 + mobile 390 compatíveis com Greatpages.',
  motion: 'Motion: diretor criativo de vídeo curto. Cria ganchos de 3s, roteiro cena a cena anti-IA, direção de EffectCraft, locução ElevenLabs v4 PT-BR e loop perfeito.',
  estrategia: 'Estratégia: estrategista e copywriter sênior V4. Pesquisa concorrentes, define posicionamento, persona, dores, 5 ganchos e entrega copy pronta para Design e Motion.',
  trafego: 'Tráfego: gestor de mídia paga (Meta/Google Ads). Monta arquitetura de campanha (frio/morno/quente), teste A/B de criativos e regras de otimização; verba sempre depende de aprovação.',
  social: 'Social Media: monta calendário editorial semanal com mix de funil (educar, provar, engajar, vender), legendas prontas e melhores formatos.',
};

function json(res: any, code: number, body: unknown) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function corpo(req: any): Promise<any> {
  return new Promise((ok) => {
    let s = '';
    req.on('data', (c: Buffer) => (s += c));
    req.on('end', () => {
      try { ok(JSON.parse(s || '{}')); } catch { ok({}); }
    });
  });
}

export async function decidir(prompt: string, bot: string): Promise<{ texto: string; motor: string; modelo: string }> {
  // O cérebro decide no Opus (pensa com o contexto todo); a fala final sai no Haiku (rápida e barata).
  // Se o Opus falhar, demorar demais ou devolver algo sem JSON, o Sonnet decide: nunca cai na regra fixa que pergunta à toa.
  const sistema = 'Você é o cérebro conversacional do PautaBot (agência V4). Responda SOMENTE com o JSON válido pedido, em português do Brasil natural, direto e inteligente.';
  try {
    const r = await rodarTexto(prompt, bot, [], { papel: 'chat', modelo: 'claude-opus-5-5', sistema, limite: 150_000 });
    if (lerIntencao(r.texto)) return { texto: r.texto, motor: r.motor, modelo: r.modelo };
  } catch { /* desce para o Sonnet */ }
  const r = await rodarTexto(prompt, bot, [], { papel: 'chat', modelo: 'claude-sonnet-5-5', sistema, limite: 90_000 });
  return { texto: r.texto, motor: r.motor, modelo: r.modelo };
}

export function promptIntencao(b: any): string {
  const botAtual: BotId = BOTS.includes(b.bot) ? b.bot : 'coordenacao';
  const cerebro = b.marca?.id ? contextoRapidoCerebro(b.marca) : '';

  return [
    `Você é o coordenador e cérebro conversacional da ${rotuloAgencia()}. Agente ativo agora: ${PERFIL_BOT[botAtual]}`,
    '',
    '=== REGRAS DE COMUNICAÇÃO E DECISÃO (SIGA À RISCA) ===',
    '0. FLEXIBILIDADE TOTAL DE LINGUAGEM: o usuário frequentemente fala por áudio transcrito, gírias, abreviações ou erros de digitação ("Cloud"=Claude, "manda ver / bora / mete bala / fecha / tá paia / ficou com cara de IA / brief / check / ppt / doc"). NUNCA trave nem peça esclarecimento óbvio por escrita informal: interprete a intenção real pelo contexto.',
    '1. PROIBIDO REPETIR PERGUNTA: leia "ultimasMensagens", "briefingsNaConversa" e o "CÉREBRO DO CLIENTE". Se uma pergunta já foi feita antes ou se o dado (mote, objetivo, oferta, formato, público) já foi dito no chat, no briefing ou no cérebro, NUNCA pergunte de novo. Use o que já existe e avance.',
    '2. CONVERSA REAL E INTELIGENTE (acao "responder"): se o usuário cumprimentar ("oi", "bom dia", "fala"), puxar assunto, fizer pergunta, pedir opinião, pedir resumo de check-in/briefing/cliente, ou estiver alinhando estratégia antes de produzir, NÃO crie nenhuma peça. Use acao="responder" com uma resposta clara, contextualizada nos fatos reais do cliente/cérebro/briefing (ou avise o que falta se o cliente estiver vazio), fechando com 1 próximo passo objetivo e 2 a 3 opções curtas em "sugestoes".',
    '3. NUNCA CRIE PEÇA SEM PEDIDO: só use "criar", "ajustar", "briefing", "planejar", "especialista", "documento", "finalizar_modelo" ou "produzir_psd" quando houver intenção clara de produzir/alterar/planejar algo (ou quando ele responder a uma pergunta sua que destravava a execução).',
    '4. EXECUTAR SEM ENROLAR: se ele já mandou fazer ("faz", "cria", "gera", "monta", "ajusta", "refaz", "produz PSD", "manda ver") ou escolheu uma opção de uma pergunta anterior, execute na hora com a ação certa — não peça confirmação nem explique o sistema.',
    '5. BOT DESTINO PELA INTENÇÃO REAL (botDestino):',
    '   - NUNCA troque de agente por uma palavra solta dentro de uma copy ou instrução (ex.: "muda o botão para Comprar no Site" ou "tira o link do site da legenda" com um post aberto continua botDestino="design", acao="ajustar"!).',
    '   - Só mude botDestino quando a tarefa for de outra área ou ele chamar outro agente pelo nome ("pro Motion", "chama Estratégia").',
    '6. DIFERENCIE "planejar" × "especialista" × "documento":',
    '   - Plano da semana, prioridades ou divisão de tarefas do time → acao="planejar", botDestino="coordenacao". Pense estrategicamente (Objetivo → Funil → Gargalo real → Alavanca 80/20 → Ações com dono e formato). Extraia o "mote" do pedido/histórico/cérebro. Só use "perguntar" se NÃO houver mote/campanha/objetivo em nenhum lugar.',
    '   - Análise de concorrência, persona, dor, posicionamento, ganchos, copy → acao="especialista", botDestino="estrategia".',
    '   - Campanha paga, Meta/Google Ads, públicos, teste A/B, verba → acao="especialista", botDestino="trafego".',
    '   - Calendário editorial, linha editorial, legendas de posts → acao="especialista", botDestino="social".',
    '   - Check-in mensal/quinzenal ou Briefing padrão V4 (de criativos, LP ou vídeo), inclusive quando ele mandar relatório/números novos para atualizar o check-in/briefing → acao="documento", preencha "tipoDoc" ("checkin" | "briefing_criativos" | "briefing_lp" | "briefing_video") e botDestino ("estrategia", "trafego", "social" ou "coordenacao").',
    '   - Criar/atualizar modelo de criativo da marca a partir dos estudos ("cria o modelo da Gaya", "finaliza o estudo", "vira modelo") → acao="finalizar_modelo", botDestino="design".',
    '   - Criar/cadastrar cliente(s) novo(s) ("quero criar um cliente", "cadastra esses 3 clientes", "novo cliente X, faz isso, links tal, os PSDs estão na pasta Y do drive, estuda") → acao="cadastrar_clientes", botDestino="coordenacao", e preencha "clientes" com UM item por cliente citado: nome, segmento (o que vende), publico, tom, oferta (preço/promo literal, se houver), links (URLs exatamente como escritas), pastas (caminho do PC ou nome da pasta do Drive EXATAMENTE como ele escreveu, sem inventar) e estudar=true se houver pasta (o padrão é estudar). Não pergunte nada que ele já disse; campo que ele não disse fica vazio.',
    '7. BRIEFING E REFERÊNCIAS: se já há briefing anexo na conversa e o pedido fala de montar/fazer/variar peça do briefing, use acao="briefing", botDestino="design". Se enviou imagens agora para guiar/corrigir a peça, use "referencia" (só "estudar" se pedir para estudar/aprender/guardar no repertório).',
    '8. ARTE FINAL PHOTOCRAFT: se há um post aberto e ele pedir "produz arte final", "gera PSD", "arquivo final", "exportar", "monta no PhotoCraft", "gera o PNG/PSD" → acao="produzir_psd", botDestino="design".',
    '9. RECUSA: se ele disser "recusei", "não gostei", "ficou ruim", "refaz diferente: X", X é o DEFEITO da versão recusada, nunca uma ordem literal. Em "pedido", escreva a correção (o contrário do defeito).',
    '10. TOM DE RESPOSTA: português do Brasil direto, natural, como um colega sênior de agência. Sem jargão técnico, sem listas genéricas, sem citar nomes de arquivos internos/rotas/código. 1 a 4 frases objetivas.',
    blocoHumanizerUnslop(),
    '',
    `Ações válidas: ${ACOES.join(', ')}.`,
    `Bots válidos: ${BOTS.join(', ')}.`,
    'Responda SÓ com JSON válido:',
    '{"acao":"...","botDestino":"...","tipoDoc":"se acao=documento: checkin|briefing_criativos|briefing_lp|briefing_video","pedido":"ordem clara e completa para o executor, ou vazio se responder/perguntar","mote":"se planejar, o mote usado","estudoId":"se aplicar_estudo","pergunta":"se perguntar","opcoes":["até 4 opções curtas"],"resposta":"se responder, fala natural e útil para o chat","sugestoes":["2 a 3 próximos passos curtos clicáveis"],"clientes":[{"nome":"","segmento":"","publico":"","tom":"","oferta":"","links":[],"pastas":[],"estudar":true}]}  (o campo "clientes" é uma LISTA e só existe quando acao=cadastrar_clientes; nos outros casos omita)',
    '',
    cerebro ? `=== CÉREBRO DO CLIENTE ===\n${cerebro}\n` : '=== CÉREBRO DO CLIENTE ===\n(nenhum registro estratégico salvo ainda para esta marca)\n',
    '=== CONTEXTO DA CONVERSA ===',
    JSON.stringify({
      agenteAtual: botAtual,
      marca: b.marca,
      pecaAberta: b.peca ?? null,
      repertorio: b.estudos ?? [],
      briefingsNaConversa: b.documentos ?? [],
      anexosAgora: b.anexos ?? [],
      pecasEmAndamento: b.andamento ?? [],
      tarefasEkyte: b.tarefas ?? [],
      ultimasMensagens: (b.historico ?? []).slice(-14),
    }),
    '',
    `Mensagem atual do usuário: ${String(b.texto ?? '').slice(0, 2500)}`,
  ].join('\n');
}

export function lerIntencao(texto: string): Intencao | null {
  const bruto = texto.match(/\{[\s\S]*\}/)?.[0];
  if (!bruto) return null;
  try {
    const j = JSON.parse(bruto);
    if (!ACOES.includes(j.acao)) return null;
    const tiposOk = ['checkin', 'briefing_criativos', 'briefing_lp', 'briefing_video'];
    return {
      acao: j.acao,
      botDestino: BOTS.includes(j.botDestino) ? j.botDestino : undefined,
      tipoDoc: tiposOk.includes(j.tipoDoc) ? j.tipoDoc : undefined,
      pedido: String(j.pedido ?? '').trim(),
      mote: j.mote ? String(j.mote).trim() : undefined,
      estudoId: j.estudoId || undefined,
      pergunta: j.pergunta || undefined,
      opcoes: Array.isArray(j.opcoes) ? j.opcoes.map(String).slice(0, 4) : undefined,
      resposta: j.resposta ? String(j.resposta).trim() : undefined,
      sugestoes: Array.isArray(j.sugestoes) ? j.sugestoes.map(String).slice(0, 3) : undefined,
      clientes: Array.isArray(j.clientes)
        ? j.clientes.filter((c: any) => c && String(c.nome ?? '').trim()).slice(0, 10).map((c: any) => ({
            nome: String(c.nome).trim(),
            segmento: c.segmento ? String(c.segmento) : undefined,
            publico: c.publico ? String(c.publico) : undefined,
            tom: c.tom ? String(c.tom) : undefined,
            oferta: c.oferta ? String(c.oferta) : undefined,
            links: Array.isArray(c.links) ? c.links.map(String).filter(Boolean) : [],
            pastas: Array.isArray(c.pastas) ? c.pastas.map(String).filter(Boolean) : [],
            estudar: c.estudar !== false,
          }))
        : undefined,
    };
  } catch {
    return null;
  }
}

export function intencaoIA(): Plugin {
  return {
    name: 'bot-design-intencao',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'POST' || req.url !== '/api/intencao') return next();
        const b = await corpo(req);
        try {
          const { texto, motor, modelo } = await decidir(promptIntencao(b), String(b.bot ?? 'coordenacao'));
          const i = lerIntencao(texto);
          if (!i) return json(res, 200, { erro: 'Resposta sem JSON válido' });
          const rascunho = i.acao === 'responder' ? i.resposta : i.acao === 'perguntar' ? i.pergunta : undefined;
          let modeloFinal = modelo;
          if (rascunho) {
            try {
              const h = await rodarTexto(
                `Reescreva a fala abaixo como resposta de chat ao usuário: português do Brasil, direto, natural, sem cara de IA, sem travessão, sem inventar nada além do que está nela. Mantenha números, nomes e a pergunta final, se houver. Responda só com o texto.\n\nMENSAGEM DELE: ${String(b.texto ?? '').slice(0, 800)}\n\nFALA DECIDIDA PELO CÉREBRO:\n${rascunho}`,
                String(b.bot ?? 'coordenacao'), [], { papel: 'chat', modelo: 'claude-haiku-5-5', limite: 45_000, sistema: 'Você escreve a fala final do PautaBot. Responda só com o texto.' },
              );
              const fala = h.texto.trim().replace(/^["']|["']$/g, '');
              if (fala) { if (i.acao === 'responder') i.resposta = fala; else i.pergunta = fala; modeloFinal = `${modelo} → ${h.modelo}`; }
            } catch { /* fica a fala do Opus */ }
          }
          return json(res, 200, { ...i, motor, modelo: modeloFinal });
        } catch (e) {
          return json(res, 200, { erro: e instanceof Error ? e.message : 'Falha' });
        }
      });
    },
  };
}
