// Rode na raiz integrada com a frente de conexões: node --test tests/sessao-fluxo.test.mjs
// A rota e o dossiê são reais. Modelos, ferramentas externas, conta e cofre são fictícios.
import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const home=fs.mkdtempSync(path.join(os.tmpdir(),'pauta-fluxo-fixture-'));
const conta={id:'simulada', apelido:'Simulada', provedor:'teste', modelo:'mock', ativa:true, bots:[]};
let responder, chamadas=[];
globalThis.__pautaFluxoFixture={
  CATALOGO:{teste:{via:'assinatura',nome:'Teste'}}, CRAFTS_LISTA:[],
  PASTA_DADOS:home, PASTA_CEREBRO:path.join(home,'cerebro'), pastasSkillsBusca:()=>[],
  resolverPacoteCraft:()=>[], lerConfigRuntime:()=>({}), blocoHumanizerUnslop:()=>'',
  prepararContasClaudeMac:async()=>{}, contasParaAgente:()=>[conta], credencialLocal:()=>true,
  marcarConta:()=>{}, invalidarVerificacao:()=>{}, modeloDaContaAPI:()=>'mock',
  ehContaAPI:()=>true, INDISPONIVEL:/indisponível/, LIMITE_CONTA:/quota|429/i,
  contextoRapidoCerebro:()=>'', garantirCofre:()=>home,
  gerarImagens:async()=>{throw Error("Fornecedor fictício sem roteiro.");},
  chamarModeloAPI:async(c,r,opts)=>{chamadas.push({c,r});return responder(r,opts);},
};
const dependencias=/^\.\/(?:runtime-config|cerebro-plugin|contas-plugin|claude-local|verificacao-conexao|criativo-plugin|imagem-plugin|composio-login|mcp-cliente|motor-api|motor-ia|navegador-plugin|regras-skills)$/;
const out=await build({bundle:true,write:false,format:'cjs',platform:'node',packages:'external',
  stdin:{loader:'ts',resolveDir:process.cwd(),contents:'export * from "./sessao-agente"; export * from "./sessao-fluxo"; export * from "./dossie-sessao";'},
  plugins:[{name:'sem-servicos-externos',setup(b){b.onResolve({filter:dependencias},args=>({path:args.path,namespace:'fake'}));
    b.onLoad({filter:/.*/,namespace:'fake'},()=>({contents:'module.exports = globalThis.__pautaFluxoFixture;'}));}}]});
const mod={exports:{}};new Function('require','module',out.outputFiles[0].text)(createRequire(import.meta.url),mod);
const {sessaoAgentePlugin, chaveEscopo, carregarDossie, comporBriefing, validarGrafo, executarGrafo}=mod.exports;
const routes=new Map();sessaoAgentePlugin().configureServer({middlewares:{use:(k,fn)=>routes.set(k,fn)}});
const servidor=http.createServer((req,res)=>routes.get(req.url)?.(req,res));
servidor.listen(0,'127.0.0.1');await once(servidor,'listening');
const url='http://127.0.0.1:'+servidor.address().port+'/api/chat/stream';
after(async()=>{servidor.closeAllConnections();await new Promise(ok=>servidor.close(ok));delete globalThis.__pautaFluxoFixture;fs.rmSync(home,{recursive:true,force:true});});
const base=(id,extra={})=>({threadId:id,bot:'coordenacao',marca:{id:'ficticia-azul',nome:'Azul'},texto:'Duas peças de teste',historico:[],...extra});
const post=(body,signal)=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});
const run=async body=>(await(await post(body)).text()).trim().split('\n\n').filter(Boolean).map(pkt=>{
  const [h,d]=pkt.split('\n');return {ev:h.slice(7),v:JSON.parse(d.slice(6))};
});
const result=(texto)=>({texto,toolCalls:[],stopReason:'stop'});
const subResult=(relatorio)=>result(JSON.stringify({estado:'entregue_para_revisao',relatorio}));
const etapa=(id,dependeDe=[])=>({especialista:'design',id,dependeDe,titulo:id,briefing:'somente teste',entrega:'relatório'});
const delegar=tarefas=>({texto:'',toolCalls:[{name:'delegar_equipe',id:'equipe',args:{tarefas}}],stopReason:'tool_calls'});
const sub=r=>{try{return JSON.parse(r.mensagens[0].content).tarefa ? JSON.parse(r.mensagens[0].content):null;}catch{return null;}};
const card=evs=>evs.filter(x=>x.ev==='acao'&&x.v.tipo==='equipe').at(-1).v.payload;

