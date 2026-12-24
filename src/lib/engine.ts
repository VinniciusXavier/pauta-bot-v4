/**
 * Motor local simulado. Mesma interface que o motor de IA real vai ter:
 * recebe o pedido + contexto da marca (paleta, aprendizados ativos, estudos) e devolve
 * uma mensagem e, quando for o caso, uma nova versão da peça.
 */
import { FOTOS } from '../data/seed';
import { coresDaMarca } from './marca';
import { postComReferencia } from './referencias';
import type {
  AprendizadoBase,
  Arquivo,
  Bot,
  BotId,
  ItemCrono,
  Conteudo,
  ConteudoLP,
  ConteudoPost,
  ConteudoVideo,
  Estudo,
  Integracao,
  Marca,
  Mensagem,
  Peca,
} from '../types';

export const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export interface Resposta {
  mensagem: Mensagem;
  versao?: { conteudo: Conteudo; nota: string };
  novaPeca?: { titulo: string; destino: string };
  aprovar?: boolean;
  coresMarca?: string[];
  /** Pede o criativo completo ao motor de IA (Claude local). A versão em `versao` é o plano B. */
  ia?: { modo: 'novo' | 'refinar'; pedido: string; estudoId?: string };
  /** Estudo de verdade da referência (arquivo do chat ou caminho no disco). `criar`: emendar o criativo depois. */
  estudoIA?: { caminho?: string; anexoId?: string; nome: string; criar: boolean };
  /** Arquivos de logo enviados no chat para guardar na marca. */
  logos?: string[];
  /** "Finaliza o estudo": o estudo vira a skill de modelo criativos-<marca>. */
  finalizarModelo?: boolean;
  /** Motores reais de Motion, Web, PhotoCraft, Especialistas e envio da LP ao Figma (PluginOS). */
  motor?: { tipo: 'motion' | 'web' | 'figma' | 'figmaLer' | 'greatpages' | 'imagens' | 'produzir' | 'foto' | 'produzir_psd' | 'especialista'; modo: 'novo' | 'refinar'; pedido: string };
}

