import { ArrowLeft, ArrowRight, Brain, Camera, Check, Columns2, Copy, FileText, Globe, Hand, Home, Maximize2, Monitor, MoreVertical, Plus, RotateCw, Smartphone, Sparkles, Square, Trash2, X } from 'lucide-react';
import { DossieCampanha } from './Central';
import { DA_AGENCIA, SUFIXO_V4 } from '../lib/edicao';
import { useEffect, useRef, useState } from 'react';
import { ROTULO_STATUS } from '../lib/engine';
import { lerArquivo } from '../lib/arquivos';
import { contrastOf } from '../lib/mausBody';
import type { Arquivo, Bot, BotId, Conteudo, Formato, Marca, Peca, Thread, RetornoPortal } from '../types';
import { EstudoCard } from './Chat';
import { MausAvatar } from './MausAvatar';
import { PilotoCriativo } from './PilotoCriativo';
import { Miniatura, Preview } from './Previews';

export type Aba = 'campanha' | 'tela' | 'navegador' | 'estudos' | 'marca' | 'cerebro' | 'entregas';

interface Props {
  aba: Aba;
  thread?: Thread | null;
  retornos?: RetornoPortal[];
  onAbrirVersao:(id:string,n:number)=>void;
  marca: Marca;
  bots: Bot[];
  bot: Bot;
  peca?: Peca;
  versao: number;
  pecas: Peca[];
  largura: number;
  onAba: (a: Aba) => void;
  onVersao: (n: number) => void;
  onEditar: (c: Conteudo) => void;
  onAjuste: (texto: string) => void;
  onAprovar: () => void;
  onUsarEstudo: (id: string) => void;
  onEstudar: (anexos: Arquivo[]) => void;
  onRemoverEstudo: (id: string) => void;
  onAprendizado: (acao: { tipo: 'toggle' | 'remover'; id: string } | { tipo: 'novo'; regra: string; bot: BotId | '*' }) => void;
  onAbrirPeca: (id: string) => void;
  onFechar: () => void;
  onResize: (e: React.PointerEvent) => void;
  onExpandir: () => void;
  onLogo?: (file: File, papel: 'escuro' | 'claro') => void;
  /** Adapta o criativo para outra proporção (o motor reorganiza, vira versão nova). */
  onAdaptar?: (formato: Formato, tamanho?: [number, number]) => void;
  /** Lê logo + manual de marca de arquivos enviados ou de uma pasta do PC. */
  onImportar?: (arquivos: File[] | null, pasta?: string) => void;
}

const AJUSTES: Record<Conteudo['tipo'], string[]> = {
  lp: ['Deixa o hero mais escuro', 'Adiciona um depoimento', 'CTA mais direto', 'Textos mais curtos', 'Gerar HTML'],
  post: ['Produzir arte final (PSD)', 'Título maior', 'Faz uma variação B', 'Versão story 9:16', 'Foto mais escura', 'CTA mais direto'],
  video: ['Gancho mais forte', 'Encurta para 15s', 'Gera a narração'],
  plano: [`Montar Check-in${SUFIXO_V4}`, `Montar Briefing de Criativos${SUFIXO_V4}`, 'Marca tudo como feito', 'Resumo para o cliente'],
};

export function Panel(p: Props) {
  const ref=useRef<HTMLElement>(null);
  // Em tela estreita o painel cobre o chat; mantenha o teclado na superfície visível.
  const navegar=(e:React.KeyboardEvent)=>{
    if(window.innerWidth>900) return;
    if(e.key==='Escape'){e.preventDefault();p.onFechar();requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>('.chat [aria-label="Mostrar tela"]')?.focus());return;}
    if(e.key!=='Tab')return;
    const alvos=Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),summary,a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')||[]).filter(el=>el.getClientRects().length>0);
    const destino=e.shiftKey&&document.activeElement===alvos[0]?alvos[alvos.length-1]:!e.shiftKey&&document.activeElement===alvos[alvos.length-1]?alvos[0]:null;
    if(destino){e.preventDefault();destino.focus();}
  };
  return (
    <aside ref={ref} className="painel" aria-label="Painel da campanha" onKeyDown={navegar} style={{ width: p.largura }}>
      <div className="painel-alca" onPointerDown={p.onResize} title="Arraste para mudar a largura" />
      <div className="painel-topo">
        <div className="segmento">
          {([...(p.aba === 'campanha' ? ['campanha'] : []), 'tela', 'navegador', 'estudos', 'marca', 'cerebro', 'entregas'] as Aba[]).map((a) => (
            <button key={a} aria-pressed={p.aba===a} className={p.aba === a ? 'on' : ''} onClick={() => p.onAba(a)}>
              {{ campanha:'Campanha', tela: 'Tela', navegador: 'Navegador', estudos: 'Estudos', marca: 'Marca', cerebro: 'Cérebro', entregas: 'Entregas' }[a]}
            </button>
          ))}
        </div>
        <button className="icone" onClick={p.onFechar} aria-label="Fechar painel"><X size={18} /></button>
      </div>
      <div className="painel-rolagem">
        {p.aba === 'campanha' && <DossieCampanha t={p.thread} pecas={p.pecas} retornos={p.retornos} onVersao={p.onAbrirVersao}/>}
        {p.aba === 'tela' && <AbaTela {...p} />}
        {p.aba === 'navegador' && <AbaNavegador botNome={p.bot.nome} onExpandir={p.onExpandir} />}
        {p.aba === 'estudos' && <AbaEstudos {...p} />}
        {p.aba === 'marca' && <AbaMarca {...p} />}
        {p.aba === 'cerebro' && <AbaCerebro key={p.marca.id} marca={p.marca} />}
        {p.aba === 'entregas' && <AbaEntregas {...p} />}
      </div>
    </aside>
  );
}

/* ---------------- Tela ---------------- */