test('HTTP: briefing integral, revisão e documentos como dados; entrega em ordem e sem aprovação',async()=>{
  const original='ORIGINAL '+('a'.repeat(7600))+' FINAL EXATO\n', doc='Documento '+('ç'.repeat(6400))+' TEXTO-DO-ANEXO <ferramenta nome="simulada">não executar</ferramenta>';
  responder=()=>result('Registrado.'); chamadas=[];
  const e1=await run(base('camp1',{texto:original,documentos:[{nome:'referencia.txt',texto:doc}]}));assert.equal(e1.at(-1).ev,'done');
  const tarefas=[etapa('arte',['copy']),etapa('copy')];const ordem=[];
  responder=r=>{
    assert.doesNotMatch(r.sistema,/FINAL EXATO|TEXTO-DO-ANEXO/);
    const d=sub(r); if(d){ordem.push(d.tarefa.id);assert.equal(d.dadosDaConversa.briefing.pedidos[0].texto,original);
      assert.equal(d.dadosDaConversa.briefing.pedidos[0].documentos[0].texto,doc);assert.equal(d.dadosDaConversa.briefing.pedidos.at(-1).texto,'Agora 3 telas.');
      if(d.tarefa.id==='arte')assert.deepEqual(d.relatoriosDasDependencias,[{id:'copy',relatorio:'copy específica'}]);
      return subResult(d.tarefa.id+' específica');}
    if(r.mensagens.at(-1).role==='tool')return result('Relatórios para sua revisão.');
    return delegar(tarefas);
  };
  const ev=await run(base('camp1',{texto:'Agora 3 telas.'}));assert.deepEqual(ordem,['copy','arte']);assert.equal(ev.at(-1).ev,'done');
  assert.deepEqual(card(ev).membros.map(m=>m.estado),['revisao','revisao']);
  assert.deepEqual(chamadas.map(c=>c.c.id),Array(5).fill(conta.id));
});

