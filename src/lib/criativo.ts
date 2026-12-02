/**
 * Ponte com o motor de criativo (criativo-plugin.ts, servidor local).
 * Monta o pedido com o Brand Kit e devolve o criativo em formato de peça.
 */
import { original } from './arquivos';
import type { CopyBriefing } from './documentos';
import type { Arquivo, ConteudoPost, Estudo, Marca, Peca } from '../types';

export interface CriativoIA {
  ideia?: string;
  layout?: ConteudoPost['layout'];
  selo?: string;
  titulo?: string;
  sub?: string;
  oferta?: { prefixo?: string; destaque?: string; tag?: string; valor?: string; sufixo?: string; nota?: string } | null;
  modulos?: { tipo: 'cupons' | 'escada' | 'cortesia'; itens: { rotulo?: string; destaque: string; detalhe: string }[] } | null;
  estiloTitulo?: string;
  itens?: string[];
  cta?: string;
  legal?: string;
  foto?: string;
  fotoLado?: string;
  fundo?: string;
  tinta?: string;
  acento?: string;
  acento2?: string;
  legenda?: string;
  fonteTitulo?: string;
  fonteCorpo?: string;
  porque?: string[];
  pendencias?: string[];
}

export type CriticaIdeia = { tipo: 'adaptar' | 'ajuste' | 'nova'; nota?: number; caminho: string[]; restam?: string[] };
export type ResultadoCriativo = { criativo?: CriativoIA; erro?: string; motor?: string; trocou?: boolean; criticaIdeia?: CriticaIdeia };
export type BriefingCriativo = { documentos: Arquivo[]; copy?: CopyBriefing; imagens?: Arquivo[] };

const hex = (x: unknown, padrao: string) => (typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x.trim()) ? x.trim() : padrao);
const txt = (x: unknown, max = 200) => (typeof x === 'string' ? x.trim().replace(/\.$/, '').slice(0, max) : '');

const ROT: Record<string, string> = { '4x5': '4:5', '1x1': '1:1', '9x16': '9:16 (story)', '16x9': '16:9' };
export const nomeFormato = (c: ConteudoPost) => {
  const [w, h] = c.formato === 'custom' && c.tamanho ? c.tamanho : ({ '4x5': [1080, 1350], '1x1': [1080, 1080], '9x16': [1080, 1920], '16x9': [1920, 1080] } as Record<string, number[]>)[c.formato] ?? [1080, 1350];
  return `${c.formato === 'custom' ? 'personalizado' : ROT[c.formato]} (${w}x${h} px)`;
};

export async function pedirCriativo(
  ia: { modo: 'novo' | 'refinar'; pedido: string; estudoId?: string; adaptar?: { de: string; para: string }; recusa?: string },
  atual: ConteudoPost,
  marca: Marca,
  pecas: Peca[],
  pecaAberta?: Peca,
  briefing?: BriefingCriativo,
  threadId?: string,
): Promise<ResultadoCriativo> {
  const outras = pecas
    .filter((p) => p.marcaId === marca.id && p.id !== pecaAberta?.id)
    .map((p) => p.versoes.find((v) => v.n === p.ativa)?.conteudo)
    .flatMap((c) => (c?.tipo === 'post' ? [c.titulo.replace(/\*/g, '')] : []))
    .slice(-6);
  const { foto: _f, ...semFoto } = atual;
  const estudoId = ia.estudoId ?? atual.estudoId;
  try {
    const r = await fetch('/api/criativo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        marca: {
          id: marca.id, nome: marca.nome, segmento: marca.segmento, publico: marca.publico, tom: marca.tom,
          paleta: marca.paleta, fonteTitulo: marca.fonteTitulo, fonteCorpo: marca.fonteCorpo, regras: marca.regras,
          fontesPesquisa: marca.fontesPesquisa,
          estudos: marca.estudos.map((e) => ({ id: e.id, titulo: e.titulo, adotar: e.adotar, evitar: e.evitar, analise: e.analise })),
          aprendizados: marca.aprendizados.filter((a) => a.ativo).map((a) => a.regra),
        },
        pedido: ia.pedido,
        estudoId,
        briefing: briefing && {
          documentos: briefing.documentos.map(({ nome, texto, referencias, links }) => ({ nome, texto, referencias, links })),
          copy: briefing.copy,
          imagens: briefing.imagens?.filter((a) => a.previewUrl?.startsWith('data:image/')).slice(0, 3).map((a) => a.previewUrl),
        },
        formato: nomeFormato(atual),
        adaptar: ia.adaptar,
        // Recusada: o motor vê a versão só para NÃO repetir; refinar é só para ajuste.
        atual: ia.modo === 'refinar' && ia.recusa === undefined ? semFoto : undefined,
        recusada: ia.recusa !== undefined ? { anterior: semFoto, motivo: ia.recusa } : undefined,
        outras,
        threadId,
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.criativo) return { erro: j.erro ?? `servidor respondeu ${r.status}` };
    return { criativo: j.criativo, motor: j.motor, trocou: j.trocou, criticaIdeia: j.criticaIdeia };
  } catch {
    return { erro: 'o servidor local não está rodando' };
  }
}

