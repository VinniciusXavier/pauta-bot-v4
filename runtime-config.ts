/**
 * Configuração portável do Pauta Bot / Bot Design (sem depender de caminhos fixos do PC do autor).
 * Prioriza sempre o que está empacotado dentro do app (runtime/skills, bin/) e usa ~/.pauta-bot/config.json
 * para preferências opcionais do usuário (Drive, PhotoCraft CLI, pasta extra de skills).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const PASTA_DADOS = process.env.PAUTA_BOT_HOME || path.join(os.homedir(), '.pauta-bot');
/** Pasta antiga do Bot Design (login e chave do Magnific, entrada, organizadores). */
export const PASTA_LEGADO = process.env.PAUTA_BOT_LEGADO || path.join(os.homedir(), '.bot-design');
export const PASTA_CEREBRO = process.env.PAUTA_BOT_CEREBRO || path.join(PASTA_LEGADO, 'cerebro');
export const PASTA_NAVEGADOR_PERFIL = path.join(PASTA_DADOS, 'navegador-perfil');
export const SKILLS_INTERNAS = path.join(process.cwd(), 'runtime', 'skills');

export const CRAFTS_LISTA = [
  'photocraft',
  'figcraft',
  'vectorcraft',
  'effectcraft',
  'filmcraft',
  'pdfcraft',
  'deckcraft',
] as const;
export type NomeCraft = (typeof CRAFTS_LISTA)[number];

const ARQ_CONFIG = path.join(PASTA_DADOS, 'config.json');

export interface ConfigRuntime {
  driveProjetos?: string;
  photocraftCli?: string;
  craftsDir?: string;
  skillsExtras?: string;
  perfil?: { nome?: string; funcao?: string; agencia?: string; /** id da marca que é o perfil pessoal do usuário (ex.: xavier-webp). */ marcaPropria?: string };
  navegadorPermitido?: boolean;
  modoTrabalho?: 'auto' | 'computador' | 'navegador' | 'desligado';
}

export function lerConfigRuntime(): ConfigRuntime {
  try {
    if (fs.existsSync(ARQ_CONFIG)) {
      return JSON.parse(fs.readFileSync(ARQ_CONFIG, 'utf8')) || {};
    }
  } catch { /* config inválida: usa padrão */ }
  return {};
}

export function salvarConfigRuntime(patch: Partial<ConfigRuntime>): ConfigRuntime {
  const atual = lerConfigRuntime();
  const novo: ConfigRuntime = { ...atual, ...patch };
  fs.mkdirSync(PASTA_DADOS, { recursive: true });
  fs.writeFileSync(ARQ_CONFIG, JSON.stringify(novo, null, 2));
  return novo;
}

/** Todas as pastas de skills existentes em ordem de prioridade (skills internas do app primeiro). */
export function pastasSkillsBusca(): string[] {
  const cfg = lerConfigRuntime();
  const candidatas = [
    SKILLS_INTERNAS,
    process.env.BOT_DESIGN_SKILLS,
    cfg.skillsExtras,
    path.join(os.homedir(), '.claude', 'skills'),
    path.join(os.homedir(), '.agents', 'skills'),
  ].filter((p): p is string => !!p && p.trim().length > 0);
  const unicas = [...new Set(candidatas.map((p) => path.resolve(p)))];
  return unicas.filter((p) => fs.existsSync(p));
}

/** Pasta principal de skills (para leitura/listagem/gravação). */
export function resolverPastaSkills(): string {
  const cfg = lerConfigRuntime();
  const candidatas = [
    process.env.BOT_DESIGN_SKILLS,
    cfg.skillsExtras,
    SKILLS_INTERNAS,
    path.join(os.homedir(), '.claude', 'skills'),
  ].filter((p): p is string => !!p && p.trim().length > 0);
  for (const p of candidatas) {
    if (fs.existsSync(p)) return path.resolve(p);
  }
  return SKILLS_INTERNAS;
}

/** Procura um arquivo dentro de uma skill nas pastas configuradas (ex.: 'criativos', 'SKILL.md'). */
export function resolverSkillArquivo(nome: string, rel = 'SKILL.md'): string | undefined {
  for (const raiz of pastasSkillsBusca()) {
    const p = path.join(raiz, nome, rel);
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

/** Localiza qualquer binário do pacote ArtCraft/*Craft (prioriza ./bin dentro do app). */
export function resolverCraftCli(nome: NomeCraft): string | undefined {
  const cfg = lerConfigRuntime();
  const binName = process.platform === 'win32' ? `${nome}-cli.exe` : `${nome}-cli`;
  const envKey = `${nome.toUpperCase()}_CLI`;
  const candidatas = [
    process.env[envKey],
    nome === 'photocraft' ? cfg.photocraftCli : undefined,
    cfg.craftsDir ? path.join(cfg.craftsDir, binName) : undefined,
    path.join(process.cwd(), 'bin', binName),
    path.join(os.homedir(), '.cargo', 'bin', binName),
  ].filter((p): p is string => !!p && p.trim().length > 0);
  return candidatas.find((arquivo) => {
    if (process.platform !== 'win32' && /\.exe$/i.test(arquivo)) return false;
    try {
      fs.accessSync(arquivo, fs.constants.X_OK);
      return fs.statSync(arquivo).isFile();
    } catch { return false; }
  });
}

export function resolverPacoteCraft() {
  const pastaBin = path.resolve(process.cwd(), 'bin');
  return CRAFTS_LISTA.map((nome) => {
    const caminho = resolverCraftCli(nome);
    return {
      nome,
      caminho,
      empacotadoNoApp: !!(caminho && path.resolve(caminho).startsWith(pastaBin + path.sep)),
      disponivel: !!caminho,
    };
  });
}

/** Localiza o binário do PhotoCraft CLI de forma portável. */
export function resolverPhotoCraftCli(): string | undefined {
  return resolverCraftCli('photocraft');
}

/** Pasta do Drive de projetos (opcional; nunca quebra em outro PC). */
export function resolverDriveProjetos(): string | undefined {
  const cfg = lerConfigRuntime();
  const candidatas = [
    process.env.PAUTA_BOT_DRIVE,
    cfg.driveProjetos,
    'G:/Drives compartilhados/Time - V4 Borges&Co/1. Áreas/3. Operações/1. Projetos',
  ].filter((p): p is string => !!p && p.trim().length > 0);
  for (const p of candidatas) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

/** Edição do app Desktop: 'limpo' é a versão distribuída para terceiros (sem clientes nem marca da V4). */
export const EDICAO_LIMPA = process.env.PAUTA_BOT_EDICAO === 'limpo';

/** Como os prompts se referem à agência: "agência V4" na edição V4; a agência do perfil (ou só "agência") na limpa. */
export function rotuloAgencia(): string {
  if (!EDICAO_LIMPA) return 'agência V4';
  const a = lerConfigRuntime().perfil?.agencia?.trim();
  return a ? `agência ${a}` : 'agência';
}
