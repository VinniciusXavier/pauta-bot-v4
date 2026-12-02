import type { ConteudoPost, Estudo, Marca, Peca } from '../types';
import { coresDaMarca } from './marca';

export const normalizarReferencia = (texto: string) => texto.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();

export function estudoDoPedido(texto: string, estudos: Estudo[]) {
  const pedido = normalizarReferencia(texto);
  if (!/\b(?:us[ae]|usar|apliqu[ei]|aplica|aplicar|segue|seguir|siga|refaz\w*|monta\w*|cria\w*|faz|quero)\b/.test(pedido)) return;
  const frase = ' ' + pedido + ' ';
  const pontuar = (nome: string) => nome.length >= 4 && frase.includes(' ' + nome + ' ') ? nome.length : 0;
  const resultados = estudos.map((e) => {
    const titulo = pontuar(normalizarReferencia(e.titulo)) || Math.max(...e.titulo.split(' · ').map((x) => pontuar(normalizarReferencia(x).replace(/^estilo /, ''))));
    // Etiqueta solta (ex.: "gaya", o nome do cliente) só conta se o pedido citar estilo/referência/estudo;
    // senão "monta o calendário da Gaya" virava "aplicar estudo" e pulava o cérebro.
    const citaReferencia = /\b(?:estilo|referencia|estudo|modelo|layout|igual|parecid\w*|no jeito|como (?:o|a|aquele|aquela))\b/.test(pedido);
    const tag = citaReferencia ? Math.max(0, ...e.tags.map((x) => pontuar(normalizarReferencia(x)))) : 0;
    return { e, pontos: titulo ? 1000 + titulo : tag };
  }).filter((x) => x.pontos > 0).sort((a, b) => b.pontos - a.pontos);
  if (resultados[0] && resultados[0].pontos !== resultados[1]?.pontos) return resultados[0].e;
}

export const pedePostNovo = (texto: string) => /\b(?:outro|novo) (?:post|criativo)\b|\b(?:post|criativo) novo\b|\bnova (?:arte|peca)\b|\bdo zero\b/.test(normalizarReferencia(texto));

export function postComReferencia(c: ConteudoPost, e: Estudo, marca: Marca, peca?: Peca): ConteudoPost {
  const imagemDeEstudo = (foto: string) => /url\(/i.test(foto) && marca.estudos.some((item) => item.imagem && foto.includes(item.imagem));
  const anterior = peca?.versoes.slice().reverse().find((v) => v.n < peca.ativa && v.conteudo.tipo === 'post' && !imagemDeEstudo(v.conteudo.foto))?.conteudo;
  const { clara, escura, acento } = coresDaMarca(marca);
  const foto = imagemDeEstudo(c.foto) ? (anterior?.tipo === 'post' ? anterior.foto : '') : c.foto;
  const layout = e.layoutPost ?? (c.layout === 'redacao' ? undefined : c.layout);
  return {
    ...c,
    foto,
    estudoId: e.id,
    layout,
    ...(layout === 'redacao' ? { fundo: clara, tinta: escura, acento, estiloTitulo: 'normal' } : {}),
  };
}
