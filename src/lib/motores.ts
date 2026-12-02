/**
 * Ponte com os motores de Motion, Web e Especialistas (motores-plugin.ts, servidor local).
 */
import type { Arquivo, BotId, Conteudo, ConteudoLP, ConteudoPlano, ConteudoVideo, Marca, SecaoLP, TipoSecao } from '../types';
import { SUFIXO_V4 } from './edicao';
import { uid } from './engine';

const marcaParaMotor = (m: Marca) => ({
  id: m.id, nome: m.nome, segmento: m.segmento, publico: m.publico, tom: m.tom, paleta: m.paleta,
  fonteTitulo: m.fonteTitulo, fonteCorpo: m.fonteCorpo, logo: m.logo, regras: m.regras,
  aprendizados: m.aprendizados.filter((a) => a.ativo).map((a) => ({ bot: a.bot, regra: a.regra })),
  // Estudos das peças reais: a mesma linguagem nos criativos, nos vídeos e nas LPs.
  estudos: m.estudos.filter((e) => e.analise).map((e) => ({ titulo: e.titulo, analise: e.analise })),
});

async function chamar<T>(rota: string, corpo: unknown): Promise<T & { erro?: string }> {
  try {
    const r = await fetch(rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { erro: j.erro ?? `servidor respondeu ${r.status}` } as T & { erro?: string };
    return j;
  } catch {
    return { erro: 'o servidor local não está rodando' } as T & { erro?: string };
  }
}

const lista = (xs?: string[]) => (xs ?? []).filter(Boolean).map((x) => `• ${x}`).join('\n');
const FUNDOS = [
  'linear-gradient(160deg,#1d2733,#0b0f14)', 'linear-gradient(200deg,#3b2a1d,#120c08)', 'linear-gradient(170deg,#26313a,#3c4a52 70%,#c8742c)',
  'linear-gradient(150deg,#1a1a2e,#3a1c32)', 'linear-gradient(190deg,#0f2a26,#071211)', 'linear-gradient(165deg,#2b2b2b,#0d0d0d)',
];

/* ---------- Especialistas (Estratégia, Tráfego, Social) ---------- */

const BOTS_VALIDOS: BotId[] = ['estrategia', 'design', 'motion', 'web', 'social', 'trafego', 'coordenacao'];

export async function pedirEspecialista(
  bot: 'estrategia' | 'trafego' | 'social',
  marca: Marca,
  pedido: string,
  extra?: { documentos?: Arquivo[]; historico?: { autor: string; texto: string }[]; pecas?: string[]; crono?: string[]; atual?: ConteudoPlano },
) {
  const r = await chamar<{ entrega?: any; motor?: string; modelo?: string; trocou?: boolean }>('/api/especialista', {
    bot,
    marca: marcaParaMotor(marca),
    pedido,
    documentos: extra?.documentos?.map((d) => ({ nome: d.nome, texto: (d.texto ?? '').slice(0, 6000) })),
    historico: extra?.historico?.slice(-8),
    pecas: extra?.pecas?.slice(0, 10),
    crono: extra?.crono?.slice(0, 10),
    atual: extra?.atual,
  });
  if (!r.entrega) return { erro: r.erro ?? 'sem resposta' };
  const e = r.entrega;
  const conteudo: ConteudoPlano = {
    tipo: 'plano',
    resumo: e.resumo ? String(e.resumo) : undefined,
    secoes: Array.isArray(e.secoes)
      ? e.secoes.filter((s: any) => s?.titulo && s?.conteudo).map((s: any) => ({ titulo: String(s.titulo), conteudo: String(s.conteudo) }))
      : undefined,
    itens: (Array.isArray(e.itens) ? e.itens : [])
      .filter((x: any) => x?.texto)
      .map((x: any) => ({
        id: uid('i'),
        texto: String(x.texto),
        detalhe: x.detalhe ? String(x.detalhe) : undefined,
        bot: (BOTS_VALIDOS.includes(x.bot) ? x.bot : bot) as BotId,
        feito: false,
      })),
  };
  const texto = [
    e.titulo ? `**${e.titulo}**` : '',
    e.resumo ?? '',
    e.pendencias?.length ? `Falta confirmar:\n${lista(e.pendencias)}` : '',
    'A entrega completa (seções copiáveis + próximos passos) está na Tela.',
  ].filter(Boolean).join('\n\n');
  return { titulo: String(e.titulo || 'Entrega'), conteudo, texto, motor: r.motor, trocou: r.trocou };
}

/* ---------- Motion ---------- */

export async function pedirMotion(marca: Marca, pedido: string, atual?: ConteudoVideo) {
  const r = await chamar<{ video?: any }>('/api/motion', { marca: marcaParaMotor(marca), pedido, atual: atual?.ganchos ? atual : undefined });
  if (!r.video) return { erro: r.erro ?? 'sem resposta' };
  const v = r.video;
  const conteudo: ConteudoVideo = {
    tipo: 'video',
    ideia: v.ideia,
    formato: v.formato ? `${v.formato.tamanho ?? '1080x1920'} · ${v.formato.fps ?? 60} fps · ${v.formato.duracao ?? ''}`.trim() : undefined,
    ganchos: v.ganchos ?? [],
    escolhido: Number(v.escolhido) || 0,
    loop: v.loop,
    trilha: v.trilha,
    legenda: v.legenda,
    cenas: (v.cenas ?? []).map((c: any, i: number) => ({
      id: uid('c'), tempo: c.tempo ?? '', visual: c.visual ?? '', tela: c.tela ?? '', voz: c.voz ?? '',
      efeito: c.efeito, curva: c.curva, sfx: c.sfx, foto: FUNDOS[i % FUNDOS.length],
    })),
  };
  const g = conteudo.ganchos?.[conteudo.escolhido ?? 0];
  const notas = v.notas ? Object.entries(v.notas).map(([k, n]) => `${k} ${n}`).join(' · ') : '';
  const texto = [
    `Roteiro na tela: ${conteudo.cenas.length} cenas${conteudo.formato ? ` (${conteudo.formato})` : ''}.`,
    v.ideia ? `Ideia: ${v.ideia}` : '',
    g ? `Gancho escolhido (${g.categoria}, nota ${g.nota ?? '?'}): "${g.fala}"${v.porqueGancho ? `\n${v.porqueGancho}` : ''}` : '',
    conteudo.ganchos && conteudo.ganchos.length > 1
      ? `Outros para testar como Trial Reels:\n${lista(conteudo.ganchos.filter((_, i) => i !== conteudo.escolhido).map((x) => `${x.categoria} (${x.nota ?? '?'}): "${x.fala}"`))}`
      : '',
    v.loop?.narrado ? `Loop: ${v.loop.narrado}` : '',
    notas ? `Notas: ${notas}` : '',
    v.pendencias?.length ? `Falta confirmar:\n${lista(v.pendencias)}` : '',
    'Aprove o roteiro antes de eu gerar voz (ElevenLabs v4 PT-BR) e animar.',
  ].filter(Boolean).join('\n\n');
  return { conteudo, texto };
}

/* ---------- Web ---------- */

const TIPOS: TipoSecao[] = ['hero', 'prova', 'beneficios', 'galeria', 'cta', 'como', 'oferta', 'faq'];

export async function pedirWeb(marca: Marca, pedido: string, atual?: ConteudoLP) {
  const r = await chamar<{ lp?: any; html?: string; arquivo?: string }>('/api/web', { marca: marcaParaMotor(marca), pedido, atual: atual?.html ? atual : undefined });
  if (!r.lp || !r.html) return { erro: r.erro ?? 'sem resposta' };
  const secoes: SecaoLP[] = (r.lp.secoes ?? []).map((s: any) => ({
    id: uid('s'), tipo: TIPOS.includes(s.tipo) ? s.tipo : 'beneficios', titulo: s.titulo ?? '', texto: s.texto ?? '', cta: s.cta || undefined, itens: s.itens,
  }));
  const imagens = (r.lp.imagens ?? []).filter((x: any) => x?.id && x?.prompt);
  const conteudo: ConteudoLP = { tipo: 'lp', tema: r.lp.tema === 'escuro' ? 'escuro' : 'claro', secoes, html: r.html, arquivo: r.arquivo, ideia: r.lp.ideia, imagens };
  const texto = [
    !r.lp.peca || r.lp.peca === 'lp' ? `LP completa na tela: ${secoes.length} dobras, desktop e mobile.` : `Peça em HTML na tela (${r.lp.peca}).`,
    r.lp.ideia ? `Ideia: ${r.lp.ideia}` : '',
    r.lp.wireframes?.length ? `Wireframes do LP Studio Pro: ${r.lp.wireframes.join(', ')}` : '',
    r.lp.porque?.length ? `Decisões:\n${lista(r.lp.porque)}` : '',
    r.lp.animacoes?.length ? `Animações:\n${lista(r.lp.animacoes)}` : '',
    r.lp.pendencias?.length ? `Falta confirmar:\n${lista(r.lp.pendencias)}` : '',
    r.lp.referencias?.length ? `Referências usadas: ${r.lp.referencias.join(', ')}` : '',
    imagens.length ? `Planejei ${imagens.length} imagens:\n${lista(imagens.map((x: any) => `${x.id}: ${x.prompt.slice(0, 90)}${x.prompt.length > 90 ? '…' : ''}`))}\n\nGero agora? Vai pelo Magnific (MCP, API ou o navegador logado); o Gemini fica de reserva.` : '',
    `Arquivo: ${r.arquivo}`,
  ].filter(Boolean).join('\n\n');
  return { conteudo, texto };
}

/** Produção do vídeo: dispara o agente e acompanha o progresso até o MP4 (pode levar 20-60 min). */
export async function produzirVideo(marca: Marca, video: ConteudoVideo, aoProgredir: (linhas: string[], minutos: number, parciais?: { voz?: string; quadro?: string }) => void, continuar?: string, ajuste?: string, aoComecar?: (job: string) => void) {
  const ini = await chamar<{ job?: string }>('/api/motion/produzir', { marca: marcaParaMotor(marca), video, continuar, ajuste });
  if (!ini.job) return { erro: ini.erro ?? 'não consegui começar a produção' };
  aoComecar?.(ini.job);
  return acompanharProducao(ini.job, aoProgredir);
}

/** Acompanha uma produção já começada (também ao reabrir o app ou depois de o servidor reiniciar). */
export async function acompanharProducao(job: string, aoProgredir: (linhas: string[], minutos: number, parciais?: { voz?: string; quadro?: string }) => void): Promise<{ resultado?: any; erro?: string; job: string }> {
  let falhas = 0;
  for (;;) {
    await new Promise((ok) => setTimeout(ok, 15000));
    const r = await fetch(`/api/motion/job?id=${job}`).catch(() => null);
    if (r?.status === 404) return { erro: 'essa produção não existe mais no servidor', job };
    const j = r?.ok ? await r.json().catch(() => null) : null;
    if (!j) {
      // Servidor fora do ar: espera voltar (até ~30 min) em vez de desistir.
      if (++falhas > 120) return { erro: 'o servidor local não voltou', job };
      continue;
    }
    falhas = 0;
    aoProgredir(j.progresso ?? [], j.minutos ?? 0, j.parciais);
    if (j.status === 'pronto') return { resultado: j.resultado, job };
    if (j.status === 'erro') return { erro: j.erro, job };
  }
}

/* ---------- Produções em andamento (sobrevivem a recarregar a página) ---------- */

const CHAVE_JOBS = 'bot-design:producoes';
export interface JobSalvo { job: string; pecaId: string; threadId: string; marcaId: string }
export const jobsSalvos = (): JobSalvo[] => { try { return JSON.parse(localStorage.getItem(CHAVE_JOBS) || '[]'); } catch { return []; } };
export const guardarJob = (j: JobSalvo) => localStorage.setItem(CHAVE_JOBS, JSON.stringify([...jobsSalvos().filter((x) => x.job !== j.job), j]));
export const esquecerJob = (job: string) => localStorage.setItem(CHAVE_JOBS, JSON.stringify(jobsSalvos().filter((x) => x.job !== job)));

export async function gerarImagensLP(lp: ConteudoLP) {
  return chamar<{ feitas?: string[]; falhas?: string[]; html?: string; modelo?: string }>('/api/imagens', { marca: { nome: 'lp' }, html: lp.html, imagens: lp.imagens });
}

export async function gerarFotoPost(marca: Marca, prompt: string, formato?: string) {
  return chamar<{ url?: string; modelo?: string }>('/api/foto-post', { marca: { nome: marca.nome }, prompt, formato });
}

/** Chave "Imagem direto": desligada = só estrutura (economiza crédito do Magnific). */
const CHAVE_DIRETO = 'bot-design-imagem-direto';
export const imagemDireto = () => localStorage.getItem(CHAVE_DIRETO) === '1';
export const mudarImagemDireto = (v: boolean) => localStorage.setItem(CHAVE_DIRETO, v ? '1' : '0');

export async function blocosGreatpages(lp: ConteudoLP) {
  return chamar<{ pasta?: string; arquivos?: string[] }>('/api/greatpages', { marca: { nome: 'lp' }, html: lp.html });
}

/** Figma desktop pelo PluginOS: desenha a peça aberta (LP ou criativo) ou faz a edição pedida no arquivo aberto. */
export async function mandarFigma(marca: Marca, peca: Conteudo | undefined, pedido: string) {
  const r = await chamar<{ ok?: boolean; motivo?: string; arquivo?: string; frames?: string[]; obs?: string }>('/api/figma', {
    marca: { id: marca.id, nome: marca.nome, paleta: marca.paleta, fonteTitulo: marca.fonteTitulo, fonteCorpo: marca.fonteCorpo, regras: marca.regras },
    pedido,
    peca: peca?.tipo === 'lp' ? { tipo: 'lp', secoes: peca.secoes } : peca,
    html: peca?.tipo === 'lp' ? peca.html : undefined,
  });
  if (r.erro) return { ok: false, motivo: r.erro };
  return r;
}

/* ---------- Figma → HTML / Greatpages (conector oficial do Figma) ---------- */

export async function lerFigma(marca: Marca, pedido: string, aoProgredir: (linhas: string[], minutos: number) => void) {
  const link = pedido.match(/https?:\/\/[^\s"']*figma\.com\/[^\s"']+/)?.[0];
  if (!link) return { erro: 'não achei o link do Figma na mensagem' };
  const destino = /great ?pages/i.test(pedido) ? 'greatpages' : 'html';
  const ids = pedido.match(/#e_[\w-]+/g)?.join(' / ');
  const ini = await chamar<{ job?: string }>('/api/figma-ler', { marca: { id: marca.id, nome: marca.nome }, link, pedido, destino, ids });
  if (!ini.job) return { erro: ini.erro ?? 'não consegui começar' };
  for (let falhas = 0; ; ) {
    await new Promise((ok) => setTimeout(ok, 10000));
    const r = await fetch(`/api/figma-ler/job?id=${ini.job}`).catch(() => null);
    if (r?.status === 404) return { erro: 'a tarefa sumiu do servidor (ele reiniciou no meio)' };
    const j = r?.ok ? await r.json().catch(() => null) : null;
    if (!j) {
      if (++falhas > 90) return { erro: 'o servidor local não voltou' };
      continue;
    }
    falhas = 0;
    aoProgredir(j.progresso ?? [], j.minutos ?? 0);
    if (j.status === 'pronto') return { resultado: j.resultado, destino };
    if (j.status === 'erro') return { erro: j.erro };
  }
}

export type TipoDocV4 = 'checkin' | 'briefing_criativos' | 'briefing_lp' | 'briefing_video';

export async function pedirDocumentoV4(
  tipo: TipoDocV4,
  bot: string,
  marca: Marca,
  pedido: string,
  ctx: {
    documentos?: { nome: string; texto?: string }[];
    anterior?: Record<string, unknown>;
    historico?: { autor: string; texto: string }[];
    pecas?: string[];
    crono?: string[];
    tarefas?: string[];
  } = {},
) {
  const r = await chamar<{
    htmlUrl?: string;
    arquivo?: string;
    tipo?: TipoDocV4;
    titulo?: string;
    resumo?: string;
    dados?: Record<string, unknown>;
    secoes?: { titulo: string; conteudo: string }[];
    itens?: { texto: string; detalhe?: string; bot?: string }[];
    pendencias?: string[];
    motor?: string;
    modelo?: string;
    trocou?: boolean;
  }>('/api/documento-v4', {
    tipo,
    bot,
    marca: {
      id: marca.id,
      nome: marca.nome,
      squad: marca.squad,
      segmento: marca.segmento,
      publico: marca.publico,
      tom: marca.tom,
      logo: marca.logo,
      paleta: marca.paleta,
      fonteTitulo: marca.fonteTitulo,
      fonteCorpo: marca.fonteCorpo,
      regras: marca.regras,
      aprendizados: marca.aprendizados.filter((a) => a.ativo).map((a) => a.regra),
    },
    pedido,
    documentos: ctx.documentos?.map((d) => ({ nome: d.nome, texto: (d.texto ?? '').slice(0, 8000) })),
    anterior: ctx.anterior,
    historico: ctx.historico?.slice(-8),
    pecas: ctx.pecas?.slice(0, 12),
    crono: ctx.crono?.slice(0, 12),
    tarefas: ctx.tarefas?.slice(0, 8),
  });
  if (r.erro || !r.htmlUrl) return { erro: r.erro ?? `sem resposta do gerador${SUFIXO_V4}` };
  const BOTS_OK = ['estrategia', 'design', 'motion', 'web', 'social', 'trafego', 'coordenacao'];
  const itens = (r.itens ?? []).map((x, i) => ({
    id: `d_${Date.now().toString(36)}_${i}`,
    texto: x.texto,
    detalhe: x.detalhe,
    bot: (BOTS_OK.includes(x.bot ?? '') ? x.bot : 'coordenacao') as ConteudoPlano['itens'][number]['bot'],
    feito: false,
  }));
  const conteudo: ConteudoPlano = {
    tipo: 'plano',
    resumo: r.resumo,
    secoes: r.secoes,
    itens,
    htmlDocUrl: r.htmlUrl,
    tipoDoc: r.tipo ?? tipo,
    dadosDoc: r.dados,
  };
  return {
    conteudo,
    titulo: r.titulo ?? tipo,
    pendencias: r.pendencias ?? [],
    motor: r.motor,
    modelo: r.modelo,
    trocou: r.trocou,
  };
}
