import type { Marca } from '../types';

/** Check-in, transcrição, ata, call ou kick-off. */
export const REUNIAO = /check-?in|transcri|reuni[aã]o|\bcall\b|\bata\b|kick-?off|alinhamento/i;

/** Data da reunião citada no texto (dd/mm/aaaa ou dd/mm), senão hoje. */
function dataDe(t: string): string {
  const m = t.match(/\b(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?\b/);
  const hoje = new Date();
  if (!m) return hoje.toISOString().slice(0, 10);
  const ano = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : String(hoje.getFullYear());
  return `${ano}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}

/** Grava no cofre do cliente (checkins/ ou transcricoes/). Devolve o rótulo do que foi salvo. */
export async function guardarReuniao(marca: Marca, nome: string, conteudo: string, pedido: string): Promise<string> {
  const pasta = /transcri/i.test(pedido + nome) ? 'transcricoes' : 'checkins';
  const data = dataDe(pedido + ' ' + nome + ' ' + conteudo.slice(0, 400));
  const titulo = nome.replace(/\.[a-z0-9]+$/i, '');
  try {
    const r = await fetch('/api/cerebro/nota', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ marca, pasta, titulo, data, fonte: nome, texto: `**Pedido do usuário:** ${pedido}\n\n${conteudo}` }),
    });
    const d = await r.json();
    return d.arquivo ? `${pasta}/${data} · ${titulo}` : `${titulo}: não salvei (${d.erro})`;
  } catch {
    return `${titulo}: o servidor local não respondeu`;
  }
}
