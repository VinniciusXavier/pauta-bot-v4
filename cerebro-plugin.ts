/**
 * Cérebro por cliente (cofre Obsidian) em ~/.bot-design/cerebro/<marcaId>/.
 *
 * Método Cartographer: o agente NÃO lê o cofre inteiro. Recebe só o MAPA.md (uma linha por nota:
 * caminho, data, tamanho e resumo) e abre com Read apenas as notas que o pedido precisa.
 *
 * Notas fixas (criadas na 1ª vez a partir dos dados da marca; depois são suas, editáveis no Obsidian):
 *   marca.md · estrategia.md · concorrentes.md · materiais.md · aprendizados.md
 * Pastas que crescem com o uso: checkins/ · transcricoes/ · pautas/ · pesquisas/
 *
 * - GET  /api/cerebro/mapa?marca=<id>         → { pasta, mapa }
 * - POST /api/cerebro/nota { marca, pasta, titulo, texto, fonte?, data? } → grava nota datada
 * - POST /api/cerebro/semear { marca }         → cria o cofre se faltar
 * - POST /api/cerebro/semear-todos { marcas }  → cria os cofres que faltam + _INDEX.md (raiz, por squad)
 * - GET  /api/cerebro/ler?marca=<id>&arq=<rel> → { texto, caminho }
 * - POST /api/cerebro/salvar { marca, arq, texto } → grava a nota editada no app
 *
 * Links do Obsidian: o cofre é a raiz cerebro/, então os links usam caminho ([[gaya-spa/marca|Marca]])
 * para não confundir as 67 notas "marca.md".
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { rodarTextoEscada } from './motor-ia';
import { PASTA_CEREBRO, resolverDriveProjetos } from './runtime-config';

export const RAIZ_CEREBRO = PASTA_CEREBRO;
const PASTAS = ['checkins', 'transcricoes', 'pautas', 'pesquisas'];

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const hoje = () => new Date().toISOString().slice(0, 10);
const dirDe = (marcaId: string) => path.join(RAIZ_CEREBRO, slug(marcaId) || 'livre');

/** Pasta do cliente no Drive da V4 (procura por nome até 4 níveis; evita falsos positivos por substring). */
function pastaDrive(nome: string, marcaId?: string): string | undefined {
  const driveProjetos = resolverDriveProjetos();
  if (!driveProjetos) return;
  const semParen = nome.replace(/\([^)]*\)/g, '').trim();
  const dentroParen = nome.match(/\(([^)]+)\)/)?.[1]?.trim() ?? '';
  const alvos = [...new Set([slug(nome), slug(semParen), slug(dentroParen), slug(marcaId ?? '')].filter((a) => a.length >= 3))];
  if (!alvos.length) return;
  const tokens = (s: string) => s.split('-').filter((t) => t.length >= 3);
  const casa = (pastaSlug: string) => {
    if (!pastaSlug || pastaSlug.length < 3) return false;
    if (alvos.some((a) => pastaSlug === a)) return true;
    const pToks = tokens(pastaSlug);
    return alvos.some((a) => {
      const aToks = tokens(a);
      if (aToks.length >= 2 && pToks.length >= 2) {
        return aToks.slice(0, 2).every((t) => pToks.includes(t)) || pToks.slice(0, 2).every((t) => aToks.includes(t));
      }
      return (pastaSlug.startsWith(`${a}-`) || a.startsWith(`${pastaSlug}-`)) && Math.min(a.length, pastaSlug.length) >= 4;
    });
  };
  const fila: [string, number][] = [[driveProjetos, 0]];
  while (fila.length) {
    const [dir, nivel] = fila.shift()!;
    let itens: fs.Dirent[] = [];
    try { itens = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const d of itens) {
      if (!d.isDirectory()) continue;
      const p = path.join(dir, d.name);
      const pastaSlug = slug(d.name.replace(/^\d+\s*[.\-]?\s*/, ''));
      if (casa(pastaSlug)) return p;
      if (nivel < 3) fila.push([p, nivel + 1]);
    }
  }
}

type ItemDrive = { rel: string; abs: string; cat: string; mtime: number; link?: string };

const CATS_V4: { nome: string; re: RegExp }[] = [
  { nome: 'Handoffs e Onboarding', re: /handoff|kick-?off|onboarding|growth storm|growth class|resumo das informa|proposta/i },
  { nome: 'Check-ins e Transcrições', re: /check-?in|anota[cç][oõ]es do gemini|transcri|reuni[aã]o|p[oó]s semana|alinhamento|\bata\b|\bcall\b/i },
  { nome: 'Briefings e Copy', re: /briefing|manual de copy|\bcopys?\b|roteiro|pauta/i },
  { nome: 'Estratégia e Mídia', re: /planejamento|estrat[eé]gia|estudo de mercado|m[ií]dia|regulamento|pa de marketing|pa comercial|roadmap/i },
  { nome: 'Identidade Visual e Logos', re: /\bmiv\b|manual de marca|brandbook|identidade|logo|prancheta/i },
  { nome: 'Performance', re: /acompanhamento|forecast|indicadores|relat[oó]rio/i },
];

