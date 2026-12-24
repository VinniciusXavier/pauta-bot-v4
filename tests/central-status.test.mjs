import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
const { outputFiles } = await build({entryPoints:['src/lib/central.ts'],platform:'node',format:'esm',write:false,bundle:true});
const {lerCentral,dadosCampanha}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
const t={id:'t1',marcaId:'oficina',titulo:'Cartaz da oficina',mensagens:[]};
const p={id:'p1',marcaId:'oficina',threadId:'t1',titulo:'Cartaz',versoes:[{n:1}],ativa:1,status:'esperando'};
const estado={threads:[t],pecas:[p],portal:[]};
test('rascunho e retorno de agente não são entrega; execução é confirmação ao vivo',()=>{
 assert.deepEqual(lerCentral({...estado,pecas:[{...p,status:'rascunho'}]},'oficina'),[]);
 assert.deepEqual(lerCentral(estado,'outro',{marcaId:'oficina',tid:'t1'}),[]);
 assert.equal(lerCentral(estado,'oficina',{marcaId:'oficina',tid:'t1'})[0].faixa,'rodando');
});
test('bloqueios, revisão, cancelamento e registros interrompidos têm rótulo próprio',()=>{
 for(const [es,etapa] of Object.entries({revisao:'Relatório em revisão',cancelado:'Cancelado',bloqueado:'Dependência bloqueada',falhou:'Falha na execução',trabalhando:'Execução sem confirmação'})){
  const msg={autor:'bot',equipes:[{id:'eq',membros:[{id:'x',titulo:'Conferir arquivo',estado:es,passo:'Registro fictício'}]}]};
  const e={...estado,threads:[{...t,mensagens:[msg]}],pecas:[]};
  assert.deepEqual(lerCentral(e,'oficina').map(x=>[x.etapa,x.faixa]),[[etapa,'atencao']]);
  assert.deepEqual(lerCentral({...e,threads:[{...t,mensagens:[msg,{autor:'voce',texto:'Retomada'}]}]},'oficina'),[]);
 }
});
test('aprovação só conta com versão, cliente e conversa válidos e não significa publicação',()=>{
 for(const q of [{...p,ativa:3,status:'aprovada'},{...p,status:'aprovada',threadId:'outro'}]){
  assert.equal(lerCentral({...estado,pecas:[q]},'oficina')[0].faixa,'atencao');
 }
 const q=lerCentral({...estado,pecas:[{...p,status:'aprovada'}]},'oficina')[0];
 assert.equal(q.faixa,'pronto');assert.match(q.proximo,/separada/);
 const msgs=[{autor:'voce',texto:'Original',anexos:[]},{autor:'voce',texto:'Alteração'}];
 const d=dadosCampanha({...t,mensagens:msgs},[p,{...p,id:'outro',marcaId:'fora'}],[]);
 assert.equal(d.primeiro.texto,'Original');assert.deepEqual(d.pedidos.map(x=>x.texto),['Alteração']);assert.equal(d.entregas.length,1);
});
test('pede ação apenas para interação mais recente pendente; formulários respondidos não reabrem a fila',()=>{
 const run=m=>lerCentral({threads:[{...t,mensagens:m}],pecas:[]},'oficina');
 assert.equal(run([{autor:'bot',formulario:{titulo:'Revisar',respondido:true}}]).length,0);
 assert.equal(run([{autor:'bot',pergunta:{texto:'Qual o formato?'}}])[0].bloqueio,'Qual o formato?');
});
