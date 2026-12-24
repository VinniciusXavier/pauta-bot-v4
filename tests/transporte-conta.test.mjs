import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';

const { outputFiles } = await build({
  entryPoints: ['src/lib/contaTurno.ts'], bundle: true, write: false, format: 'esm', platform: 'node',
});
const { conversarComConta } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));

const req = { threadId: 'thread-fixture', bot: 'design', marca: { nome: 'Projeto fictício' }, texto: 'Teste local', historico: [] };
const local = {id:'assinatura', apelido:'Conta de teste', provedor:'Local', api:false};
const api = {id:'por-uso', apelido:'API fictícia', provedor:'Exemplo', api:true, modelo:'Fictício'};
const done = 'event: done\ndata: {"texto":"resultado fictício","acoes":[],"passos":[]}\n\n';
const delta = 'event: delta\ndata: {"texto":"resultado parcial"}\n\n';

function fixture(consulta, reply = done) {
  const chamadas = [];
  const erros = [];
  const resultados = [];
  globalThis.fetch = async (url, options) => {
    chamadas.push({ url, options });
    if (url.startsWith('/api/contas/turno?')) return Response.json({ cotacaoId: 'unica', limiteRecente: false, ...consulta });
    assert.equal(url, '/api/chat/stream');
    return new Response(reply);
  };
  return { chamadas, erros, resultados, cb: { onErro: e => erros.push(e), onDone: d => resultados.push(d) } };
}
function interfaceMinima(t) {
  class Elemento extends EventTarget {
    filhos = []; style = {}; aberto = false; textContent = '';
    append(...filhos) { this.filhos.push(...filhos); }
    setAttribute() {}
    showModal() { this.aberto = true; }
    close() { this.aberto = false; }
    remove() {}
  }
  const body = new Elemento();
  globalThis.document = { body, createElement: () => new Elemento() };
  t.after(() => delete globalThis.document);
  const botoes = () => body.filhos[0].filhos.filter(o => typeof o.onclick === 'function');
  return { botoes, aguarde: () => new Promise(r => setImmediate(r)) };
}
test('assinatura prioritária disponível é fixada a esta conversa, sem aprovação por uso', async () => {
  const f = fixture({opcoes:[local, api], indisponivel:false});
  await conversarComConta(req, f.cb);
  assert.equal(f.chamadas.length, 2);
  assert.deepEqual(JSON.parse(f.chamadas[1].options.body), {...req, contaId:'assinatura', apiAprovada:false, cotacaoId:'unica'});
  assert.equal(f.resultados.length, 1);
});
test('assinatura desconectada sem alternativa retorna erro e não envia briefing', async () => {
  const f = fixture({opcoes:[local], indisponivel:true});
  await assert.rejects(conversarComConta(req, f.cb), /Conta atual desconectada/);
  assert.equal(f.chamadas.length, 1);
});
test('API paga exige clique informado no destino e cancela sem disparar outra conta', async (t) => {
  const ui = interfaceMinima(t);
  const f = fixture({opcoes:[local, api], indisponivel:true, limiteRecente:true});
  const fluxo = conversarComConta(req, f.cb);
  await ui.aguarde();
  assert.equal(f.chamadas.length, 1);
  assert.deepEqual(ui.botoes().map(b => b.textContent), ['Autorizar só este envio: API fictícia · Exemplo · Fictício', 'Cancelar sem enviar']);
  ui.botoes()[1].onclick();
  await fluxo;
  assert.equal(f.chamadas.length, 1);
  assert.match(f.erros[0], /Não enviei/);
});
test('API aprovada só envia uma vez e sinaliza stream parcial sem terminal', async (t) => {
  const ui = interfaceMinima(t);
  const f = fixture({opcoes:[api], indisponivel:false}, delta);
  const fluxo = conversarComConta(req, f.cb);
  await ui.aguarde();
  assert.equal(f.chamadas.length, 1);
  ui.botoes()[0].onclick();
  await fluxo;
  assert.deepEqual(JSON.parse(f.chamadas[1].options.body), {...req, contaId:'por-uso', apiAprovada:true, cotacaoId:'unica'});
  assert.equal(f.chamadas.length, 2);
  assert.deepEqual(f.resultados, []);
  assert.match(f.erros[0], /sem confirmação/);
});
