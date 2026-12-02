import type { BotId, Marca } from '../types';
import { DA_AGENCIA } from './edicao';

export interface TarefaOrg {
  id: string;
  titulo: string;
  cliente: string;
  projeto?: string;
  tipo?: string;
  fase?: string;
  prazo?: string;
  prioridade?: number;
  solicitante?: string;
  descricao: string;
  comentarios: { autor: string; data: string; texto: string; anexos?: { nome: string; url: string }[] }[];
  anexos: { nome: string; url: string }[];
}

export interface Organizador {
  id: string;
  nome: string;
  papel: string;
  pronto: boolean;
}

export const ORGANIZADORES: Organizador[] = [
  { id: 'ekyte', nome: 'Kite (eKyte)', papel: `O organizador ${DA_AGENCIA}. Puxa suas tarefas, briefing, comentários e anexos.`, pronto: true },
  { id: 'clickup', nome: 'ClickUp', papel: 'Tarefas e listas', pronto: false },
  { id: 'trello', nome: 'Trello', papel: 'Quadros e cartões', pronto: false },
  { id: 'asana', nome: 'Asana', papel: 'Projetos e tarefas', pronto: false },
  { id: 'notion', nome: 'Notion', papel: 'Bancos de tarefas', pronto: false },
  { id: 'monday', nome: 'Monday', papel: 'Boards e itens', pronto: false },
  { id: 'linear', nome: 'Linear', papel: 'Issues e projetos', pronto: false },
];

const norm = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const tem = (t: string, ...p: string[]) => p.some((x) => t.includes(x));

/** Qual agente cuida da tarefa, e por quê. */
export function agenteDaTarefa(t: TarefaOrg): { bot: BotId; acao: string } {
  // Título e tipo decidem; a descrição (POP padrão da V4, longa) só desempata.
  const cab = norm(` ${t.titulo} ${t.tipo} `);
  const r = classificar(cab);
  return r.bot !== 'coordenacao' ? r : classificar(norm(` ${t.descricao.slice(0, 400)} `));
}

function classificar(txt: string): { bot: BotId; acao: string } {
  if (tem(txt, 'video', 'reels', 'reel', 'motion', 'animac', 'tiktok', 'roteiro')) return { bot: 'motion', acao: 'o vídeo' };
  if (tem(txt, 'criativo', 'post', 'carrossel', 'story', 'arte', 'anuncio', 'banner', 'social')) return { bot: 'design', acao: 'o criativo' };
  if (tem(txt, 'landing', ' lp', 'lp ', 'site', 'pagina', 'layout', 'cupo', 'checkout', 'carrinho', 'elementor', 'greatpages', 'wordpress', 'trackeamento', 'traqueamento')) return { bot: 'web', acao: 'a entrega de site' };
  return { bot: 'coordenacao', acao: 'a organização' };
}

/** Casa o cliente (workspace do eKyte) com o cadastro de marcas. */
export function marcaDaTarefa(t: TarefaOrg, marcas: Marca[]): Marca | undefined {
  const c = norm(t.cliente).replace(/[^a-z0-9 ]/g, ' ').trim();
  if (!c) return undefined;
  return (
    marcas.find((m) => norm(m.nome) === c) ??
    marcas.find((m) => norm(m.nome).includes(c) || c.includes(norm(m.nome))) ??
    marcas.find((m) => { const p = norm(m.nome).split(/\s+/)[0]; return p.length > 3 && c.split(/\s+/).includes(p); })
  );
}

/** Briefing completo que vai na primeira mensagem da conversa. */
export function briefingDaTarefa(t: TarefaOrg): string {
  const l = [`Tarefa do Kite #${t.id}: ${t.titulo}`, `Cliente: ${t.cliente}${t.projeto ? ` · Projeto: ${t.projeto}` : ''}`, `Fase: ${t.fase ?? '-'} · Prazo: ${t.prazo ?? '-'}${t.solicitante ? ` · Pedido por ${t.solicitante}` : ''}`];
  if (t.descricao) l.push('', 'Descrição:', t.descricao);
  if (t.comentarios.length) {
    l.push('', 'Comentários (do mais antigo ao mais novo):');
    [...t.comentarios].sort((a, b) => a.data.localeCompare(b.data)).forEach((c) => l.push(`- ${c.data} ${c.autor}: ${c.texto}${c.anexos?.length ? ` [anexos: ${c.anexos.map((a) => a.nome).join(', ')}]` : ''}`));
  }
  if (t.anexos.length) l.push('', `Anexos: ${t.anexos.map((a) => a.nome).join(', ')}`);
  return l.join('\n');
}

/** Ordem sugerida pela Coordenação: prioridade alta e prazo mais perto primeiro. */
export function priorizar(ts: TarefaOrg[]): TarefaOrg[] {
  return [...ts].sort((a, b) => (b.prioridade ?? 0) - (a.prioridade ?? 0) || (a.prazo ?? '9').localeCompare(b.prazo ?? '9'));
}

export const api = {
  status: () => fetch('/api/organizadores/status').then((r) => r.json()),
  conectar: (b: unknown) => fetch('/api/organizadores/conectar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json()),
  desconectar: (id: string) => fetch('/api/organizadores/desconectar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }).then((r) => r.json()),
  tarefas: (): Promise<{ tarefas?: TarefaOrg[]; fonte?: string; erro?: string }> => fetch('/api/organizadores/tarefas?id=ekyte').then((r) => r.json()),
};
