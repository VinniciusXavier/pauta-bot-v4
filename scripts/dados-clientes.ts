// Entrada só para o anonimizador: junta os dados de todos os clientes (nunca entra no app).
import { CLIENTES } from '../src/data/clientes';
import { CLIENTES_BLACKOPS } from '../src/data/clientes-blackops';
import { CLIENTES_EXPERT } from '../src/data/clientes-expert';
import { CLIENTES_GROWTH } from '../src/data/clientes-growth';
import { CLIENTES_GROWTH_MASTERS } from '../src/data/clientes-growth-masters';

export const TODOS = [...CLIENTES, ...CLIENTES_EXPERT, ...CLIENTES_BLACKOPS, ...CLIENTES_GROWTH, ...CLIENTES_GROWTH_MASTERS];
