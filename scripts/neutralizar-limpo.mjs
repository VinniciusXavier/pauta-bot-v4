// Edição limpa: tira do app montado o nome do Vinicius, os caminhos do PC dele e os nomes dos clientes da V4.
// Roda no afterPack do electron-builder (depois de copiar os arquivos, antes de gerar o instalador),
// então os arquivos originais do projeto não mudam.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const EXT_TEXTO = new Set(['.md', '.txt', '.json', '.yaml', '.yml', '.html', '.csv', '.js', '.mjs', '.cjs', '.py', '.ps1', '.ts', '.css', '.svg', '.xml', '.toml']);

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Nomes e ids de clientes, do mais longo para o mais curto (evita trocar pedaço antes do nome inteiro). */
function termosClientes() {
  const lista = JSON.parse(fs.readFileSync(path.join(AQUI, 'clientes-v4.json'), 'utf8'));
  const termos = new Set();
  for (const [id, nome] of lista) {
    termos.add(id);
    termos.add(nome);
    const base = nome.replace(/\s*\(.*\)\s*$/, '').trim();
    termos.add(base);
    const dentro = nome.match(/\(([^)]+)\)/)?.[1];
    if (dentro) termos.add(dentro.replace(/^@/, ''));
  }
  // Apelidos curtos usados nas skills e lições.
  ['Virtual Space', 'Natlaser', 'Gaya', 'Atlas', 'Holam', 'GetLib', 'Barateiro', 'Xavier', 'xavier.webp', 'XAVIER.WEBP', 'Guapi', 'Tekmark', 'Telafer', 'Auditrax', 'Infolink', 'Enbex', 'Emiguel', 'Metalvale', 'Fertela', 'Castanieri', 'Canastra', 'Piemonte', 'Tatiane Mosso', 'AdvTurbo', 'Roar']
    .forEach((t) => termos.add(t));
  return [...termos].filter((t) => t && t.length >= 3).sort((a, b) => b.length - a.length);
}

function montarTrocas() {
  const trocas = [
    // Caminhos do PC do Vinicius (não existem em outro computador).
    [/[A-Za-z]:(?:\\\\|\\|\/)+Users(?:\\\\|\\|\/)+vinni/gi, '~'],
    [/[A-Za-z]:(?:\\\\|\\|\/)+Drives compartilhados[^\s`"')\]]*/gi, '<pasta do Drive>'],
    // Nome do Vinicius.
    [/\bVINICIUS\b/g, 'USUARIO'],
    [/\b(do|pelo|ao|pro|no|o|O|de)\s+Vin[ií]cius\b/g, (_m, p) => `${p} usuário`],
    [/\bVin[ií]cius\b/g, 'o usuário'],
    [/vin[ií]cius/gi, 'usuario'],
    [/\bvinni\b/gi, 'usuario'],
    // Agência V4 → "agência" (textos das IAs, skills e estilos). \xEA/\xE3 cobrem o servidor compilado (texto escapado).
    [/(ag(?:\\xEA|ê)ncia(?: de marketing| de performance)?) \(?V4(?: Borges\s*(?:&amp;|&)\s*Co\.?| Company)?\)?/g, '$1'],
    [/\s?\(V4(?: Borges\s*(?:&amp;|&)\s*Co\.?| Company)\)/g, ''],
    [/V4 Borges\s*(?:&amp;|&)\s*Co\.?/g, 'a agência'],
    [/\bV4 Company\b/gi, 'agência'],
    [/\b(no|do) Drive da V4\b/g, '$1 Drive'],
    [/\bDrive V4\b/g, 'Drive'],
    [/\b(padr(?:\\xE3|ã)o|s(?:\\xEA|ê)nior)(?: da)? V4\b/g, '$1'],
    [/\bda V4\b/g, 'da agência'],
    [/\bna V4\b/g, 'na agência'],
    [/\bleitura V4\b/g, 'leitura da agência'],
    [/\b(Estilo|estilo) V4\b/g, '$1 da agência'],
    [/\bV4 oficial\b/g, 'agência'],
    [/\bestudo V4\b/gi, 'estudo'],
  ];
  // O que sobrou de "V4" vira "agência" (aplicado só em texto; ver neutralizarApp).
  trocas.push([/\bV4\b/g, 'agência', 'texto']);
  for (const t of termosClientes()) {
    const ehId = /^[a-z0-9.-]+$/.test(t) && t.includes('-');
    const re = ehId ? new RegExp(`(?<![A-Za-z0-9])${escRe(t)}(?![A-Za-z0-9])`, 'g') : new RegExp(`(?<![\\p{L}\\p{N}])${escRe(t)}(?![\\p{L}\\p{N}])`, 'giu');
    trocas.push([re, ehId ? 'cliente' : 'Cliente']);
  }
  return trocas;
}

function andar(dir, fn) {
  let itens = [];
  try { itens = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of itens) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) andar(p, fn);
    else fn(p);
  }
}

/** Aplica as trocas nas pastas de texto do app montado. Devolve quantos arquivos mudaram. */
export function neutralizarApp(pastaApp, pastas = ['runtime/skills', 'biblioteca', 'dist-servidor']) {
  const trocas = montarTrocas();
  let mudados = 0;
  for (const rel of pastas) {
    andar(path.join(pastaApp, rel), (arq) => {
      if (!EXT_TEXTO.has(path.extname(arq).toLowerCase())) return;
      const antes = fs.readFileSync(arq, 'utf8');
      let depois = antes;
      const ehTexto = /\.(md|txt|json|ya?ml|csv|html)$/i.test(arq);
      for (const [re, por, so] of trocas) if (!so || ehTexto) depois = depois.replace(re, por);
      if (depois !== antes) {
        fs.writeFileSync(arq, depois, 'utf8');
        mudados++;
      }
    });
  }
  return mudados;
}

/** Procura o que sobrou (para conferência). */
export function restos(pastaApp, pastas = ['runtime/skills', 'biblioteca', 'dist-servidor', 'dist']) {
  const alvo = [/Vin[ií]cius/i, /Users[\\/]+vinni/i, /\bGaya\b/, /Atlas Coberturas/, /NatLaser|Natlaser/, /Virtual Space/, /V4 Borges/];
  const achados = [];
  for (const rel of pastas) {
    andar(path.join(pastaApp, rel), (arq) => {
      if (!EXT_TEXTO.has(path.extname(arq).toLowerCase())) return;
      const s = fs.readFileSync(arq, 'utf8');
      for (const re of alvo) if (re.test(s)) achados.push(`${path.relative(pastaApp, arq)} → ${re}`);
    });
  }
  return achados;
}
