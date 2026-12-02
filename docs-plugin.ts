/**
 * Leitor de documentos do Pauta Bot (servidor local).
 *
 * - POST /api/docs/ler        corpo = bytes do arquivo, cabeçalho x-nome = nome do arquivo
 * - POST /api/docs/link       { url } → Google Docs, Sheets, Slides ou arquivo do Drive (link público)
 *
 * Lê PDF (unpdf), Excel/CSV (exceljs), Word .docx (mammoth) e texto puro.
 * Responde { nome, tipo, texto, paginas?, abas?, linhas? } ou { erro }.
 */
import type { Plugin } from 'vite';
import { PASTA_DADOS } from './runtime-config';
import type { IncomingMessage, ServerResponse } from 'node:http';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';

const LIMITE = 40 * 1024 * 1024; // 40 MB
const TEXTO_MAX = 200_000;
const PASTA_REFERENCIAS = path.join(PASTA_DADOS, 'referencias-pdf');
const ROTA_REFERENCIAS = '/api/docs/referencia/';

type Lido = { nome: string; tipo: string; texto: string; paginas?: number; abas?: string[]; linhas?: number; referencias?: { nome: string; url: string; pagina: number }[]; links?: string[] };

export function caminhoReferenciaDoc(url: string) {
  if (!url.startsWith(ROTA_REFERENCIAS)) return;
  const arquivo = url.slice(ROTA_REFERENCIAS.length);
  if (/^[a-f0-9]{64}\.png$/.test(arquivo)) return path.join(PASTA_REFERENCIAS, arquivo);
}

function corpo(req: IncomingMessage): Promise<Buffer> {
  return new Promise((ok, falha) => {
    const partes: Buffer[] = [];
    let total = 0;
    req.on('data', (c: Buffer) => {
      total += c.length;
      if (total > LIMITE) { falha(new Error('Arquivo maior que 40 MB')); req.destroy(); return; }
      partes.push(c);
    });
    req.on('end', () => ok(Buffer.concat(partes)));
    req.on('error', falha);
  });
}

function json(res: ServerResponse, status: number, dados: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(dados));
}

const corta = (t: string) => (t.length > TEXTO_MAX ? t.slice(0, TEXTO_MAX) + '\n[…texto cortado]' : t);

