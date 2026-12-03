/**
 * Organizadores de tarefas (eKyte primeiro). Só este servidor local fala com o organizador;
 * o token fica em ~/.bot-design/organizadores.json, fora do repositório e do bundle.
 *
 * - GET  /api/organizadores/status            → { ekyte: { conectado, rota, usuario?, filtro, sincronizado? } }
 * - POST /api/organizadores/conectar          { id, url?, token?, filtro? } → status
 * - POST /api/organizadores/desconectar       { id }
 * - GET  /api/organizadores/tarefas?id=ekyte  → { tarefas, fonte }   (só leitura)
 * - POST /api/organizadores/agir              { id, tarefaId, acao: 'comentar', texto }  (só depois do "aprovar")
 *
 * Rotas do eKyte, nesta ordem:
 *  1. MCP do eKyte por HTTP (URL + token salvos aqui). Lê tarefas, detalhe e comentários; escreve comentário.
 *  2. Snapshot ~/.bot-design/organizadores/ekyte-snapshot.json, gravado pelo Claude Code com o conector
 *     do eKyte (peça "sincroniza o eKyte do Bot Design"). Só leitura.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PASTA_LEGADO } from './runtime-config';
import type { Plugin } from 'vite';
import { confirmarConexao } from './verificacao-conexao';

const DIR = PASTA_LEGADO;
const CONFIG = path.join(DIR, 'organizadores.json');
const SNAPSHOT = path.join(DIR, 'organizadores', 'ekyte-snapshot.json');

type Filtro = { modo: 'minhas' | 'projeto'; projetoId?: string };
type ConfOrg = { url?: string; token?: string; filtro?: Filtro; usuarioId?: string; usuario?: string };
type Config = Record<string, ConfOrg>;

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
  link?: string;
}

function json(res: any, code: number, body: unknown) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}
function corpo(req: any): Promise<any> {
  return new Promise((ok) => {
    let s = '';
    req.on('data', (c: Buffer) => (s += c));
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { ok({}); } });
  });
}
const lerConfig = (): Config => { try { return JSON.parse(fs.readFileSync(CONFIG, 'utf8')); } catch { return {}; } };
const salvarConfig = (c: Config) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(CONFIG, JSON.stringify(c, null, 2), { mode: 0o600 }); };
const lerSnapshot = (): any => { try { return JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8')); } catch { return null; } };
const semHtml = (h = '') => h.replace(/<br\s*\/?>|<\/(div|p|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/[﻿]/g, '').replace(/\n{3,}/g, '\n\n').trim();

/* ---------- MCP do eKyte por HTTP (streamable) ---------- */

async function mcp(c: ConfOrg, tool: string, args: Record<string, unknown>): Promise<any> {
  const h: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
  if (c.token) h.Authorization = `Bearer ${c.token}`;
  const post = async (body: unknown, sess?: string) => {
    const r = await fetch(c.url!, { method: 'POST', headers: sess ? { ...h, 'Mcp-Session-Id': sess } : h, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`eKyte respondeu ${r.status}`);
    const txt = await r.text();
    const linha = txt.includes('data:') ? txt.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5)).pop()! : txt;
    return { j: linha ? JSON.parse(linha) : {}, sess: r.headers.get('mcp-session-id') ?? sess };
  };
  // O MCP do eKyte não guarda sessão (sem Mcp-Session-Id) e segura notificações sem id: só o initialize basta.
  const ini = await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'bot-design', version: '1' } } });
  const { j } = await post({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: tool, arguments: args } }, ini.sess);
  if (j.error || !j.result || j.result.isError) throw new Error(j.error?.message ?? 'O eKyte não confirmou o acesso.');
  const t = j.result?.content?.find((x: any) => x.type === 'text')?.text ?? '{}';
  try { return JSON.parse(t); } catch { return t; }
}

async function tarefasPorMcp(c: ConfOrg): Promise<TarefaOrg[]> {
  if (!c.usuarioId) {
    const u = await mcp(c, 'get_current_user', {});
    c.usuarioId = u.id;
    c.usuario = u.userName;
  }
  const filtro = c.filtro?.modo === 'projeto' && c.filtro.projetoId ? { ctcTaskProjectId: c.filtro.projetoId } : { executorId: c.usuarioId };
  const bruto = await mcp(c, 'list_tasks', { limit: 50, situation: '10', order: 50, ...filtro });
  const lista: any[] = Array.isArray(bruto) ? bruto : bruto.items ?? [];
  const out: TarefaOrg[] = [];
  const out2 = await Promise.all(lista.slice(0, 25).map(async (t: any) => {
    const [d, cs] = await Promise.all([mcp(c, 'get_detailed_task', { taskId: t.id }).catch(() => t), mcp(c, 'list_task_comments', { taskId: t.id }).catch(() => ({ items: [] }))]);
    return {
      id: String(t.id),
      titulo: t.title,
      cliente: t.workspace?.name ?? '',
      projeto: t.ctcTaskProject?.name,
      tipo: t.ctcTaskType?.name,
      fase: t.phase?.name,
      prazo: t.currentDueDate?.slice(0, 10),
      prioridade: t.priority,
      solicitante: t.createBy?.userName,
      descricao: semHtml(d.description),
      comentarios: (Array.isArray(cs) ? cs : cs.items ?? []).map((m: any) => ({ autor: m.responsible?.userName ?? '?', data: String(m.creation).slice(0, 10), texto: semHtml(m.description), anexos: (m.artifacts ?? []).map((a: any) => ({ nome: a.name, url: `https://api.ekyte.com/api/companies/${a.companyId ?? ''}/workspaces/${a.workspaceId}/artifacts/${a.id}/thumb` })) })),
      anexos: (d.artifacts ?? []).map((a: any) => ({ nome: a.name, url: '' })),
    } as TarefaOrg;
  }));
  out.push(...out2);
  return out;
}

