import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { EventEmitter } from 'node:events';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const dir = mkdtempSync(join(tmpdir(), 'pauta-fixture-')), out = join(dir, 'bundle.mjs');
const env = {...process.env}, fetchOriginal = globalThis.fetch;
const bot = 'design', thread = 'fixture-e2e';
const conta = {id:'a', tipo:'api', provedor:'openai-api', modelo:'modelo-ficticio', apelido:'Conta A', bots:[], ativa:true, ordem:0, pasta:join(dir,'privado'), chave:'apenas-chave-ficticia'};
const b = {...conta,id:'b',apelido:'Conta B',ordem:1,chave:'outra-chave-ficticia',modelo:'modelo-b'};
const cli = {...conta,id:'cli',tipo:'assinatura',provedor:'chatgpt',pasta:join(dir,'perfil-desconectado'),chave:undefined};
let m, middleware;
before(async () => {
  for(const k of ['HOME','USERPROFILE','PAUTA_BOT_HOME','PAUTA_BOT_LEGADO','PAUTA_BOT_CEREBRO']) process.env[k]=dir;
  await build({stdin:{contents:[
    'export * from "./politica-conta";','export * from "./contas-plugin";','export * from "./motor-ia";',
    'export * from "./verificacao-conexao";','export * from "./motor-api";',
    'export { gerarImagens, statusMagnific } from "./imagem-plugin";',
  ].join('\n'),resolveDir:resolve('.')},bundle:true,outfile:out,platform:'node',format:'esm'});
  m = await import(pathToFileURL(out).href);
  m.contasIA().configureServer({middlewares:{use(fn){middleware=fn;}}});
});
after(()=>{globalThis.fetch=fetchOriginal; for(const k of Object.keys(process.env)) if(!(k in env)) delete process.env[k];Object.assign(process.env,env);rmSync(dir,{recursive:true,force:true});});
function salvar(contas){writeFileSync(join(dir,'contas.json'),JSON.stringify(contas));}
function guardado(){globalThis.fetch=async()=>assert.fail('Rede não autorizada');}
function api(method,url,body){
  const req=Object.assign(new EventEmitter(),{method,url,headers:{'content-type':'application/json'}});
  return new Promise((resolve,reject)=>{
    const res={statusCode:200,setHeader(){},end(t){resolve({status:this.statusCode,d:JSON.parse(t)})}};
    Promise.resolve(middleware(req,res,()=>{reject(Error('não roteada'))})).catch(reject);
    if(method==='POST'){req.emit('data',JSON.stringify(body));req.emit('end');}
  });
}
async function escolha(id=conta.id){
  const {d}=await api('GET','/api/contas/turno?bot='+bot+'&threadId='+thread);
  assert.ok(d.opcoes.some(o=>o.id===id));return {contaId:id,apiAprovada:true,cotacaoId:d.cotacaoId};
}
const com=(p,f)=>m.executarComEscolha(m.contasParaAgente(bot),p,bot,thread,f);
const turnos=(texto)=>new Response('data: '+JSON.stringify({choices:[{delta:{content:texto},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n');
test('lista passiva: nunca testa/cobra, omite chaves, perfil, campos estranhos; permissões e custo têm origem',async()=>{
  salvar([{...conta,extraSecreto:'segredo extra',bots:[bot]},b]);let chamadas=0;
  globalThis.fetch=async()=>{chamadas++;throw Error('rede')};
  const {d}=await api('GET','/api/contas');
  const [x]=d.contas;assert.equal(x.status,'nao-verificada');assert.equal(x.verificada,false);
  assert.deepEqual(x.evidencias.permissao,{origem:'configuracao-do-pauta',agentes:[bot],todosOsAgentes:false,escoposDoProvedor:null});
  assert.equal(x.evidencias.ultimoTeste,null);assert.equal(x.evidencias.valor,null);
  assert.ok(!JSON.stringify(d).includes(dir));assert.ok(!JSON.stringify(d).includes(conta.chave));assert.ok(!JSON.stringify(d).includes('segredo extra'));
  assert.equal((await api('POST','/api/contas/verificar',{})).d.iniciados,0);
  assert.equal((await api('POST','/api/contas/verificar',{id:'a'})).status,409);
  await new Promise(setImmediate);assert.equal(chamadas,0);
});
test('conta prioritária desconectada não cai na API, nem adianta outra assinatura; sugestão não executa nada',async()=>{
  guardado();salvar([cli,b,{...cli,id:'c',ordem:2},{...conta,id:'fora',bots:['social'],ordem:3}]);
  const {d}=await api('GET','/api/contas/turno?bot='+bot+'&threadId='+thread);
  assert.ok(d.indisponivel);assert.deepEqual(d.opcoes.map(x=>x.id),['cli','b']);
  assert.throws(()=>m.fixarContaDoTurno(m.contasParaAgente(bot),{},bot,thread),/desconectada/);
  await assert.rejects(()=>m.rodarTexto('fixture',bot),/credencial/);
});
test('API precisa de confirmação de uso único, ligada à conta/modelo/conversa e aos agentes',async()=>{
  salvar([conta,b]);guardado();
  await assert.rejects(()=>m.rodarTexto('fixture',bot),/Confirme/);
  const p=await escolha();
  assert.throws(()=>m.fixarContaDoTurno([conta,b],p,bot,'outra'),/venceu/);
  assert.throws(()=>m.fixarContaDoTurno([conta,b],p,bot,thread),/venceu/);
  const q=await escolha();
  assert.throws(()=>m.fixarContaDoTurno([{...conta,modelo:'alterado'},b],q,bot,thread),/venceu/);
  const deny=await escolha();assert.throws(()=>m.fixarContaDoTurno([{...conta,bots:['motion']},b],deny,bot,thread),/disponível/);
});
test('quota 429: uma chamada ao modelo A; nenhuma reserva ou replay; volta como evidência sem data de renovação',async()=>{
  salvar([conta,b]);const pedidos=[];
  globalThis.fetch=async(_url,o)=>{pedidos.push([o.headers.Authorization,JSON.parse(o.body).model]);return new Response('quota '+conta.chave,{status:429})};
  const p=await escolha();await assert.rejects(()=>com(p,()=>m.rodarTextoEscada('fixture',bot,'leve')),/limite de uso/);
  assert.deepEqual(pedidos,[['Bearer '+conta.chave,conta.modelo]]);
  const {d}=await api('GET','/api/contas');assert.equal(d.contas[0].status,'limite-relatado');assert.equal(d.contas[1].ultimoUso,undefined);
});
test('indisponibilidade, resposta inválida e ferramenta local: zero reenvio/escala; erros sem vazamento',async()=>{
  salvar([conta,b]);let n=0;
  globalThis.fetch=async()=>{n++;return new Response(conta.chave,{status:503})};
  await assert.rejects(()=>m.chamarModeloAPI(conta,{sistema:'',mensagens:[]}),e=>!e.message.includes(conta.chave));
  const p=await escolha();await assert.rejects(()=>com(p,()=>m.rodarTexto('teste',bot)),/indisponível/);assert.equal(n,2);
  globalThis.fetch=async()=>{n++;return turnos('sem JSON')};
  const q=await escolha();await assert.rejects(()=>com(q,()=>m.rodarTextoEscada('p',bot,'leve')),/inválida/); assert.equal(n,3);
  const r=await escolha();await assert.rejects(()=>com(r,()=>m.rodarTexto('p',bot,['/fixture.png'])),/ferramentas locais/);assert.equal(n,3);
});
test('duas execuções concorrentes mantêm suas contas e modelos, mesmo se uma cadeira sugere outro',async()=>{
  salvar([conta,b]);const usadas=[];
  globalThis.fetch=async(_u,o)=>{usadas.push([o.headers.Authorization,JSON.parse(o.body).model]);await new Promise(setImmediate);return turnos('ok')};
  const [p,q]=await Promise.all([escolha('a'),escolha('b')]);
  const rs=await Promise.all([com(p,()=>m.rodarTexto('texto',bot,[],{modelo:'modelo-de-outra-conta'})),com(q,()=>m.rodarTexto('texto',bot))]);
  assert.deepEqual(usadas,[['Bearer '+conta.chave,conta.modelo],['Bearer '+b.chave,b.modelo]]);assert.deepEqual(rs.map(r=>r.motor),['Conta A','Conta B']);
});
test('teste pago individual confirmado só usa alvo; GET subsequente reporta resultado temporário verificado',async()=>{
  salvar([conta,b]);let n=0;
  globalThis.fetch=async(_u,o)=>{n++;assert.equal(o.headers.Authorization,'Bearer '+b.chave);return turnos('OK')};
  assert.equal((await api('POST','/api/contas/verificar',{id:'b',confirmarUso:true})).d.iniciados,1);
  await new Promise(setImmediate);
  const {d}=await api('GET','/api/contas');assert.equal(n,1);assert.equal(d.contas[1].status,'verificada');
  assert.equal(d.contas[1].evidencias.origem,'resposta-do-modelo');assert.ok(Date.parse(d.contas[1].evidencias.ultimoTeste.em));
  salvar([conta,{...b,modelo:'mudou'}]);assert.equal((await api('GET','/api/contas')).d.contas[1].evidencias.ultimoTeste,null);
});
test('imagem: falha na rota selecionada não envia briefing ao Gemini nem faz consultas ao abrir conexões',async()=>{
  process.env.MAGNIFIC_API_KEY='magnific-ficticia';process.env.GEMINI_API_KEY='gemini-ficticia';
  writeFileSync(join(dir,'imagem.json'),JSON.stringify({ordem:['api','gemini']}));
  const chamadas=[];globalThis.fetch=async(u,o)=>{chamadas.push(String(u));assert.equal(o.method,'POST');return Response.json({message:'quota do provedor'},{status:429})};
  assert.equal(m.statusMagnific().rotaSelecionada,'api');
  assert.equal(chamadas.length,0);
  const r=await m.gerarImagens([{id:'amostra',prompt:'briefing fictício sem cliente'}]);
  assert.deepEqual(chamadas,['https://api.freepik.com/v1/ai/mystic']);assert.deepEqual(r.falhas,['amostra']);assert.match(r.tentativas[0],/limite.*Nada foi reenviado/);
  assert.equal(m.statusMagnific().gemini.ok,false);
  assert.equal(chamadas.length,1);
});
