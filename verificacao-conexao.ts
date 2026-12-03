import { createHash } from 'node:crypto';

export type Verificacao = { ok: boolean; verificando: boolean };
type Entrada = Verificacao & { chave: string; expira: number };
const cache = new Map<string, Entrada>();
const VALIDADE = 5 * 60_000;

export function invalidarVerificacao(id: string, inclusiveEmAndamento = false) {
  const atual = cache.get(id);
  if (inclusiveEmAndamento || !atual?.verificando) cache.delete(id);
}

/** Reaproveita a checagem recente da mesma configuração, inclusive enquanto está em curso. */
export function verificarConexao(id: string, configuracao: unknown, testar: () => Promise<boolean>, validade = VALIDADE) {
  const chave = createHash('sha256').update(JSON.stringify(configuracao)).digest('hex');
  const atual = cache.get(id);
  if (atual?.chave === chave && (atual.verificando || atual.expira > Date.now())) return atual;
  const entrada = { chave, expira: 0, ok: false, verificando: true };
  cache.set(id, entrada);
  void Promise.resolve().then(testar).then((ok) => { entrada.ok = ok; })
    .catch(() => { entrada.ok = false; })
    .finally(() => {
      entrada.expira = Date.now() + (entrada.ok ? validade : 20_000);
      entrada.verificando = false;
    });
  return entrada;
}

export function confirmarConexao(id: string, configuracao: unknown, testar: () => Promise<boolean>, validade = VALIDADE) {
  const chave = createHash('sha256').update(JSON.stringify(configuracao)).digest('hex');
  const atual = confirmacoes.get(id);
  if (atual?.chave === chave && atual.expira > Date.now()) return atual.teste;
  const entrada = { chave, expira: Infinity, teste: Promise.resolve(false) };
  entrada.teste = Promise.resolve().then(testar).catch(() => false).then((ok) => {
    entrada.expira = Date.now() + (ok ? validade : 10_000);
    return ok;
  });
  confirmacoes.set(id, entrada);
  return entrada.teste;
}

const confirmacoes = new Map<string, { chave: string; expira: number; teste: Promise<boolean> }>();
