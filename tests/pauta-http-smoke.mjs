/** Smoke com servidor real compilado, sem credenciais nem marca real.
 *  Requisito: npm run build:limpo && npm run build:servidor.
 *  Rode com ambiente sem tokens e numa cópia de teste (ver instruções).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const temporario = await fs.mkdtemp(path.join(os.tmpdir(), 'pauta-http-fixture-'));
const app = path.join(temporario, 'app');
Object.assign(process.env, {
  HOME: temporario, USERPROFILE: temporario, PAUTA_BOT_EDICAO: 'limpo',
  PAUTA_BOT_HOME: path.join(temporario, 'dados'),
  PAUTA_BOT_LEGADO: path.join(temporario, 'legado'),
  PAUTA_BOT_CEREBRO: path.join(temporario, 'cerebro'),
  PAUTA_BOT_DRIVE: path.join(temporario, 'drive-ficticio'),
});
await fs.mkdir(app);
await fs.symlink(path.join(raiz, 'dist'), path.join(app, 'dist'), 'junction');
let servidor;
try {
  const { iniciarServidor } = await import('../dist-servidor/servidor.mjs');
  servidor = await iniciarServidor({pastaApp: app, porta: 0, host: '127.0.0.1'});
  const get = (rota) => fetch(servidor.url + rota);
  const post = (rota, dados) => fetch(servidor.url + rota, {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(dados),
  });
  const home = await get('/');
  assert.equal(home.status, 200);
  const js = (await home.text()).match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
  assert.ok(js);
  const asset = await get(js);
  assert.equal(asset.status, 200);
  assert.ok((await asset.arrayBuffer()).byteLength > 0);
  assert.deepEqual(await (await get('/api/estado')).json(), {estado:null});
  assert.equal((await post('/api/estado',{estado:{qa:'ficticio'}})).status, 200);
  assert.deepEqual(await (await get('/api/estado')).json(), {estado:{qa:'ficticio'}});
  const contas = await (await get('/api/contas')).json();
  assert.deepEqual(contas.contas, []);
  const rota = await (await get('/api/contas/turno?bot=design&threadId=turno-qa')).json();
  assert.ok(rota.erro && !rota.opcoes);
  const stream = await post('/api/chat/stream',{
    threadId:'turno-qa', bot:'design', marca:{id:'cliente-qa', nome:'Marca fictícia'},
    texto:'Dados de teste', historico:[], contaId:'conta-inexistente',
  });
  assert.equal(stream.status, 200);
  assert.match(stream.headers.get('content-type'),/text\/event-stream/);
  const sse = await stream.text();
  assert.match(sse,/event: erro/);
  assert.doesNotMatch(sse,/event: done|troca_motor/);
  console.log('HTTP integrado: HTML/JS, estado fictício, contas vazias e chat bloqueado, sem trocar de rota.');
} finally {
  await servidor?.fechar();
  process.chdir(raiz);
  await fs.rm(temporario,{recursive:true,force:true});
}
