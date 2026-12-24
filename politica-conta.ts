import { createHash, randomUUID } from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { CATALOGO, credencialLocal, type Conta } from './contas-plugin';
import { modeloDaContaAPI } from './motor-api';

// Consulta local sem inferência. É uma confirmação de rota, NÃO uma cotação de preço
// nem uma autorização de acesso ao app. O servidor continua a exigir isolamento local.
const validadeMs = 5 * 60_000;
const maxPendentes = 256;
const pendentes = new Map<string, { ate: number; bot: string; thread: string; marcas: Map<string, string> }>();
const porUso = (c: Conta) => CATALOGO[c.provedor]?.via === 'chave';
function marca(c: Conta) {
  return createHash('sha256').update(JSON.stringify([
    c.id, c.provedor, c.modelo, c.modeloChat, c.apelido, c.pasta, c.chave, c.bots, c.ativa,
  ])).digest('hex');
}
export function opcoesDoTurno(contas: Conta[], bot: string, thread: string, agora = Date.now()) {
  if (!thread || !bot) throw new Error('Identifique a conversa e o agente.');
  contas = contas.filter(c => c.ativa && (!c.bots?.length || c.bots.includes(bot)));
  const primeira = contas[0];
  if (!primeira) throw new Error('Conecte uma conta em Conexões → IAs.');
  const limite = Date.parse(primeira.ultimoLimite ?? '');
  const limiteRecente = limite > (Date.parse(primeira.ultimoUso ?? '') || 0)
    && agora - limite >= 0 && agora - limite < 60 * 60_000;
  // A primeira opção permanece a prioritária. Não há rodízio de assinaturas.
  const elegiveis = [primeira, ...contas.slice(1).filter(c => porUso(c) && credencialLocal(c))];
  const opcoes = elegiveis.map(c => ({
    id: c.id, apelido: c.apelido, provedor: CATALOGO[c.provedor].nome,
    api: porUso(c), modelo: porUso(c) ? modeloDaContaAPI(c) : c.provedor === 'claude' || c.provedor === 'antigravity' ? c.modeloChat || c.modelo : c.modelo,
  }));
  const cotacaoId = randomUUID();
  for (const [k, p] of pendentes) if (p.ate <= agora) pendentes.delete(k);
  if (pendentes.size >= maxPendentes) pendentes.delete(pendentes.keys().next().value!);
  pendentes.set(cotacaoId, {
    bot, thread, ate: agora + validadeMs,
    marcas: new Map(elegiveis.map(c => [c.id, marca(c)])),
  });
  return { opcoes, limiteRecente, indisponivel: !credencialLocal(primeira), cotacaoId };
}

type Escolha = { contaId?: unknown; apiAprovada?: unknown; cotacaoId?: unknown };
export function fixarContaDoTurno(contas: Conta[], pedido: Escolha, bot: string, thread: string, agora = Date.now()): Conta[] {
  const id = pedido.contaId === undefined ? contas[0]?.id : pedido.contaId;
  const conta = contas.find(c => c.id === id);
  if (!conta || !conta.ativa || (conta.bots?.length && !conta.bots.includes(bot))) {
    throw new Error('A conta escolhida não está disponível para este agente. Confira Conexões → IAs.');
  }
  if (!credencialLocal(conta)) throw new Error('A conta escolhida está desconectada. Nenhum outro motor foi acionado.');
  const api = porUso(conta);
  if (api && (!conta.chave?.trim() || pedido.apiAprovada !== true || pedido.contaId !== conta.id)) {
    throw new Error('Confirme a API por uso para esta mensagem.');
  }
  if (!api && (pedido.apiAprovada === true || conta !== contas[0])) throw new Error('Confira a conta prioritária em Conexões → IAs.');
  // Mantém compatibilidade apenas com a chamada local antiga de assinatura prioritária.
  if (api || pedido.cotacaoId !== undefined) {
    const k = typeof pedido.cotacaoId === 'string' ? pedido.cotacaoId : '';
    const p = pendentes.get(k);
    pendentes.delete(k);
    if (!p || p.ate <= agora || p.bot !== bot || p.thread !== thread || p.marcas.get(conta.id) !== marca(conta)) {
      throw new Error('A escolha venceu, já foi usada ou a conta mudou. Confira a conta e envie novamente.');
    }
  }
  return [conta];
}

/** Isolamento por execução; requisições concorrentes nunca compartilham autorização. */
const rotaAtual = new AsyncLocalStorage<Conta>();
export function executarComEscolha<T>(contas: Conta[], pedido: Escolha, bot: string, thread: string, executar: () => T): T {
  const [conta] = fixarContaDoTurno(contas, pedido, bot, thread);
  return rotaAtual.run(conta, executar);
}
export function contaDaExecucao(contas: Conta[], bot?: string): Conta {
  const escolhida = rotaAtual.getStore();
  const conta = escolhida ? contas.find(c => c.id === escolhida.id) : contas[0];
  if (!conta || !conta.ativa || (bot && conta.bots?.length && !conta.bots.includes(bot)) ||
      (!bot && !escolhida && conta.bots?.length) || (escolhida && marca(conta) !== marca(escolhida))) {
    throw new Error('Conta escolhida indisponível para esta tarefa. Nenhum outro motor foi acionado.');
  }
  if (!credencialLocal(conta)) throw new Error('Conta escolhida sem credencial. Reconecte em Conexões.');
  if (!escolhida && porUso(conta)) throw new Error('A conta usa API por uso. Confirme o envio no chat antes de usar uma rota paga.');
  return conta;
}
