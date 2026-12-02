/**
 * Ponte com extras-plugin.ts: importar logo + manual de marca (arquivos ou pasta do PC) e vetorizar.
 */
import type { Marca } from '../types';
import { uid } from './engine';

export interface Kit {
  segmento?: string;
  publico?: string;
  tom?: string;
  paleta?: { hex: string; nome: string }[];
  fonteTitulo?: string;
  fonteCorpo?: string;
  regras?: string[];
  logos?: { fundoEscuro?: string; fundoClaro?: string };
  origemLogo?: string;
  lidos?: string[];
  resumo?: string;
  pendencias?: string[];
  pasta?: string;
}

async function post<T>(rota: string, corpo: unknown): Promise<T & { erro?: string }> {
  try {
    const r = await fetch(rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { erro: j.erro ?? `servidor respondeu ${r.status}` } as T & { erro?: string };
    return j;
  } catch {
    return { erro: 'o servidor local não está rodando' } as T & { erro?: string };
  }
}

/** Sobe arquivos (de um seletor de pasta ou do chat) para uma pasta de entrada no PC; devolve o lote. */
export async function enviarLote(arquivos: File[]): Promise<{ lote?: string; erro?: string }> {
  const lote = uid('lote');
  try {
    for (const f of arquivos) {
      const nome = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
      const r = await fetch(`/api/entrada?lote=${lote}&nome=${encodeURIComponent(nome)}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f });
      if (!r.ok) return { erro: `não consegui enviar ${f.name}` };
    }
    return { lote };
  } catch {
    return { erro: 'o servidor local não está rodando' };
  }
}

const id = (m: Marca) => ({ id: m.id, nome: m.nome, paleta: m.paleta, regras: m.regras });

export const importarMarca = (marca: Marca, alvo: { lote?: string; pasta?: string }, nota?: string) =>
  post<{ kit?: Kit }>('/api/marca/importar', { marca: id(marca), ...alvo, nota });

/** Site do cliente → logo real, cores, fontes, tom e oferta (Instagram só fica salvo: pede login). */
export const importarSite = (marca: Marca, urls: string[], nota?: string) =>
  post<{ kit?: Kit; oferta?: string }>('/api/marca/site', { marca: id(marca), urls, nota });

export const vetorizar =(marca: Marca, alvo: { lote?: string; caminho?: string }, pedido: string) =>
  post<{ svg?: string; png?: string; ai?: string; cores?: string[]; notas?: string[]; nota?: number; pendencias?: string[]; pasta?: string }>('/api/vetorizar', { marca: id(marca), ...alvo, pedido });

const cheio = (x?: string) => !!x && !/^a definir/i.test(x.trim());

/** Aplica o kit na marca: o manual vence o que estava provisório; regras novas somam às antigas. */
export function aplicarKit(m: Marca, k: Kit): Marca {
  return {
    ...m,
    segmento: cheio(k.segmento) ? k.segmento! : m.segmento,
    publico: cheio(k.publico) ? k.publico! : m.publico,
    tom: cheio(k.tom) ? k.tom! : m.tom,
    paleta: k.paleta?.length ? k.paleta : m.paleta,
    fonteTitulo: cheio(k.fonteTitulo) ? k.fonteTitulo! : m.fonteTitulo,
    fonteCorpo: cheio(k.fonteCorpo) ? k.fonteCorpo! : m.fonteCorpo,
    regras: [...new Set([...m.regras, ...(k.regras ?? []).filter(Boolean)])],
    logo: { ...m.logo, ...(k.logos?.fundoEscuro ? { fundoEscuro: k.logos.fundoEscuro } : {}), ...(k.logos?.fundoClaro ? { fundoClaro: k.logos.fundoClaro } : {}) },
  };
}

export function resumoKit(nome: string, k: Kit): string {
  const lista = (xs?: string[]) => (xs ?? []).filter(Boolean).map((x) => `• ${x}`).join('\n');
  const logos = [k.logos?.fundoEscuro && 'fundo escuro', k.logos?.fundoClaro && 'fundo claro'].filter(Boolean).join(' e ');
  return [
    `Brand Kit de ${nome} atualizado a partir dos arquivos.`,
    k.resumo ?? '',
    logos ? `Logo: versão para ${logos}${k.origemLogo ? ` (${k.origemLogo})` : ''}. Entra em todas as peças.` : 'Logo: não consegui tirar uma versão limpa.',
    k.paleta?.length ? `Paleta: ${k.paleta.map((c) => `${c.hex} ${c.nome}`).join(' · ')}` : '',
    k.fonteTitulo || k.fonteCorpo ? `Fontes: título ${k.fonteTitulo || '?'} · corpo ${k.fonteCorpo || '?'}` : '',
    k.regras?.length ? `Regras de uso:\n${lista(k.regras)}` : '',
    k.pendencias?.length ? `Falta confirmar:\n${lista(k.pendencias)}` : '',
  ].filter(Boolean).join('\n\n');
}
