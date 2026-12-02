import type { Mensagem } from '../types';

/** Recusa de peça: "recusei", "não gostei", "refaz diferente", ou "refaça" curto logo depois de uma recusa. */
const RECUSA = /\b(recusei|recusad[ao]|n[aã]o gostei|n[aã]o curti|n[aã]o ficou bom|ficou (ruim|feio|horr[ií]vel|fraco)|refa(z|zer|[çc]a) (de outro jeito|diferente|do zero|tudo)|outra ideia|t[aá] (ruim|feio))\b/i;
const REFAZ_CURTO = /^(refa(z|zer|[çc]a)|de novo|faz de novo|tenta de novo)\b/i;

/** Só o que ele disse depois da última versão entregue: motivo de recusa antiga não vale para a versão nova. */
const recentesVoce = (msgs: Mensagem[]) => {
  const ultimaVersao = msgs.map((m) => m.autor === 'bot' && !!m.versao).lastIndexOf(true);
  return msgs.slice(ultimaVersao + 1).filter((m) => m.autor === 'voce').slice(-4);
};

export function ehRecusa(texto: string): boolean {
  const t = texto.trim();
  if (RECUSA.test(t)) return true;
  // "refaça o criativo 1", "de novo", "refaz": curto e sem ordem de ajuste.
  return t.split(/\s+/).length <= 6 && REFAZ_CURTO.test(t) && !/\b(maior|menor|cor|fonte|t[ií]tulo|texto|logo|cta|story|formato|propor|imagem|foto)/i.test(t);
}

/** O que estava errado: o que vem depois de "diferente desta:", "porque", ou da última recusa da conversa. */
export function motivoRecusa(texto: string, msgs: Mensagem[]): string {
  const doTexto = (x: string) =>
    (x.match(/diferente desta[:.]?\s*(.+)$/i)?.[1]
      ?? x.match(/\b(?:porque|pq|motivo[:]?|t[aá]|ficou|est[aá])\s+(.+)$/i)?.[1]
      ?? x.match(/recusei[^:]*:\s*(.+)$/i)?.[1]
      ?? '').trim().replace(/[.!]+$/, '');
  const aqui = doTexto(texto);
  if (aqui) return aqui;
  for (const m of recentesVoce(msgs).reverse()) {
    if (!RECUSA.test(m.texto)) continue;
    const x = doTexto(m.texto);
    if (x) return x;
  }
  return '';
}