async function lerPdf(buf: Buffer, nome: string): Promise<Lido> {
  const { extractText, extractImages, extractLinks, getDocumentProxy } = await import('unpdf');
  const pdf = await getDocumentProxy(new Uint8Array(buf), { isOffscreenCanvasSupported: false, isImageDecoderSupported: false });
  try {
    const { totalPages, text } = await extractText(pdf, { mergePages: false });
    const textos = text as string[];
    const paginas = textos.map((t, i) => '--- Página ' + (i + 1) + ' ---\n' + t.trim()).join('\n\n');
    const referencias: NonNullable<Lido['referencias']> = [];
    const primeiraRef = textos.findIndex((t) => /quais as refer[eê]ncias|refer[eê]ncias visuais/i.test(t));
    const inicial = primeiraRef === -1 ? 1 : primeiraRef + 1;
    const ultima = Math.min(totalPages, inicial + 5);
    const candidatas = [];
    const frequencia = new Map<string, Set<number>>();
    for (let pagina = inicial; pagina <= ultima; pagina++) {
      const imagens = await extractImages(pdf, pagina, { format: 'png' }).catch(() => []);
      for (const img of imagens) {
        if (Math.min(img.width, img.height) < 220 || Math.min(img.bounds.width, img.bounds.height) < 90 || img.data.length > 5_000_000) continue;
        const id = createHash('sha256').update(img.data).digest('hex');
        const paginasComImagem = frequencia.get(id) ?? new Set<number>();
        paginasComImagem.add(pagina);
        frequencia.set(id, paginasComImagem);
        candidatas.push({ id, pagina, dados: img.data });
      }
    }
    const vistos = new Set<string>();
    if (candidatas.length) await fs.mkdir(PASTA_REFERENCIAS, { recursive: true });
    for (const { id, pagina, dados } of candidatas) {
      if (vistos.has(id) || (frequencia.get(id)?.size ?? 0) >= 3) continue;
      vistos.add(id);
      const arquivo = id + '.png';
      await fs.writeFile(path.join(PASTA_REFERENCIAS, arquivo), dados);
      referencias.push({ nome: 'Referência do PDF · pág. ' + pagina, url: ROTA_REFERENCIAS + arquivo, pagina });
      if (referencias.length === 6) break;
    }
    const lidos = totalPages <= 100 ? await extractLinks(pdf).catch(() => ({ links: [] as string[][] })) : { links: [] };
    const links = [...new Set(lidos.links.flat().filter((url) => /^https?:\/\//i.test(url)))].slice(0, 24);
    return { nome, tipo: 'pdf', texto: corta(paginas), paginas: totalPages, referencias, links };
  } finally {
    await pdf.cleanup?.();
  }
}

async function lerPlanilha(buf: Buffer, nome: string): Promise<Lido> {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  if (/\.csv$/i.test(nome)) {
    const { Readable } = await import('node:stream');
    await wb.csv.read(Readable.from(buf));
  } else {
    await wb.xlsx.load(buf as unknown as ArrayBuffer);
  }
  const abas: string[] = [];
  let linhas = 0;
  const blocos: string[] = [];
  wb.eachSheet((ws) => {
    abas.push(ws.name);
    const out: string[] = [];
    ws.eachRow({ includeEmpty: false }, (row) => {
      const vals = (row.values as unknown[]).slice(1).map((v) => {
        if (v == null) return '';
        if (typeof v === 'object') {
          const o = v as { text?: string; result?: unknown; richText?: { text: string }[] };
          if (o.richText) return o.richText.map((r) => r.text).join('');
          if (o.text) return o.text;
          if (o.result != null) return String(o.result);
          if (v instanceof Date) return v.toISOString().slice(0, 10);
          return '';
        }
        return String(v);
      });
      out.push(vals.join(' | '));
      linhas++;
    });
    blocos.push(`--- Aba: ${ws.name} (${out.length} linhas) ---\n${out.join('\n')}`);
  });
  return { nome, tipo: 'planilha', texto: corta(blocos.join('\n\n')), abas, linhas };
}

async function lerDocx(buf: Buffer, nome: string): Promise<Lido> {
  const mammoth = (await import('mammoth')).default;
  const r = await mammoth.extractRawText({ buffer: buf });
  return { nome, tipo: 'doc', texto: corta(r.value.trim()) };
}

async function lerBuffer(buf: Buffer, nome: string, mime = ''): Promise<Lido> {
  if (/\.pdf$/i.test(nome) || mime.includes('pdf') || buf.subarray(0, 5).toString() === '%PDF-') return lerPdf(buf, nome);
  if (/\.(xlsx|xlsm|csv)$/i.test(nome) || mime.includes('spreadsheet') || mime.includes('csv')) return lerPlanilha(buf, nome);
  if (/\.docx$/i.test(nome) || mime.includes('wordprocessingml')) return lerDocx(buf, nome);
  if (/\.(txt|md|json|html?)$/i.test(nome) || mime.startsWith('text/')) return { nome, tipo: 'doc', texto: corta(buf.toString('utf8')) };
  if (/\.xls$/i.test(nome) || /\.doc$/i.test(nome)) throw new Error('Formato antigo (.xls/.doc). Salve como .xlsx/.docx ou PDF.');
  throw new Error('Formato que ainda não sei ler');
}

/** Converte link do Google em link de exportação. Só funciona com "qualquer pessoa com o link pode ver". */
function exportGoogle(url: string): { url: string; nome: string } | null {
  const id = url.match(/\/d\/([a-zA-Z0-9_-]{20,})/)?.[1] ?? url.match(/[?&]id=([a-zA-Z0-9_-]{20,})/)?.[1];
  if (!id) return null;
  if (url.includes('docs.google.com/document')) return { url: `https://docs.google.com/document/d/${id}/export?format=docx`, nome: 'Google Docs.docx' };
  if (url.includes('docs.google.com/spreadsheets')) return { url: `https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`, nome: 'Google Sheets.xlsx' };
  if (url.includes('docs.google.com/presentation')) return { url: `https://docs.google.com/presentation/d/${id}/export/pdf`, nome: 'Google Slides.pdf' };
  if (url.includes('drive.google.com')) return { url: `https://drive.google.com/uc?export=download&id=${id}`, nome: 'Arquivo do Drive' };
  return null;
}

async function lerLink(url: string): Promise<Lido> {
  const alvo = exportGoogle(url);
  if (!alvo) throw new Error('Por link, leio Google Docs, Sheets, Slides e arquivos do Drive');
  const r = await fetch(alvo.url, { redirect: 'follow' });
  const tipo = r.headers.get('content-type') ?? '';
  if (!r.ok || tipo.includes('text/html')) throw new Error('O Google não liberou o arquivo. Deixe o link como "qualquer pessoa com o link pode ver" ou baixe e anexe.');
  const disp = r.headers.get('content-disposition') ?? '';
  const nomeReal = decodeURIComponent(disp.match(/filename\*=UTF-8''([^;]+)/i)?.[1] ?? disp.match(/filename="([^"]+)"/i)?.[1] ?? alvo.nome);
  const buf = Buffer.from(await r.arrayBuffer());
  return lerBuffer(buf, nomeReal, tipo);
}

export function leitorDocs(): Plugin {
  return {
    name: 'pauta-leitor-docs',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method === 'GET' && req.url?.startsWith(ROTA_REFERENCIAS)) {
          const arquivo = caminhoReferenciaDoc(req.url);
          const imagem = arquivo && await fs.readFile(arquivo).catch(() => undefined);
          if (!imagem) return json(res, 404, { erro: 'Referência indisponível' });
          res.setHeader('Content-Type', 'image/png');
          res.end(imagem);
          return;
        }
        if (req.method !== 'POST' || !req.url?.startsWith('/api/docs/')) return next();
        try {
          if (req.url.startsWith('/api/docs/ler')) {
            const nome = decodeURIComponent(String(req.headers['x-nome'] ?? 'arquivo'));
            const buf = await corpo(req);
            return json(res, 200, await lerBuffer(buf, nome, String(req.headers['content-type'] ?? '')));
          }
          if (req.url.startsWith('/api/docs/link')) {
            const { url } = JSON.parse((await corpo(req)).toString('utf8') || '{}') as { url?: string };
            if (!url) return json(res, 400, { erro: 'Falta o link' });
            return json(res, 200, await lerLink(url));
          }
          return json(res, 404, { erro: 'Rota desconhecida' });
        } catch (e) {
          return json(res, 200, { erro: e instanceof Error ? e.message : 'Falha ao ler' });
        }
      });
    },
  };
}
