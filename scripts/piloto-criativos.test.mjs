import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { build } from 'esbuild';
const { outputFiles } = await build({ entryPoints: ['src/lib/piloto-criativo.ts'], bundle:true, write:false, platform:'node', format:'esm' });
const { prepararPiloto, conferirBriefing, renderPiloto } = await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
const fx=JSON.parse(await readFile('scripts/fixtures/piloto-criativos/mostra.json','utf8'));
const modelo=()=>({...prepararPiloto(fx.post,fx.marca,'mostra-ficticia',2),original:fx.original,obrigatorios:fx.obrigatorios});
const medir=(s,px)=>s.length*px*.58;
test('preserva briefing, versão e campos de origem, inclusive condiçōes e itens',()=>{
  const p=prepararPiloto({...fx.post,legal:'Uso exclusivo local',oferta:{prefixo:'Por',valor:'R$ 48',sufixo:'à vista',nota:'Até sábado'},modulos:{tipo:'cupons',itens:[{rotulo:'Grupo',destaque:'8%',detalhe:'em dupla'}]}},fx.marca,'p',8);
  assert.equal(p.versaoOrigem,8); assert.equal(p.original,''); assert.equal(p.textos.informacao,'Por R$ 48 à vista\nSábado, 19h\nGrupo 8% em dupla');assert.equal(p.textos.condicao,'Até sábado\nUso exclusivo local');
});
test('validação literal, semântica não inferida: bloqueia faltas, informações trocadas, cor ilegível e URLs',()=>{
  const p=modelo();conferirBriefing(p);
  for(const q of [{...p,original:''},{...p,obrigatorios:[]},{...p,obrigatorios:['não consta']},{...p,textos:{...p.textos,informacao:'Sábado, 20h'}},{...p,foto:'https://example.invalid/a.jpg'},{...p,logo:'data:image/svg+xml;base64,AAAA'},{...p,cores:{...p.cores,tinta:p.cores.fundo}},{...p,exigeFoto:true},{...p,exigeLogo:true}]) assert.throws(()=>conferirBriefing(q));
});
test('escapa texto, omite briefing e não trunca conteúdo que não cabe',()=>{
  const p=modelo();p.textos.titulo='<Cinema & café>';const s=renderPiloto(p,'feed',medir);assert.ok(s.includes('&lt;Cinema') && s.includes('&amp;'));assert.ok(!s.includes('Nota interna'));
  p.textos.titulo='x'.repeat(600);assert.throws(()=>renderPiloto(p,'story',medir),/não cabe/);
});
test('formato recompõe coordenadas, texto permanece texto, revisão só altera grupo solicitado',()=>{
  for(const f of ['feed','story']){
    const p=modelo(),a=renderPiloto(p,f,medir),b=renderPiloto({...p,textos:{...p.textos,cta:'Confirme presença'}},f,medir);
    const semCta=s=>s.replace(/<g id="cta".*?<\/g>/s,'');
    assert.equal(semCta(a),semCta(b)); assert.notEqual(a,b);assert.equal((a.match(/groupmode="layer"/g)||[]).length,9);assert.ok(a.includes('<text '));assert.ok(a.includes('height="'+(f==='story'?1920:1350)+'"'));
  }
});
