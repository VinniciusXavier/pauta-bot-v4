/**
 * Carregador central das skills reais (priorizando runtime/skills empacotadas no app,
 * com fallback opcional para ~/.claude/skills e ~/.agents/skills)
 * para injetar método criativo, copy, estratégia, unslop e humanizer em TODOS os agentes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { resolverSkillArquivo } from './runtime-config';

const LIMITE_SKILL_CRIATIVOS = 256 * 1024;
export const LIMITE_CONTRATO_CRIATIVO = 6 * 1024;
const ABRE_CONTRATO = /^<!-- PAUTA:CREATIVE-CONTRACT v1 -->[ \t]*$/;
const FECHA_CONTRATO = /^<!-- \/PAUTA:CREATIVE-CONTRACT -->[ \t]*$/;

/** Só um par de marcadores, em linhas próprias. Retorna o bloco inteiro ou nada. */
export function extrairSkillCriativos(md: string): { contrato: string; legado: string } {
  if (Buffer.byteLength(md) > LIMITE_SKILL_CRIATIVOS || md.includes('\0')) return { contrato: '', legado: '' };
  const marcadores = Array.from(md.matchAll(/^[ \t]*<!--[ \t]*\/?[ \t]*PAUTA:CREATIVE-CONTRACT\b[^\r\n]*/gim));
  if (!marcadores.length) return { contrato: '', legado: md };
  const [abre, fecha] = marcadores;
  if (marcadores.length === 2 && ABRE_CONTRATO.test(abre[0]) && FECHA_CONTRATO.test(fecha[0])) {
    const inicio = abre.index! + abre[0].length;
    const fim = fecha.index! + fecha[0].length;
    const contrato = md.slice(inicio, fecha.index).replace(/^\r?\n/, '').replace(/\r?\n$/, '');
    if (contrato.trim() && Buffer.byteLength(contrato) <= LIMITE_CONTRATO_CRIATIVO) {
      return { contrato, legado: md.slice(0, abre.index) + md.slice(fim).replace(/^\r?\n/, '') };
    }
  }
  // Fallback: descarte da primeira marca até o último fecho. Sem fecho,
  // retome apenas numa próxima seção numerada conhecida do documento legado.
  const ultimo = marcadores[marcadores.length - 1];
  const fim = ultimo.index! + ultimo[0].length;
  const depois = md.slice(fim).replace(/^\r?\n/, '');
  const secaoLegada = depois.search(/^## [3-8]\. /m);
  const sobrou = /^[ \t]*<!--[ \t]*\/[ \t]*PAUTA:CREATIVE-CONTRACT\b/i.test(ultimo[0])
    ? depois
    : (secaoLegada >= 0 ? depois.slice(secaoLegada) : '');
  return { contrato: '', legado: md.slice(0, abre.index) + sobrou };
}

/** Leitura limitada mesmo se o arquivo crescer entre abrir e ler. Fonte canônica: runtime empacotado primeiro. */
export function lerSkillCriativos(arquivo = resolverSkillArquivo('criativos')) {
  if (!arquivo) return { contrato: '', legado: '' };
  let fd: number | undefined;
  try {
    fd = fs.openSync(arquivo, fs.constants.O_RDONLY | (fs.constants.O_NONBLOCK ?? 0));
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || stat.size > LIMITE_SKILL_CRIATIVOS) return { contrato: '', legado: '' };
    const bytes = Buffer.alloc(stat.size + 1);
    let total = 0;
    while (total < bytes.length) {
      const n = fs.readSync(fd, bytes, total, bytes.length - total, null);
      if (!n) break;
      total += n;
    }
    if (total !== stat.size) return { contrato: '', legado: '' };
    return extrairSkillCriativos(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, total)));
  } catch {
    return { contrato: '', legado: '' };
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

export function blocoContratoCriativo(contrato = lerSkillCriativos().contrato): string {
  return contrato ? 'CONTRATO CRIATIVO (skill criativos v1):\n' + contrato : '';
}

function lerSkill(nome: string, rel = 'SKILL.md'): string {
  const p = resolverSkillArquivo(nome, rel);
  if (p && fs.existsSync(p)) {
    return fs.readFileSync(p, 'utf8').replace(/^---[\s\S]*?---\s*/, '').trim();
  }
  return '';
}

function extrairTrecho(md: string, regex: RegExp, max = 1200): string {
  if (!md) return '';
  const m = md.match(regex);
  return (m?.[0] ?? md).slice(0, max).trim();
}

/** Regras obrigatórias de Humanizer + Unslop para TODOS os agentes (zero cara de IA). */
export function blocoHumanizerUnslop(): string {
  const hum = lerSkill('humanizer');
  const unslopTaboo = lerSkill('unslop', path.join('references', 'taboo-phrases.md'));
  const extras = unslopTaboo
    ? unslopTaboo.split(/\r?\n/).filter((l) => l.startsWith('- ')).slice(0, 12).join(' ')
    : '';
  return [
    'FILTRO ANTI-IA OBRIGATÓRIO (skills humanizer + unslop):',
    '- Escreva como profissional humano da agência V4 em português do Brasil natural, direto e específico.',
    '- PROIBIDO: contrastes mecânicos ("não é apenas X, é Y", "mais do que X, é Y"), clichês de IA ("mergulhar", "desbloquear", "elevar", "potencializar", "robusto", "jornada", "ecossistema", "revolucionar", "cenário atual", "vale ressaltar", "fundamental destacar"), tríades artificiais (3 adjetivos em fila), aberturas bajuladoras ("Com certeza!", "Ótima ideia!") e excesso de travessão (—).',
    '- Antes de devolver, passe pelo pente fino mental: "o que ainda soa como texto de IA aqui?" e corte.',
    extras ? `- Evite também padrões catalogados no Unslop: ${extras.slice(0, 500)}` : '',
    hum ? '' : '',
  ].filter(Boolean).join('\n');
}

/** Injeta as skills especializadas do Vinicius conforme o agente que está executando. */
export function blocoSkillsAgente(bot: string): string {
  const partes: string[] = [];

  if (bot === 'design') {
    const criativos = lerSkillCriativos();
    const copy = lerSkill('copy-social');
    const promptImg = lerSkill('gerador-prompts-imagem');
    if (criativos.contrato) {
      partes.push(blocoContratoCriativo(criativos.contrato));
    } else if (criativos.legado) {
      partes.push('MÉTODO CRIATIVO PRINCIPAL (skill criativos):\n' + extrairTrecho(criativos.legado.replace(/^---[\s\S]*?---\s*/, '').trim(), /## 2\. Fluxo de criar[\s\S]*?(?=\n## 5\.)/, 2200));
    }
    if (copy) {
      partes.push('COPY DE ANÚNCIO/POST (skill copy-social):\n' + extrairTrecho(copy, /## 1\. Hooks[\s\S]*?(?=\n## 3\.)/, 1100));
    }
    if (promptImg) {
      partes.push('DIREÇÃO DE FOTO/IMAGEM (skill gerador-prompts-imagem):\n' + promptImg.slice(0, 700));
    }
  } else if (bot === 'estrategia' || bot === 'trafego' || bot === 'social' || bot === 'coordenacao') {
    const sm = lerSkill('social-media-estrategia');
    const copy = lerSkill('copy-social');
    const mh = lerSkill('marketinghub');
    if (sm) partes.push('ESTRATÉGIA & PLANEJAMENTO (skill social-media-estrategia):\n' + extrairTrecho(sm, /## 1\. Estratégia[\s\S]*?(?=\n## 3\.)/, 1500));
    if (copy) partes.push('COPY & GANCHOS (skill copy-social):\n' + extrairTrecho(copy, /## 1\. Hooks[\s\S]*?(?=\n## 2\.)/, 1000));
    if (mh) partes.push('VOZ DE MARCA & ALEGAÇÕES (skill marketinghub):\n' + mh.slice(0, 900));
  } else if (bot === 'motion') {
    const mot = lerSkill('motion');
    const copy = lerSkill('copy-social');
    if (mot) partes.push('MÉTODO MOTION (skill motion):\n' + mot.slice(0, 1400));
    if (copy) partes.push('HOOKS DE VÍDEO (skill copy-social):\n' + extrairTrecho(copy, /## 1\. Hooks[\s\S]*?(?=\n## 2\.)/, 800));
  } else if (bot === 'web') {
    const gp = lerSkill('figma-para-greatpages');
    const imp = lerSkill('impeccable');
    if (gp) partes.push('GREATPAGEs & CONVERSÃO (skill figma-para-greatpages):\n' + gp.slice(0, 1200));
    if (imp) partes.push('POLIMENTO DE INTERFACE (skill impeccable):\n' + imp.slice(0, 900));
  }

  return partes.filter(Boolean).join('\n\n');
}