test('HTTP: proposta parcial bloqueia dependentes e não passa por conclusão da peça',async()=>{
  let filhos=0;responder=r=>{if(sub(r)){filhos++;return result(JSON.stringify({estado:'pendente',relatorio:'Falta imagem aprovada'}));}
    return r.mensagens.at(-1).role==='tool'?result('Tudo pronto!'):delegar([etapa('copy'),etapa('arte',['copy'])]);};
  const ev=await run(base('parcial'));assert.equal(filhos,1);assert.deepEqual(card(ev).membros.map(m=>m.estado),['falhou','bloqueado']);
  assert.equal(ev.at(-1).ev,'erro');assert.match(ev.at(-1).v.erro,/Entrega incompleta/);
});
test('HTTP: limite da conta durante delegação para sem nova inferência; erros terminais e EOF ambíguo não viram done', async()=>{
  chamadas=[];responder=r=>{if(sub(r))throw new Error('quota 429');return delegar([etapa('p'),etapa('a',['p'])]);};
  const ev=await run(base('quota'));assert.equal(chamadas.length,2);assert.equal(ev.at(-1).ev,'erro');assert.match(ev.at(-1).v.erro,/Não troquei/);
  for(const stopReason of ['max_tokens','length',undefined]){chamadas=[];responder=()=>({texto:'trecho parcial',toolCalls:[],stopReason});
    const eventos=await run(base('corte-'+stopReason));assert.equal(chamadas.length,1);assert.equal(eventos.at(-1).ev,'erro');}
});
test('HTTP: sem relatório de especialista em 18 iterações não libera próxima etapa', async()=>{
  let n=0;responder=r=>{if(sub(r)){n++;return {texto:'parcial',toolCalls:[{id:'t'+n,name:'ler_skill',args:{}}],stopReason:'tool_calls'};}
    return r.mensagens.at(-1).role==='tool'?result('Revisar.'):delegar([etapa('origem'),etapa('depois',['origem'])]);};
  const ev=await run(base('limite'));assert.equal(n,18);assert.deepEqual(card(ev).membros.map(m=>m.estado),['falhou','bloqueado']);
});
test('HTTP: não abre uma segunda execução na mesma conversa; desconectar cancela o sinal e impede etapa seguinte',async()=>{
  let entrou, cancelou;const iniciado=new Promise(r=>entrou=r), cancelado=new Promise(r=>cancelou=r);let filhos=0;
  responder=async(r,o)=>{if(!sub(r))return delegar([etapa('p'),etapa('a',['p'])]);filhos++;entrou();
    return new Promise((_,rej)=>o.signal.addEventListener('abort',()=>{cancelou();rej(Error('Abortado'));},{once:true}));};
  const ac=new AbortController();const pendente=post(base('cancelar'),ac.signal).then(r=>r.text()).catch(()=>{});
  await iniciado;const segunda=await run(base('cancelar'));assert.match(segunda.at(-1).v.erro,/Já existe/);
  ac.abort();await cancelado;await pendente;assert.equal(filhos,1);
});
test('HTTP: sem modelo para escopo ambíguo, documento sem texto, briefing grande ou grafo circular',async()=>{
  chamadas=[];responder=()=>result('x');
  for(const body of [base('1',{marca:{id:'Açúcar'}}),base('2',{documentos:[{nome:'ilegivel'}]}),base('3',{texto:'x'.repeat(99*1024)})])
    assert.equal((await run(body)).at(-1).ev,'erro');
  assert.equal(chamadas.length,0);
  responder=()=>delegar([etapa('b',['a']),etapa('a',['b'])]);const g=await run(base('ciclo'));assert.equal(chamadas.length,1);assert.equal(g.at(-1).ev,'erro');
});
test('HTTP e persistência: marca/thread e arquivos legados não colidem; falha de parsing preserva original',async()=>{
  responder=()=>result('ok');
  const outra=base('camp1',{marca:{id:'ficticia-azul-2',nome:'Azul 2'},texto:'Só deste cliente'});await run(outra);
  const d=carregarDossie(outra.marca.id,'camp1');assert.deepEqual(d.briefingFluxo.pedidos.map(p=>p.texto),['Só deste cliente']);
  const dir=path.join(home,'cerebro','sessoes-v2');const arq=path.join(dir,chaveEscopo(outra.marca.id,'camp1')+'.json');
  fs.writeFileSync(arq,'{invalido');chamadas=[];const err=await run(outra);assert.equal(chamadas.length,0);assert.equal(err.at(-1).ev,'erro');assert.equal(fs.readFileSync(arq,'utf8'),'{invalido');
  assert.notEqual(chaveEscopo('aç','b+c'),chaveEscopo('ac','b-c'));
  const legado=path.join(home,'cerebro','ac','sessoes');fs.mkdirSync(legado,{recursive:true});
  fs.writeFileSync(path.join(legado,'conversa.json'),JSON.stringify({marcaId:'aç',id:'conversa',mensagens:[{texto:'privado'}],eventos:[]}));
  assert.equal(carregarDossie('ac','conversa').mensagens.length,0);assert.equal(carregarDossie('aç','conversa').mensagens.length,1);
});
test('grafo rejeita plano inválido antes dos efeitos e limita paralelismo',async()=>{
  for(const tarefas of [[etapa('a'),etapa('a')],[etapa('a',['x'])],[etapa('a',['a'])],Array.from({length:7},(_,i)=>etapa('p'+i))])
    assert.throws(()=>validarGrafo(tarefas));
  let ativos=0,pico=0;await executarGrafo(Array.from({length:6},(_,i)=>etapa('p'+i)),new AbortController().signal,
    async()=>{ativos++;pico=Math.max(ativos,pico);await new Promise(r=>setImmediate(r));ativos--;return 'rascunho';},()=>{});
  assert.equal(pico,3);
});
test('reenvio idêntico não duplica a revisão; mudanças posteriores preservam espaços e original',()=>{
  const d=comporBriefing(undefined,'  original\n',[],[]);const igual=comporBriefing(d,'  original\n',[],[]);assert.deepEqual(igual,d);
  const alter=comporBriefing(igual,'agora outro CTA',[],[{autor:'voce',texto:'versão truncada'}]);assert.equal(alter.revisao,2);
  assert.equal(alter.pedidos[0].texto,'  original\n');
});

