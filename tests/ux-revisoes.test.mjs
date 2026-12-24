// Execute na raiz: node --test tests/ux-revisoes.test.mjs. Sem conta, API ou contatos reais.
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const out = await build({
  bundle: true, write: false, packages: 'external', platform: 'node', format: 'cjs',
  stdin: { loader: 'ts', resolveDir: process.cwd(), contents: [
    'export * from "./src/lib/revisaoPeca";',
    'export { marcaDaTarefa } from "./src/lib/organizadores";',
    'export { responder } from "./src/lib/engine";',
    'export { Portal } from "./src/components/Portal";',
  ].join('\n') },
  plugins: [{ name: 'dados-ficticios', setup(ctx) {
    ctx.onResolve({filter: /data\/seed$/}, () => ({ path:'seed', namespace:'ficticio' }));
    ctx.onLoad({filter: /.*/,namespace:'ficticio'}, () => ({ contents: 'export const BOTS=[], FOTOS={}, MODO_BASE_LIMPO=true, SEED={};' }));
  } }],
});
const alvo = { exports: {} };
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{ getItem: () => null }});
globalThis.location = {origin:'http://localhost', pathname:'/'};
new Function('require', 'module', out.outputFiles[0].text)(createRequire(import.meta.url),alvo);
const { editarVersao, visivelNaPrevia, retornoDaVersao, marcaDaTarefa, responder, Portal } = alvo.exports;
const marca = {id:'a', nome:'Café Aurora', sigla:'CA', regras:[], aprendizados:[], estudos:[], arquivos:[], paleta:[]};
const antigo={tipo:'plano',itens:[]};
const p = {id:'p', titulo:'Versão de teste', ativa:1, marcaId:'a', status:'aprovada', versoes:[{n:1,conteudo:antigo}]};
const aceite = {pecaId:p.id,tipo:'aprovou',versao:1};
const retorno = [aceite];
const nova=editarVersao(p,1,{tipo:'plano',itens:[],resumo:'Rascunho'},retorno,'12:00');

test('cliente normalizado precisa ter correspondência exata e única',()=>{
  const outra={id:'b',nome:'Café Aurora Sul'};
  const marcas=[outra,marca];
  assert.equal(marcaDaTarefa({cliente:'  cafe   aurora  '},marcas),marca);
  assert.equal(marcaDaTarefa({cliente:'Café'},marcas),undefined);
  assert.equal(marcaDaTarefa({cliente:'Café Aurora'},[marca,{...marca,id:'x'}]),undefined);
  assert.equal(marcaDaTarefa({cliente:''},marcas),undefined);
});
test('o motor local não converte recusa, pergunta ou número errado em aprovação',()=>{
  const run=texto=>responder({texto,marca,peca:p,bot:{id:'coordenacao',nome:'Coordenação'},anexos:[],integracoes:[]}).aprovar;
  for (const texto of ['não aprovo','posso aprovar?','aprovar v2','pode aproveitar isso?']) assert.notEqual(run(texto),true,texto);
  for (const texto of ['Aprovar', 'Aprovo a v1!']) assert.equal(run(texto),true,texto);
});
test('editar uma aprovação abre versão pendente sem alterar o original',()=>{
  assert.equal(nova.ativa,2);
  assert.equal(nova.status,'esperando');
  assert.equal(nova.versoes[0].conteudo,antigo);
  assert.equal(p.versoes.length,1);
  assert.equal(editarVersao(nova,2,antigo,retorno,'12:01').versoes.length,2);
  assert.equal(retornoDaVersao(nova,retorno),undefined);
  assert.equal(retornoDaVersao(p,[{pecaId:'p',tipo:'aprovou'}]),undefined);
});
test('prévia exige marca, conteúdo e versão; não exibe um rascunho por haver retorno antigo',()=>{
  assert.equal(visivelNaPrevia(p,'b',retorno),false);
  assert.equal(visivelNaPrevia({...p,ativa:4},'a',retorno),false);
  assert.equal(visivelNaPrevia(nova,'a',retorno),false);
  const ajuste = [{...aceite,tipo:'ajuste'}];
  const espera = {...p,status:'esperando'};
  assert.equal(visivelNaPrevia(espera,'a',ajuste),true);
  assert.equal(visivelNaPrevia(editarVersao(espera,1,antigo,ajuste,'12:01'),'a',ajuste),false);
});
test('componente Portal esconde a v2 e não herda o aceite da v1 depois de liberar a v2',()=>{
  const html = (peca)=>renderToStaticMarkup(React.createElement(Portal,{estado:{pecas:[peca],portal:retorno},marca,publico:true}));
  assert.match(html(p),/Aprovado por você/);
  assert.doesNotMatch(html(nova),/Versão de teste/);
  assert.match(html({...nova,status:'aprovada'}),/Esperando você/);
  assert.doesNotMatch(html({...nova,status:'aprovada'}),/Aprovado por você/);
});
