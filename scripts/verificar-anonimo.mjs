// Procura nome de cliente, caminho do PC, logo ou imagem que tenha sobrado numa pasta anônima.
//   node scripts/verificar-anonimo.mjs <pasta>   → sai com código 1 se achar algo
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { GENERICAS } from './anonimizar-conhecimento.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sem = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function nomesDeClientes() {
  const saida = path.join(os.tmpdir(), `pb-dados-verif-${process.pid}.mjs`);
  execSync(`npx esbuild scripts/dados-clientes.ts --bundle --platform=node --format=esm --outfile="${saida}" --log-level=warning --loader:.png=empty`, { cwd: RAIZ, stdio: 'inherit' });
  const { TODOS } = await import(pathToFileURL(saida).href);
  fs.rmSync(saida, { force: true });
  const est = JSON.parse(fs.readFileSync(path.join(RAIZ, 'biblioteca', 'estilos.json'), 'utf8')).estilos;
  const v4 = JSON.parse(fs.readFileSync(path.join(RAIZ, 'scripts', 'clientes-v4.json'), 'utf8'));
  return [...new Set([...TODOS.map((c) => c.nome), ...est.map((e) => e.cliente), ...v4.map((x) => x[1])]
    .filter(Boolean)
    .map((n) => n.replace(/\s*\(.*\)\s*$/, '').replace(/^\s*[\d,\s.]+\.\s*/, '').trim())
    .filter((n) => n.length >= 5)
    // Nome de cliente que é palavra comum sozinha (ex.: "Quality") bate em todo código; o nome completo continua conferido.
    .filter((n) => /\s/.test(n) || !GENERICAS.has(sem(n))))];
}

/** Lista o que sobrou (arquivo :: o que achou :: trecho). Só olha arquivos de texto. */
export function procurarRestos(pasta, nomes, { extensoes = /\.(md|json|txt|js|mjs|cjs|html|css|py|ts)$/i, pular = ['node_modules', 'bin'] } = {}) {
  const regs = nomes.map((n) => ({ n, re: new RegExp(`(?<![\\p{L}\\p{N}])${esc(sem(n))}(?![\\p{L}\\p{N}])`, 'u') }));
  const extras = [/c:[\\/]+users[\\/]+vinni/, /\/logos\/[a-z0-9-]+-(?:fundo-|icone)/, /"imagem"\s*:\s*"/, /\bvinicius\b/, /\bv4 company\b/, /borges ?& ?co/];
  const achados = [];
  const andar = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const q = path.join(d, f.name);
      // Nome de arquivo/pasta também conta (ex.: marcas/<cliente>.md).
      const nomeArq = sem(f.name).replace(/[-_.]+/g, ' ');
      for (const { n, re } of regs) if (re.test(nomeArq)) achados.push(`${path.relative(pasta, q)} :: nome do arquivo :: ${n}`);
      if (f.isDirectory()) { if (!pular.includes(f.name)) andar(q); continue; }
      if (!extensoes.test(f.name)) continue;
      const t = sem(fs.readFileSync(q, 'utf8'));
      for (const { n, re } of regs) { const m = t.match(re); if (m) achados.push(`${path.relative(pasta, q)} :: ${n} :: …${t.slice(Math.max(0, m.index - 40), m.index + n.length + 40).replace(/\s+/g, ' ')}…`); }
      for (const re of extras) { const m = t.match(re); if (m) achados.push(`${path.relative(pasta, q)} :: ${re} :: …${t.slice(Math.max(0, m.index - 40), m.index + 60).replace(/\s+/g, ' ')}…`); }
    }
  };
  andar(pasta);
  return achados;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pasta = path.resolve(process.argv[2] || '.');
  const nomes = await nomesDeClientes();
  const achados = procurarRestos(pasta, nomes);
  console.log(`nomes testados: ${nomes.length} | achados: ${achados.length}`);
  console.log(achados.slice(0, 60).join('\n'));
  process.exit(achados.length ? 1 : 0);
}
