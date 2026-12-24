import { ArrowRight, ArrowUpRight, Check, CircleCheck, ClipboardList, Inbox, Layers, MessageSquare, Search, Timer, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Estado, Marca, Peca, Thread } from '../types';
import { dadosCampanha, lerCentral, type Atividade, type Faixa, type LinhaCentral } from '../lib/central';
import '../styles/central.css';

const quantidade=(n:number,uma:string,varias:string)=>n+' '+(n===1?uma:varias);
const faixas = [
  {key:'atencao',nome:'Precisa de você', Icon:TriangleAlert, vazio:'Nenhuma revisão ou exceção registrada.'},
  {key:'rodando',nome:'Rodando',Icon:Timer,vazio:'Nenhuma execução ao vivo neste cliente.'},
  {key:'pronto',nome:'Pronto',Icon:CircleCheck,vazio:'Nenhuma versão aprovada pela equipe.'},
] as const;

export function Central({estado,marca,atividade,onCliente,onCampanha,onNova,onContexto}:{
  estado:Estado;marca:Marca;atividade:Atividade|null;onCliente:(id:string)=>void;
  onCampanha:(tid:string,id?:string,conversa?:boolean)=>void;onNova:()=>void;onContexto:()=>void;
}) {
  const [filtro,setFiltro]=useState(''),[faixa,setFaixa]=useState<Faixa>('atencao');
  const [buscar,setBusca]=useState(false);
  const cab=useRef<HTMLHeadingElement>(null);
  const normal=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
  const clientes=estado.marcas.filter(m=>normal(m.nome).includes(normal(filtro.trim())));
  const trocar=(id:string)=>{onCliente(id);setFaixa('atencao');setBusca(false);setFiltro('');};
  const linhas=lerCentral(estado,marca.id,atividade);
  const threads=estado.threads.filter(t=>t.marcaId===marca.id).sort((a,b)=>b.atualizado-a.atualizado);
  const grupos=faixas.map(f=>({...f,rows:linhas.filter(l=>l.faixa===f.key)}));
  const grupo=grupos.find(f=>f.key===faixa)!;
  // Movimentar o foco para o título da lista ao ativar um filtro pelo teclado.
  const ativar=(f:Faixa)=>{setFaixa(f);requestAnimationFrame(()=>cab.current?.focus({preventScroll:true}));};
  const abrir=(l:LinhaCentral)=>{if(l.tid)onCampanha(l.tid,l.pecaId,!l.pecaId);};
  return <main className="vista central" aria-labelledby="central-titulo">
    <div className="central-layout">
      <aside className="central-clientes" aria-label="Navegação por cliente">
        <div className="central-ident"><Layers size={21}/><b>Pauta Bot</b></div>
        <div className="central-clientes-rot"><b>Clientes</b><span>{estado.marcas.length}</span></div>
        <label className="central-busca"><Search size={15}/><input value={filtro} onChange={e=>setFiltro(e.target.value)} placeholder="Buscar cliente" aria-label="Buscar cliente"/></label>
        <nav aria-label="Clientes">{clientes.map(m=><button key={m.id} aria-current={m.id===marca.id?'true':undefined} onClick={()=>trocar(m.id)}>
          <span className="central-sigla" aria-hidden>{m.sigla || m.nome.slice(0,2)}</span><span>{m.nome}</span>{m.id===marca.id&&<Check size={16}/>}
        </button>)}</nav>{!clientes.length&&<p>Nenhum cliente encontrado.</p>}
        <button className="central-menu" onClick={onContexto}><MessageSquare size={16}/> Abrir conversas</button>
      </aside>
      <div className="central-miolo">
        <div className="central-local"><span>Área de trabalho</span> / <b>Central</b></div>
        <div className="central-heading"><div><p className="c-kicker">Central de produção</p><h1 id="central-titulo">{marca.nome}</h1></div>
          <button className="central-criar" onClick={onNova}>Nova conversa <ArrowUpRight size={17}/></button></div>
        <div className="central-cliente-mobile"><button aria-expanded={buscar} onClick={()=>setBusca(!buscar)}>Trocar cliente</button>
          {buscar&&<label>Cliente <select autoFocus value={marca.id} onChange={e=>trocar(e.target.value)}>{estado.marcas.map(m=><option key={m.id} value={m.id}>{m.nome}</option>)}</select></label>}
          <button onClick={onContexto}>Conversas</button></div>
        <div className="central-faixas" role="group" aria-label="Filtrar por situação">
          {grupos.map(({key,nome,Icon,rows})=><button key={key} data-faixa={key} aria-pressed={faixa===key} aria-controls="central-fila" onClick={()=>ativar(key)}>
            <span><Icon size={17} aria-hidden/>{nome}</span><strong>{rows.length}</strong></button>)}
        </div>
        <section className="central-fila" id="central-fila" aria-labelledby="central-fila-titulo">
          <div className="central-secao"><h2 id="central-fila-titulo" tabIndex={-1} ref={cab}>{grupo.nome}</h2><span>{grupo.rows.length} {grupo.rows.length===1?'item':'itens'}</span></div>
          {grupo.rows.length ? <ul>{grupo.rows.map(l=><li key={l.id}>
            <div className="central-linha"><div className="central-texto"><small>{l.origem}{l.versao!==undefined&&' · v'+l.versao}</small><h3>{l.titulo}</h3>
              <p><b>{l.etapa}.</b> {l.proximo}</p>{l.bloqueio&&<p className="central-bloqueio"><TriangleAlert size={15}/>{l.bloqueio}</p>}</div>
              {l.tid&&<button aria-label={'Abrir '+l.titulo} onClick={()=>abrir(l)}>Abrir <ArrowRight size={16}/></button>}</div>
          </li>)}</ul>:<div className="central-vazio"><Inbox size={22}/><p>{grupo.vazio}</p></div>}
        </section>
        <section className="central-campanhas" aria-label="Campanhas e conversas">
          <div className="central-secao"><h2>Campanhas e conversas</h2><span>{threads.length}</span></div>
          {threads.length ? <ul>{threads.map(t=><li key={t.id}><button onClick={()=>onCampanha(t.id)}>
            <MessageSquare size={17}/><span><b>{t.titulo}</b><small>{quantidade(t.mensagens.length,"mensagem","mensagens")} · {quantidade(estado.pecas.filter(p=>p.threadId===t.id&&p.marcaId===marca.id).length,"peça","peças")}</small></span><ArrowUpRight size={17}/></button></li>)}</ul>:<p className="central-sem">A primeira conversa deste cliente aparece aqui.</p>}
        </section>
      </div>
    </div>
  </main>;
}