/** Caminho de arquivo colado no chat (ex.: "G:\\...\\peça.tif"). */
export function caminhoNoTexto(texto: string): string | undefined {
  return texto.match(/([A-Za-z]:[\\/][^"'\n]*?\.(?:psd|psb|tiff?|png|jpe?g|webp))(?=["'\s]|$)/i)?.[1];
}

const tem = (t: string, ...p: string[]) => p.some((x) => t.includes(x));

function estudosAtivos(marca: Marca, tags: string[]): Estudo[] {
  // Sem favorito: escolhe pelo assunto e, no empate, o menos usado (o repertório gira).
  const pont = (e: Estudo) => e.tags.filter((t) => tags.includes(t)).length;
  const lista = marca.estudos.filter((e) => pont(e) > 0);
  if (!lista.length) return [];
  const melhor = Math.max(...lista.map(pont));
  const empate = lista.filter((e) => pont(e) === melhor);
  const menos = Math.min(...empate.map((e) => e.usos));
  const opcoes = empate.filter((e) => e.usos === menos);
  return [opcoes[Math.floor(Math.random() * opcoes.length)]];
}

function aprendizadosDo(marca: Marca, bot: BotId) {
  return marca.aprendizados.filter((a) => a.ativo && (a.bot === '*' || a.bot === bot));
}

let BASE_ATIVA: AprendizadoBase[] = [];

function passosBase(marca: Marca, bot: BotId) {
  const n = aprendizadosDo(marca, bot).length;
  const b = BASE_ATIVA.filter((a) => a.ativo && (a.bot === bot || a.bot === '*')).length;
  return [
    { ferramenta: 'base.ler', rotulo: `Base de regras: ${b} regra${b === 1 ? '' : 's'} de ${bot === 'coordenacao' ? 'coordenação' : bot}` },
    { ferramenta: 'marca.ler', rotulo: `Brand Kit de ${marca.nome} e ${n} aprendizado${n === 1 ? '' : 's'} da marca` },
  ];
}

/* ---------- Peças novas ---------- */

function novaLP(marca: Marca): ConteudoLP {
  return {
    tipo: 'lp',
    tema: 'claro',
    secoes: [
      { id: uid('s'), tipo: 'hero', titulo: `${marca.segmento.split(' ')[0]} sob medida, do projeto à entrega`, texto: marca.tom.split('.')[0] + '.', cta: 'Pedir orçamento', itens: ['Atendimento em 24h', 'Garantia por escrito'] },
      { id: uid('s'), tipo: 'beneficios', titulo: 'Por que escolher a ' + marca.nome, texto: 'Três motivos que o cliente entende em 5 segundos.', itens: ['Equipe própria', 'Prazo combinado', 'Material certificado'] },
      { id: uid('s'), tipo: 'prova', titulo: 'Quem já fez, recomenda', texto: '"Entregaram antes do prazo e a obra ficou impecável." — Cliente real' },
      { id: uid('s'), tipo: 'cta', titulo: 'Vamos começar pelo seu espaço', texto: 'Mande uma foto e as medidas.', cta: 'Falar com especialista' },
    ],
  };
}

const definido = (s?: string) => !!s && !/^a definir/i.test(s.trim());

/** Primeira frase limpa de um campo da marca (sem parênteses), ou ''. */
function frase(s: string | undefined, max = 90): string {
  if (!definido(s)) return '';
  const f = s!.replace(/\([^)]*\)/g, '').replace(/\s+([,.;:])/g, '$1').replace(/\s{2,}/g, ' ').split(/[.:;]/)[0].trim();
  if (f.length <= max) return f;
  const corte = f.slice(0, max);
  const virgula = corte.lastIndexOf(',');
  const r = (virgula > max * 0.4 ? corte.slice(0, virgula) : corte.replace(/\s+\S*$/, '')).trim();
  return r.replace(/\s+(em|de|do|da|dos|das|no|na|para|por|com|e|a|o|ao|à)$/i, '');
}

/** Foto de fundo coerente com o segmento. */
function fotoDoSegmento(marca: Marca): string {
  const s = (marca.segmento + ' ' + marca.nome).toLowerCase();
  if (tem(s, 'estética', 'estetica', 'laser', 'spa', 'pele', 'clínica', 'clinica', 'saúde', 'saude', 'hospital', 'laborat', 'médic', 'medic')) return FOTOS.clinica;
  if (tem(s, 'grill', 'steak', 'restaurante', 'hamburg', 'gastronom', 'bar ', 'pizza')) return FOTOS.noite;
  if (tem(s, 'cobertura', 'pergolado', 'telhad', 'galpão', 'galpao', 'constru', 'metal')) return FOTOS.pergolado;
  return FOTOS.fachada;
}

/** CTA citado nas regras da marca ("CTA principal: X"), se houver. */
function ctaDaMarca(marca: Marca): string | undefined {
  const r = marca.regras.find((x) => /cta/i.test(x) && x.includes(':'));
  return r ? r.split(':')[1].split(/[;,.]/)[0].trim() : undefined;
}

/** Copy de partida tirada do Brand Kit (segmento, tom, público). Nunca texto de outra marca. */
export function copyDaMarca(marca: Marca) {
  const seg = frase(marca.segmento, 70);
  const titulo = seg ? seg.charAt(0).toUpperCase() + seg.slice(1) : marca.nome;
  const pub = frase(marca.publico, 90);
  // O tom diz COMO falar; nunca vira texto da peça.
  const sub = pub ? `Para ${pub.charAt(0).toLowerCase() + pub.slice(1)}` : `Conheça a ${marca.nome}`;
  const cta = ctaDaMarca(marca) ?? 'Saiba mais';
  const publico = frase(marca.publico, 120);
  const ponto = (x: string) => (/[.!?…]$/.test(x) ? x : x + '.');
  const legenda = [
    ponto(titulo),
    publico ? ponto(`Feito para ${publico.charAt(0).toLowerCase() + publico.slice(1)}`) : '',
    `👉 ${cta}`,
  ].filter(Boolean).join('\n\n');
  return { titulo, sub, cta, legenda };
}

function novoPost(marca: Marca, formato: ConteudoPost['formato'] = '4x5'): ConteudoPost {
  const { escura, acento, clara } = coresDaMarca(marca);
  const c = copyDaMarca(marca);
  return {
    tipo: 'post',
    formato,
    selo: 'Novo',
    titulo: c.titulo,
    sub: c.sub,
    cta: c.cta,
    fundo: escura ?? '#1c1c1c',
    tinta: clara ?? '#ffffff',
    acento: acento ?? '#1084fe',
    alinhar: 'base',
    escala: 1,
    foto: fotoDoSegmento(marca),
  };
}

/* ---------- Roteamento: cada assunto vai para o bot da área ---------- */

const AREA: Record<BotId, string> = { web: 'Web (landing pages)', design: 'Design (criativos)', motion: 'Motion (vídeo)', coordenacao: 'Pauta (coordenação)', estrategia: 'Estratégia (pesquisa e copy)', trafego: 'Tráfego (anúncios pagos)', social: 'Social Media (calendário e legendas)' };

/** Decide qual bot responde no fallback offline. Sem pista clara de área, fica com o atual. */
export function rotear(texto: string, atual: BotId, pecaAberta?: Peca): BotId {
  const t = ` ${texto.toLowerCase()} `;
  // Pedido direto a um agente ("pro Motion faz…", "chama o Web"): vale mais que as palavras do pedido.
  const direto = t.match(/\b(?:pro|pra|para o|para a|chama o|chama a|passa pro|passa pra|com o|com a)\s+(motion|web|design|coordena[çc][ãa]o|pauta|estrat[ée]gia|tr[áa]fego|social)\b/);
  if (direto) {
    const n = direto[1].normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (n.startsWith('coordena') || n === 'pauta') return 'coordenacao';
    if (n.startsWith('estrat')) return 'estrategia';
    if (n.startsWith('traf')) return 'trafego';
    return n as BotId;
  }
  const emPost = atual === 'design' && pecaAberta?.versoes.some((v) => v.n === pecaAberta.ativa && v.conteudo.tipo === 'post');
  if (tem(t, 'tráfego', 'trafego', 'campanha paga', 'cpa', 'roas', 'orçamento diário', 'segmentação', 'google ads', 'gerenciador de anúncios')) return 'trafego';
  if (tem(t, 'estratégia', 'estrategia', 'concorrência', 'concorrente', 'pesquisa de nicho', 'persona', 'posicionamento', 'swot', 'funil')) return 'estrategia';
  if (!emPost && tem(t, 'calendário editorial', 'calendario editorial', 'linha editorial', 'agendar post', 'cronograma de posts', 'legenda')) return 'social';
  if (tem(t, 'vídeo', 'video', 'reel', 'reels', 'motion', 'anima', 'roteiro', 'narra', 'locução', 'tiktok', 'gancho')) return 'motion';
  if (/figma\.com\//.test(t)) return 'web';
  if (!emPost && tem(t, 'landing', ' lp', 'lp ', 'página', 'pagina', 'site', 'html', 'elementor', 'greatpages', 'dobra', 'hero', 'e-mail marketing', 'email marketing', 'newsletter', 'assinatura de e-mail', 'proposta', 'apresentação em html', 'slides', 'dashboard', 'relatório', 'calculadora', 'quiz', 'one-page', 'onepage', 'cardápio', 'protótipo')) return 'web';
  if (tem(t, 'criativo', 'post', 'carrossel', 'story', 'stories', 'anúncio', 'anuncio', 'feed', 'copy', 'arte', 'thumbnail', 'capa', ' sm ', 'social media', 'instagram', 'meta ads')) return 'design';
  if (tem(t, 'plano', 'semana', 'falta aprovar', 'resumo', 'organiza', 'cronograma', 'prioridade', 'tarefas')) return 'coordenacao';
  return atual;
}

function novoVideo(marca: Marca): ConteudoVideo {
  return {
    tipo: 'video',
    cenas: [
      { id: uid('c'), tempo: '0–3s', visual: 'Close no problema do cliente', tela: 'Já passou por isso?', voz: 'Já passou por isso?', foto: FOTOS.chuva },
      { id: uid('c'), tempo: '3–10s', visual: 'Produto resolvendo, câmera lenta', tela: 'Resolvido', voz: `A ${marca.nome} resolve do jeito certo.`, foto: FOTOS.pergolado },
      { id: uid('c'), tempo: '10–15s', visual: 'Logo + CTA', tela: 'Peça seu orçamento', voz: 'Fale com a gente hoje.', foto: FOTOS.noite },
    ],
  };
}

/**
 * Plano da Pauta = leitura do MOMENTO do projeto + o que fazer por causa dela.
 * Olha a semana do cronograma, peças paradas, aprovações e o mix de formatos. Nada genérico.
 */
export function leituraDoProjeto(marca: Marca, proj?: { pecas: Peca[]; crono: ItemCrono[] }) {
  const hoje = new Date().toISOString().slice(0, 10);
  const em7 = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const pecas = (proj?.pecas ?? []).filter((x) => x.marcaId === marca.id && x.botId !== 'coordenacao');
  const crono = (proj?.crono ?? []).filter((x) => x.marcaId === marca.id);
  const abertos = crono.filter((c) => c.coluna !== 'feito');
  const semana = abertos.filter((c) => c.data && c.data >= hoje && c.data <= em7);
  const atrasados = abertos.filter((c) => c.data && c.data < hoje);
  const rascunhos = pecas.filter((x) => x.status === 'rascunho');
  const esperando = pecas.filter((x) => x.status === 'esperando');
  const agendadas = new Set(crono.map((c) => c.pecaId).filter(Boolean));
  const aprovadasSoltas = pecas.filter((x) => x.status === 'aprovada' && !agendadas.has(x.id));
  const temVideo = pecas.some((x) => x.botId === 'motion') || crono.some((c) => c.bot === 'motion');
  const it = (texto: string, bot: BotId) => ({ id: uid('i'), texto, bot, feito: false });
  const itens: ReturnType<typeof it>[] = [];
  const leitura: string[] = [];

  if (!semana.length) {
    leitura.push('não tem nenhum post programado para os próximos 7 dias');
    itens.push(it('5 pautas novas a partir das dores do público', 'estrategia'));
    itens.push(it('Testar storytelling: carrossel contando uma história real (antes → virada → depois)', 'estrategia'));
    itens.push(it('Transformar as 2 melhores pautas em posts', 'design'));
    itens.push(it('Distribuir os posts na semana e escrever as legendas', 'social'));
  } else if (semana.length < 3) {
    leitura.push(`a semana tem só ${semana.length} post${semana.length > 1 ? 's' : ''} programado${semana.length > 1 ? 's' : ''}`);
    itens.push(it(`Completar a semana: mais ${3 - semana.length} post${3 - semana.length > 1 ? 's' : ''} para fechar 3`, 'social'));
    itens.push(it('Variar o formato: um post de bastidor ou história, não só oferta', 'estrategia'));
  } else leitura.push(`a semana está coberta com ${semana.length} posts`);

  if (!temVideo) {
    leitura.push('ainda não saiu nenhum vídeo');
    itens.push(it('Testar um Reel com gancho nos 3 primeiros segundos', 'motion'));
  }
  if (atrasados.length) {
    leitura.push(`${atrasados.length} tarefa${atrasados.length > 1 ? 's' : ''} passou do prazo`);
    atrasados.slice(0, 3).forEach((c) => itens.push(it(`Atrasado: ${c.titulo}`, c.bot)));
  }
  if (esperando.length) {
    leitura.push(`${esperando.length} peça${esperando.length > 1 ? 's' : ''} parada${esperando.length > 1 ? 's' : ''} esperando o cliente`);
    esperando.forEach((x) => itens.push(it(`Cobrar aprovação: ${x.titulo}`, 'coordenacao')));
  }
  if (rascunhos.length) {
    leitura.push(`${rascunhos.length} rascunho${rascunhos.length > 1 ? 's' : ''} sem terminar`);
    rascunhos.forEach((x) => itens.push(it(`Terminar ${x.titulo} (v${x.ativa})`, x.botId)));
  }
  if (aprovadasSoltas.length) {
    leitura.push(`${aprovadasSoltas.length} peça${aprovadasSoltas.length > 1 ? 's' : ''} aprovada${aprovadasSoltas.length > 1 ? 's' : ''} sem data`);
    itens.push(it('Agendar as peças aprovadas no cronograma', 'social'));
  }
  const frase = leitura.length > 1 ? `${leitura.slice(0, -1).join(', ')} e ${leitura[leitura.length - 1]}` : leitura[0];
  return { itens: itens.slice(0, 8), texto: `Hoje ${marca.nome} ${frase}. Por isso o plano é este:`, frase };
}

function criar(bot: BotId, marca: Marca, texto: string, proj?: { pecas: Peca[]; crono: ItemCrono[] }): { conteudo: Conteudo; titulo: string; destino: string } {
  if (bot === 'web') {
    const lp = tem(texto, 'landing', ' lp', 'lp ', 'página de', 'pagina de', 'site');
    return { conteudo: novaLP(marca), titulo: lp ? 'LP nova' : 'Peça em HTML', destino: lp ? 'Figma · 1440px' : 'HTML' };
  }
  if (bot === 'motion') return { conteudo: novoVideo(marca), titulo: 'Vídeo curto 15s', destino: 'EffectCraft · 9:16' };
  if (bot === 'estrategia')
    return {
      conteudo: { tipo: 'plano', itens: ['Mapear 3 concorrentes e o que prometem', 'Definir a dor principal do público', 'Escrever 5 ganchos e a copy base', 'Passar a copy para Design e Motion'].map((x, i) => ({ id: uid('i'), texto: x, bot: i === 3 ? 'design' : 'estrategia', feito: false })) },
      titulo: 'Estratégia e copy',
      destino: 'Documento',
    };
  if (bot === 'trafego')
    return {
      conteudo: { tipo: 'plano', itens: ['Objetivo e teto de gasto por dia (você aprova)', 'Públicos: frio, morno e remarketing', '3 criativos para teste A/B (pede ao Design)', 'Relatório de custo por resultado em 7 dias'].map((x, i) => ({ id: uid('i'), texto: x, bot: i === 2 ? 'design' : 'trafego', feito: false })) },
      titulo: 'Plano de campanha',
      destino: 'Meta Ads · rascunho',
    };
  if (bot === 'social')
    return {
      conteudo: { tipo: 'plano', itens: ['Seg: carrossel educativo', 'Qua: Reel com gancho de 3s (Motion)', 'Sex: post de oferta', 'Legendas e horários de cada post'].map((x, i) => ({ id: uid('i'), texto: x, bot: i === 1 ? 'motion' : i === 3 ? 'social' : 'design', feito: false })) },
      titulo: 'Calendário da semana',
      destino: 'Cronograma',
    };
  if (bot === 'coordenacao') {
    const mote = texto.match(/mote:\s*([^.\n]+)/i)?.[1]?.trim();
    const itens = leituraDoProjeto(marca, proj).itens;
    if (mote) itens.unshift({ id: uid('i'), texto: `Mote da semana: ${mote}. Toda pauta puxa para ele`, bot: 'coordenacao', feito: false });
    return { conteudo: { tipo: 'plano', itens: itens.slice(0, 8) }, titulo: mote ? `Plano da semana · ${mote}` : 'Plano da semana', destino: 'Checklist' };
  }
  const formato = tem(texto, 'story', '9:16', 'reels') ? '9x16' : tem(texto, '1:1', 'quadrado') ? '1x1' : '4x5';
  return { conteudo: novoPost(marca, formato), titulo: formato === '9x16' ? 'Story 9:16' : `Post ${formato.replace('x', ':')}`, destino: 'PhotoCraft · PSD' };
}

/* ---------- Ajustes numa peça existente ---------- */

interface Ajuste {
  conteudo: Conteudo;
  nota: string;
  aprendizado?: string;
}

function ajustar(c: Conteudo, t: string, marca: Marca): Ajuste | null {
  if (c.tipo === 'post') {
    const n = { ...c };
    if (tem(t, 'variação', 'variacao', 'versão b', 'opção b')) {
      n.titulo = c.titulo.includes('?') ? c.titulo.replace('?', '.') : 'E se fosse ' + c.titulo.charAt(0).toLowerCase() + c.titulo.slice(1) + '?';
      n.alinhar = c.alinhar === 'base' ? 'topo' : 'base';
      n.fundo = c.acento;
      n.acento = c.fundo;
      return { conteudo: n, nota: 'Variação B: pergunta no título e cores invertidas' };
    }
    if (tem(t, 'story', '9:16')) return { conteudo: { ...n, formato: '9x16' }, nota: 'Adaptado para story 9:16' };
    if (tem(t, 'quadrado', '1:1')) return { conteudo: { ...n, formato: '1x1' }, nota: 'Adaptado para 1:1' };
    if (tem(t, 'maior', 'aumenta')) return { conteudo: { ...n, escala: Math.min(1.6, c.escala + 0.2) }, nota: 'Título maior', aprendizado: 'Títulos grandes nos criativos (ocupar ~40% da largura)' };
    if (tem(t, 'menor', 'diminui')) return { conteudo: { ...n, escala: Math.max(0.7, c.escala - 0.15) }, nota: 'Título menor' };
    if (tem(t, 'escuro')) return { conteudo: { ...n, foto: FOTOS.noite, fundo: coresDaMarca(marca).escura }, nota: 'Foto mais escura', aprendizado: 'Preferir fotos escuras com luz quente' };
    if (tem(t, 'claro')) return { conteudo: { ...n, foto: FOTOS.fachada }, nota: 'Foto mais clara' };
    if (tem(t, 'topo', 'em cima')) return { conteudo: { ...n, alinhar: 'topo' }, nota: 'Texto no topo' };
    if (tem(t, 'centro', 'meio')) return { conteudo: { ...n, alinhar: 'centro' }, nota: 'Texto centralizado' };
    if (tem(t, 'cta', 'botão')) return { conteudo: { ...n, cta: 'Quero meu orçamento' }, nota: 'CTA mais direto', aprendizado: 'CTA em primeira pessoa ("Quero…")' };
    return null;
  }
  if (c.tipo === 'lp') {
    if (tem(t, 'escuro', 'dark')) return { conteudo: { ...c, tema: 'escuro' }, nota: 'Hero e fundo escuros', aprendizado: 'LPs com fundo escuro e foto em destaque' };
    if (tem(t, 'claro')) return { conteudo: { ...c, tema: 'claro' }, nota: 'Volta ao tema claro' };
    if (tem(t, 'depoimento', 'prova', 'dobra')) {
      const sec = [...c.secoes];
      sec.splice(sec.length - 1, 0, { id: uid('s'), tipo: 'prova', titulo: 'Quem já tem, recomenda', texto: '"Usamos a área em qualquer clima. Melhor investimento da casa." — Renata, Alphaville' });
      return { conteudo: { ...c, secoes: sec }, nota: 'Nova dobra de depoimento antes do CTA' };
    }
    if (tem(t, 'cta', 'botão')) {
      return { conteudo: { ...c, secoes: c.secoes.map((s) => (s.cta ? { ...s, cta: 'Quero meu orçamento' } : s)) }, nota: 'CTAs em primeira pessoa', aprendizado: 'CTA em primeira pessoa ("Quero…")' };
    }
    if (tem(t, 'curt', 'enxug', 'menos texto')) {
      return { conteudo: { ...c, secoes: c.secoes.map((s) => ({ ...s, texto: s.texto.split(',')[0].split('.')[0] + '.' })) }, nota: 'Textos mais curtos', aprendizado: 'Subtítulos de uma linha só' };
    }
    return null;
  }
  if (c.tipo === 'video') {
    if (tem(t, 'gancho')) {
      const [c1, ...resto] = c.cenas;
      return { conteudo: { ...c, cenas: [{ ...c1, tela: 'Pare de cancelar o churrasco', voz: 'Choveu e o churrasco foi cancelado de novo?' }, ...resto] }, nota: 'Gancho reescrito', aprendizado: 'Gancho com dor concreta nos primeiros 2s' };
    }
    if (tem(t, '15s', 'encurta', 'curto')) return { conteudo: { ...c, cenas: [c.cenas[0], c.cenas[c.cenas.length - 1]].map((x, i) => ({ ...x, tempo: i ? '3–15s' : '0–3s' })) }, nota: 'Cortado para 15s' };
    return null;
  }
  if (c.tipo === 'plano') {
    if (tem(t, 'feito', 'conclu')) return { conteudo: { ...c, itens: c.itens.map((i) => ({ ...i, feito: true })) }, nota: 'Tudo marcado como feito' };
  }
  return null;
}

/* ---------- Estudo de referência ---------- */

function estudoDe(anexos: Arquivo[], texto: string, marca: Marca): Estudo {
  const img = anexos.find((a) => a.previewUrl);
  const link = anexos.find((a) => a.tipo === 'link');
  const cores = anexos.flatMap((a) => a.cores ?? []).slice(0, 5);
  const t = texto.toLowerCase();
  const tags = [tem(t, 'lp', 'site', 'landing') ? 'lp' : 'ads', tem(t, 'premium', 'luxo') ? 'premium' : 'referência'];
  return {
    id: uid('es'),
    titulo: img?.nome.replace(/\.[a-z0-9]+$/i, '') ?? link?.nome ?? 'Referência do chat',
    origem: link ? 'Link' : img ? 'Upload' : 'Chat',
    imagem: img?.previewUrl,
    fundo: FOTOS.fachada,
    cores: cores.length ? cores : marca.paleta.length ? marca.paleta.slice(0, 4).map((c) => c.hex) : Object.values(coresDaMarca(marca)),
    adotar: ['Hierarquia em 3 níveis: gancho, benefício, CTA', 'Área calma para o texto, foto domina'],
    evitar: ['Copiar o layout sem adaptar ao tom da marca', 'Excesso de elementos decorativos'],
    tags,
    data: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    usos: 0,
  };
}

/* ---------- Entrada principal ---------- */

export function responder(p: {
  texto: string;
  anexos: Arquivo[];
  marca: Marca;
  bot: Bot;
  peca?: Peca;
  pecas?: Peca[];
  integracoes: Integracao[];
  base?: AprendizadoBase[];
  /** Bot que estava na conversa antes do roteamento, se trocou. */
  vindoDe?: BotId;
  cronograma?: ItemCrono[];
  referencia?: Estudo;
}): Resposta {
  BASE_ATIVA = p.base ?? [];
  const { texto, anexos, marca, bot, peca, integracoes } = p;
  const t = texto.toLowerCase();
  const base = { id: uid('m'), autor: 'bot' as const, botId: bot.id, hora: hora() };
  const coresMarca = anexos.flatMap((a) => a.cores ?? []);

  if (bot.id === 'design' && p.referencia) {
    const e = p.referencia;
    const aberta = peca?.versoes.find((v) => v.n === peca.ativa)?.conteudo;
    const atual = aberta?.tipo === 'post' ? aberta : undefined;
    const nova = atual ? undefined : criar('design', marca, t);
    const conteudo = postComReferencia(atual ?? (nova!.conteudo as ConteudoPost), e, marca, peca);
    const temOutroAjuste = /[,;]|\b(?:e|tamb[eé]m)\s+(?:mud|troc|coloc|adicion|inclu|reescrev|escrev|ajust)/i.test(texto);
    const imediata = atual && e.layoutPost && !temOutroAjuste;
    return {
      novaPeca: nova && { titulo: nova.titulo, destino: nova.destino },
      versao: { conteudo, nota: e.titulo },
      ia: imediata ? undefined : { modo: atual ? 'refinar' : 'novo', pedido: texto, estudoId: e.id },
      mensagem: {
        ...base,
        texto: imediata ? 'Montei o post com o perfil no topo, a manchete e um quadro próprio para a imagem. A versão está na Tela.' : '',
        passos: [{ ferramenta: 'estudo.usar', rotulo: e.titulo }],
        usouEstudos: [e.id],
        sugestoes: ['Comparar com a anterior', 'Aprovar'],
      },
    };
  }

  // Logo enviada no chat: guarda na marca para sempre
  const imagens = anexos.filter((a) => a.tipo === 'imagem');
  if (imagens.length && tem(t, 'logo')) {
    return {
      logos: imagens.map((a) => a.id),
      mensagem: { ...base, texto: '', passos: [{ ferramenta: 'marca.logo', rotulo: `Guardando ${imagens.length} logo${imagens.length > 1 ? 's' : ''} de ${marca.nome}` }] },
    };
  }
  // Fim do estudo: vira modelo (skill criativos-<marca>)
  if (tem(t, 'finaliza o estudo', 'finalizar o estudo', 'finaliza estudo', 'aprendi', 'vira modelo', 'virar modelo', 'vira skill', 'salva o modelo', 'salvar o modelo')) {
    return {
      finalizarModelo: true,
      mensagem: { ...base, texto: '', passos: [{ ferramenta: 'criativos-estudo', rotulo: `Transformando os estudos de ${marca.nome} em modelo` }] },
    };
  }

  // 0) Respostas curtas que não mexem na peça
  const caminho = caminhoNoTexto(texto);
  // Refação de peça aberta ("refaz… seguindo a referência") não é pedido de estudo novo.
  const refazer = !!peca && !caminho && !anexos.length && tem(t, 'refaz', 'refazer', 'refação', 'refacao', 'corrige', 'arruma');
  // Só para o pedido curto ("estuda essa referência"); instrução longa não é pedido de anexo.
  if (!refazer && texto.length < 90 && tem(t, 'estud', 'referência', 'referencia') && !anexos.length && !caminho) {
    return { mensagem: { ...base, texto: 'Manda a referência: solte a imagem aqui, use o + do campo de mensagem ou cole o link. Eu devolvo o que adotar e o que evitar.' } };
  }
  if (peca && tem(t, 'arquivo final', 'exportar', 'exporta', 'produz psd', 'arte final', 'photocraft')) {
    const aberto = peca.versoes.find((v) => v.n === peca.ativa)?.conteudo;
    if (aberto?.tipo === 'post') {
      return {
        motor: { tipo: 'produzir_psd', modo: 'refinar', pedido: texto },
        mensagem: { ...base, texto: '', passos: [{ ferramenta: 'photocraft', rotulo: `Produzindo PSD editável + PNG de ${peca.titulo}` }], pecaId: peca.id },
      };
    }
    return {
      mensagem: {
        ...base,
        texto: `A v${peca.ativa} de ${peca.titulo} já está pronta em ${peca.destino}.`,
        sugestoes: ['Próxima peça'],
      },
    };
  }
  if (/^\s*(oi+|ol[áa]|bom dia|boa tarde|boa noite|e a[íi]|tudo bem|opa|fala)\b[!?. ]*$/i.test(texto)) {
    return {
      mensagem: {
        ...base,
        texto: `Oi! Estou acompanhando ${marca.nome}. Me diga o objetivo de hoje ou o que você quer destravar primeiro.`,
        sugestoes: bot.atalhos.slice(0, 3),
      },
    };
  }
  if (tem(t, 'falta aprovar', 'resumo')) {
    const lista = (s: Peca['status']) => (p.pecas ?? []).filter((x) => x.marcaId === marca.id && x.status === s).map((x) => `${x.titulo} (v${x.ativa})`);
    const esp = lista('esperando');
    const ras = lista('rascunho');
    const apr = lista('aprovada');
    return {
      mensagem: {
        ...base,
        texto: tem(t, 'resumo')
          ? `Resumo para ${marca.nome}: ${apr.length ? `aprovado ${apr.join(', ')}; ` : ''}${esp.length ? `aguardando aprovação ${esp.join(', ')}; ` : ''}${ras.length ? `em produção ${ras.join(', ')}.` : 'nada em produção.'}`
          : esp.length
            ? `Falta aprovar: ${esp.join(', ')}.${ras.length ? ` Em rascunho: ${ras.join(', ')}.` : ''}`
            : 'Nada esperando aprovação agora.',
      },
    };
  }

  // 1) Estudar referência
  if (!refazer && (caminho || tem(t, 'estud', 'referência', 'referencia')) || anexos.some((a) => a.previewUrl || a.tipo === 'link' || a.tipo === 'psd')) {
    const estudo = estudoDe(anexos, texto, marca);
    const alvo = anexos.find((a) => a.tipo === 'imagem' || a.tipo === 'psd');
    // Com peça aberta, imagem enviada é referência para corrigir a peça; só vai ao repertório se ele pedir.
    const soRepertorio = tem(t, 'estud', 'repert', 'guarda', 'aprend');
    const criar = tem(t, 'criativ', 'cria ', 'faz', 'gera', 'post', 'peça', 'monta', 'refaz', 'segue', 'igual', 'assim') || (!!peca && !soRepertorio);
    return {
      estudoIA: caminho || alvo ? { caminho, anexoId: alvo?.id, nome: alvo?.nome ?? caminho!.split(/[\\/]/).pop()!, criar } : undefined,
      coresMarca: coresMarca.length ? coresMarca : undefined,
      mensagem: {
        ...base,
        texto: `Estudei a referência. Abaixo o que vale adotar para ${marca.nome} e o que evitar. Se fizer sentido, guarde no repertório: eu passo a usar nas próximas peças.`,
        passos: [
          { ferramenta: 'visao.analisar', rotulo: 'Composição, luz, cor e hierarquia' },
          { ferramenta: 'marca.cruzar', rotulo: `Cruzado com o Brand Kit de ${marca.nome}` },
        ],
        estudoProposto: estudo,
      },
    };
  }

  // 2) "Não aprovo" e perguntas não são aceite. Nunca aprove outra versão.
  const aceite = t.trim().match(/^(?:aprovar|aprovo|aprovad[ao])(?:\s+(?:a\s+)?v(\d+))?[.!]?$/);
  if (peca && aceite && !anexos.length && (!aceite[1] || Number(aceite[1]) === peca.ativa)) {
    return { aprovar: true, mensagem: { ...base, texto: `Marquei ${peca.titulo} v${peca.ativa} como aprovada pela equipe. Não enviei nem publiquei.`, sugestoes: ['Gerar arquivo final', 'Próxima peça'] } };
  }

  // 3) Integrações que faltam
  const precisa = (id: string) => integracoes.find((i) => i.id === id)?.status === 'falta';
  // Só quando ele pede o ÁUDIO ("gera a narração"); antes qualquer "narração" no pedido de roteiro caía aqui e o roteiro sumia.
  if (/\b(ger[ae]r?|produz\w*|grav[ae]r?|faz(er)?)\b.{0,25}(áudio|audio|narração|narracao|locução|locucao|\bvoz\b)/.test(t) && precisa('elevenlabs')) {
    return { mensagem: { ...base, texto: 'Para gerar o áudio da narração preciso da chave do ElevenLabs v4 (voz PT-BR). Salve em Conexões e me peça de novo.', sugestoes: ['Abrir conexões'] } };
  }
  if (tem(t, 'upscale', 'magnific') && precisa('magnific')) {
    return { mensagem: { ...base, texto: 'Para o upscale real preciso da chave do Magnific. Salve em Conexões e eu rodo na hora.', sugestoes: ['Abrir conexões'] } };
  }
  const atualLP = peca?.versoes.find((v) => v.n === peca.ativa)?.conteudo;
  if (bot.id === 'web' && peca && atualLP?.tipo === 'lp' && atualLP.imagens?.length && tem(t, 'imagem', 'imagens', 'foto') && tem(t, 'ger', 'faz', 'cria', 'pode', 'sim', 'manda')) {
    return {
      motor: { tipo: 'imagens', modo: 'refinar', pedido: texto },
      mensagem: { ...base, texto: '', passos: [{ ferramenta: 'gemini.imagem', rotulo: `Gerando ${atualLP.imagens.length} imagens da LP` }], pecaId: peca.id },
    };
  }
  // Link do Figma: lê o design pelo conector oficial e vira HTML (Greatpages se pedir).
  if (/figma\.com\/(design|file|proto)\//.test(texto)) {
    return {
      motor: { tipo: 'figmaLer', modo: 'novo', pedido: texto },
      novaPeca: { titulo: 'LP do Figma', destino: tem(t, 'greatpages', 'great pages') ? 'Greatpages' : 'HTML' },
      mensagem: { ...base, texto: '', passos: [{ ferramenta: 'figma.oficial', rotulo: 'Lendo o Figma pelo conector oficial' }] },
    };
  }
  // Figma é só para LP, site e interface: criativo e vídeo ficam no PhotoCraft/EffectCraft.
  if (tem(t, 'figma') && !tem(t, 'link do figma', 'figma.com') && (atualLP?.tipo === 'post' || atualLP?.tipo === 'video')) {
    return { mensagem: { ...base, texto: 'Criativo e vídeo não vão para o Figma: o Figma fica para LP, site e interface. Este criativo sai em camadas pelo PhotoCraft (PSD).', sugestoes: ['Aprovar'] } };
  }
  if (tem(t, 'figma') && !tem(t, 'link do figma', 'figma.com')) {
    return {
      motor: { tipo: 'figma', modo: 'refinar', pedido: texto },
      mensagem: { ...base, texto: '', passos: [{ ferramenta: 'pluginos.figma', rotulo: 'Trabalhando no seu Figma desktop (PluginOS)' }], pecaId: peca?.id },
    };
  }
  if (bot.id === 'web' && peca && atualLP?.tipo === 'lp' && atualLP.html && tem(t, 'html', 'elementor', 'greatpages', 'arquivo')) {
    return {
      motor: { tipo: 'greatpages', modo: 'refinar', pedido: texto },
      mensagem: { ...base, texto: '', passos: [{ ferramenta: 'figma-para-greatpages', rotulo: 'Um HTML por dobra + LEIA-ME' }], pecaId: peca.id },
    };
  }
  // Motion: vídeo já produzido → ajuste vai para a produção (reaproveita voz e imagens), não para o roteiro
  if (peca && bot.id === 'motion' && atualLP?.tipo === 'video' && atualLP.videoUrl && atualLP.producao && !tem(t, 'roteiro', 'gancho', 'aprov')) {
    return {
      motor: { tipo: 'produzir', modo: 'refinar', pedido: texto },
      mensagem: { ...base, texto: '', passos: [{ ferramenta: 'motion', rotulo: 'Ajustando o vídeo (reaproveita voz e imagens)' }], pecaId: peca.id },
    };
  }
  // Motion: roteiro aprovado → produzir o vídeo de verdade
  if (peca && bot.id === 'motion' && atualLP?.tipo === 'video' && atualLP.ganchos && tem(t, 'produz', 'produção', 'producao', 'gera o vídeo', 'gera o video', 'faz o vídeo', 'faz o video', 'renderiza', 'aprovar roteiro', 'aprovo o roteiro', 'pode produzir')) {
    return {
      motor: { tipo: 'produzir', modo: 'refinar', pedido: texto },
      mensagem: { ...base, texto: '', passos: [{ ferramenta: 'motion', rotulo: 'Produzindo o vídeo: voz, imagens, motion, som e render' }], pecaId: peca.id },
    };
  }
  // Motion e Web: refinar com o motor real
  const refinoReal = refazer || tem(t, 'completo', 'caprich', 'de verdade', 'finaliz', 'trabalha', 'refin', 'profissional', 'melhor', 'muda', 'troca', 'ajusta', 'outro gancho', 'mais curto', 'mais longo');
  if (peca && bot.id === 'motion' && atualLP?.tipo === 'video' && (atualLP.ganchos || refinoReal)) {
    return {
      motor: { tipo: 'motion', modo: 'refinar', pedido: texto },
      versao: { conteudo: atualLP, nota: 'Roteiro (IA)' },
      mensagem: { ...base, texto: '', passos: [...passosBase(marca, bot.id), { ferramenta: 'motion', rotulo: 'Gancho, roteiro, efeitos e loop' }], pecaId: peca.id },
    };
  }
  if (peca && bot.id === 'web' && atualLP?.tipo === 'lp' && (atualLP.html || refinoReal) && !tem(t, 'nova', 'novo', 'do zero')) {
    return {
      motor: { tipo: 'web', modo: 'refinar', pedido: texto },
      versao: { conteudo: atualLP, nota: 'LP (IA)' },
      mensagem: { ...base, texto: '', passos: [...passosBase(marca, bot.id), { ferramenta: 'web', rotulo: 'LP completa: copy, layout, desktop e mobile' }], pecaId: peca.id },
    };
  }

  // 3b) Criativo completo: refinar a peça aberta com o motor de IA
  const atualPost = peca?.versoes.find((v) => v.n === peca.ativa)?.conteudo;
  // Estrutura primeiro; a imagem (crédito do Magnific) só sai quando ele pede.
  if (bot.id === 'design' && peca && atualPost?.tipo === 'post' && !tem(t, 'prompt da foto') && /(ger[ae]r?|faz|cria|produz)\w* (a |as )?(imagem|imagens|foto|fotos)/.test(t)) {
    return {
      motor: { tipo: 'foto', modo: 'refinar', pedido: texto },
      versao: { conteudo: atualPost, nota: 'Com a imagem' },
      mensagem: { ...base, texto: '', passos: [{ ferramenta: 'magnific', rotulo: 'Gerando a imagem da peça (usa crédito)' }], pecaId: peca.id },
    };
  }
  if (bot.id === 'design' && atualPost?.tipo === 'post' && tem(t, 'prompt da foto')) {
    const desc = atualPost.fotoDesc;
    return {
      mensagem: {
        ...base,
        texto: desc
          ? `Prompt da foto (Magnific, ${precisa('magnific') ? 'falta salvar a chave em Conexões' : 'aviso o custo antes de gerar'}):\n\n${desc}`
          : 'Esta versão ainda não tem foto planejada. Peça "criativo completo" que eu planejo a foto junto.',
        sugestoes: precisa('magnific') ? ['Abrir conexões'] : undefined,
      },
    };
  }
  if (
    bot.id === 'design' && peca && atualPost?.tipo === 'post' &&
    (refazer || tem(t, 'criativo final', 'completo', 'caprich', 'de verdade', 'finaliz', 'trabalha', 'refin', 'profissional', 'melhor') ||
      (atualPost.layout && tem(t, 'variação', 'variacao', 'versão b', 'opção b')))
  ) {
    return {
      ia: { modo: 'refinar', pedido: texto },
      versao: { conteudo: atualPost, nota: 'Criativo completo' },
      mensagem: { ...base, texto: '', passos: [...passosBase(marca, bot.id), { ferramenta: 'criativos', rotulo: 'Ideia, copy em 3 níveis, layout e foto' }], pecaId: peca.id },
    };
  }

  // 3c) Recusa: não ajusta a versão recusada; refaz diferente
  if (peca && tem(t, 'recusei')) {
    const motivo = texto.split(/diferente desta[:.]?/i)[1]?.trim();
    if (bot.id === 'coordenacao') {
      const outro = leituraDoProjeto(marca, { pecas: p.pecas ?? [], crono: p.cronograma ?? [] });
      return {
        versao: { conteudo: { tipo: 'plano', itens: outro.itens.slice().reverse().map((x) => ({ ...x, id: uid('i') })) }, nota: motivo ? `Refeito: ${motivo}` : 'Refeito após recusa' },
        mensagem: { ...base, texto: motivo ? `Entendi, refiz o plano considerando: "${motivo}". Se ainda não for isso, me diz a prioridade da semana.` : 'Refiz o plano em outra ordem. Para acertar de vez, me diz a prioridade da semana.', pecaId: peca.id, sugestoes: ['Prioridade: mais posts', 'Prioridade: vídeo', 'Prioridade: vendas'] },
      };
    }
    if (!motivo)
      return { mensagem: { ...base, texto: `Recusada a v${peca.ativa}.`, pecaId: peca.id, pergunta: { texto: 'Faço outra do zero ou mudo algo específico?', opcoes: ['Outra ideia do zero', 'Outro estilo visual', 'Outro texto', 'Outras cores'] } } };
  }

  // 4) Ajuste na peça aberta
  if (peca && !tem(t, 'nova', 'novo', 'outra peça', 'próxim', 'proxim', 'do zero')) {
    const atual = peca.versoes.find((v) => v.n === peca.ativa)!;
    const aj = ajustar(atual.conteudo, t, marca);
    if (aj) {
      const n = peca.versoes.length + 1;
      return {
        versao: { conteudo: aj.conteudo, nota: aj.nota },
        mensagem: {
          ...base,
          texto: `Feito: ${aj.nota.toLowerCase()}. Está na tela como v${n}; a v${peca.ativa} continua guardada para comparar.`,
          passos: [...passosBase(marca, bot.id), { ferramenta: 'peca.editar', rotulo: `${peca.titulo} → v${n}` }],
          pecaId: peca.id,
          versao: n,
          aprendizadoProposto: aj.aprendizado ? { bot: bot.id, regra: aj.aprendizado } : undefined,
          sugestoes: ['Comparar com a anterior', 'Aprovar'],
        },
      };
    }
  }

  // 4b) Plano/cronograma sem mote: pergunta antes, olhando o que já está em andamento.
  const MOTE = /\bmote\b|venda|oferta|promo|lançamento|lancamento|autoridade|educativ|bastidor|história|historia|engajamento|natal|black friday|campanha|prioridade:/i;
  if ((bot.id === 'coordenacao' || bot.id === 'social') && tem(t, 'planej', 'cronograma', 'plano', 'semana', 'calendário', 'calendario', 'pauta') && !MOTE.test(texto) && !/^pra pauta:/i.test(texto)) {
    // "pra pauta:" vem do cérebro, que já leu histórico e cérebro do cliente: não pergunta de novo, a IA do plano decide o mote.
    const andamento = (p.pecas ?? []).filter((x) => x.marcaId === marca.id && x.status !== 'aprovada' && x.botId !== 'coordenacao');
    const lista = andamento.slice(0, 4).map((x) => `${x.titulo} (v${x.ativa})`).join(', ');
    return {
      mensagem: {
        ...base,
        texto: `Antes de montar: qual é o mote da semana de ${marca.nome}?${lista ? ` Já tem em andamento: ${lista}. Eu encaixo essas peças no plano.` : ''}`,
        pergunta: { texto: 'Qual o mote?', opcoes: ['Mote: vendas e oferta', 'Mote: autoridade e educativo', 'Mote: bastidor e história', 'Mote: engajamento'] },
      },
    };
  }

  // 5) Criar peça nova
  if (!peca || /^\s*mote:/i.test(texto) || tem(t, 'cria', 'faz', 'monta', 'gera', 'nova', 'novo', 'quero', 'próxim', 'proxim', 'outra peça')) {
    const tags = bot.id === 'web' ? ['lp', 'hero'] : ['ads', 'premium'];
    const visual = bot.id === 'design' || bot.id === 'web' || bot.id === 'motion';
    const est = visual ? estudosAtivos(marca, tags) : [];
    const nova = criar(bot.id, marca, t, { pecas: p.pecas ?? [], crono: p.cronograma ?? [] });
    return {
      ia: nova.conteudo.tipo === 'post' ? { modo: 'novo', pedido: texto } : undefined,
      motor: nova.conteudo.tipo === 'video' ? { tipo: 'motion', modo: 'novo', pedido: texto } : nova.conteudo.tipo === 'lp' ? { tipo: 'web', modo: 'novo', pedido: texto } : undefined,
      novaPeca: { titulo: nova.titulo, destino: nova.destino },
      versao: { conteudo: nova.conteudo, nota: 'Primeira versão' },
      mensagem: {
        ...base,
        texto:
          (bot.id === 'coordenacao'
            ? leituraDoProjeto(marca, { pecas: p.pecas ?? [], crono: p.cronograma ?? [] }).texto
            : `${p.vindoDe ? `Assumi daqui: isso é com ${AREA[bot.id]}. ` : ''}Montei a v1 com a paleta e o tom de ${marca.nome}${est[0] ? `, seguindo o estudo "${est[0].titulo}"` : ''}. Ajuste por aqui ou direto na tela.`) +
          (nova.conteudo.tipo === 'post' && tem(t, 'copy', 'legenda', 'texto', ' sm', 'social')
            ? `

Legenda (rascunho a partir do Brand Kit):

${copyDaMarca(marca).legenda}`
            : ''),
        passos: [...passosBase(marca, bot.id), { ferramenta: `${bot.id}.criar`, rotulo: `${nova.titulo} · ${nova.destino}` }],
        usouEstudos: est.map((e) => e.id),
        versao: 1,
        sugestoes: bot.atalhos.slice(1, 3),
      },
    };
  }

  // 6) Não entendi: uma pergunta com opções, nunca formulário
  return {
    mensagem: {
      ...base,
      texto: 'Não peguei o que você quer que eu faça com isso.',
      pergunta: {
        texto: 'É para qual destas?',
        opcoes: peca ? ['Ajustar a peça aberta', 'Criar uma peça nova', 'Estudar uma referência'] : ['Criar a peça', 'Estudar uma referência'],
      },
    },
  };
}

/** Aplica um estudo do repertório na peça aberta (vira versão nova). */
export function aplicarEstudo(c: Conteudo, e: Estudo): { conteudo: Conteudo; nota: string } {
  const nota = `Aplicado o estudo "${e.titulo}"`;
  if (c.tipo === 'lp') return { conteudo: { ...c, tema: e.tags.includes('noite') ? 'escuro' : c.tema }, nota };
  if (c.tipo === 'video') return { conteudo: { ...c, cenas: c.cenas.map((x, i) => (i === 0 ? { ...x, foto: e.fundo } : x)) }, nota };
  return { conteudo: c, nota };
}

export const ROTULO_STATUS: Record<Peca['status'], string> = {
  rascunho: 'Rascunho',
  esperando: 'Espera você',
  aprovada: 'Aprovada',
};
