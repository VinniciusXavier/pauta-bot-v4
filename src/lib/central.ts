import type { Equipe, Estado, MembroEquipe, Peca, Thread } from '../types';
import { retornoDaVersao } from './revisaoPeca';

export type Faixa = 'atencao' | 'rodando' | 'pronto';
export type Atividade = { marcaId: string; tid?: string; etapa?: string; equipes?: Equipe[] };
export interface LinhaCentral {
  id: string; faixa: Faixa; titulo: string; etapa: string; proximo: string;
  bloqueio?: string; tid?: string; pecaId?: string; versao?: number; origem: string;
}
export const estadosEquipe = {
  fila:'Na fila', trabalhando:'Em execução', revisao:'Relatório em revisão',
  bloqueado:'Dependência bloqueada', cancelado:'Cancelado', falhou:'Falha na execução',
  pronto:'Finalizado pelo agente',
} satisfies Record<MembroEquipe['estado'], string>;

function problemas(eq: Equipe, t: Thread, aoVivo: boolean): LinhaCentral[] {
  return eq.membros.flatMap((m) => {
    const parou = !aoVivo && (m.estado === 'fila' || m.estado === 'trabalhando');
    if (!parou && !['revisao','bloqueado','falhou','cancelado'].includes(m.estado)) return [];
    const inspecao = m.estado === 'revisao';
    return [{ id: 'eq:'+t.id+':'+eq.id+':'+m.id, faixa:'atencao', titulo:m.titulo || eq.objetivo || t.titulo,
      etapa:parou ? 'Execução sem confirmação' : estadosEquipe[m.estado],
      bloqueio: inspecao ? undefined : m.passo || (parou ? 'Não há execução ao vivo para este registro.' : undefined),
      proximo: inspecao ? 'Conferir o relatório na conversa.' : 'Ver a ocorrência antes de retomar.',
      origem:t.titulo, tid:t.id } satisfies LinhaCentral];
  });
}

/** Lê somente fatos vinculados ao cliente. Não transforma timers, rascunhos ou relatórios em entregas. */
export function lerCentral(s: Pick<Estado, 'threads'|'pecas'|'portal'>, marcaId: string, atividade?: Atividade | null) {
  const linhas:LinhaCentral[]=[];
  const threads=s.threads.filter(t=>t.marcaId===marcaId);
  const porId=new Map(threads.map(t=>[t.id,t]));
  const vivo=atividade?.marcaId===marcaId ? atividade : null;
  if (vivo) {
    const t=vivo.tid ? porId.get(vivo.tid) : undefined;
    linhas.push({id:'exec:'+marcaId,faixa:'rodando',titulo:t?.titulo || 'Execução em andamento',
      etapa:vivo.etapa || 'Solicitação em execução',proximo:'Aguardar o retorno do agente.',origem:'Nesta sessão',tid:t?.id});
  }
  for(const t of threads) {
    const atual=vivo?.tid===t.id;
    // Equipes de mensagens antigas não devem reabrir um bloqueio já respondido.
    const ultima=t.mensagens[t.mensagens.length-1];
    const equipes=atual ? vivo?.equipes : ultima?.autor==='bot' ? ultima.equipes : [];
    for(const eq of equipes || []) linhas.push(...problemas(eq,t,atual));
    if (!atual && ultima?.autor==='bot' && (ultima.pergunta || ultima.formulario && !ultima.formulario.respondido || ultima.escolhaPasta && !ultima.escolhaPasta.escolhida)) {
      linhas.push({id:'pergunta:'+t.id,faixa:'atencao',titulo:t.titulo,etapa:'Aguardando resposta',
        bloqueio:ultima.pergunta?.texto || ultima.formulario?.titulo || ultima.escolhaPasta?.motivo,
        proximo:'Responder na conversa.',origem:'Conversa',tid:t.id});
    }
  }
  for(const p of s.pecas.filter(p=>p.marcaId===marcaId)) {
    const v=p.versoes.find(v=>v.n===p.ativa);
    // A revisão não pode abrir uma conversa de outro cliente, nem uma referência órfã.
    const tid=porId.has(p.threadId) ? p.threadId : undefined;
    const base={id:'peca:'+p.id,titulo:p.titulo,tid,pecaId:p.id,versao:p.ativa,origem:tid ? porId.get(tid)!.titulo : 'Sem conversa vinculada'};
    if (!v || !tid) {linhas.push({...base,faixa:'atencao',etapa:'Vínculo incompleto',bloqueio:!v?'A versão atual não está no histórico.':'Conversa original indisponível neste cliente.',proximo:'Conferir o cadastro da peça.'});continue;}
    const r=retornoDaVersao(p,s.portal || []);
    if(p.status==='esperando') linhas.push({...base,faixa:'atencao',etapa:r?.tipo==='ajuste'?'Ajuste solicitado':'Revisão da equipe',
      bloqueio:r?.tipo==='ajuste'?r.texto:undefined,proximo:r?.tipo==='ajuste'?'Conferir o pedido e preparar a revisão.':'Abrir a versão e conferir a peça.'});
    if(p.status==='aprovada') linhas.push({...base,faixa:'pronto',etapa:r?.tipo==='aprovou'?'Aceite registrado':'Versão aprovada pela equipe',
      proximo:'Consultar a versão aprovada. Publicação é uma ação separada.'});
  }
  return linhas;
}

export function dadosCampanha(t: Thread, pecas:Peca[], retornos:Estado['portal']) {
  const primeiro=t.mensagens.find(m=>m.autor==='voce');
  const entregas=pecas.filter(p=>p.threadId===t.id && p.marcaId===t.marcaId);
  const ids=new Set(entregas.map(p=>p.id));
  return {primeiro, entregas, pedidos:t.mensagens.filter(m=>m.autor==='voce'&&m!==primeiro),
    anexos:t.mensagens.flatMap(m=>m.anexos || []),
    retornos:(retornos || []).filter(r=>ids.has(r.pecaId))};
}
