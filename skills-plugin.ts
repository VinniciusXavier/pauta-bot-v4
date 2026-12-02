/**
 * Liga o Bot Design às skills reais em ~/.claude/skills (a mesma pasta que o Codex lê por junção em ~/.agents/skills).
 * - GET  /api/skills        → skills ligadas, com as regras lidas dos arquivos agora.
 * - POST /api/skills/regra  → grava uma regra nova DENTRO da skill (vira verdade para Claude Code e Codex também).
 * - Observa as pastas: quando um arquivo muda, avisa a tela pelo evento 'skills:mudou'.
 * Só roda no servidor de desenvolvimento (localhost). Sem ele, o app usa a cópia de src/data/base.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { resolverPastaSkills, resolverSkillArquivo } from './runtime-config';

const NOVOS = '## Aprendizados novos (registrados pelo Bot Design)';

type Bot = 'web' | 'design' | 'motion' | 'coordenacao' | 'estrategia' | 'trafego' | 'social' | '*';
interface Fonte { arq: string; secao?: RegExp; licoes?: boolean }
interface Ligacao { skill: string; bot: Bot; papel: string; fontes: Fonte[]; grava: 'licoes' | 'skill' | null }

/** Todas as skills ativas ligadas ao PautaBot (método criativo, anti-IA/humanizer, estratégia, copy, motion e web). */
const MAPA: Ligacao[] = [
  { skill: 'criativos', bot: 'design', papel: 'Método criativo principal, do briefing ao PSD', grava: 'licoes', fontes: [{ arq: 'references/licoes.md', licoes: true }, { arq: 'SKILL.md', secao: /Regras duras/i }] },
  { skill: 'criativos-estudo', bot: 'design', papel: 'Estudo camada por camada para virar modelo de cliente', grava: null, fontes: [] },
  { skill: 'biblioteca-estilos', bot: 'design', papel: 'Estilos, paletas e fontes por segmento', grava: null, fontes: [] },
  { skill: 'copy-social', bot: 'design', papel: 'Copy de post, carrossel, legenda e anúncio', grava: 'skill', fontes: [] },
  { skill: 'gerador-prompts-imagem', bot: 'design', papel: 'Direção fotográfica e prompts de imagem', grava: null, fontes: [] },
  { skill: 'logo-design', bot: 'design', papel: 'Regras e aplicações de logotipo', grava: null, fontes: [] },
  { skill: 'vectorcraft-ilustracao', bot: 'design', papel: 'Vetor, ícone, logo e mascote', grava: 'skill', fontes: [{ arq: 'SKILL.md', secao: /Regras que não se negociam/i }] },
  { skill: 'humanizer', bot: '*', papel: 'Humanização em PT-BR (remove cara de IA em todos os agentes)', grava: null, fontes: [{ arq: 'SKILL.md', secao: /Padrões de IA proibidos/i }] },
  { skill: 'unslop', bot: '*', papel: 'Filtro anti-AI-slop em copy, briefings, check-ins e chat', grava: null, fontes: [] },
  { skill: 'social-media-estrategia', bot: 'social', papel: 'Diagnóstico, pilares, calendário editorial e relatório', grava: null, fontes: [] },
  { skill: 'marketinghub', bot: 'estrategia', papel: 'Posicionamento, voz de marca e revisão de alegações', grava: null, fontes: [] },
  { skill: 'estudio-instagram', bot: 'social', papel: 'Rotina semanal de Reels e análise de métricas', grava: null, fontes: [] },
  { skill: 'motion', bot: 'motion', papel: 'Vídeo, motion, ganchos, voz e trilha', grava: 'skill', fontes: [{ arq: 'SKILL.md', secao: /Regras de motion|O LOOP/i }] },
  { skill: 'motion-explicativo', bot: 'motion', papel: 'Vídeos explicativos em camadas', grava: null, fontes: [] },
  { skill: 'figma-para-greatpages', bot: 'web', papel: 'LP do Figma para HTML no Greatpages', grava: 'skill', fontes: [{ arq: 'SKILL.md', secao: /Armadilhas/i }] },
  { skill: 'impeccable', bot: 'web', papel: 'Revisão e polimento de interface', grava: null, fontes: [] },
  { skill: 'design', bot: '*', papel: 'Roteador: qual skill é dona de cada assunto', grava: null, fontes: [] },
  { skill: 'creative-studio-hub', bot: '*', papel: 'Como operar os apps *Craft locais', grava: null, fontes: [] },
  { skill: 'antigravity-agents', bot: 'coordenacao', papel: 'Quando delegar ao Antigravity', grava: 'skill', fontes: [{ arq: 'SKILL.md', secao: /^Regras/i }] },
  { skill: 'handoff', bot: 'coordenacao', papel: 'Passar o trabalho para outro chat', grava: null, fontes: [] },
];

