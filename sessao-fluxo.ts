// Regras puras do piloto local. O relatório de um agente não verifica um arquivo nem aprova a peça.
import { createHash } from 'node:crypto';

export const chaveEscopo = (marcaId: string, threadId: string) =>
  createHash('sha256').update(JSON.stringify([marcaId, threadId])).digest('hex');
export type PedidoFluxo = { texto: string; documentos: { nome: string; texto: string }[] };
export type BriefingFluxo = { revisao: number; pedidos: PedidoFluxo[] };
export class PausaFluxo extends Error {}

export function comporBriefing(anterior: BriefingFluxo | undefined, texto: string, docs: unknown, historico: unknown): BriefingFluxo {
  // O histórico do app pode ser uma recuperação parcial. Nunca substitui o original já persistido.
  const pedido: PedidoFluxo = { texto, documentos: [] };
  if (docs !== undefined && !Array.isArray(docs)) throw new PausaFluxo('Lista de documentos inválida.');
  for (const d of Array.isArray(docs) ? docs : []) {
    if (!d || typeof d.nome !== 'string' || typeof d.texto !== 'string' || !d.texto.trim()) {
      throw new PausaFluxo('Anexo sem texto extraído. Reenvie o documento legível antes de delegar.');
    }
    pedido.documentos.push({ nome: d.nome, texto: d.texto });
  }
  const pedidos: PedidoFluxo[] = anterior ? [...anterior.pedidos] :
    (Array.isArray(historico) ? historico : []).filter(m => m?.autor === 'voce' && typeof m.texto === 'string' && m.texto.trim())
      .map(m => ({ texto: m.texto, documentos: [] }));
  if (!anterior && pedidos.at(-1)?.texto === texto) pedidos.pop();
  if (JSON.stringify(pedidos.at(-1)) !== JSON.stringify(pedido)) pedidos.push(pedido);
  const envelope = { revisao: pedidos.length, pedidos };
  if (Buffer.byteLength(JSON.stringify(envelope), 'utf8') > 96 * 1024)
    throw new PausaFluxo('O briefing integral excede 96 KiB. Divida a campanha em outra conversa. Nenhuma parte foi cortada ou enviada.');
  return envelope;
}

export type EtapaFluxo = { id: string; dependeDe: string[] };
export function validarGrafo(tarefas: EtapaFluxo[]) {
  const ids = new Set(tarefas.map(t => t.id));
  if (!tarefas.length || tarefas.length > 6 || ids.size !== tarefas.length || tarefas.some(t => !/^[a-z0-9_-]{1,48}$/i.test(t.id)))
    throw new PausaFluxo('Equipe inválida: declare de 1 a 6 tarefas com IDs únicos.');
  const concluidas = new Set<string>();
  while (concluidas.size < ids.size) {
    const livres = tarefas.filter(t => !concluidas.has(t.id) && t.dependeDe.every(d => concluidas.has(d)));
    if (!livres.length) throw new PausaFluxo('Plano bloqueado: dependência ausente, de si mesma ou circular. Ajuste os IDs antes de executar.');
    livres.forEach(t => concluidas.add(t.id));
  }
}

export type ResultadoFluxo = { estado: 'revisao' | 'falhou' | 'bloqueado' | 'cancelado'; texto: string };
export async function executarGrafo<T extends EtapaFluxo>(tarefas: T[], signal: AbortSignal,
  rodar: (t: T, insumos: { id: string; relatorio: string }[]) => Promise<string>,
  atualizar: (t: T, r: ResultadoFluxo) => void) {
  validarGrafo(tarefas);
  const resultados = new Map<string, ResultadoFluxo>();
  const fechar = (t: T, r: ResultadoFluxo) => { resultados.set(t.id, r); atualizar(t, r); };
  while (resultados.size < tarefas.length) {
    const lote = tarefas.filter(t => !resultados.has(t.id) && t.dependeDe.every(d => resultados.has(d))).slice(0, 3);
    await Promise.all(lote.map(async t => {
      let r: ResultadoFluxo;
      const falha = t.dependeDe.find(d => resultados.get(d)!.estado !== 'revisao');
      if (signal.aborted) r = { estado: 'cancelado', texto: 'Cancelamento solicitado; nenhuma nova etapa iniciada.' };
      else if (falha) r = { estado: 'bloqueado', texto: 'Dependência não entregue: ' + falha };
      else try {
        const texto = await rodar(t, t.dependeDe.map(id => ({ id, relatorio: resultados.get(id)!.texto })));
        signal.throwIfAborted();
        if (!texto.trim()) throw new PausaFluxo('Sem relatório final. Confira as ações antes de repetir.');
        r = { estado: 'revisao', texto };
      } catch (e) {
        r = signal.aborted ? { estado: 'cancelado', texto: 'Execução interrompida. Confira as ações já iniciadas.' } :
          { estado: 'falhou', texto: e instanceof Error ? e.message : 'Falha ao executar a etapa.' };
      }
      fechar(t, r);
    }));
  }
  return resultados;
}