/** Mapeia os arquivos do Drive no padrão V4, resumindo pastas de mídia bruta para não esconder briefings e check-ins. */
function mapearDriveV4(raiz: string): { secoes: { titulo: string; linhas: string[] }[]; legiveis: ItemDrive[] } {
  const grupos = new Map<string, string[]>();
  const midiasPorPasta = new Map<string, number>();
  const legiveis: ItemDrive[] = [];
  let vistos = 0;

  const andar = (dir: string, nivel: number) => {
    if (vistos >= 2500 || nivel > 5) return;
    let itens: fs.Dirent[] = [];
    try { itens = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const d of itens) {
      if (vistos >= 2500) return;
      if (d.name === 'desktop.ini' || d.name === '.DS_Store' || /^(node_modules|\.git|\.tmp)$/i.test(d.name)) continue;
      const p = path.join(dir, d.name);
      if (d.isDirectory()) {
        andar(p, nivel + 1);
        continue;
      }
      vistos++;
      const rel = path.relative(raiz, p).replace(/\\/g, '/');
      if (/\.(mov|mp4|avi|mkv|cr2|nef|arw)$/i.test(d.name) || (/^(img_|dsc_|p\d{4})/i.test(d.name) && /\.(jpe?g|png|heic)$/i.test(d.name)) || /fotos? (noiva|e v[ií]deos|brutas)|compartilhada\/fotos/i.test(rel)) {
        const pastaRel = path.dirname(rel).replace(/\\/g, '/');
        midiasPorPasta.set(pastaRel, (midiasPorPasta.get(pastaRel) ?? 0) + 1);
        continue;
      }
      let cat = CATS_V4.find((c) => c.re.test(rel))?.nome;
      if (!cat && /\.(psd|psb|tiff?|ai|eps|svg)$/i.test(d.name)) cat = 'Criativos e Entregáveis';
      if (!cat && /criativ|post|stor|feed|an[uú]ncio|campanha|site|\blp\b|landing/i.test(rel)) cat = 'Criativos e Entregáveis';
      if (!cat) cat = 'Outros arquivos';

      let link: string | undefined;
      if (/\.(gdoc|gsheet|gslides)$/i.test(d.name)) {
        try {
          const st = fs.statSync(p);
          if (st.size < 8192) {
            const j = JSON.parse(fs.readFileSync(p, 'utf8'));
            if (typeof j?.url === 'string') link = j.url;
          }
        } catch { /* gdoc não legível */ }
      }
      const lista = grupos.get(cat) ?? [];
      if (lista.length < 40) lista.push(link ? `- [${rel}](${link})` : `- ${rel}`);
      grupos.set(cat, lista);

      if (/\.(pdf|docx|pptx|html?|md|txt|xlsx|csv)$/i.test(d.name) && ['Handoffs e Onboarding', 'Check-ins e Transcrições', 'Briefings e Copy', 'Estratégia e Mídia'].includes(cat)) {
        try {
          const st = fs.statSync(p);
          if (st.size > 0 && st.size < 25 * 1024 * 1024) legiveis.push({ rel, abs: p, cat, mtime: st.mtimeMs, link });
        } catch { /* ignora */ }
      }
    }
  };
  andar(raiz, 0);

  const ordem = [...CATS_V4.map((c) => c.nome), 'Criativos e Entregáveis', 'Outros arquivos'];
  const secoes: { titulo: string; linhas: string[] }[] = [];
  for (const tit of ordem) {
    const ls = grupos.get(tit);
    if (ls?.length) secoes.push({ titulo: tit, linhas: ls });
  }
  if (midiasPorPasta.size) {
    secoes.push({
      titulo: 'Acervo de fotos e vídeos brutos',
      linhas: [...midiasPorPasta.entries()].slice(0, 20).map(([pasta, qtd]) => `- ${pasta} (${qtd} arquivo${qtd === 1 ? '' : 's'} de mídia)`),
    });
  }
  legiveis.sort((a, b) => b.mtime - a.mtime);
  return { secoes, legiveis };
}

function textoDriveSecoes(raiz: string): string {
  const { secoes } = mapearDriveV4(raiz);
  if (!secoes.length) return '';
  return secoes.map((s) => `### ${s.titulo}\n${s.linhas.join('\n')}`).join('\n\n');
}

const nota = (titulo: string, resumo: string, corpo: string, tags: string[] = [], links = '') =>
  `---\ntitulo: ${titulo}\nresumo: ${resumo.replace(/\n/g, ' ')}\natualizado: ${hoje()}\ntags: [${tags.join(', ')}]\n---\n\n# ${titulo}\n\n${links ? `${links}\n\n` : ''}${corpo.trim()}\n`;