async function verificarEkyte(c: ConfOrg) {
  const u = await mcp(c, 'get_current_user', {});
  if (!u?.id) return false;
  const filtro = c.filtro?.modo === 'projeto' && c.filtro.projetoId
    ? { ctcTaskProjectId: c.filtro.projetoId }
    : { executorId: u.id };
  const tarefas = await mcp(c, 'list_tasks', { limit: 1, situation: '10', order: 50, ...filtro });
  return Array.isArray(tarefas) || Array.isArray(tarefas?.items);
}

async function status() {
  const c = lerConfig().ekyte;
  const snap = lerSnapshot();
  const conectado = !!c?.url && await confirmarConexao('ekyte', [c.url, c.token, c.filtro], () => verificarEkyte(c), 60_000);
  return {
    ekyte: {
      conectado,
      rota: c?.url ? 'mcp' : c && snap ? 'snapshot' : null,
      token: c?.token ? '••••' + c.token.slice(-4) : undefined,
      url: c?.url,
      usuario: c?.usuario ?? snap?.usuario?.nome,
      empresa: snap?.usuario?.empresa,
      filtro: c?.filtro ?? { modo: 'minhas' },
      sincronizado: snap?.sincronizado,
      snapshot: !!c && !!snap,
    },
  };
}

export function organizadoresIA(): Plugin {
  return {
    name: 'organizadores-ia',
    configureServer(server) {
      server.middlewares.use('/api/organizadores/status', async (_req, res) => json(res, 200, await status()));

      server.middlewares.use('/api/organizadores/conectar', async (req, res) => {
        const b = await corpo(req);
        if (b.id !== 'ekyte') return json(res, 400, { erro: 'Por enquanto só o eKyte conecta.' });
        const cfg = lerConfig();
        const atual = cfg.ekyte ?? {};
        const novo: ConfOrg = { ...atual, filtro: b.filtro ?? atual.filtro ?? { modo: 'minhas' } };
        if (b.url) { novo.url = String(b.url).trim(); novo.usuarioId = undefined; }
        if (b.token) novo.token = String(b.token).trim();
        if (!novo.url && !lerSnapshot()) return json(res, 400, { erro: 'Informe a URL do MCP do eKyte, ou sincronize pelo Claude Code.' });
        if (novo.url) {
          const ok = await confirmarConexao('ekyte', [novo.url, novo.token, novo.filtro], () => verificarEkyte(novo), 60_000);
          if (!ok) return json(res, 400, { erro: 'O eKyte não confirmou o acesso às tarefas. Confira a URL, o token e as permissões.' });
        }
        cfg.ekyte = novo;
        salvarConfig(cfg);
        json(res, 200, await status());
      });

      server.middlewares.use('/api/organizadores/desconectar', async (req, res) => {
        const b = await corpo(req);
        const cfg = lerConfig();
        delete cfg[b.id];
        salvarConfig(cfg);
        json(res, 200, await status());
      });

      server.middlewares.use('/api/organizadores/tarefas', async (_req, res) => {
        const c = lerConfig().ekyte;
        if (!c) return json(res, 400, { erro: 'eKyte não conectado.' });
        if (c.url) {
          try { return json(res, 200, { tarefas: await tarefasPorMcp(c), fonte: 'MCP do eKyte' }); } catch (e: any) { if (!lerSnapshot()) return json(res, 502, { erro: e.message }); }
        }
        const s = lerSnapshot();
        if (!s) return json(res, 400, { erro: 'Sem rota: salve a URL do MCP ou sincronize pelo Claude Code.' });
        let tarefas: TarefaOrg[] = s.tarefas ?? [];
        if (c.filtro?.modo === 'projeto' && c.filtro.projetoId) tarefas = tarefas.filter((t) => t.projeto === c.filtro!.projetoId);
        json(res, 200, { tarefas, fonte: `${s.fonte} · ${String(s.sincronizado).slice(0, 16).replace('T', ' ')}` });
      });

      server.middlewares.use('/api/organizadores/agir', async (req, res) => {
        const b = await corpo(req);
        const c = lerConfig().ekyte;
        if (!b.aprovado) return json(res, 400, { erro: 'Ação sem aprovação.' });
        if (!c?.url) return json(res, 400, { erro: 'Escrever no eKyte precisa da URL do MCP com token (a rota do snapshot é só leitura).' });
        if (b.acao !== 'comentar' || !b.texto) return json(res, 400, { erro: 'Ação não suportada.' });
        try { await mcp(c, 'create_task_comment', { taskId: Number(b.tarefaId), description: `<div>${String(b.texto).replace(/</g, '&lt;')}</div>` }); json(res, 200, { ok: true }); } catch (e: any) { json(res, 502, { erro: e.message }); }
      });
    },
  };
}
