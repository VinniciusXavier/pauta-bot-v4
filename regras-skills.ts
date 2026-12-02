/**
 * Carregador central das skills reais (priorizando runtime/skills empacotadas no app,
 * com fallback opcional para ~/.claude/skills e ~/.agents/skills)
 * para injetar método criativo, copy, estratégia, unslop e humanizer em TODOS os agentes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { resolverSkillArquivo } from './runtime-config';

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
    const criativos = lerSkill('criativos');
    const copy = lerSkill('copy-social');
    const promptImg = lerSkill('gerador-prompts-imagem');
    if (criativos) {
      partes.push('MÉTODO CRIATIVO PRINCIPAL (skill criativos):\n' + extrairTrecho(criativos, /## 2\. Fluxo de criar[\s\S]*?(?=\n## 5\.)/, 2200));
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