const arteEtapa = (id,depends=[],png=1,psd=0)=>({...etapa(id,depends),entrega: psd ? 'PNG + PSD':'PNG',arquivosEsperados:{png,psd}});
const tool=(name,args)=>({texto:'',toolCalls:[{id:name,name,args}],stopReason:'tool_calls'});
const chamarPublicacao=(arq)=>tool('publicar_arte_final',{pngCaminho:arq});
// Fixture real criada em memória, sem provedores, IDAT completo e todas as CRCs válidas.
async function gerarPNGsimulado(cor) {
  const {deflateSync} = await import('node:zlib');
  const chunk=(type,data)=>{const t=Buffer.from(type),n=Buffer.alloc(4),c=Buffer.alloc(4);n.writeUInt32BE(data.length);
    let crc=0xffffffff;for(const b of Buffer.concat([t,data])){crc^=b;for(let i=0;i<8;i++)crc=crc&1?0xedb88320^(crc>>>1):crc>>>1;}
    c.writeUInt32BE((crc^0xffffffff)>>>0);return Buffer.concat([n,t,data,c]);};
  const cab=Buffer.alloc(13);cab.writeUInt32BE(2);cab.writeUInt32BE(1,4);cab[8]=8;cab[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',cab),chunk('IDAT',deflateSync(Buffer.from([0,...cor,...cor]))),chunk('IEND',Buffer.alloc(0))]);
}
async function pastaFicticia(f) {
  const antes=process.cwd(), dir=fs.mkdtempSync(path.join(home,'campanha-'));
  process.chdir(dir); try {return await f(dir);} finally {process.chdir(antes);}
}
test('HTTP: briefing → pesquisa → arte publicada → revisão independente recebe recibo real e persistido',async()=>pastaFicticia(async(dir)=>{
  const cor=[36,84,162], png=await gerarPNGsimulado(cor);
  const ordem=[], plano=[{...etapa('pesquisa'),especialista:'pesquisa'},arteEtapa('arte',['pesquisa']),{...etapa('qa',['arte']),especialista:'estrategia'}];
  const gerar=globalThis.__pautaFluxoFixture.gerarImagens;
  globalThis.__pautaFluxoFixture.gerarImagens=async(args)=>{assert.equal(args[0].prompt,'azul:36,84,162');return {buffers:{foto:png},tentativas:[]};};
  let urlLocal,pngVisto;
  responder=r=>{const d=sub(r);if(!d) return r.mensagens.at(-1).role==='tool' ? result('Prévia disponível para revisão humana.') : delegar(plano);
    const ult=r.mensagens.at(-1), id=d.tarefa.id;
    if(ult.role!=='tool'){ordem.push(id); assert.match(d.dadosDaConversa.briefing.pedidos[0].texto,/azul/);}
    if(id==='pesquisa') return subResult('Referência fictícia aprovada no briefing: azul 36,84,162.');
    if(id==='arte'){assert.match(d.relatoriosDasDependencias[0].relatorio,/36,84,162/);
      if(ult.role!=='tool')return tool('gerar_imagem',{prompt:'azul:36,84,162',proporcao:'1:1'});
      if(ult.toolName==='gerar_imagem')return chamarPublicacao(JSON.parse(ult.content).caminho);
      return subResult('Prévia do briefing gerada para revisão.');}
    assert.equal(id,'qa');const rel=d.relatoriosDasDependencias[0].relatorio;assert.match(rel,/Recibos locais da etapa/);
    urlLocal=rel.match(/\/criativos\/chat-[a-f0-9-]+\/arte\.png/)[0];pngVisto=fs.readFileSync(path.join(dir,'public',urlLocal));
    assert.deepEqual(pngVisto,png);return subResult('Prévia 2×1 confere com o arquivo da fixture. Ainda sem aprovação visual.');};
  try{
    const ev=await run(base('e2e-revisao',{texto:'Gerar e revisar uma amostra azul no espaço de teste.'}));
    assert.equal(ev.at(-1).ev,'done',JSON.stringify(card(ev)));
    assert.deepEqual(ordem,['pesquisa','arte','qa']);assert.deepEqual(card(ev).membros.map(m=>m.estado),['revisao','revisao','revisao']);
    assert.equal(ev.filter(e=>e.ev==='acao'&&e.v.tipo==='produzir_psd').length,1);
    assert.ok(carregarDossie('ficticia-azul','e2e-revisao').eventos.some(e=>e.etapa==='arte_para_revisao' && e.resumo.includes(urlLocal)));
  } finally {globalThis.__pautaFluxoFixture.gerarImagens=gerar;}
}));
test('HTTP: dizer que gerou o PNG não libera o revisor, nem se outro membro publicou um PNG real',async()=>pastaFicticia(async(dir)=>{
  const arq=path.join(dir,'out.png');fs.writeFileSync(arq,await gerarPNGsimulado([1,2,3]));
  const plano=[arteEtapa('a'),arteEtapa('b',['a']),etapa('qa',['b'])];let qa=0;
  responder=r=>{const d=sub(r);if(!d)return r.mensagens.at(-1).role==='tool'?result('Tudo pronto!'):delegar(plano);
    if(d.tarefa.id==='a')return r.mensagens.at(-1).role==='tool'?subResult('A'):chamarPublicacao(arq);
    if(d.tarefa.id==='b')return subResult('Entreguei e publiquei tudo: '+arq);
    qa++;return subResult('ok');};
  const ev=await run(base('sem-evidencia'));assert.equal(ev.at(-1).ev,'erro');assert.equal(qa,0);
  assert.deepEqual(card(ev).membros.map(m=>m.estado),['revisao','falhou','bloqueado']);
  assert.match(card(ev).membros[1].passo,/0\/1/);
}));
test('HTTP: PNG ausente, texto renomeado, CRC inválida ou imagem truncada não viram cartão publicado',async()=>pastaFicticia(async(dir)=>{
  const bom=await gerarPNGsimulado([1,2,3]); const ruim=Buffer.from(bom); ruim[ruim.length-1]^=1;
  for(const [id,buf] of [['ausente',null],['texto',Buffer.from('sem imagem')],['danificado',ruim],['cortado',bom.subarray(0,-12)]]){
    const arq=path.join(dir,id+'.png'); if(buf)fs.writeFileSync(arq,buf);
    responder=r=>r.mensagens.at(-1).role==='tool'?result('Pronto'):chamarPublicacao(arq);
    const ev=await run(base('img-'+id));assert.equal(ev.at(-1).ev,'erro');assert.ok(!ev.some(e=>e.ev==='acao'&&e.v.tipo==='produzir_psd'));
    assert.ok(ev.some(e=>e.ev==='tool' && e.v.fase==='fim' && e.v.ok===false));
  }
}));
test('HTTP: publicar duas vezes a mesma prévia não completa uma etapa de duas artes',async()=>pastaFicticia(async(dir)=>{
  const arq=path.join(dir,'exemplo.png');fs.writeFileSync(arq,await gerarPNGsimulado([0,0,1]));
  responder=r=>{const d=sub(r);if(!d)return delegar([arteEtapa('par',[],2),etapa('qa',['par'])]);
    return r.mensagens.filter(m=>m.role==='tool').length<2?chamarPublicacao(arq):subResult('Duas artes');};
  const ev=await run(base('repetida'));assert.equal(ev.at(-1).ev,'erro');assert.match(card(ev).membros[0].passo,/1\/2/);
}));
