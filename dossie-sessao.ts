/**
 * Dossiê único da conversa/tarefa por cliente e thread.
 * Elimina o "telefone sem fio" entre etapas (conversa → criação → crítica de ideia → montagem → crítico de arte):
 * todos os agentes passam a enxergar o que já foi pedido, decidido, recusado e aprovado desde o início.
 */
import fs from 'node:fs';
import path from 'node:path';
import { escreverMapa, garantirCofre } from './cerebro-plugin';
import { PASTA_CEREBRO } from './runtime-config';
import { randomUUID } from 'node:crypto';
import { chaveEscopo, comporBriefing, type BriefingFluxo } from './sessao-fluxo';

export interface MensagemDossie {
  autor: 'voce' | 'bot';
  botId?: string;
  texto: string;
  hora?: string;
}

export interface EventoDossie {
  em: string;
  etapa: string;
  resumo: string;
}

export interface DossieSessao {
  id: string;
  marcaId: string;
  botId: string;
  criadoEm: string;
  atualizadoEm: string;
  mensagens: MensagemDossie[];
  eventos: EventoDossie[];
  pecaAtual?: Record<string, unknown>;
  briefingResumo?: string;
  briefingFluxo?: BriefingFluxo;
}

const slug = (s: string) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64) || 'padrao';

function arquivoDossie(marcaId: string, threadId: string): string {
  // Não reutilizar slug: nomes acentuados, homônimos e IDs longos podiam colidir.
  return path.join(PASTA_CEREBRO, 'sessoes-v2', chaveEscopo(marcaId || 'livre', threadId || 'padrao') + '.json');
}

export function carregarDossie(marcaId: string, threadId: string, botId = 'coordenacao'): DossieSessao {
  const arq = arquivoDossie(marcaId, threadId);
  const legado = path.join(PASTA_CEREBRO, slug(marcaId || 'livre'), 'sessoes', slug(threadId || 'padrao') + '.json');
  const caminho = fs.existsSync(arq) ? arq : legado;
  if (fs.existsSync(caminho)) {
    let j: DossieSessao;
    try { j = JSON.parse(fs.readFileSync(caminho, 'utf8')); }
    catch { throw new Error('Dossiê ilegível. A versão existente foi preservada.'); }
    if (j?.id === (threadId || 'padrao') && j?.marcaId === (marcaId || 'livre')) {
      if (!Array.isArray(j.mensagens) || !Array.isArray(j.eventos)) throw new Error('Dossiê inválido. A versão existente foi preservada.');
      return j;
    }
    if (caminho === arq) throw new Error('O dossiê não pertence a esta conversa. Não foi alterado.');
  }
  const agora = new Date().toISOString();
  return {
    id: threadId || 'padrao',
    marcaId: marcaId || 'livre',
    botId,
    criadoEm: agora,
    atualizadoEm: agora,
    mensagens: [],
    eventos: [],
  };
}

function salvarDossie(d: DossieSessao) {
  d.atualizadoEm = new Date().toISOString();
  d.mensagens = d.mensagens.slice(-30);
  d.eventos = d.eventos.slice(-40);
  const arq = arquivoDossie(d.marcaId, d.id);
  fs.mkdirSync(path.dirname(arq), {recursive:true});
  const temp = arq + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(temp, JSON.stringify(d, null, 2), { mode: 0o600 });
    fs.renameSync(temp, arq);
  } finally { fs.rmSync(temp, { force: true }); }
}

export function fixarBriefingDoTurno(marcaId: string, threadId: string, botId: string, texto: string, docs: unknown, historico: unknown) {
  const d = carregarDossie(marcaId, threadId, botId);
  d.briefingFluxo = comporBriefing(d.briefingFluxo, texto, docs, historico);
  salvarDossie(d);
  return d.briefingFluxo;
}