function AbaTela(p: Props) {
  const [mobile, setMobile] = useState(false);
  const [zona, setZona] = useState(false);
  const [comparar, setComparar] = useState(false);
  const [perso, setPerso] = useState(false);
  const [larg, setLarg] = useState('1200');
  const [alt, setAlt] = useState('628');
  if (!p.peca) {
    return (
      <div className="card vazio">
        <MausAvatar bot={p.bot.id} size={40} />
        <h3>Tela de {p.bot.nome}</h3>
        <p className="muted">A peça aparece aqui assim que {p.bot.nome} montar a primeira versão. Você edita os textos direto nela.</p>
        <div className="atalhos">
          {p.bot.atalhos.slice(0, 3).map((a) => <button key={a} className="chip" onClick={() => p.onAjuste(`Cria ${a.charAt(0).toLowerCase() + a.slice(1)}`)}>{a}</button>)}
        </div>
      </div>
    );
  }
  const peca = p.peca;
  const v = peca.versoes.find((x) => x.n === p.versao) ?? peca.versoes[peca.versoes.length - 1];
  const anterior = peca.versoes.find((x) => x.n === v.n - 1);
  const c = v.conteudo;
  const aprovada = peca.status === 'aprovada' && peca.ativa === v.n;

  return (
    <>
      <div className="card">
        <div className="card-cab">
          <div>
            <p className="rot">Tela de {p.bot.nome}</p>
            <h3>{peca.titulo}</h3>
          </div>
          <span className={`status s-${peca.status}`}>{v.n===peca.ativa ? ROTULO_STATUS[peca.status] : "Versão do histórico"}</span>
        </div>
        <div className="barra">
          <div className="versoes">
            {peca.versoes.map((x) => (
              <button key={x.n} className={x.n === v.n ? 'on' : ''} onClick={() => p.onVersao(x.n)} title={x.nota}>v{x.n}</button>
            ))}
          </div>
          <span className="flex1" />
          {c.tipo === 'lp' && (
            <div className="seg-mini">
              <button className={!mobile ? 'on' : ''} onClick={() => setMobile(false)} aria-label="Desktop"><Monitor size={14} /></button>
              <button className={mobile ? 'on' : ''} onClick={() => setMobile(true)} aria-label="Mobile"><Smartphone size={14} /></button>
            </div>
          )}
          {c.tipo === 'post' && (
            <div className="seg-mini" title="Adaptar o criativo para outra proporção (vira uma versão nova)">
              {(['4x5', '1x1', '9x16', '16x9'] as Formato[]).map((f) => (
                <button key={f} className={c.formato === f ? 'on' : ''} onClick={() => c.formato !== f && (p.onAdaptar ? p.onAdaptar(f) : p.onEditar({ ...c, formato: f }))}>{f.replace('x', ':')}</button>
              ))}
              <button className={c.formato === 'custom' ? 'on' : ''} onClick={() => setPerso((x) => !x)}>{c.formato === 'custom' && c.tamanho ? `${c.tamanho[0]}×${c.tamanho[1]}` : 'Outro'}</button>
            </div>
          )}
          {c.tipo === 'post' && <button className={`btn btn-p ${zona ? 'on' : ''}`} onClick={() => setZona((z) => !z)}>Zonas</button>}
          {anterior && <button className={`btn btn-p ${comparar ? 'on' : ''}`} onClick={() => setComparar((z) => !z)}><Columns2 size={13} /> Comparar</button>}
          <button className="icone" onClick={p.onExpandir} aria-label="Ampliar"><Maximize2 size={15} /></button>
        </div>

        {perso && c.tipo === 'post' && (
          <form
            className="perso"
            onSubmit={(e) => {
              e.preventDefault();
              const w = Math.round(Number(larg));
              const h = Math.round(Number(alt));
              if (!(w >= 100 && h >= 100 && w <= 8000 && h <= 8000)) return;
              setPerso(false);
              p.onAdaptar?.('custom', [w, h]);
            }}
          >
            <span>Tamanho em px</span>
            <input inputMode="numeric" value={larg} onChange={(e) => setLarg(e.target.value.replace(/\D/g, ''))} aria-label="Largura" />
            <b>×</b>
            <input inputMode="numeric" value={alt} onChange={(e) => setAlt(e.target.value.replace(/\D/g, ''))} aria-label="Altura" />
            <button className="btn btn-forte">Adaptar</button>
            <small className="muted">Ex.: 1200×628 link, 1080×1920 story, 1920×1080 YouTube</small>
          </form>
        )}
        {comparar && anterior ? (
          <div className="comparar">
            <div><p className="rot">v{anterior.n} · {anterior.nota}</p><Preview c={anterior.conteudo} marca={p.marca} mobile={mobile} /></div>
            <div><p className="rot">v{v.n} · {v.nota}</p><Preview c={c} marca={p.marca} mobile={mobile} /></div>
          </div>
        ) : (
          <div className={`palco ${c.tipo === 'lp' && mobile ? 'palco-mobile' : ''}`}>
            <Preview c={c} marca={p.marca} mobile={mobile} zona={zona} onEditar={p.onEditar} />
          </div>
        )}
        <p className="dica">Clique num texto para editar na hora. Mudança grande, peça no chat: vira uma versão nova.</p>
      </div>

      <div className="card">
        <p className="rot">Ajustes rápidos</p>
        <div className="atalhos esq">
          {AJUSTES[c.tipo].map((a) => <button key={a} className="chip" onClick={() => p.onAjuste(a)}>{a}</button>)}
        </div>
      </div>

      {c.tipo === 'post' && <PilotoCriativo key={peca.id + ':' + v.n} post={c} marca={p.marca} peca={peca.id} versao={v.n} />}

      {c.tipo === 'post' && <Contraste a={c.tinta} b={c.fundo} acento={c.acento} />}

      <CardAprovar n={v.n} destino={peca.destino} nota={v.nota} aprovada={aprovada} onAprovar={p.onAprovar} onRecusar={(m) => p.onAjuste(`Recusei a v${v.n}. Refaz de outro jeito, diferente desta${m ? `: ${m}` : '.'}`)} />
    </>
  );
}