const limpar = (t: string) =>
  t
    .replace(/\*\*|`|__/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

const curto = (t: string) => {
  if (t.length <= 170) return t;
  const corte = t.slice(0, 170);
  const fim = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('; '));
  return (fim > 80 ? corte.slice(0, fim + 1) : corte.replace(/\s\S*$/, '')) + '…';
};

function idDe(skill: string, texto: string) {
  let h = 0;
  for (const c of texto.slice(0, 60)) h = (h * 31 + c.charCodeAt(0)) | 0;
  return `${skill}:${(h >>> 0).toString(36)}`;
}

function frontmatter(md: string) {
  const m = md.match(/^---\n([\s\S]*?)\n---/);
  const desc = m?.[1].match(/description:\s*(.+)/)?.[1] ?? '';
  return limpar(desc.replace(/^["']|["']$/g, ''));
}

/** Itens de lista de primeiro nível dentro das seções cujo título casa com o padrão. */
function itensDaSecao(md: string, padrao: RegExp) {
  const linhas = md.split(/\r?\n/);
  const out: string[] = [];
  let dentro = false;
  let nivel = 0;
  for (const l of linhas) {
    const h = l.match(/^(#{1,4})\s+(?:\d+(?:\.\d+)?\.?\s+)?(.*)$/);
    if (h) {
      if (dentro && h[1].length <= nivel) dentro = false;
      if (padrao.test(h[2]) || h[2].startsWith(NOVOS.slice(3))) { dentro = true; nivel = h[1].length; }
      continue;
    }
    if (!dentro) continue;
    const it = l.match(/^(?:-|\d+\.)\s+(.*)$/);
    if (it) out.push(it[1]);
    else if (/^\s{2,}\S/.test(l) && out.length) out[out.length - 1] += ' ' + l.trim();
  }
  return out;
}

function dirDaSkill(skill: string) {
  const arq = resolverSkillArquivo(skill, 'SKILL.md');
  return arq ? path.dirname(arq) : path.join(resolverPastaSkills(), skill);
}

function lerSkill(lig: Ligacao) {
  const dir = dirDaSkill(lig.skill);
  const skillMd = path.join(dir, 'SKILL.md');
  if (!fs.existsSync(skillMd)) return { ...semRegex(lig), existe: false, descricao: '', atualizada: null, regras: [] };
  let atualizada = 0;
  const regras: { id: string; texto: string; fonte: string }[] = [];
  const md = fs.readFileSync(skillMd, 'utf8');
  atualizada = Math.max(atualizada, fs.statSync(skillMd).mtimeMs);

  for (const f of lig.fontes) {
    const p = path.join(dir, f.arq);
    if (!fs.existsSync(p)) continue;
    atualizada = Math.max(atualizada, fs.statSync(p).mtimeMs);
    const txt = fs.readFileSync(p, 'utf8');
    if (f.licoes) {
      for (const m of txt.matchAll(/^- (L-\d+) · (?:[\d/]+ · )?(.+)$/gm)) {
        regras.push({ id: `${lig.skill}:${m[1]}`, texto: curto(limpar(m[2])), fonte: `${lig.skill} · ${m[1]}` });
      }
    } else if (f.secao) {
      for (const it of itensDaSecao(txt, f.secao)) {
        const t = curto(limpar(it));
        if (t.length > 8) regras.push({ id: idDe(lig.skill, t), texto: t, fonte: lig.skill });
      }
    }
  }
  // Seção de aprendizados novos, em qualquer skill que aceite gravação
  if (!lig.fontes.some((f) => f.arq === 'SKILL.md')) {
    for (const it of itensDaSecao(md, /^$/)) {
      const t = curto(limpar(it));
      regras.push({ id: idDe(lig.skill, t), texto: t, fonte: `${lig.skill} · novo` });
    }
  }
  const vistos = new Set<string>();
  return {
    ...semRegex(lig),
    existe: true,
    descricao: curto(frontmatter(md)),
    atualizada: new Date(atualizada).toISOString(),
    regras: regras.filter((r) => (vistos.has(r.id) ? false : (vistos.add(r.id), true))),
  };
}

const semRegex = (l: Ligacao) => ({ id: l.skill, bot: l.bot, papel: l.papel, grava: l.grava });

function gravarRegra(skill: string, texto: string) {
  const lig = MAPA.find((l) => l.skill === skill);
  if (!lig || !lig.grava) throw new Error('Essa skill não aceita gravação pelo Bot Design.');
  const t = texto.replace(/[\r\n]+/g, ' ').trim();
  if (t.length < 4 || t.length > 400) throw new Error('Regra vazia ou longa demais.');
  const hoje = new Date();
  const dd = String(hoje.getDate()).padStart(2, '0');
  const mm = String(hoje.getMonth() + 1).padStart(2, '0');
  const dir = dirDaSkill(skill);

  if (lig.grava === 'licoes') {
    const p = path.join(dir, 'references', 'licoes.md');
    const atual = fs.readFileSync(p, 'utf8');
    const n = Math.max(0, ...[...atual.matchAll(/^- L-(\d+)/gm)].map((m) => Number(m[1]))) + 1;
    const cod = `L-${String(n).padStart(2, '0')}`;
    fs.appendFileSync(p, `${atual.endsWith('\n') ? '' : '\n'}- ${cod} · ${dd}/${mm}/${hoje.getFullYear()} · ${t} (registrada pelo Bot Design)\n`);
    const diario = path.join(dir, 'aprendizados.md');
    if (fs.existsSync(diario)) fs.appendFileSync(diario, `- ${dd}/${mm}/${hoje.getFullYear()} · lição ${cod}: ${t.slice(0, 100)} · fonte: Bot Design · aprovada pelo usuário\n`);
    return cod;
  }
  const p = path.join(dir, 'SKILL.md');
  let md = fs.readFileSync(p, 'utf8');
  if (!md.includes(NOVOS)) md = `${md.trimEnd()}\n\n${NOVOS}\n\nRegras aprovadas pelo usuário no Bot Design. Valem como as regras acima.\n\n`;
  else if (!md.endsWith('\n')) md += '\n';
  md += `- ${t} (${dd}/${mm}/${hoje.getFullYear()})\n`;
  fs.writeFileSync(p, md, 'utf8');
  return 'ok';
}

export function skillsVivas(): Plugin {
  return {
    name: 'bot-design-skills',
    configureServer(server) {
      const pastaBase = resolverPastaSkills();
      for (const l of MAPA) server.watcher.add(dirDaSkill(l.skill));
      let timer: NodeJS.Timeout | undefined;
      const avisar = (arq: string) => {
        if (!path.resolve(arq).startsWith(path.resolve(pastaBase))) return;
        clearTimeout(timer);
        timer = setTimeout(() => server.ws.send({ type: 'custom', event: 'skills:mudou' }), 250);
      };
      server.watcher.on('change', avisar);
      server.watcher.on('add', avisar);
      server.watcher.on('unlink', avisar);

      server.middlewares.use('/api/skills', (req, res) => {
        const json = (code: number, body: unknown) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(body));
        };
        if (req.method === 'GET' && (req.url === '/' || req.url === '' || req.url?.startsWith('/?'))) {
          try {
            return json(200, { pasta: resolverPastaSkills(), skills: MAPA.map(lerSkill) });
          } catch (e) {
            return json(500, { erro: String(e) });
          }
        }
        if (req.method === 'POST' && req.url === '/regra') {
          let corpo = '';
          req.on('data', (c) => (corpo += c));
          req.on('end', () => {
            try {
              const { skill, texto } = JSON.parse(corpo || '{}');
              return json(200, { ok: true, codigo: gravarRegra(String(skill), String(texto)) });
            } catch (e) {
              return json(400, { erro: e instanceof Error ? e.message : String(e) });
            }
          });
          return;
        }
        json(404, { erro: 'rota desconhecida' });
      });
    },
  };
}