const NOTAS = ['marca', 'estrategia', 'concorrentes', 'aprendizados', 'materiais'];
const ROTULO: Record<string, string> = { marca: 'Marca', estrategia: 'Estratégia', concorrentes: 'Concorrentes', aprendizados: 'Aprendizados', materiais: 'Materiais' };
/** Linha de ligações de uma nota fixa: as outras notas fixas do mesmo cliente + o índice. */
const ligacoes = (id: string, exceto?: string) =>
  `**Ligações:** ${NOTAS.filter((n) => n !== exceto).map((n) => `[[${id}/${n}|${ROTULO[n]}]]`).join(' · ')} · [[_INDEX|Clientes]]`;

/** Cria o cofre do cliente a partir dos dados da marca. Nunca sobrescreve nota existente. */
export function garantirCofre(m: any): string {
  const dir = dirDe(m?.id ?? 'livre');
  const id = path.basename(dir);
  fs.mkdirSync(dir, { recursive: true });
  for (const p of PASTAS) fs.mkdirSync(path.join(dir, p), { recursive: true });
  const criar = (arq: string, conteudo: string) => {
    const f = path.join(dir, arq);
    if (!fs.existsSync(f)) fs.writeFileSync(f, conteudo);
  };
  const lista = (xs?: any[], f = (x: any) => String(x)) => (xs?.length ? xs.map((x) => `- ${f(x)}`).join('\n') : '- (vazio)');
  criar('marca.md', nota(`Marca · ${m.nome}`, `Segmento, público, tom, paleta, fontes e regras de ${m.nome}.`, [
    `**Squad:** ${m.squad ?? '—'}`, `**Segmento:** ${m.segmento ?? '—'}`, `**Público:** ${m.publico ?? '—'}`, `**Tom:** ${m.tom ?? '—'}`,
    `**Fontes:** título ${m.fonteTitulo ?? '—'} · corpo ${m.fonteCorpo ?? '—'}`,
    `## Paleta\n${lista(m.paleta, (c) => `${c.hex} ${c.nome ?? ''}`)}`,
    `## Regras\n${lista(m.regras)}`,
    `## Fontes de pesquisa\n${lista(m.fontesPesquisa, (f) => `[${f.titulo}](${f.url}) — ${f.leitura ?? ''}`)}`,
  ].join('\n\n'), ['marca'], ligacoes(id, 'marca')));
  criar('estrategia.md', nota(`Estratégia · ${m.nome}`, 'Objetivos, ofertas ativas, campanhas, motes e decisões estratégicas.', '## Objetivo atual\n- A definir\n\n## Ofertas e campanhas\n- A definir\n\n## Decisões\n', ['estrategia'], ligacoes(id, 'estrategia')));
  criar('concorrentes.md', nota(`Concorrentes · ${m.nome}`, 'Principais concorrentes, o que prometem e o que publicam. Atualizar a cada pesquisa.', '- A pesquisar\n', ['concorrentes'], ligacoes(id, 'concorrentes')));
  criar('aprendizados.md', nota(`Aprendizados · ${m.nome}`, 'O que o usuário aprovou e recusou, com data.', lista(m.aprendizados, (a) => a.regra ?? a), ['aprendizados'], ligacoes(id, 'aprendizados')));
  const drive = pastaDrive(m.nome ?? '', m.id);
  const mapaDrive = drive ? textoDriveSecoes(drive) : '';
  criar('materiais.md', nota(`Materiais · ${m.nome}`, `Arquivos do cliente${drive ? ' no Drive da V4' : ''}: manual, briefings, criativos, check-ins.`, [
    drive ? `**Pasta no Drive:** \`${drive.replace(/\\/g, '/')}\`` : '**Pasta no Drive:** não encontrada',
    `## Arquivos da marca no app\n${lista(m.arquivos, (a) => `${a.nome} (${a.tipo})${a.url ? ` ${a.url}` : ''}`)}`,
    mapaDrive ? `## Drive da V4 (categorizado)\n${mapaDrive}` : '',
  ].filter(Boolean).join('\n\n'), ['materiais'], ligacoes(id, 'materiais')));
  // Notas que já existiam sem links (ex.: Gaya): acrescenta só a linha de ligações no fim. estrategia.md fica intacta.
  for (const n of NOTAS) {
    if (n === 'estrategia') continue;
    const f = path.join(dir, `${n}.md`);
    const t = fs.readFileSync(f, 'utf8');
    if (!t.includes('[[')) fs.appendFileSync(f, `\n${ligacoes(id, n)}\n`);
  }
  escreverMapa(dir);
  return dir;
}