export function registrarMensagemDossie(
  marcaId: string,
  threadId: string,
  botId: string,
  msg: MensagemDossie,
) {
  if (!threadId) return;
  const d = carregarDossie(marcaId, threadId, botId);
  d.botId = botId || d.botId;
  const texto = String(msg.texto ?? '').trim();
  if (!texto) return;
  const ultima = d.mensagens[d.mensagens.length - 1];
  if (ultima && ultima.autor === msg.autor && ultima.texto === texto) return;
  d.mensagens.push({ autor: msg.autor, botId: msg.botId, texto: texto.slice(0, 2500), hora: msg.hora });
  salvarDossie(d);
}

export function registrarEventoDossie(
  marcaId: string,
  threadId: string,
  etapa: string,
  resumo: string,
) {
  if (!threadId || !resumo.trim()) return;
  const d = carregarDossie(marcaId, threadId);
  d.eventos.push({
    em: new Date().toISOString().slice(11, 19),
    etapa,
    resumo: resumo.replace(/\s+/g, ' ').trim().slice(0, 800),
  });
  salvarDossie(d);
}

export function sincronizarHistoricoDossie(
  marcaId: string,
  threadId: string,
  botId: string,
  historico: Array<{ autor?: string; botId?: string; texto?: string; hora?: string }>,
  pecaAtual?: Record<string, unknown>,
  briefingResumo?: string,
) {
  if (!threadId) return;
  const d = carregarDossie(marcaId, threadId, botId);
  d.botId = botId || d.botId;
  if (Array.isArray(historico) && historico.length) {
    d.mensagens = historico
      .filter((m) => typeof m?.texto === 'string' && m.texto.trim())
      .slice(-30)
      .map((m) => ({
        autor: m.autor === 'voce' ? 'voce' : 'bot',
        botId: m.botId,
        texto: String(m.texto).trim().slice(0, 2500),
        hora: m.hora,
      }));
  }
  if (pecaAtual) d.pecaAtual = pecaAtual;
  if (briefingResumo) d.briefingResumo = briefingResumo.slice(0, 2000);
  salvarDossie(d);
}

export function formatarDossieParaPrompt(marcaId: string, threadId?: string, maxChars = 4500): string {
  if (!threadId) return '';
  const d = carregarDossie(marcaId, threadId);
  const blocos: string[] = [];

  if (d.briefingResumo) {
    blocos.push(`Briefing ativo na conversa: ${d.briefingResumo}`);
  }
  if (d.mensagens.length) {
    const msgs = d.mensagens.slice(-12).map((m) => {
      const quem = m.autor === 'voce' ? 'Usuário' : `Agente(${m.botId || d.botId})`;
      return `- ${quem}: ${m.texto.replace(/\s+/g, ' ').slice(0, 320)}`;
    });
    blocos.push(`Mensagens da conversa:\n${msgs.join('\n')}`);
  }
  if (d.eventos.length) {
    const evs = d.eventos.slice(-12).map((e) => `- [${e.em} · ${e.etapa}] ${e.resumo}`);
    blocos.push(`Decisões e etapas já executadas:\n${evs.join('\n')}`);
  }

  if (!blocos.length) return '';
  const txt = `HISTÓRICO E DECISÕES DESTA CONVERSA (DO COMEÇO AO FIM — não repita erros nem perguntas já respondidas):\n${blocos.join('\n\n')}`;
  return txt.slice(0, maxChars);
}

export function registrarAprendizadoNoCerebro(marca: any, regra: string, origem = 'chat'): boolean {
  const texto = String(regra ?? '').replace(/\s+/g, ' ').trim();
  if (!marca?.id || marca.id === 'livre' || !texto) return false;
  const dir = garantirCofre(marca);
  const arq = path.join(dir, 'aprendizados.md');
  const atual = fs.existsSync(arq) ? fs.readFileSync(arq, 'utf8') : '';
  if (atual.toLowerCase().includes(texto.toLowerCase().slice(0, 40))) return false;
  const data = new Date().toISOString().slice(0, 10);
  const linha = `- ${data} (${origem}): ${texto}\n`;
  const limpo = atual.replace(/\n-\s*\(vazio\)\s*$/m, '\n');
  fs.writeFileSync(arq, `${limpo.trimEnd()}\n${linha}`);
  escreverMapa(dir);
  return true;
}