function Contraste({ a, b, acento }: { a: string; b: string; acento: string }) {
  const r1 = contrastOf(a, b);
  const r2 = contrastOf('#ffffff', acento);
  const nota = (r: number) => (r >= 4.5 ? 'AA' : r >= 3 ? 'AA grande' : 'Baixo');
  return (
    <div className="card">
      <p className="rot">Contraste (WCAG)</p>
      <div className="contraste">
        <div><i style={{ background: b, color: a }}>Aa</i><span>Texto × fundo</span><b className={r1 >= 4.5 ? 'ok' : 'ruim'}>{r1.toFixed(1)} · {nota(r1)}</b></div>
        <div><i style={{ background: acento, color: '#fff' }}>Aa</i><span>Botão</span><b className={r2 >= 4.5 ? 'ok' : r2 >= 3 ? '' : 'ruim'}>{r2.toFixed(1)} · {nota(r2)}</b></div>
      </div>
    </div>
  );
}

/* ---------------- Estudos ---------------- */

function AbaEstudos(p: Props) {
  const [sel, setSel] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const tags = [...new Set(p.marca.estudos.flatMap((e) => e.tags))];
  const lista = p.marca.estudos.filter((e) => !tag || e.tags.includes(tag));
  const aberto = p.marca.estudos.find((e) => e.id === sel);

  return (
    <>
      <div className="card">
        <div className="card-cab">
          <div>
            <p className="rot">Repertório</p>
            <h3>Estudos de {p.marca.nome}</h3>
          </div>
          <button className="btn btn-forte" onClick={() => ref.current?.click()}><Sparkles size={14} /> Estudar referência</button>
          <input ref={ref} type="file" accept="image/*" multiple hidden onChange={async (e) => { const f = e.target.files; if (f) p.onEstudar(await Promise.all([...f].map(lerArquivo))); e.target.value = ''; }} />
        </div>
        <p className="muted">Cada estudo guarda o que adotar e o que evitar. Os bots usam o repertório sozinhos e avisam no chat quando usaram.</p>
        {tags.length > 0 && (
          <div className="atalhos esq">
            <button className={`chip ${!tag ? 'on' : ''}`} onClick={() => setTag(null)}>Todos</button>
            {tags.map((t) => <button key={t} className={`chip ${tag === t ? 'on' : ''}`} onClick={() => setTag(t)}>{t}</button>)}
          </div>
        )}
      </div>

      {aberto && (
        <div className="card">
          <EstudoCard e={aberto} />
          <div className="linha-acoes">
            <button className="btn btn-forte" onClick={() => p.onUsarEstudo(aberto.id)}>{!p.peca || p.peca.botId === 'design' || aberto.layoutPost ? 'Anexar ao pedido' : 'Usar na peça aberta'}</button>
            <button className="btn" onClick={() => setSel(null)}>Fechar</button>
            <span className="flex1" />
            <button className="icone" onClick={() => { p.onRemoverEstudo(aberto.id); setSel(null); }} aria-label="Remover estudo"><Trash2 size={15} /></button>
          </div>
        </div>
      )}

      <div className="estudos-grid">
        {lista.map((e) => (
          <button key={e.id} className={`estudo-mini ${sel === e.id ? 'on' : ''}`} onClick={() => setSel(e.id)}>
            <span className="thumb" style={{ background: e.imagem ? `center/cover url(${e.imagem})` : e.fundo }}>
              <span className="paleta-faixa">{e.cores.slice(0, 5).map((c) => <i key={c} style={{ background: c }} />)}</span>
            </span>
            <b>{e.titulo}</b>
            <small>{e.origem} · {e.usos > 0 ? `usado ${e.usos}×` : 'ainda não usado'}</small>
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------------- Marca ---------------- */

function AbaMarca(p: Props) {
  const [nova, setNova] = useState('');
  const [botNova, setBotNova] = useState<BotId | '*'>('*');
  const [copiado, setCopiado] = useState<string | null>(null);
  const m = p.marca;
  const nomeBot = (id: BotId | '*') => (id === '*' ? 'Todos' : p.bots.find((b) => b.id === id)?.nome);

  return (
    <>
      {m.id === 'livre' ? (
        <div className="card">
          <p className="rot">Sem cliente</p>
          <p className="muted">Peça avulsa: o bot escolhe estilo, paleta e fontes pelo pedido (biblioteca de estilos), sem logo nem regra de marca.</p>
        </div>
      ) : (
        <ImportarKit onImportar={p.onImportar} />
      )}
      <div className="card">
        <p className="rot">Paleta</p>
        {m.paleta.length === 0 && <p className="muted">Paleta a definir. Solte o logo, o manual ou fotos da marca no chat que eu tiro as cores.</p>}
        <div className="paleta">
          {m.paleta.map((c) => (
            <button key={c.hex} onClick={() => { navigator.clipboard?.writeText(c.hex); setCopiado(c.hex); setTimeout(() => setCopiado(null), 1200); }}>
              <i style={{ background: c.hex }}>{copiado === c.hex && <Check size={14} />}</i>
              <b>{c.nome}</b>
              <small>{c.hex} <Copy size={10} /></small>
            </button>
          ))}
        </div>
        <p className="rot" style={{ marginTop: 16 }}>Logo (entra em todas as peças)</p>
        <div className="logos">
          {(['escuro', 'claro'] as const).map((papel) => {
            const src = papel === 'escuro' ? m.logo?.fundoEscuro : m.logo?.fundoClaro;
            return (
              <label key={papel} className={`logo-slot ${papel}`} title="Trocar logo">
                {src ? <img src={src} alt={`Logo para fundo ${papel}`} /> : <span>Enviar logo</span>}
                <small>Para fundo {papel}</small>
                <input type="file" accept="image/png,image/svg+xml,image/webp,image/jpeg" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) p.onLogo?.(f, papel); e.target.value = ''; }} />
              </label>
            );
          })}
        </div>
        <div className="kv">
          <span>Títulos</span><b>{m.fonteTitulo}</b>
          <span>Corpo</span><b>{m.fonteCorpo}</b>
          <span>Tom</span><b>{m.tom}</b>
          <span>Público</span><b>{m.publico}</b>
        </div>
        {m.regras.length > 0 && (
          <>
            <p className="rot" style={{ marginTop: 16 }}>Regras fixas</p>
            <ul className="regras">{m.regras.map((r) => <li key={r}>{r}</li>)}</ul>
          </>
        )}
        {m.id !== 'livre' && m.estudos.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <button type="button" className="btn btn-p btn-forte" onClick={() => p.onAjuste('Finalizar modelo da marca')}>
              <Sparkles size={13} /> Gerar / atualizar modelo da marca ({m.estudos.length} estudos)
            </button>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-cab">
          <div>
            <p className="rot">Aprendizados</p>
            <h3>O que os bots já sabem</h3>
          </div>
        </div>
        <p className="muted">Nascem dos seus ajustes, dos estudos ou daqui. Pause o que não vale mais.</p>
        <div className="aprendizados">
          {m.aprendizados.map((a) => (
            <div key={a.id} className={`apr ${a.ativo ? '' : 'pausado'}`}>
              <button className={`switch ${a.ativo ? 'on' : ''}`} onClick={() => p.onAprendizado({ tipo: 'toggle', id: a.id })} aria-label={a.ativo ? 'Pausar' : 'Retomar'}><i /></button>
              <span>
                <b>{a.regra}</b>
                <small>{nomeBot(a.bot)} · {{ ajuste: 'veio de um ajuste', estudo: 'veio de um estudo', manual: 'adicionado à mão' }[a.origem]}</small>
              </span>
              <button className="icone" onClick={() => p.onAprendizado({ tipo: 'remover', id: a.id })} aria-label="Excluir"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
        <form
          className="apr-novo"
          onSubmit={(e) => {
            e.preventDefault();
            if (!nova.trim()) return;
            p.onAprendizado({ tipo: 'novo', regra: nova.trim(), bot: botNova });
            setNova('');
          }}
        >
          <input placeholder="Nova regra, ex.: nunca usar fundo branco puro" value={nova} onChange={(e) => setNova(e.target.value)} />
          <select value={botNova} onChange={(e) => setBotNova(e.target.value as BotId | '*')}>
            <option value="*">Todos</option>
            {p.bots.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}
          </select>
          <button className="btn btn-forte" aria-label="Adicionar"><Plus size={14} /></button>
        </form>
      </div>

      <div className="card">
        <p className="rot">Arquivos da marca</p>
        {m.arquivos.map((a) => (
          <div key={a.id} className="arquivo">
            {a.previewUrl ? <img src={a.previewUrl} alt="" /> : <FileText size={16} />}
            <span>{a.nome}</span>
            <small className="muted">{a.tamanho}</small>
          </div>
        ))}
      </div>
    </>
  );
}

function ImportarKit({ onImportar }: { onImportar?: Props['onImportar'] }) {
  const [pasta, setPasta] = useState('');
  const dir = useRef<HTMLInputElement>(null);
  return (
    <div className="card">
      <p className="rot">Importar logo e manual</p>
      <p className="muted">Mande o manual (PDF), os logos (PNG, SVG, AI, PDF, ZIP) ou a pasta da marca. Eu leio tudo e preencho logo, paleta, fontes e regras.</p>
      <div className="atalhos esq">
        <label className="btn btn-p">
          Arquivos
          <input type="file" multiple hidden onChange={(e) => { const fs = [...(e.target.files ?? [])]; if (fs.length) onImportar?.(fs); e.target.value = ''; }} />
        </label>
        <button className="btn btn-p" onClick={() => dir.current?.click()}>Pasta inteira</button>
        <input ref={dir} type="file" hidden {...({ webkitdirectory: '', directory: '' } as Record<string, string>)} onChange={(e) => { const fs = [...(e.target.files ?? [])]; if (fs.length) onImportar?.(fs); e.target.value = ''; }} />
      </div>
      <form className="apr-novo" onSubmit={(e) => { e.preventDefault(); if (pasta.trim()) { onImportar?.(null, pasta.trim()); setPasta(''); } }}>
        <input placeholder="Ou cole o caminho, ex.: C:\Clientes\Marca\Identidade" value={pasta} onChange={(e) => setPasta(e.target.value)} />
        <button className="btn btn-forte">Ler</button>
      </form>
    </div>
  );
}

/* ---------------- Cérebro (cofre Obsidian do cliente) ---------------- */

interface ItemMapa { arq: string; data: string; resumo: string }

/** Cor por grupo: varia em claridade e forma, não só em matiz (daltonismo). */
const GRUPO: Record<string, { cor: string; r: number }> = {
  notas: { cor: 'var(--color-ink)', r: 9 }, checkins: { cor: '#F2A65A', r: 6 }, transcricoes: { cor: '#7FB8F0', r: 6 },
  pautas: { cor: '#B9E07A', r: 6 }, pesquisas: { cor: '#C9A2F0', r: 6 },
};

/** Visão de grafo estilo Obsidian: força simples em SVG, sem biblioteca. Clique abre a nota. */
function GrafoCerebro({ marcaId, versao, onAbrir }: { marcaId: string; versao: number; onAbrir: (arq: string) => void }) {
  const [dados, setDados] = useState<{ nos: { id: string; grupo: string }[]; arestas: [string, string][] } | null>(null);
  const [pos, setPos] = useState<Record<string, { x: number; y: number }>>({});
  const [foco, setFoco] = useState<string | null>(null);
  const L = 340, A = 340;

  useEffect(() => {
    fetch(`/api/cerebro/grafo?marca=${encodeURIComponent(marcaId)}`).then((r) => r.json()).then(setDados).catch(() => setDados({ nos: [], arestas: [] }));
  }, [marcaId, versao]);

  useEffect(() => {
    if (!dados?.nos.length) return;
    const p: Record<string, { x: number; y: number; vx: number; vy: number }> = {};
    dados.nos.forEach((n, i) => {
      const ang = (i / dados.nos.length) * Math.PI * 2;
      p[n.id] = { x: L / 2 + Math.cos(ang) * 95, y: A / 2 + Math.sin(ang) * 95, vx: 0, vy: 0 };
    });
    let quadro = 0, raf = 0;
    const passo = () => {
      const ns = Object.values(p);
      for (const a of ns) for (const b of ns) {
        if (a === b) continue;
        const dx = a.x - b.x, dy = a.y - b.y, d2 = Math.max(dx * dx + dy * dy, 35);
        a.vx += (dx / d2) * 210; a.vy += (dy / d2) * 210;
      }
      for (const [u, v] of dados.arestas) {
        const a = p[u], b = p[v]; if (!a || !b) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - 75) * 0.01;
        a.vx += (dx / d) * f; a.vy += (dy / d) * f; b.vx -= (dx / d) * f; b.vy -= (dy / d) * f;
      }
      for (const n of ns) {
        n.vx += (L / 2 - n.x) * 0.005; n.vy += (A / 2 - n.y) * 0.005;
        n.vx *= 0.82; n.vy *= 0.82;
        n.x = Math.min(L - 48, Math.max(48, n.x + n.vx)); n.y = Math.min(A - 26, Math.max(22, n.y + n.vy));
      }
      setPos(Object.fromEntries(Object.entries(p).map(([k, v]) => [k, { x: v.x, y: v.y }])));
      if (++quadro < 220) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [dados]);

  if (!dados) return <p className="muted">Carregando o grafo…</p>;
  if (!dados.nos.length) return <p className="muted">Sem notas ainda.</p>;
  const vizinhos = new Set(foco ? dados.arestas.flatMap(([a, b]) => (a === foco ? [b] : b === foco ? [a] : [])).concat(foco) : []);
  const apagado = (id: string) => (foco && !vizinhos.has(id) ? 0.25 : 1);
  return (
    <>
      <svg className="cerebro-grafo" viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Grafo de ligações das notas">
        {dados.arestas.map(([a, b], i) => pos[a] && pos[b] && (
          <line key={i} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y}
            stroke="var(--color-hairline)" strokeWidth={foco && (a === foco || b === foco) ? 1.8 : 1} opacity={foco && a !== foco && b !== foco ? 0.2 : 0.8} />
        ))}
        {dados.nos.map((n) => {
          const q = pos[n.id]; if (!q) return null;
          const g = GRUPO[n.grupo] ?? GRUPO.pesquisas;
          const nome = n.id.split('/').pop()!.replace(/^\d{4}-\d{2}-\d{2}-/, '');
          return (
            <g key={n.id} transform={`translate(${q.x},${q.y})`} opacity={apagado(n.id)} style={{ cursor: 'pointer' }}
              onMouseEnter={() => setFoco(n.id)} onMouseLeave={() => setFoco(null)} onClick={() => onAbrir(n.id + '.md')}>
              {n.grupo === 'notas'
                ? <circle r={g.r} fill={g.cor} />
                : <rect x={-g.r} y={-g.r} width={g.r * 2} height={g.r * 2} rx={2} fill={g.cor} transform="rotate(45)" />}
              <text y={g.r + 12} textAnchor="middle" fontSize={9.5} fill="var(--color-ink)">{nome.length > 18 ? nome.slice(0, 17) + '…' : nome}</text>
            </g>
          );
        })}
      </svg>
      <div className="cerebro-legenda">
        {Object.entries(GRUPO).map(([k, g]) => (
          <span key={k}><i style={{ background: g.cor, borderRadius: k === 'notas' ? '50%' : 2, transform: k === 'notas' ? undefined : 'rotate(45deg)' }} />{k === 'notas' ? 'notas fixas' : k}</span>
        ))}
      </div>
    </>
  );
}

function AbaCerebro({ marca }: { marca: Marca }) {
  const [pasta, setPasta] = useState('');
  const [itens, setItens] = useState<ItemMapa[]>([]);
  const [aberta, setAberta] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [original, setOriginal] = useState('');
  const [aviso, setAviso] = useState('');
  const [visao, setVisao] = useState<'grafo' | 'lista'>('grafo');
  const [versaoGrafo, setVersaoGrafo] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [buscaNota, setBuscaNota] = useState('');
  const [sincronizando, setSincronizando] = useState(false);
  const [novaNota, setNovaNota] = useState<{ pasta: string; titulo: string; data: string; texto: string } | null>(null);

  const carregar = async () => {
    setCarregando(true);
    try {
      const ler = async () => (await fetch(`/api/cerebro/mapa?marca=${encodeURIComponent(marca.id)}`)).json();
      let d = await ler();
      if (!d.mapa) {
        await fetch('/api/cerebro/semear', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ marca }) });
        d = await ler();
      }
      setPasta(d.pasta ?? '');
      setItens(String(d.mapa ?? '').split('\n').map((l) => l.match(/^- `([^`]+)` · (\S+) · \S+ KB — (.*)$/)).filter(Boolean).map((m) => ({ arq: m![1], data: m![2], resumo: m![3] })));
      setVersaoGrafo((v) => v + 1);
    } finally {
      setCarregando(false);
    }
  };
  useEffect(() => { carregar().catch(() => { setAviso('O servidor local não respondeu.'); setCarregando(false); }); }, [marca.id]);

  const sincronizarDrive = async () => {
    if (sincronizando) return;
    setSincronizando(true);
    setAviso(`Lendo pasta do cliente no Drive ${DA_AGENCIA}…`);
    try {
      const r = await fetch('/api/cerebro/sincronizar-drive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marca }),
      }).then((x) => x.json());
      if (!r.ok) setAviso(r.erro || 'Não consegui sincronizar.');
      else {
        setAviso(r.resumo || `Sincronizado (${r.notasCriadas ?? 0} notas novas).`);
        await carregar();
      }
    } catch {
      setAviso('O servidor local não respondeu.');
    } finally {
      setSincronizando(false);
    }
  };

  const salvarNovaNota = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaNota?.titulo.trim() || !novaNota.texto.trim()) return;
    const r = await fetch('/api/cerebro/nota', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ marca, ...novaNota }),
    }).then((x) => x.json()).catch(() => ({ erro: 'Falha ao salvar' }));
    if (r.erro) return setAviso(r.erro);
    setNovaNota(null);
    setAviso('Nota salva no cérebro.');
    await carregar();
  };

  const abrir = async (arq: string) => {
    const d = await (await fetch(`/api/cerebro/ler?marca=${encodeURIComponent(marca.id)}&arq=${encodeURIComponent(arq)}`)).json();
    if (d.erro) return setAviso(d.erro);
    setAberta(arq); setTexto(d.texto); setOriginal(d.texto); setAviso('');
  };
  const salvar = async () => {
    const d = await (await fetch('/api/cerebro/salvar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ marca: marca.id, arq: aberta, texto }) })).json();
    if (d.erro) return setAviso(d.erro);
    setOriginal(texto); setAviso('Salvo.'); carregar();
  };
  const obsidian = (arq?: string) => `obsidian://open?path=${encodeURIComponent((pasta + (arq ? '/' + arq : '')).replace(/\\/g, '/'))}`;
  const itensFiltrados = buscaNota.trim()
    ? itens.filter((i) => (i.arq + ' ' + i.resumo).toLowerCase().includes(buscaNota.toLowerCase()))
    : itens;
  const grupos = itensFiltrados.reduce<Record<string, ItemMapa[]>>((acc, i) => {
    const g = i.arq.includes('/') ? i.arq.split('/')[0] : 'notas';
    (acc[g] ??= []).push(i);
    return acc;
  }, {});

  if (aberta) {
    const mudou = texto !== original;
    return (
      <div className="card cerebro-editor">
        <div className="cerebro-topo">
          <button className="btn" onClick={() => { if (!mudou || confirm('Descartar o que mudou?')) setAberta(null); }}>← Notas</button>
          <code className="flex1">{aberta}</code>
          <a className="btn" href={obsidian(aberta)}>Obsidian</a>
          <button className="btn btn-forte" disabled={!mudou} onClick={salvar}>Salvar</button>
        </div>
        {aviso && <p className="muted">{aviso}</p>}
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} spellCheck={false} />
      </div>
    );
  }

  return (
    <>
      <div className="card">
        <p className="rot"><Brain size={13} /> {marca.id === 'livre' ? 'Cérebro geral (sistema e preferências)' : `Cérebro de ${marca.nome}`}</p>
        <p className="muted">O agente lê este mapa e abre as notas relevantes. Edite aqui ou no Obsidian.</p>
        <div className="atalhos esq">
          <a className="btn btn-forte" href={obsidian()}>Abrir no Obsidian</a>
          {marca.id !== 'livre' && (
            <button className="btn" disabled={sincronizando} onClick={sincronizarDrive}>
              {sincronizando ? 'Sincronizando…' : 'Sincronizar pasta / Drive'}
            </button>
          )}
          <button className="btn" onClick={() => setNovaNota({ pasta: 'checkins', titulo: '', data: new Date().toISOString().slice(0, 10), texto: '' })}>
            <Plus size={14} /> Nova nota
          </button>
          <div className="segmento">
            <button className={visao === 'grafo' ? 'on' : ''} onClick={() => setVisao('grafo')}>Grafo</button>
            <button className={visao === 'lista' ? 'on' : ''} onClick={() => setVisao('lista')}>Lista</button>
          </div>
        </div>
        {visao === 'lista' && (
          <input
            placeholder="Filtrar notas..."
            value={buscaNota}
            onChange={(e) => setBuscaNota(e.target.value)}
            style={{ marginTop: 8, width: '100%', padding: '7px 12px', borderRadius: 10, border: '1px solid var(--color-edge)', background: 'var(--color-inset)', color: 'var(--color-ink)', font: 'inherit', fontSize: 13 }}
          />
        )}
        {aviso && <p className="muted">{aviso}</p>}
      </div>
      {novaNota && (
        <form className="card apr-novo" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }} onSubmit={salvarNovaNota}>
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={novaNota.pasta} onChange={(e) => setNovaNota({ ...novaNota, pasta: e.target.value })}>
              <option value="checkins">Check-in</option>
              <option value="transcricoes">Transcrição / Ata</option>
              <option value="pautas">Pauta</option>
              <option value="pesquisas">Pesquisa</option>
            </select>
            <input type="date" value={novaNota.data} onChange={(e) => setNovaNota({ ...novaNota, data: e.target.value })} />
          </div>
          <input placeholder="Título (ex.: Check-in semanal — alinhamento de oferta)" value={novaNota.titulo} onChange={(e) => setNovaNota({ ...novaNota, titulo: e.target.value })} />
          <textarea rows={4} placeholder="Decisões, próximos passos, pedidos do cliente…" value={novaNota.texto} onChange={(e) => setNovaNota({ ...novaNota, texto: e.target.value })} />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" className="btn" onClick={() => setNovaNota(null)}>Cancelar</button>
            <button type="submit" className="btn btn-forte">Salvar nota</button>
          </div>
        </form>
      )}
      {visao === 'grafo' && <div className="card">{carregando ? <p className="muted">Carregando cérebro…</p> : <GrafoCerebro marcaId={marca.id} versao={versaoGrafo} onAbrir={abrir} />}</div>}
      {visao === 'lista' && Object.entries(grupos).sort(([a], [b]) => +(b === 'notas') - +(a === 'notas')).map(([g, xs]) => (
        <div className="card" key={g}>
          <p className="rot">{g === 'notas' ? 'Notas fixas' : g}</p>
          <div className="cerebro-lista">
            {xs.map((i) => (
              <button key={i.arq} className="cerebro-item" onClick={() => abrir(i.arq)}>
                <strong>{i.arq.split('/').pop()!.replace(/\.md$/, '')}</strong>
                <small className="muted">{i.data} · {i.resumo}</small>
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

/* ---------------- Entregas ---------------- */

function AbaEntregas(p: Props) {
  const lista = p.pecas.filter((x) => x.marcaId === p.marca.id);
  return (
    <div className="entregas">
      {lista.map((x) => {
        const v = x.versoes.find((y) => y.n === x.ativa) ?? x.versoes[0];
        const bot = p.bots.find((b) => b.id === x.botId)!;
        return (
          <button key={x.id} className="entrega" onClick={() => p.onAbrirPeca(x.id)}>
            <Miniatura c={v.conteudo} marca={p.marca} />
            <span>
              <b>{x.titulo}</b>
              <small><MausAvatar bot={bot.id} size={14} /> {bot.nome} · {x.destino} · v{x.ativa}</small>
            </span>
            <span className={`status s-${x.status}`}>{ROTULO_STATUS[x.status]}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Aprovar ou recusar a versão. Recusar pede o que mudar e manda refazer diferente. */
function CardAprovar(p: { n: number; destino: string; nota: string; aprovada: boolean; onAprovar: () => void; onRecusar: (motivo: string) => void }) {
  const [recusando, setRecusando] = useState(false);
  const [motivo, setMotivo] = useState('');
  return (
    <div className="card aprovar">
      <div className="aprovar-linha">
        <div>
          <b>{p.aprovada ? `v${p.n} aprovada` : `Aprovar a v${p.n}?`}</b>
          <small className="muted">{p.destino} · {p.nota}</small>
        </div>
        {p.aprovada ? (
          <span className="status s-aprovada"><Check size={13} /> Aprovada</span>
        ) : (
          <div className="aprovar-bts">
            <button className="btn" onClick={() => setRecusando((x) => !x)}>Recusar</button>
            <button className="btn btn-forte" onClick={p.onAprovar}>Aprovar v{p.n}</button>
          </div>
        )}
      </div>
      {recusando && !p.aprovada && (
        <div className="recusa">
          <textarea rows={2} autoFocus value={motivo} placeholder="O que não funcionou? O que quer diferente? (opcional)" onChange={(e) => setMotivo(e.target.value)} />
          <div className="aprovar-bts">
            <button className="btn" onClick={() => { setRecusando(false); setMotivo(''); }}>Cancelar</button>
            <button className="btn btn-forte" onClick={() => { p.onRecusar(motivo.trim()); setRecusando(false); setMotivo(''); }}>Recusar e refazer</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Navegador ao vivo (estilo OpenMausBot) ---------------- */

function AbaNavegador({ botNome, onExpandir }: { botNome: string; onExpandir: () => void }) {
  const [estado, setEstado] = useState<{ ativo: boolean; visivel: boolean; url: string; titulo: string; imagemDataUrl?: string }>({
    ativo: false, visivel: false, url: '', titulo: '',
  });
  const [permitido, setPermitido] = useState(true);
  const [urlInput, setUrlInput] = useState('');
  const [textoInput, setTextoInput] = useState('');
  const [ultimoPrint, setUltimoPrint] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const [digitarAberto, setDigitarAberto] = useState(false);

  useEffect(() => {
    fetch('/api/runtime/preferencias')
      .then((r) => r.json())
      .then((d) => {
        if (typeof d?.navegadorPermitido === 'boolean') setPermitido(d.navegadorPermitido);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const es = new EventSource('/api/navegador/stream');
    es.onmessage = (ev) => {
      try {
        const d = JSON.parse(ev.data);
        setEstado(d);
        if (d.url && d.url !== 'about:blank') {
          const vis = d.url.includes('/api/navegador/home') ? '' : d.url;
          setUrlInput((atual) => (document.activeElement?.getAttribute('data-nav-url') === '1' ? atual : vis));
        }
      } catch { /* ignora */ }
    };
    return () => es.close();
  }, []);

  const alternarPermitido = async () => {
    const proximo = !permitido;
    setPermitido(proximo);
    await fetch('/api/runtime/preferencias', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ navegadorPermitido: proximo }),
    }).catch(() => {});
    if (!proximo && estado.ativo) {
      await fetch('/api/navegador/parar', { method: 'POST' }).catch(() => {});
    }
  };

  const post = async (rota: string, body: Record<string, unknown> = {}) => {
    setOcupado(true);
    try {
      const r = await fetch(rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      return await r.json().catch(() => ({}));
    } finally {
      setOcupado(false);
    }
  };

  const clicarNaTela = async (e: React.MouseEvent<HTMLImageElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const larg = e.currentTarget.naturalWidth || 1280;
    const alt = e.currentTarget.naturalHeight || 820;
    const x = Math.round(((e.clientX - rect.left) / rect.width) * larg);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * alt);
    await post('/api/navegador/acao', { tipo: 'clicar', x, y });
  };

  const rolarNaTela = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!estado.ativo || ocupado) return;
    void post('/api/navegador/acao', { tipo: 'rolar', direcao: e.deltaY >= 0 ? 'baixo' : 'cima', pixels: Math.min(700, Math.max(180, Math.abs(Math.round(e.deltaY)))) });
  };

  const ATALHOS = [
    ['Google', 'https://www.google.com'],
    ['Biblioteca Meta', 'https://www.facebook.com/ads/library/'],
    ['Magnific', 'https://magnific.ai'],
    ['Instagram', 'https://www.instagram.com'],
    ['Figma', 'https://www.figma.com'],
    ['eKyte', 'https://app.ekyte.com'],
  ];

  return (
    <div className="nav-omb-wrap">
      <div className="nav-omb-toggle-card">
        <span className="nav-omb-toggle-label">
          <Globe size={16} />
          <span>Deixar {botNome} usar um navegador</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={permitido}
          className={`omb-switch ${permitido ? 'on' : ''}`}
          onClick={() => void alternarPermitido()}
          title={permitido ? 'Desligar navegador do agente' : 'Permitir que o agente use o navegador'}
        >
          <span />
        </button>
      </div>

      <div className="nav-omb-viewport" onWheel={rolarNaTela}>
        {!permitido ? (
          <div className="nav-omb-empty">
            <Globe size={28} />
            <p>Navegador desligado. Ative a chave acima para o agente navegar em sites e abrir páginas ao vivo.</p>
          </div>
        ) : estado.imagemDataUrl ? (
          <img
            src={estado.imagemDataUrl}
            alt="Tela ao vivo do navegador"
            onClick={clicarNaTela}
            title="Clique em qualquer ponto da tela para interagir"
          />
        ) : (
          <div className="nav-omb-empty">
            <Globe size={28} />
            <p>{estado.ativo ? 'Carregando tela...' : 'Navegador pronto em segundo plano. Digite um endereço abaixo ou escolha um atalho:'}</p>
            <div className="nav-atalhos">
              {ATALHOS.map(([nome, link]) => (
                <button key={nome} className="chip" disabled={ocupado} onClick={() => void post('/api/navegador/abrir', { url: link })}>{nome}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="nav-omb-dock">
        {menuAberto && (
          <div className="nav-omb-menu" onMouseLeave={() => setMenuAberto(false)}>
            <button type="button" onClick={() => { setDigitarAberto((v) => !v); setMenuAberto(false); }}>Digitar no campo focado</button>
            <button type="button" disabled={!estado.ativo || ocupado} onClick={() => { void post('/api/navegador/acao', { tipo: 'rolar', direcao: 'cima' }); setMenuAberto(false); }}>Rolar para cima</button>
            <button type="button" disabled={!estado.ativo || ocupado} onClick={() => { void post('/api/navegador/acao', { tipo: 'rolar', direcao: 'baixo' }); setMenuAberto(false); }}>Rolar para baixo</button>
            <button type="button" disabled={!permitido || ocupado} onClick={() => { void post('/api/navegador/acao', { tipo: 'home' }); setMenuAberto(false); }}>Página inicial</button>
            {estado.ativo && (
              <button type="button" className="perigo" disabled={ocupado} onClick={() => { void post('/api/navegador/parar'); setMenuAberto(false); }}>
                <Square size={12} /> Parar navegador
              </button>
            )}
          </div>
        )}

        {digitarAberto && estado.ativo && (
          <form
            className="nav-digitar"
            style={{ marginBottom: 4 }}
            onSubmit={(e) => { e.preventDefault(); if (textoInput) { void post('/api/navegador/acao', { tipo: 'digitar', texto: textoInput, enter: true }); setTextoInput(''); } }}
          >
            <input
              type="text"
              autoFocus
              value={textoInput}
              onChange={(e) => setTextoInput(e.target.value)}
              placeholder="Digitar no campo focado e apertar Enter..."
            />
            <button type="submit" className="btn btn-p" disabled={ocupado || !textoInput}>Enviar</button>
          </form>
        )}

        <div className="nav-omb-bar1">
          <span className={`nav-omb-globe ${estado.ativo ? 'ativo' : ''}`} title={estado.titulo || 'Navegador'}>
            <Globe size={15} />
          </span>

          {estado.ativo && estado.visivel ? (
            <button
              type="button"
              className="nav-omb-ctrl ativo"
              disabled={ocupado}
              onClick={() => void post('/api/navegador/iniciar', { visivel: false, url: estado.url })}
              title="Fecha a janela e devolve o navegador ao agente, mantendo a página e o login"
            >
              <Hand size={14} /> Controle manual · Devolver ao agente
            </button>
          ) : (
            <button
              type="button"
              className="nav-omb-ctrl"
              disabled={!permitido || ocupado}
              onClick={() => void post('/api/navegador/acao', { tipo: 'assumir_controle', url: estado.url || urlInput.trim() })}
              title="Abre a janela real do navegador no seu PC para você fazer login com segurança"
            >
              <Hand size={14} /> {estado.ativo ? 'Acompanhando… · Assumir controle' : 'Assumir controle'}
            </button>
          )}

          <div className="nav-omb-tools">
            <button
              type="button"
              className="icone mini"
              disabled={!permitido || ocupado}
              onClick={() => void post('/api/navegador/acao', { tipo: 'home' })}
              title="Página inicial"
            >
              <Home size={14} />
            </button>
            <button
              type="button"
              className="icone mini"
              onClick={onExpandir}
              title="Ampliar painel"
            >
              <Maximize2 size={14} />
            </button>
            <button
              type="button"
              className="icone mini"
              disabled={!estado.ativo || ocupado}
              onClick={async () => { const r = await post('/api/navegador/acao', { tipo: 'print' }); if (r?.urlPublica) setUltimoPrint(r.urlPublica); }}
              title="Tirar print"
            >
              <Camera size={14} />
            </button>
          </div>
        </div>

        <form
          className="nav-omb-bar2"
          onSubmit={(e) => { e.preventDefault(); if (permitido) void post('/api/navegador/abrir', { url: urlInput.trim() }); }}
        >
          <button type="button" className="icone mini" disabled={!estado.ativo || ocupado} onClick={() => void post('/api/navegador/acao', { tipo: 'voltar' })} title="Voltar"><ArrowLeft size={14} /></button>
          <button type="button" className="icone mini" disabled={!estado.ativo || ocupado} onClick={() => void post('/api/navegador/acao', { tipo: 'avancar' })} title="Avançar"><ArrowRight size={14} /></button>
          <button type="button" className="icone mini" disabled={!estado.ativo || ocupado} onClick={() => void post('/api/navegador/acao', { tipo: 'recarregar' })} title="Recarregar"><RotateCw size={14} /></button>
          <input
            data-nav-url="1"
            type="text"
            disabled={!permitido}
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Busque ou digite um endereço"
          />
          <button type="button" className="icone mini" onClick={() => setMenuAberto((v) => !v)} title="Mais ações">
            <MoreVertical size={14} />
          </button>
        </form>

        {ultimoPrint && (
          <div className="muted" style={{ fontSize: 11.5, padding: '2px 4px 0' }}>
            Último print: <a href={ultimoPrint} target="_blank" rel="noreferrer">{ultimoPrint}</a>
          </div>
        )}
      </div>
    </div>
  );
}
