import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { after, test } from 'node:test';
import { build } from 'esbuild';

const repo = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pauta-contrato-criativo-'));
const regrasPath = path.join(tmp, 'runtime', 'skills', 'criativos', 'SKILL.md');
const extrasPath = path.join(tmp, 'extras', 'criativos', 'SKILL.md');
const pref = {
  PAUTA_BOT_HOME: path.join(tmp, 'home'),
  PAUTA_BOT_LEGADO: path.join(tmp, 'legado'),
  PAUTA_BOT_CEREBRO: path.join(tmp, 'cerebro'),
  BOT_DESIGN_SKILLS: path.join(tmp, 'extras'),
  PHOTOCRAFT_CLI: path.join(tmp, process.platform === 'win32' ? 'photocraft-falso.exe' : 'photocraft-falso'),
};
const skillReal = process.env.PAUTA_CONTRATO_CRIATIVO_FIXTURE;
const antigos = Object.fromEntries(Object.keys(pref).map(k => [k, process.env[k]]));
Object.assign(process.env, pref);
process.chdir(tmp);
after(() => {
  process.chdir(repo);
  for (const [k, v] of Object.entries(antigos)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  delete globalThis.__pautaMockTexto;
  delete globalThis.__pautaMockClaude;
  fs.rmSync(tmp, { recursive: true, force: true });
});
fs.mkdirSync(path.dirname(regrasPath), { recursive: true });
fs.mkdirSync(path.dirname(extrasPath), { recursive: true });
fs.writeFileSync(pref.PHOTOCRAFT_CLI, 'Este executável fictício nunca é chamado.', { mode: 0o700 });

const abre = '<!-- PAUTA:CREATIVE-CONTRACT v1 -->';
const fecha = '<!-- /PAUTA:CREATIVE-CONTRACT -->';
const rotulo = 'CONTRATO CRIATIVO (skill criativos v1):\n';
const longa = 'Referência extensa não deve vazar. '.repeat(3_000);
const regras = '\n## 3. Camadas livres\n\n## 4. Regras duras\n\n- Regra legada para o crítico.\n\n## 5. Autoaprendizado\n';
const legado = '---\nname: criativos\n---\n## 2. Fluxo de criar\n\n- Fluxo legado para design.\n' + regras;
const contrato = '## Método testável\nPreserve oferta R$ 250 e revisão literal.\n' + 'Regra operacional. '.repeat(220) + '\nA última linha também chega.';
const envelope = (texto = contrato) => [abre, texto, fecha].join('\n');
const md = (bloco = envelope()) => '## 0. Exemplos\n' + longa + '\n## 2. Fluxo de criar\n' + bloco + regras;
fs.writeFileSync(regrasPath, md());
fs.writeFileSync(extrasPath, '## 2. Fluxo de criar\n\n' + envelope('CONTRATO DA RAIZ SECUNDÁRIA') + regras);

const out = path.join(tmp, 'teste.mjs');
fs.symlinkSync(path.join(repo, 'node_modules'), path.join(tmp, 'node_modules'), 'junction');
await build({
  stdin: {
    contents: "export * from './regras-skills'; export { criativoIA } from './criativo-plugin';",
    resolveDir: repo,
  },
  outfile: out, bundle: true, platform: 'node', format: 'esm', target: 'node20', packages: 'external',
  plugins: [{
    name: 'sem-rede-e-sem-ferramentas',
    setup(b) {
      b.onResolve({ filter: /^\.\/motor-ia$/ }, args => ({ path: args.path, namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: [
        'export const rodarTexto = (...a) => globalThis.__pautaMockTexto(...a);',
        'export const rodarClaude = (...a) => globalThis.__pautaMockClaude(...a);',
        'export const rodarTextoEscada = rodarTexto;',
        'export const rodarClaudeComFallback = rodarClaude;',
        'export const resolverMotor = () => ({ motor: "fake" });',
        'export const dizerErroMotor = String;',
      ].join('\n') }));
    },
  }],
});
const { LIMITE_CONTRATO_CRIATIVO, extrairSkillCriativos, lerSkillCriativos, blocoSkillsAgente, criativoIA } =
  await import(pathToFileURL(out).href);

test('extrai o bloco completo além dos cortes antigos; mantém CRLF e só escolhe a fonte canônica', () => {
  assert.deepEqual(extrairSkillCriativos(legado), { contrato: '', legado });
  const comCRLF = 'linha 1\r\nlinha 2';
  assert.equal(extrairSkillCriativos(abre + '\r\n' + comCRLF + '\r\n' + fecha).contrato, comCRLF);
  assert.equal(lerSkillCriativos().contrato, contrato);
  const prompt = blocoSkillsAgente('design');
  assert.ok(prompt.includes(rotulo + contrato));
  assert.ok(!prompt.includes('CONTRATO DA RAIZ SECUNDÁRIA'));
  assert.ok(!prompt.includes('Referência extensa'));
  assert.ok(!blocoSkillsAgente('coordenacao').includes(rotulo));
});

test('rejeita falta, versão desconhecida, marcadores duplicados, vazios, ordem invertida e UTF-8 inválido', () => {
  for (const bloco of [
    legado,
    abre + '\nPARCIAL-SENTINELA',
    abre + '\nPARCIAL-SENTINELA\n' + abre + '\nPARCIAL-SENTINELA\n' + fecha,
    envelope('PARCIAL-SENTINELA') + '\n' + envelope('PARCIAL-SENTINELA'),
    fecha + '\n' + abre + '\nPARCIAL-SENTINELA',
    envelope('  '),
    envelope('PARCIAL-SENTINELA').replace(' v1 ', ' v7 '),
  ]) {
    const resultado = extrairSkillCriativos('## 2. Fluxo de criar\n' + bloco + regras);
    assert.equal(resultado.contrato, '');
    assert.ok(!resultado.legado.includes('PARCIAL-SENTINELA'));
    assert.ok(resultado.legado.includes('Regra legada para o crítico'));
  }
  const p = path.join(tmp, 'utf8-invalido.md');
  fs.writeFileSync(p, Buffer.from([0xc0, 0xaf]));
  assert.deepEqual(lerSkillCriativos(p), { contrato: '', legado: '' });
  assert.deepEqual(lerSkillCriativos(p + '.ausente'), { contrato: '', legado: '' });
});

test('impõe teto em bytes sem fatiar contrato, e evita ler SKILL.md enorme', () => {
  const limite = '🎨'.repeat(LIMITE_CONTRATO_CRIATIVO / 4);
  assert.equal(extrairSkillCriativos(md(envelope(limite))).contrato, limite);
  assert.equal(extrairSkillCriativos(md(envelope(limite + 'x'))).contrato, '');
  assert.equal(extrairSkillCriativos(md(envelope(limite + 'x'))).legado.includes('🎨'), false);
  const p = path.join(tmp, 'grande.md');
  fs.writeFileSync(p, md() + '\n' + 'x'.repeat(256 * 1024));
  assert.deepEqual(lerSkillCriativos(p), { contrato: '', legado: '' });
});

test('rotas reais de plano criativo e produção levam bloco completo a cada prompt, sem duplicar', async () => {
  const vistos = [];
  let revisoes = 0;
  globalThis.__pautaMockTexto = async (prompt) => {
    vistos.push(['planejamento', prompt]);
    return { texto: JSON.stringify({ titulo: 'Título', sub: 'Benefício', cta: 'Ver oferta' }), motor: 'fake' };
  };
  globalThis.__pautaMockClaude = async (prompt, opts) => {
    if (prompt.startsWith('Você é o CRÍTICO DE IDEIA')) {
      vistos.push(['crítico de ideia', prompt]);
      return '{"nota":9,"problemas":[]}';
    }
    if (prompt.startsWith('Você é o CRÍTICO de arte')) {
      vistos.push(['crítico de arte', prompt]);
      if (revisoes++ === 0) return '{"nota":7,"problemas":[{"camada":"execucao","defeito":"alinhamento","correcao":"alinhe"}]}';
      return '{"nota":9,"problemas":[]}';
    }
    if (prompt.startsWith('Você é o DIRETOR de criação')) {
      vistos.push(['diretor', prompt]);
      return '{"acao":"corrigir","motivo":"ajuste de execução","direcao":"alinhamento"}';
    }
    if (prompt.startsWith('Corrija ')) {
      vistos.push(['revisão PSD', prompt]);
      return '{"notas":[],"pendencias":[]}';
    }
    vistos.push(['PSD inicial', prompt]);
    fs.writeFileSync(path.join(opts.pasta, 'arte.png'), 'Não é uma renderização; apenas dispara o caminho do crítico.');
    fs.writeFileSync(path.join(opts.pasta, 'arte.psd'), 'Fixture de arquivo renomeado: não deve ser oferecido como PSD.');
    return '{"notas":[],"pendencias":[]}';
  };
  const routes = new Map();
  criativoIA().configureServer({ middlewares: { use: (rota, handler) => routes.set(rota, handler) } });
  const server = http.createServer((req, res) => routes.get(req.url)(req, res));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = async (rota, body) => {
    const res = await fetch(base + rota, { method: 'POST', body: JSON.stringify(body) });
    const json = await res.json();
    assert.equal(res.status, 200, JSON.stringify(json));
    return json;
  };
  const b = { marca: { id: 'livre', nome: 'Marca fictícia' }, pedido: 'Faça uma peça nova', formato: '4x5' };
  try {
    const plano = await post('/api/criativo', b);
    assert.equal(plano.criativo.titulo, 'Título');
    const produzido = await post('/api/criativo/produzir', { ...b, post: plano.criativo });
    assert.equal(produzido.psdUrl, undefined);
    assert.ok(produzido.pendencias.some(x => x.includes('Não há PSD verificável')));
    assert.deepEqual([...new Set(vistos.map(([nome]) => nome))].sort(),
      ['PSD inicial', 'diretor', 'crítico de arte', 'crítico de ideia', 'planejamento', 'revisão PSD'].sort());
    for (const [nome, prompt] of vistos) {
      assert.equal(prompt.split(rotulo + contrato).length, 2, nome);
      assert.ok(!prompt.includes('Referência extensa'), nome);
      assert.ok(!prompt.includes('CONTRATO DA RAIZ SECUNDÁRIA'), nome);
    }
    vistos.length = 0;
    for (const conteudo of [legado, legado.replace('\n## 3.', '\n' + abre + '\nPARCIAL-SENTINELA\n## 3.')]) {
      fs.writeFileSync(regrasPath, conteudo);
      await post('/api/criativo', b);
      const prompts = vistos.splice(0);
      assert.ok(prompts[0][1].includes('Fluxo legado para design'));
      assert.ok(prompts[1][1].includes('Regra legada para o crítico'));
      for (const [nome, prompt] of prompts) {
        assert.ok(!prompt.includes(rotulo), nome);
        assert.ok(!prompt.includes('PARCIAL-SENTINELA'), nome);
      }
    }
  } finally {
    await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  }
});

if (skillReal) {
  test('a versão real de SKILL.md tem um contrato aceito e injetado integralmente', () => {
    const original = fs.readFileSync(skillReal, 'utf8');
    const inicio = original.indexOf(abre + '\n') + abre.length + 1;
    const fim = original.indexOf('\n' + fecha);
    assert.ok(inicio > abre.length && fim > inicio);
    const esperado = original.slice(inicio, fim);
    const extraida = extrairSkillCriativos(original);
    assert.equal(extraida.contrato, esperado);
    fs.writeFileSync(regrasPath, original);
    assert.ok(blocoSkillsAgente('design').includes(rotulo + esperado));
    assert.ok(!blocoSkillsAgente('design').includes('## 5. Autoaprendizado'));
  });
}
