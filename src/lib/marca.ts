import type { Marca } from '../types';

const PADRAO = { escura: '#1C1C1C', acento: '#1084FE', apoio: '#E9E9E9', clara: '#FCFCFC' };

function rgb(hex: string) {
  const n = Number.parseInt(hex.replace('#', '').slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const luz = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const saturacao = (hex: string) => {
  const [r, g, b] = rgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
};

/**
 * Papéis de cor de qualquer marca, mesmo com paleta incompleta ou fora de ordem:
 * a mais escura vira fundo/texto escuro, a mais clara vira fundo claro e a mais saturada vira destaque.
 */
export function coresDaMarca(m: Marca) {
  const hexes = m.paleta.map((c) => c.hex).filter((h) => /^#[0-9a-f]{6}$/i.test(h));
  if (!hexes.length) return PADRAO;
  const porLuz = [...hexes].sort((a, b) => luz(a) - luz(b));
  const escura = luz(porLuz[0]) < 110 ? porLuz[0] : PADRAO.escura;
  const clara = luz(porLuz[porLuz.length - 1]) > 200 ? porLuz[porLuz.length - 1] : PADRAO.clara;
  const resto = hexes.filter((h) => h !== escura && h !== clara);
  const acento = [...resto].sort((a, b) => saturacao(b) - saturacao(a))[0] ?? PADRAO.acento;
  const apoio = resto.find((h) => h !== acento) ?? PADRAO.apoio;
  return { escura, acento, apoio, clara };
}
