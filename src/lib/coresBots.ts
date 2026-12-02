import { useSyncExternalStore } from 'react';
import type { BotId } from '../types';

/**
 * Personalização dos agentes (Configurações → Aparência): nome, cor e estilo da cor.
 * Fica só neste navegador.
 *
 * Estilos:
 * - tons         → uma cor com os subtons dela (claro, médio, escuro). Padrão.
 * - solida       → uma cor chapada.
 * - duas-degrade → duas cores em degradê.
 * - duas-solidas → duas cores chapadas, metade cada.
 */
export type ModoCor = 'tons' | 'solida' | 'duas-degrade' | 'duas-solidas';
export interface EstiloBot {
  cor?: string;
  cor2?: string;
  modo?: ModoCor;
  nome?: string;
}
type Estilos = Partial<Record<BotId, EstiloBot>>;

const CHAVE = 'pauta-bot-estilos';
const ANTIGA = 'bd-cores-bots';

let estilos: Estilos = (() => {
  try {
    const s = localStorage.getItem(CHAVE);
    if (s) return JSON.parse(s) as Estilos;
    // Migra as cores escolhidas na versão anterior.
    const velhas = JSON.parse(localStorage.getItem(ANTIGA) ?? '{}') as Partial<Record<BotId, string>>;
    return Object.fromEntries(Object.entries(velhas).map(([k, cor]) => [k, { cor }])) as Estilos;
  } catch {
    return {};
  }
})();
let cores: Partial<Record<BotId, string>> = {};
const ouvintes = new Set<() => void>();

function publicar() {
  cores = Object.fromEntries(Object.entries(estilos).filter(([, e]) => e?.cor).map(([k, e]) => [k, e!.cor])) as typeof cores;
  localStorage.setItem(CHAVE, JSON.stringify(estilos));
  ouvintes.forEach((f) => f());
}
cores = Object.fromEntries(Object.entries(estilos).filter(([, e]) => e?.cor).map(([k, e]) => [k, e!.cor])) as typeof cores;

export function setEstiloBot(bot: BotId, mudar: Partial<EstiloBot> | null) {
  const atual = estilos[bot] ?? {};
  const novo = mudar === null ? {} : { ...atual, ...mudar };
  (Object.keys(novo) as (keyof EstiloBot)[]).forEach((k) => (novo[k] === undefined || novo[k] === '') && delete novo[k]);
  estilos = { ...estilos, [bot]: novo };
  publicar();
}

export const setCorBot = (bot: BotId, cor: string | null) => setEstiloBot(bot, { cor: cor ?? undefined });

const assinar = (f: () => void) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; };
export const useCoresBots = () => useSyncExternalStore(assinar, () => cores);
export const useEstilosBots = () => useSyncExternalStore(assinar, () => estilos);

/* Estilo da cor é um só para o time todo (mudou num, muda em todos). */
const CHAVE_MODO = 'pauta-bot-modo-cor';
let modoGlobal: ModoCor = (localStorage.getItem(CHAVE_MODO) as ModoCor) || 'tons';
export function setModoGlobal(m: ModoCor) {
  modoGlobal = m;
  localStorage.setItem(CHAVE_MODO, m);
  ouvintes.forEach((f) => f());
}
export const useModoGlobal = () => useSyncExternalStore(assinar, () => modoGlobal);

/** Segunda cor padrão: um tom bem mais claro da primeira, para contrastar. */
export function cor2Padrao(cor: string) {
  const n = parseInt(cor.slice(1), 16);
  const c = (k: number) => Math.round(((n >> k) & 255) + (255 - ((n >> k) & 255)) * 0.62);
  return '#' + [16, 8, 0].map((k) => c(k).toString(16).padStart(2, '0')).join('');
}

/** Sombra padrão do estilo "Sombra marcada": um tom mais escuro da cor. */
export function sombraPadrao(cor: string) {
  const n = parseInt(cor.slice(1), 16);
  const c = (k: number) => Math.round(((n >> k) & 255) * 0.62);
  return '#' + [16, 8, 0].map((k) => c(k).toString(16).padStart(2, '0')).join('');
}