/** Converte a resposta do motor em peça, com o rascunho local como rede de segurança. */
export function criativoParaPost(k: CriativoIA, base: ConteudoPost): ConteudoPost {
  const redacao = base.layout === 'redacao';
  const layoutsValidos = ['oferta', 'faixa', 'editorial', 'arco', 'onda', 'cartao'] as const;
  const layout = redacao ? 'redacao' : (layoutsValidos as readonly string[]).includes(k.layout ?? '') ? k.layout : 'editorial';
  const valor = txt(k.oferta?.valor, 24);
  const modulos =
    k.modulos && ['cupons', 'escada', 'cortesia'].includes(k.modulos.tipo) && Array.isArray(k.modulos.itens) && k.modulos.itens.length
      ? {
          tipo: k.modulos.tipo,
          itens: k.modulos.itens.slice(0, 3).map((it) => ({
            rotulo: it.rotulo ? txt(it.rotulo, 32) : undefined,
            destaque: txt(it.destaque, 48),
            detalhe: txt(it.detalhe, 90),
          })),
        }
      : null;
  return {
    ...base,
    layout,
    selo: txt(k.selo, 32),
    titulo: base.copyFixa ? base.titulo : txt(k.titulo, 120) || base.titulo,
    sub: base.copyFixa ? base.sub : txt(k.sub, 160),
    cta: base.copyFixa ? base.cta : txt(k.cta, 40) || base.cta,
    oferta: valor
      ? { prefixo: txt(k.oferta?.prefixo, 30), destaque: txt(k.oferta?.destaque, 8), tag: txt(k.oferta?.tag, 10), valor, sufixo: txt(k.oferta?.sufixo, 20), nota: txt(k.oferta?.nota, 80) }
      : null,
    modulos,
    estiloTitulo: redacao || base.copyFixa || k.estiloTitulo === 'normal' ? 'normal' : 'caixa-alta',
    itens: (k.itens ?? []).map((x) => txt(x, 40)).filter(Boolean).slice(0, 3),
    legal: txt(k.legal, 220),
    fotoDesc: typeof k.foto === 'string' ? k.foto.trim() : base.fotoDesc,
    fundo: redacao ? base.fundo : hex(k.fundo, base.fundo),
    tinta: redacao ? base.tinta : hex(k.tinta, base.tinta),
    acento: redacao ? base.acento : hex(k.acento, base.acento),
    acento2: hex(k.acento2, base.acento),
    ideia: txt(k.ideia, 300),
    legenda: typeof k.legenda === 'string' ? k.legenda.trim() : undefined,
    fontes: k.fonteTitulo || k.fonteCorpo ? { titulo: txt(k.fonteTitulo, 40) || undefined, corpo: txt(k.fonteCorpo, 40) || undefined } : base.fontes,
    alinhar: 'base',
    escala: 1,
    renderUrl: undefined,
    psdUrl: undefined,
  };
}

export type ResultadoAgente = { nota: number; aprovada: boolean; versao: number; trilha: string[]; restam: string[] };

export async function produzirCriativoPSD(marca: Marca, post: ConteudoPost, pedido = '', job?: string, threadId?: string): Promise<{ pngUrl?: string; psdUrl?: string; pasta?: string; notas?: string[]; pendencias?: string[]; agente?: ResultadoAgente; erro?: string }> {
  try {
    const r = await fetch('/api/criativo/produzir', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        marca: {
          id: marca.id,
          nome: marca.nome,
          segmento: marca.segmento,
          paleta: marca.paleta,
          fonteTitulo: marca.fonteTitulo,
          fonteCorpo: marca.fonteCorpo,
          logo: marca.logo,
          regras: marca.regras,
          estudos: marca.estudos.slice(0, 6).map((e) => ({ id: e.id, titulo: e.titulo, imagem: e.imagem })),
        },
        post,
        pedido,
        job,
        threadId,
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.pngUrl) return { erro: j.erro ?? `servidor respondeu ${r.status}` };
    return j;
  } catch {
    return { erro: 'o servidor local não está rodando' };
  }
}