const nomeStatus={rascunho:'Rascunho',esperando:'Em revisão',aprovada:'Aprovada pela equipe'};
export function DossieCampanha({t,pecas,retornos,onVersao}:{
  t?:Thread|null;pecas:Peca[];retornos:Estado['portal'];onVersao:(id:string,n:number)=>void;
}) {
  const titulo=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{titulo.current?.focus({preventScroll:true});},[t?.id]);
  if(!t)return <p className="central-sem">Abra uma conversa para ver o briefing e as versões desta campanha.</p>;
  const {primeiro,pedidos,anexos,entregas,retornos:historico}=dadosCampanha(t,pecas,retornos);
  return <article className="central-dossie" aria-label="Dossiê da campanha">
    <p className="c-kicker"><ClipboardList size={15}/> Campanha</p><h2 ref={titulo} tabIndex={-1}>{t.titulo}</h2>
    <section><h3>Briefing original</h3><small>Primeiro pedido registrado no chat</small><p className="c-texto-original">{primeiro?.texto || 'Sem texto de briefing registrado.'}</p></section>
    <details><summary>Pedidos posteriores <span>{pedidos.length}</span></summary>
      {pedidos.length?<ol>{pedidos.map(m=><li key={m.id}><small>{m.hora}</small><p>{m.texto || 'Pedido sem texto'}</p></li>)}</ol>:<p>Não há pedidos posteriores.</p>}</details>
    <details><summary>Arquivos do chat <span>{anexos.length}</span></summary>{anexos.length?<ul>{anexos.map((a,i)=><li key={a.id+':'+i}>{a.nome} <small>{a.tipo}</small></li>)}</ul>:<p>Nenhum anexo registrado.</p>}</details>
    <section><h3>Peças e versões</h3>
      {entregas.length?entregas.map(p=><div key={p.id} className="c-entrega"><b>{p.titulo}</b><small>{nomeStatus[p.status]} · v{p.ativa} atual</small>
        <ul>{[...p.versoes].sort((a,b)=>b.n-a.n).map(v=><li key={v.n}><button onClick={()=>onVersao(p.id,v.n)} aria-label={'Ver '+p.titulo+' v'+v.n}><b>v{v.n}</b><span>{v.nota || 'Sem nota de versão'}</span><ArrowRight size={14}/></button></li>)}</ul></div>):<p>Nenhuma peça registrada.</p>}</section>
    <details><summary>Retornos do portal <span>{historico.length}</span></summary>{historico.length?<ul>{[...historico].reverse().map(r=><li key={r.id}><b>{r.tipo==='ajuste'?'Ajuste solicitado':'Aceite registrado'}</b> · {entregas.find(p=>p.id===r.pecaId)?.titulo} · {r.versao!==undefined?'v'+r.versao:'versão não registrada'}<p>{r.texto}</p></li>)}</ul>:<p>Nenhum retorno registrado.</p>}</details>
    <p className="c-aviso">Aprovar uma versão não envia nem publica a peça.</p>
  </article>;
}