/** _INDEX.md na raiz do cofre: clientes por squad, cada um ligado à sua nota de marca. */
export function escreverIndice(marcas: any[]): string {
  const porSquad = new Map<string, any[]>();
  for (const m of marcas) {
    if (!m?.id || m.id === 'livre') continue;
    const k = m.squad ?? 'Outros projetos';
    porSquad.set(k, [...(porSquad.get(k) ?? []), m]);
  }
  const ordem = ['Growth Masters', 'Growth Hack', 'Expert', 'Black Ops', 'Pontual', 'Outros projetos'];
  const squads = [...porSquad.keys()].sort((a, b) => (ordem.indexOf(a) + 99 * +(ordem.indexOf(a) < 0)) - (ordem.indexOf(b) + 99 * +(ordem.indexOf(b) < 0)));
  const corpo = squads.map((sq) => `## ${sq}
${porSquad.get(sq)!.sort((a, b) => a.nome.localeCompare(b.nome)).map((m) => `- [[${slug(m.id)}/marca|${m.nome}]] · [[${slug(m.id)}/estrategia|estratégia]]`).join('\n')}`).join('\n\n');
  const t = `---
titulo: Clientes
atualizado: ${hoje()}
---

# Clientes (${marcas.filter((m) => m?.id && m.id !== 'livre').length})

${corpo}
`;
  fs.mkdirSync(RAIZ_CEREBRO, { recursive: true });
  fs.writeFileSync(path.join(RAIZ_CEREBRO, '_INDEX.md'), t);
  return t;
}

/** Caminho seguro de uma nota dentro do cofre do cliente (bloqueia ../). */
function notaDe(marcaId: string, arq: string): string | undefined {
  const dir = dirDe(marcaId);
  const f = path.resolve(dir, arq);
  if (!f.startsWith(dir + path.sep) || !f.endsWith('.md')) return;
  return f;
}

/** Lê o resumo do frontmatter (ou a 1ª linha útil). */
function resumoDe(f: string): { titulo: string; resumo: string; data: string } {
  const t = fs.readFileSync(f, 'utf8');
  const fm = (k: string) => t.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1]?.trim();
  const primeira = t.replace(/^---[\s\S]*?---/, '').split('\n').map((l) => l.replace(/^#+\s*/, '').trim()).find(Boolean) ?? '';
  return { titulo: fm('titulo') ?? path.basename(f, '.md'), resumo: (fm('resumo') ?? primeira).slice(0, 160), data: fm('atualizado') ?? fm('data') ?? fs.statSync(f).mtime.toISOString().slice(0, 10) };
}

export function escreverMapa(dir: string): string {
  const linhas: string[] = [];
  const andar = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => b.name.localeCompare(a.name))) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) andar(p);
      else if (e.name.endsWith('.md') && e.name !== 'MAPA.md') {
        const r = resumoDe(p);
        const kb = Math.max(1, Math.round(fs.statSync(p).size / 1024));
        linhas.push(`- \`${path.relative(dir, p).replace(/\\/g, '/')}\` · ${r.data} · ${kb} KB — ${r.resumo}`);
      }
    }
  };
  andar(dir);
  const mapa = `# MAPA do cérebro\n\nAbra só as notas que o pedido precisa. Mais recentes primeiro dentro de cada pasta.\n\n${linhas.join('\n')}\n`;
  fs.writeFileSync(path.join(dir, 'MAPA.md'), mapa);
  return mapa;
}

export function gravarNota(marcaId: string, pasta: string, titulo: string, texto: string, fonte?: string, data = hoje()): string {
  const dir = dirDe(marcaId);
  const sub = PASTAS.includes(pasta) ? pasta : 'pesquisas';
  fs.mkdirSync(path.join(dir, sub), { recursive: true });
  const arq = path.join(dir, sub, `${data}-${slug(titulo) || 'nota'}.md`);
  const resumo = texto.replace(/\s+/g, ' ').trim().slice(0, 150);
  const id = path.basename(dir);
  const links = `**Ligações:** [[${id}/marca|Marca]] · [[${id}/estrategia|Estratégia]]${sub === 'pesquisas' ? ` · [[${id}/concorrentes|Concorrentes]]` : ''}`;
  fs.writeFileSync(arq, nota(titulo, resumo, `${fonte ? `**Fonte:** ${fonte}\n\n` : ''}${texto}`, [sub], links).replace(`atualizado: ${hoje()}`, `data: ${data}`));
  escreverMapa(dir);
  return arq;
}

export type Agente = 'design' | 'web' | 'motion' | 'coordenacao' | 'social' | 'estrategia' | 'trafego' | string;