/** Linhas de progresso do crítico/diretor durante a produção. */
export async function progressoCriativo(job: string): Promise<string[]> {
  try {
    const j = await fetch(`/api/criativo/progresso?job=${encodeURIComponent(job)}`).then((x) => x.json());
    return Array.isArray(j.linhas) ? j.linhas : [];
  } catch {
    return [];
  }
}

/* ---------- Estudo de referência (método do Pauta) ---------- */

export interface ResultadoEstudo {
  estudo?: Record<string, any>;
  ficha?: { fontes?: string[]; textos?: string[]; paleta?: string[]; w?: number; h?: number };
  miniatura?: string;
  erro?: string;
}

export async function estudarArquivo(alvo: { caminho?: string; anexoId?: string; nome: string; previewUrl?: string }, marca: Marca, nota: string): Promise<ResultadoEstudo> {
  const meta = { marca: { nome: marca.nome, segmento: marca.segmento, paleta: marca.paleta }, nota };
  try {
    const preview = alvo.previewUrl?.startsWith('data:image/jpeg;base64,') ? alvo.previewUrl : undefined;
    const arq = (alvo.anexoId ? original(alvo.anexoId) : undefined)
      ?? (preview ? new File([await (await fetch(preview)).blob()], alvo.nome.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }) : undefined);
    const r = arq
      ? await fetch(`/api/estudo?nome=${encodeURIComponent(arq.name)}&meta=${encodeURIComponent(JSON.stringify(meta))}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: arq,
        })
      : alvo.caminho
        ? await fetch('/api/estudo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...meta, caminho: alvo.caminho }) })
        : null;
    if (!r) return { erro: 'o arquivo original não está mais na memória; mande de novo' };
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.estudo) return { erro: j.erro ?? `servidor respondeu ${r.status}` };
    return j;
  } catch {
    return { erro: 'o servidor local não está rodando' };
  }
}

/** Miniatura leve para guardar no repertório (localStorage). */
function reduzir(dataUrl: string, lado = 640): Promise<string> {
  return new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => ok('');
    img.src = dataUrl;
  });
}

export async function estudoDaAnalise(res: ResultadoEstudo, nome: string, id: string): Promise<Estudo> {
  const a = res.estudo ?? {};
  const lista = (x: unknown) => (Array.isArray(x) ? x.map(String).filter(Boolean) : []);
  const cores = lista((a.paleta ?? []).map?.((p: any) => p?.hex)).filter((h) => /^#[0-9a-f]{6}$/i.test(h)).slice(0, 6);
  return {
    id,
    titulo: String(a.titulo || nome.replace(/\.[a-z0-9]+$/i, '')),
    origem: `${nome} · lido camada por camada`,
    imagem: res.miniatura ? await reduzir(res.miniatura) : undefined,
    fundo: cores.length > 1 ? `linear-gradient(135deg, ${cores[1]} 0%, ${cores[0]} 100%)` : '#1c1c1c',
    cores,
    adotar: (lista(a.adotar).length ? lista(a.adotar) : lista(a.funciona)).slice(0, 5),
    evitar: (lista(a.evitar).length ? lista(a.evitar) : lista(a.enfraquece)).slice(0, 4),
    tags: lista(a.tags).slice(0, 10),
    data: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    usos: 0,
    analise: { ...a, fontes_do_arquivo: res.ficha?.fontes, textos_do_arquivo: res.ficha?.textos },
  };
}

/** Resumo do estudo para o chat. */
export function resumoDoEstudo(e: Estudo): string {
  const a = (e.analise ?? {}) as Record<string, any>;
  const fontes = (a.fontes_do_arquivo as string[] | undefined)?.join(', ');
  const linhas = [
    `Estudei "${e.titulo}" camada por camada${a.pecas ? ` (${a.pecas} peças)` : ''}.`,
    a.conceito ? `Conceito: ${a.conceito}` : '',
    a.oferta ? `Oferta real na peça: ${a.oferta}` : '',
    fontes ? `Fontes do arquivo: ${fontes}` : '',
    a.fotografia ? `Fotografia: ${a.fotografia}` : '',
    a.nota ? `Nota ${a.nota}/10: ${a.nota_motivo ?? ''}` : '',
    a.receita ? `Receita para a próxima peça: ${a.receita}` : '',
  ];
  return linhas.filter(Boolean).join('\n\n');
}
