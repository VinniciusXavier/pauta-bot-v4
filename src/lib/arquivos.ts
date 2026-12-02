import type { Arquivo } from '../types';
import { extrairCoresDeImagem } from './colorExtractor';
import { uid } from './engine';

function tipoDe(nome: string, mime: string): Arquivo['tipo'] {
  if (mime.startsWith('image/')) return 'imagem';
  if (mime.startsWith('audio/')) return 'audio';
  if (/\.pdf$/i.test(nome)) return 'pdf';
  if (/\.(psd|psb|tiff?|ai|fig)$/i.test(nome)) return 'psd';
  if (/\.(xlsx?|csv)$/i.test(nome)) return 'planilha';
  if (/\.(docx?|txt|md)$/i.test(nome)) return 'doc';
  return 'outro';
}

function tamanho(b: number) {
  return b > 1e6 ? `${(b / 1e6).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`;
}

/** Miniatura leve (máx. 520px, JPEG) para caber no localStorage. */
function miniatura(file: File): Promise<string> {
  return new Promise((ok) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 520 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => ok('');
    img.src = url;
  });
}

/** Arquivos originais desta sessão (não vão para o localStorage): o motor de estudo lê o arquivo inteiro. */
const ORIGINAIS = new Map<string, File>();
export const original = (id: string) => ORIGINAIS.get(id);

/**
 * Imagem para o agente enxergar: até 1568 px no lado maior (o máximo que o Claude aproveita),
 * JPEG de boa qualidade. Sem o original (ex.: conversa recarregada), usa a miniatura salva.
 */
export function imagemParaAgente(a: Arquivo): Promise<string | undefined> {
  const file = ORIGINAIS.get(a.id);
  const reserva = a.previewUrl?.startsWith('data:image/') ? a.previewUrl : undefined;
  if (!file) return Promise.resolve(reserva);
  return new Promise((ok) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1568 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d');
      if (ctx) {
        // Fundo branco: PNG com transparência não vira preto no JPEG.
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
      }
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      ok(reserva);
    };
    img.src = url;
  });
}

export async function lerArquivo(file: File): Promise<Arquivo> {
  const tipo = tipoDe(file.name, file.type);
  const a: Arquivo = { id: uid('f'), nome: file.name, tipo, tamanho: tamanho(file.size) };
  // Guarda o original de tudo: estudo, manual de marca, logo em vetor e vetorização leem o arquivo inteiro.
  ORIGINAIS.set(a.id, file);
  if (tipo === 'imagem') {
    a.previewUrl = await miniatura(file);
    if (a.previewUrl) a.cores = await extrairCoresDeImagem(a.previewUrl);
  }
  if (tipo === 'audio') a.url = URL.createObjectURL(file);
  return a;
}

export function arquivoDeLink(url: string): Arquivo {
  let nome = url;
  try {
    nome = new URL(url.startsWith('http') ? url : `https://${url}`).hostname.replace('www.', '');
  } catch {
    /* mantém o texto */
  }
  return { id: uid('f'), nome, tipo: 'link', url };
}
