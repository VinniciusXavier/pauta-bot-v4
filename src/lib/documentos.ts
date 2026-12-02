import type { Arquivo, Mensagem } from '../types';
import { original } from './arquivos';

export interface DocLido {
  id: string;
  nome: string;
  tipo?: string;
  texto?: string;
  paginas?: number;
  abas?: string[];
  linhas?: number;
  erro?: string;
  referencias?: Arquivo['referencias'];
  links?: string[];
}

const GOOGLE = /(docs\.google\.com\/(document|spreadsheets|presentation)|drive\.google\.com)/i;

/** Anexos que o leitor de documentos sabe abrir: PDF, planilha, Word/texto e links do Google. */
export const ehDocumento = (a: Arquivo) =>
  a.tipo === 'pdf' || a.tipo === 'planilha' || a.tipo === 'doc' || (a.tipo === 'link' && !!a.url && GOOGLE.test(a.url));

/** Links do Google colados direto no texto também contam. */
export function linksGoogle(texto: string): string[] {
  return [...texto.matchAll(/https?:\/\/(?:docs|drive)\.google\.com\/[^\s)]+/gi)].map((m) => m[0]);
}

export async function lerDocumento(a: Arquivo): Promise<DocLido> {
  try {
    let r: Response;
    if (a.tipo === 'link') {
      r = await fetch('/api/docs/link', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: a.url }) });
    } else {
      const f = original(a.id);
      if (!f) return { id: a.id, nome: a.nome, erro: 'O arquivo original não está mais nesta sessão. Anexe de novo.' };
      r = await fetch('/api/docs/ler', { method: 'POST', headers: { 'x-nome': encodeURIComponent(f.name), 'Content-Type': f.type || 'application/octet-stream' }, body: f });
    }
    const d = (await r.json()) as Omit<DocLido, 'id'>;
    return { id: a.id, ...d, nome: d.nome || a.nome };
  } catch {
    return { id: a.id, nome: a.nome, erro: 'O servidor local não respondeu' };
  }
}

/** Resumo curto do que foi lido, para a mensagem do bot. */
export function resumoDoc(d: DocLido): string {
  if (d.erro) return `• ${d.nome}: não consegui ler (${d.erro})`;
  const det = d.paginas ? `${d.paginas} página${d.paginas > 1 ? 's' : ''}` : d.abas ? `${d.abas.length} aba${d.abas.length > 1 ? 's' : ''} (${d.abas.join(', ')}), ${d.linhas} linhas` : `${(d.texto ?? '').split(/\s+/).filter(Boolean).length} palavras`;
  const trecho = (d.texto ?? '').replace(/---[^\n]*---/g, '').replace(/\s+/g, ' ').trim().slice(0, 280);
  return `• ${d.nome} · ${det}\n  "${trecho}${(d.texto?.length ?? 0) > 280 ? '…' : ''}"`;
}

export type CopyBriefing = { numero?: number; titulo: string; sub: string; cta: string; direcao?: string };

export function documentosDaConversa(mensagens: Mensagem[]) {
  const encontrados = new Map<string, Arquivo>();
  for (const m of mensagens.slice().reverse()) {
    for (const arquivo of m.anexos ?? []) {
      if (ehDocumento(arquivo) && arquivo.texto && !encontrados.has(arquivo.nome)) encontrados.set(arquivo.nome, arquivo);
    }
  }
  return [...encontrados.values()].slice(0, 4);
}

/** Campos preenchidos têm prioridade sobre o texto introdutório do modelo de briefing. */
export function copysDoBriefing(documentos: Arquivo[]): CopyBriefing[] {
  const limpar = (texto: string) => texto.replace(/--- Página \d+ ---/gi, ' ').replace(/[●○•]+/g, ' ').replace(/\s+/g, ' ').trim();
  return documentos.flatMap((doc) => {
    const texto = doc.texto ?? '';
    const blocos = [...texto.matchAll(/(?:^|\n)\s*(?:criativo|peça)\s*(?:n[º°o.]\s*)?#?\s*(\d+)\b[^\n]*\n([\s\S]*?)(?=\n\s*(?:criativo|peça)\s*(?:n[º°o.]\s*)?#?\s*\d+\b|$)/gi)];
    return (blocos.length ? blocos.map((x) => ({ numero: Number(x[1]), texto: x[2] })) : [{ numero: undefined, texto }]).flatMap((bloco) => {
      const campos = bloco.texto.match(/\b(?:headline|título)\s*:\s*([\s\S]+?)\b(?:sub[ -]?headline|subtítulo|apoio)\s*:\s*([\s\S]+?)\b(?:cta|chamada para ação)\s*:\s*([\s\S]+?)(?:\b(?:elementos obrigatórios|direção visual|referências|variação de imagem)\s*[:.]|$)/i);
      if (!campos) return [];
      const [titulo, sub, cta] = campos.slice(1).map(limpar);
      if (!(titulo && sub && cta) || [titulo, sub, cta].some((x) => /^[-–—_]+$/.test(x))) return [];
      const resto = bloco.texto.slice((campos.index ?? 0) + campos[0].length);
      const direcao = limpar(resto).replace(/_+/g, '').trim();
      return [{ numero: bloco.numero, titulo, sub, cta, direcao }];
    });
  });
}

export function querExecutarBriefing(texto: string) {
  const t = texto.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  return (/\b(?:faca|faz|fazer|cria|crie|criar|gera|gere|gerar|monta|monte|produz|produza|refaz|refaca|corrig\w*|ajusta|ajuste|segue|siga|usa|use)\b/.test(t)
    || /\b(?:pdf|briefing)\b.*\b(?:diferente|errad[ao]|faltou)\b/.test(t))
    && /\b(?:criativ[oa]s?|artes?|pecas?|posts?|imagens?|copy|briefing|referencias?)\b/.test(t);
}