/** O que cada agente pesquisa. Pauta, Social e Estratégia pesquisam sempre; criação pesquisa quando a peça ganha com isso. */
const PESQUISA: Record<string, string> = {
  coordenacao: 'OBRIGATÓRIO pesquisar antes de planejar: o que acontece nesta semana (datas, sazonalidade, notícias do segmento e da região), como foi a semana passada (pautas/ e checkins/ no cofre) e o que os concorrentes publicaram recentemente.',
  social: 'OBRIGATÓRIO pesquisar: datas e tendências da semana, formatos que estão performando no segmento e o que os concorrentes postaram.',
  estrategia: 'OBRIGATÓRIO pesquisar: concorrentes (oferta, preço, promessa), linguagem do público e dados de mercado com fonte.',
  trafego: 'Pesquise anúncios ativos dos concorrentes (Biblioteca de Anúncios da Meta) e referências de oferta quando o pedido envolver campanha.',
  design: 'Pesquise quando a peça ganhar com isso: referências visuais atuais do segmento, imagens de apoio e fontes (prefira Google Fonts e informe o link para baixar).',
  web: 'Pesquise concorrentes do segmento, linguagem do público e dados com fonte quando a LP ganhar com isso.',
  motion: 'Pesquise fatos do gancho, tendências e áudios do momento quando o vídeo ganhar com isso.',
};

/** Bloco de contexto para o prompt: o mapa (não o cofre) + como navegar + quando pesquisar. */
export function blocoCerebro(m: any, agente: Agente): { texto: string; pasta: string } {
  const pasta = garantirCofre(m);
  const mapa = fs.readFileSync(path.join(pasta, 'MAPA.md'), 'utf8');
  return {
    pasta,
    texto: [
      `CÉREBRO DO CLIENTE (cofre em ${pasta.replace(/\\/g, '/')}). Abaixo só o MAPA. Não leia tudo:`,
      '1. Planeje: quais notas respondem ESTE pedido? 2. Abra com Read no máximo 3 notas (as mais recentes primeiro). 3. Só abra mais se faltar algo que muda o resultado.',
      'O cofre vale mais que suposição: check-ins, transcrições e aprendizados com data mandam sobre o que você imaginaria.',
      `PESQUISA NA INTERNET: ${PESQUISA[agente] ?? PESQUISA.design} Use WebSearch/WebFetch, no máximo 5 buscas, confirme em mais de uma fonte e cite a fonte. Dado sem fonte não entra.`,
      'Se a pesquisa trouxer algo útil para as próximas vezes, inclua no JSON de resposta o campo "paraOCerebro": [{"pasta":"pesquisas|concorrentes","titulo":"...","texto":"...","fonte":"url"}].',
      '',
      mapa,
    ].join('\n'),
  };
}

/** Grava o que o agente devolveu em "paraOCerebro". */
export function guardarDoAgente(marcaId: string, resposta: any) {
  const itens = Array.isArray(resposta?.paraOCerebro) ? resposta.paraOCerebro.slice(0, 5) : [];
  for (const i of itens) if (i?.titulo && i?.texto) gravarNota(marcaId, i.pasta === 'concorrentes' ? 'pesquisas' : i.pasta, String(i.titulo), String(i.texto), i.fonte ? String(i.fonte) : undefined);
}

/** Resumo compacto do cérebro do cliente para o chat (sem depender de tool calls no turno de conversa). */
export function contextoRapidoCerebro(m: any): string {
  if (!m?.id || m.id === 'livre') return '';
  const dir = garantirCofre(m);
  const limpar = (t: string) => t.replace(/^---[\s\S]*?---/, '').replace(/^\*\*Ligações:\*\*.*$/gm, '').trim();
  const lerLimpo = (rel: string, max: number) => {
    const f = path.join(dir, rel);
    if (!fs.existsSync(f)) return '';
    return limpar(fs.readFileSync(f, 'utf8')).slice(0, max);
  };
  const recentes = (sub: string, maxNotas: number, maxChars: number) => {
    const p = path.join(dir, sub);
    if (!fs.existsSync(p)) return [];
    return fs.readdirSync(p)
      .filter((f) => f.endsWith('.md'))
      .sort((a, b) => b.localeCompare(a))
      .slice(0, maxNotas)
      .map((f) => `### ${sub}/${f}\n${limpar(fs.readFileSync(path.join(p, f), 'utf8')).slice(0, maxChars)}`);
  };

  const partes: string[] = [];
  const est = lerLimpo('estrategia.md', 2200);
  if (est && !/## Objetivo atual\s*-\s*A definir[\s\S]*## Ofertas e campanhas\s*-\s*A definir/i.test(est)) {
    partes.push(`## Estratégia atual (${m.nome})\n${est}`);
  }
  const apr = lerLimpo('aprendizados.md', 1000);
  if (apr && !/^#\s*Aprendizados[^\n]*\s*-\s*\(vazio\)$/i.test(apr)) {
    partes.push(`## Aprendizados registrados\n${apr}`);
  }
  const chks = [...recentes('checkins', 2, 1200), ...recentes('transcricoes', 1, 1000)];
  if (chks.length) partes.push(`## Check-ins e reuniões recentes\n${chks.join('\n\n')}`);
  const pautas = recentes('pautas', 1, 1000);
  if (pautas.length) partes.push(`## Último plano da semana\n${pautas[0]}`);
  const mat = lerLimpo('materiais.md', 1200);
  if (mat && !mat.includes('**Pasta no Drive:** não encontrada')) {
    partes.push(`## Materiais e Drive V4\n${mat}`);
  }
  return partes.join('\n\n').slice(0, 7500);
}