// Parsers de streaming podem retornar texto parcial quando a conexão termina antes do marcador.
export function conferirFimAPI(r: { stopReason?: string; toolCalls: unknown[] }) {
  const motivos = r.toolCalls.length ? ['tool_use','tool_calls','stop','end_turn'] : ['end_turn','stop','stop_sequence'];
  if (!motivos.includes(String(r.stopReason || '').toLowerCase()))
    throw new PausaFluxo('Resposta interrompida ou sem confirmação final do provedor. Confira as ações já iniciadas antes de reenviar.');
}

export function lerRelatorioFinal(texto: string) {
  let j: any;
  try { j = JSON.parse(texto.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1')); } catch { /* precisa de revisão */ }
  if (j?.estado !== 'entregue_para_revisao' || typeof j.relatorio !== 'string' || !j.relatorio.trim())
    throw new PausaFluxo(j?.estado === 'pendente' && typeof j.relatorio === 'string'
      ? 'Etapa pendente: ' + j.relatorio : 'Sem relatório final verificável. Confira a execução; não repita automaticamente.');
  return j.relatorio;
}

export type ContratoArte = { png: number; psd: number };
export type ReciboArte = { sha256: string; pngUrl: string; psdUrl?: string; largura: number; altura: number };

export function contratoArte(entrega: string, valor: unknown): ContratoArte {
  const pedePng = /\bpngs?\b/i.test(entrega);
  const pedePsd = /\bpsds?\b/i.test(entrega);
  if (valor === undefined && !pedePng && !pedePsd) return {png:0, psd:0}; // compatibilidade: etapas sem arquivo de arte
  const v=valor as ContratoArte | undefined;
  if (!v || !Number.isInteger(v.png) || !Number.isInteger(v.psd) || v.png<0 || v.png>48 || v.psd<0 || v.psd>v.png ||
      (pedePng && !v.png) || (pedePsd && !v.psd))
    throw new PausaFluxo('Plano de arte incompleto: declare quantos PNG e PSD finais a etapa realmente deve publicar. Não liste formatos de referência como entregas.');
  return {png:v.png, psd:v.psd};
}

/** Os recibos vêm da ferramenta local desta etapa, nunca da conversa do modelo ou de outro membro. */
export function concluirComRecibos(texto: string, contrato: ContratoArte, recibos: ReciboArte[]) {
  const relatorio=lerRelatorioFinal(texto);
  const pngs=new Set(recibos.map(r=>r.sha256)), pares=new Set(recibos.filter(r=>r.psdUrl).map(r=>r.sha256));
  if (pngs.size<contrato.png || pares.size<contrato.psd)
    throw new PausaFluxo('Arte incompleta: '+pngs.size+'/'+contrato.png+' prévia(s) PNG distinta(s), '+pares.size+'/'+contrato.psd+' com PSD. Confira os arquivos antes de repetir a etapa.');
  if (!recibos.length) return relatorio;
  return relatorio+'\n\nRecibos locais da etapa (revisão visual pendente):\n'+recibos.map(({pngUrl,psdUrl,largura,altura})=>
    pngUrl+' ('+largura+'×'+altura+')'+(psdUrl?' | PSD com cabeçalho conferido, camadas não verificadas: '+psdUrl:'')).join('\n');
}
