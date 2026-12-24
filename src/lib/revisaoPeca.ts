import type { Conteudo, Peca, RetornoPortal } from '../types';

export function retornoDaVersao(p: Peca, retornos: RetornoPortal[]) {
  return [...retornos].reverse().find((r) => r.pecaId === p.id && r.versao === p.ativa);
}

export function visivelNaPrevia(p: Peca, marcaId: string, retornos: RetornoPortal[]) {
  if (p.marcaId !== marcaId || !p.versoes.some((v) => v.n === p.ativa)) return false;
  return p.status === 'aprovada' || (p.status === 'esperando' && retornoDaVersao(p, retornos)?.tipo === 'ajuste');
}

/** A primeira edição após revisão abre uma versão; as seguintes editam o rascunho. */
export function editarVersao(p: Peca, n: number, conteudo: Conteudo, retornos: RetornoPortal[], hora: string): Peca {
  if (!p.versoes.some((v) => v.n === n)) return p;
  const revisada = p.status === 'aprovada' || n !== p.ativa ||
    retornos.some((r) => r.pecaId === p.id && r.versao === n);
  if (revisada) {
    const nova = Math.max(...p.versoes.map((v) => v.n)) + 1;
    return { ...p, ativa: nova, versaoVista: undefined, status: 'esperando',
      versoes: [...p.versoes, { n: nova, nota: 'Edição da v' + n, hora, conteudo }] };
  }
  return { ...p, versoes: p.versoes.map((v) => v.n === n ? { ...v, conteudo } : v) };
}