async function lerArquivoDrive(abs: string): Promise<string> {
  const ext = path.extname(abs).toLowerCase();
  const buf = fs.readFileSync(abs);
  if (ext === '.pdf') {
    const { extractText, getDocumentProxy } = await import('unpdf');
    const pdf = await getDocumentProxy(new Uint8Array(buf), { isOffscreenCanvasSupported: false, isImageDecoderSupported: false });
    try {
      const { text } = await extractText(pdf, { mergePages: true });
      return String(text ?? '').slice(0, 12_000);
    } finally {
      await pdf.cleanup?.();
    }
  }
  if (ext === '.docx') {
    const mammoth = (await import('mammoth')).default;
    const r = await mammoth.extractRawText({ buffer: buf });
    return r.value.slice(0, 12_000);
  }
  if (ext === '.xlsx' || ext === '.csv') {
    const ExcelJS = (await import('exceljs')).default;
    const wb = new ExcelJS.Workbook();
    if (ext === '.csv') {
      const { Readable } = await import('node:stream');
      await wb.csv.read(Readable.from(buf));
    } else {
      await wb.xlsx.load(buf as unknown as ArrayBuffer);
    }
    const out: string[] = [];
    wb.eachSheet((ws) => {
      out.push(`--- ${ws.name} ---`);
      ws.eachRow({ includeEmpty: false }, (row) => {
        if (out.length < 150) out.push((row.values as unknown[]).slice(1).map((v) => String(v ?? '')).join(' | '));
      });
    });
    return out.join('\n').slice(0, 10_000);
  }
  if (ext === '.pptx') {
    const { execFileSync } = await import('node:child_process');
    const py = "import zipfile,re,sys; z=zipfile.ZipFile(sys.argv[1]); slides=sorted(n for n in z.namelist() if n.startswith('ppt/slides/slide') and n.endswith('.xml')); print('\\n'.join(' '.join(re.findall(r'<a:t[^>]*>([^<]+)</a:t>', z.read(s).decode('utf-8','ignore'))) for s in slides))";
    return execFileSync('python', ['-c', py, abs], { encoding: 'utf8', maxBuffer: 2 * 1024 * 1024 }).slice(0, 12_000);
  }
  const raw = buf.toString('utf8');
  return ext.startsWith('.htm') ? raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 12_000) : raw.slice(0, 12_000);
}

async function sincronizarDriveCliente(m: any) {
  if (!m?.id || m.id === 'livre') throw new Error('Selecione um cliente antes de sincronizar o Drive.');
  if (!resolverDriveProjetos()) {
    return {
      ok: false,
      driveFechado: true,
      erro: 'O Google Drive (ou pasta de projetos configurada) não está acessível neste computador.',
    };
  }
  const drive = pastaDrive(m.nome ?? '', m.id);
  if (!drive) {
    return { ok: false, erro: `Não achei a pasta de "${m.nome}" no Drive da V4.` };
  }
  const dir = garantirCofre(m);
  const id = path.basename(dir);
  const { secoes, legiveis } = mapearDriveV4(drive);
  const lista = (xs?: any[], f = (x: any) => String(x)) => (xs?.length ? xs.map((x) => `- ${f(x)}`).join('\n') : '- (vazio)');
  const mapaDrive = secoes.map((s) => `### ${s.titulo}\n${s.linhas.join('\n')}`).join('\n\n');
  fs.writeFileSync(
    path.join(dir, 'materiais.md'),
    nota(
      `Materiais · ${m.nome}`,
      `Arquivos do cliente no Drive da V4: manual, briefings, criativos, check-ins.`,
      [
        `**Pasta no Drive:** \`${drive.replace(/\\/g, '/')}\``,
        `## Arquivos da marca no app\n${lista(m.arquivos, (a) => `${a.nome} (${a.tipo})${a.url ? ` ${a.url}` : ''}`)}`,
        mapaDrive ? `## Drive da V4 (categorizado)\n${mapaDrive}` : '',
      ].filter(Boolean).join('\n\n'),
      ['materiais'],
      ligacoes(id, 'materiais'),
    ),
  );

  const lidos: { rel: string; cat: string; texto: string }[] = [];
  for (const item of legiveis.slice(0, 6)) {
    try {
      const texto = (await lerArquivoDrive(item.abs)).trim();
      if (texto.length > 80) lidos.push({ rel: item.rel, cat: item.cat, texto: texto.slice(0, 6000) });
    } catch { /* pula arquivo ilegível */ }
  }

  let notasCriadas = 0;
  let resumoSinc = `Pasta encontrada no Drive (${secoes.reduce((n, s) => n + s.linhas.length, 0)} itens mapeados).`;
  if (lidos.length) {
    const prompt = [
      `Você está organizando o cérebro operacional do cliente "${m.nome}" na agência V4 Borges & Co.`,
      'Leia os documentos extraídos do Drive (Handoff, Check-ins/Anotações do Gemini, Briefings, Estratégia) e devolva SOMENTE um JSON válido:',
      '{"estrategiaMd":"markdown limpo com ## Objetivo atual, ## Ofertas e campanhas, ## Público e dores, ## Decisões e restrições","checkins":[{"data":"AAAA-MM-DD","titulo":"título curto","texto":"resumo objetivo com decisões e próximos passos","fonte":"nome do arquivo"}],"resumoSinc":"1-2 frases do que foi atualizado"}',
      '',
      'Documentos:',
      lidos.map((d) => `=== ${d.cat} · ${d.rel} ===\n${d.texto}`).join('\n\n'),
    ].join('\n');
    // Organizar documentos em memória é resumo estruturado: Sonnet, sobe para Opus se o JSON vier quebrado.
    const r = await rodarTextoEscada(prompt, 'coordenacao', 'medio', {
      papel: 'execucao',
      sistema: 'Você organiza documentos da agência V4 em memória estruturada. Responda só com o JSON pedido.',
      limite: 240_000,
    });
    const ini = r.texto.indexOf('{');
    const fim = r.texto.lastIndexOf('}');
    if (ini >= 0 && fim > ini) {
      const j = JSON.parse(r.texto.slice(ini, fim + 1));
      if (typeof j.estrategiaMd === 'string' && j.estrategiaMd.trim()) {
        fs.writeFileSync(
          path.join(dir, 'estrategia.md'),
          nota(`Estratégia · ${m.nome}`, 'Objetivos, ofertas ativas, campanhas, motes e decisões estratégicas (sincronizado do Drive V4).', j.estrategiaMd, ['estrategia'], ligacoes(id, 'estrategia')),
        );
      }
      for (const ch of Array.isArray(j.checkins) ? j.checkins.slice(0, 6) : []) {
        if (!ch?.titulo || !ch?.texto) continue;
        const data = /^\d{4}-\d{2}-\d{2}$/.test(String(ch.data ?? '')) ? String(ch.data) : hoje();
        const arq = path.join(dir, 'checkins', `${data}-${slug(String(ch.titulo)) || 'nota'}.md`);
        if (!fs.existsSync(arq)) {
          gravarNota(m.id, 'checkins', String(ch.titulo), String(ch.texto), ch.fonte ? String(ch.fonte) : undefined, data);
          notasCriadas++;
        }
      }
      if (j.resumoSinc) resumoSinc = String(j.resumoSinc);
    }
  }
  escreverMapa(dir);
  return { ok: true, pastaDrive: drive.replace(/\\/g, '/'), arquivosLidos: lidos.map((x) => x.rel), notasCriadas, resumo: resumoSinc };
}

async function sincronizarTodosDrive(): Promise<{ ok: boolean; driveFechado?: boolean; sincronizados: number; detalhes: { id: string; pasta: string; itens: number }[] }> {
  if (!resolverDriveProjetos()) {
    return { ok: false, driveFechado: true, sincronizados: 0, detalhes: [] };
  }
  if (!fs.existsSync(RAIZ_CEREBRO)) return { ok: true, sincronizados: 0, detalhes: [] };
  const dirs = fs.readdirSync(RAIZ_CEREBRO, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'livre');
  const detalhes: { id: string; pasta: string; itens: number }[] = [];
  for (const d of dirs) {
    const id = d.name;
    const pastaC = path.join(RAIZ_CEREBRO, id);
    const marcaMd = path.join(pastaC, 'marca.md');
    const nomeMatch = fs.existsSync(marcaMd) ? fs.readFileSync(marcaMd, 'utf8').match(/^#\s*([^\n]+)/m)?.[1] : undefined;
    const nome = (nomeMatch || id.replace(/-/g, ' ')).trim();
    const drive = pastaDrive(nome, id);
    if (!drive) continue;
    const { secoes } = mapearDriveV4(drive);
    const mapaDrive = secoes.map((s) => `### ${s.titulo}\n${s.linhas.join('\n')}`).join('\n\n');
    const itens = secoes.reduce((n, s) => n + s.linhas.length, 0);
    fs.writeFileSync(
      path.join(pastaC, 'materiais.md'),
      nota(
        `Materiais · ${nome}`,
        `Arquivos do cliente no Drive da V4: manual, briefings, criativos, check-ins.`,
        [`**Pasta no Drive:** \`${drive.replace(/\\/g, '/')}\``, mapaDrive ? `## Drive da V4 (categorizado)\n${mapaDrive}` : ''].filter(Boolean).join('\n\n'),
        ['materiais'],
        ligacoes(id, 'materiais'),
      ),
    );
    escreverMapa(pastaC);
    detalhes.push({ id, pasta: drive.replace(/\\/g, '/'), itens });
  }
  return { ok: true, sincronizados: detalhes.length, detalhes };
}

function corpo(req: any): Promise<any> {
  return new Promise((ok) => {
    let s = '';
    req.on('data', (c: Buffer) => (s += c));
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { ok({}); } });
  });
}

export function cerebroIA(): Plugin {
  return {
    name: 'bot-design-cerebro',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/cerebro/')) return next();
        const json = (d: unknown) => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(d)); };
        try {
          if (req.method === 'GET' && req.url.startsWith('/api/cerebro/mapa')) {
            const id = new URL(req.url, 'http://x').searchParams.get('marca') ?? 'livre';
            const pasta = dirDe(id);
            return json({ pasta, mapa: fs.existsSync(path.join(pasta, 'MAPA.md')) ? fs.readFileSync(path.join(pasta, 'MAPA.md'), 'utf8') : '' });
          }
          if (req.method === 'GET' && req.url.startsWith('/api/cerebro/grafo')) {
            const dir = dirDe(new URL(req.url, 'http://x').searchParams.get('marca') ?? 'livre');
            const id = path.basename(dir);
            const nos: { id: string; grupo: string }[] = [];
            const arestas: [string, string][] = [];
            const andar = (d: string) => {
              if (!fs.existsSync(d)) return;
              for (const e of fs.readdirSync(d, { withFileTypes: true })) {
                const p = path.join(d, e.name);
                if (e.isDirectory()) { andar(p); continue; }
                if (!e.name.endsWith('.md') || e.name === 'MAPA.md') continue;
                const rel = path.relative(dir, p).replace(/\\/g, '/').replace(/\.md$/, '');
                nos.push({ id: rel, grupo: rel.includes('/') ? rel.split('/')[0] : 'notas' });
                for (const m of fs.readFileSync(p, 'utf8').matchAll(/\[\[([^\]|#]+)/g)) {
                  const alvo = m[1].trim().replace(new RegExp(`^${id}/`), '');
                  if (alvo !== '_INDEX' && !alvo.includes('/../')) arestas.push([rel, alvo]);
                }
              }
            };
            andar(dir);
            const ids = new Set(nos.map((n) => n.id));
            return json({ nos, arestas: arestas.filter(([a, b]) => ids.has(b) && a !== b) });
          }
          if (req.method === 'GET' && req.url.startsWith('/api/cerebro/ler')) {
            const q = new URL(req.url, 'http://x').searchParams;
            const f = notaDe(q.get('marca') ?? 'livre', q.get('arq') ?? '');
            if (!f || !fs.existsSync(f)) return json({ erro: 'Nota não encontrada' });
            return json({ texto: fs.readFileSync(f, 'utf8'), caminho: f.replace(/\\/g, '/') });
          }
          const b = await corpo(req);
          if (req.url.startsWith('/api/cerebro/semear-todos')) {
            const marcas = Array.isArray(b.marcas) ? b.marcas.filter((m: any) => m?.id && m.id !== 'livre') : [];
            for (const m of marcas) garantirCofre(m);
            escreverIndice(marcas);
            return json({ total: marcas.length, raiz: RAIZ_CEREBRO.replace(/\\/g, '/') });
          }
          if (req.url.startsWith('/api/cerebro/salvar')) {
            const f = b.marca && notaDe(String(b.marca), String(b.arq ?? ''));
            if (!f || typeof b.texto !== 'string') return json({ erro: 'Nota inválida' });
            fs.mkdirSync(path.dirname(f), { recursive: true });
            fs.writeFileSync(f, b.texto);
            escreverMapa(dirDe(String(b.marca)));
            return json({ ok: true });
          }
          if (req.url.startsWith('/api/cerebro/semear')) return json({ pasta: garantirCofre(b.marca) });
          if (req.url.startsWith('/api/cerebro/sincronizar-todos')) {
            return json(await sincronizarTodosDrive());
          }
          if (req.url.startsWith('/api/cerebro/sincronizar-drive')) {
            return json(await sincronizarDriveCliente(b.marca));
          }
          if (req.url.startsWith('/api/cerebro/nota')) {
            if (!b.marca?.id || !b.texto) return json({ erro: 'Falta marca ou texto' });
            garantirCofre(b.marca);
            return json({ arquivo: gravarNota(b.marca.id, b.pasta, b.titulo ?? 'Nota', b.texto, b.fonte, b.data) });
          }
          return next();
        } catch (e) {
          return json({ erro: e instanceof Error ? e.message : 'Falha' });
        }
      });
    },
  };
}
