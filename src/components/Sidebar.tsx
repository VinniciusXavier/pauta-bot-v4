import { Check, ChevronsUpDown, Moon, Plus, RotateCcw, Search, Settings, SlidersHorizontal, Sun, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { BotId, Estado, Marca, Peca, Thread } from '../types';
import { MausAvatar } from './MausAvatar';
import { LogoPautaBot } from './Configuracoes';

export type Vista = 'central' | 'chat' | 'inbox' | 'conexoes' | 'equipe' | 'cronograma' | 'portal';

interface Props {
  estado: Estado;
  marca: Marca;
  vista: Vista;
  trabalhando: string | null;
  esperando: Peca[];
  onMarca: (id: string) => void;
  onNovaMarca: () => void;
  onApagarMarca?: (id: string) => boolean;
  onThread: (id: string) => void;
  onNovaThread: (bot?: BotId) => void;
  onApagarThread: (id: string) => void;
  onResetarThread: (id: string) => void;
  onVista: (v: Vista) => void;
  onAba: (a: 'estudos' | 'marca' | 'entregas') => void;
  onSkin: () => void;
  onConfig: () => void;
  nomeUsuario: string;
  totalBase: number;
}

const ultimaMsg = (t: Thread) => t.mensagens[t.mensagens.length - 1];
const previa = (t: Thread) => {
  const m = ultimaMsg(t);
  // Prévia em texto corrido: sem marcação de markdown (**, #, -, `).
  return m ? m.texto.replace(/[*_`#>]+/g, '').replace(/^\s*[-•]\s+/gm, '').replace(/\s+/g, ' ').trim() : 'Ainda sem mensagens';
};

/** Conversas lidas: quantas mensagens cada conversa tinha quando você abriu. Fica só neste navegador. */
const CHAVE_LIDAS = 'pauta-bot-lidas';
function lerLidas(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(CHAVE_LIDAS) ?? '{}'); } catch { return {}; }
}

export function Sidebar(p: Props) {
  const { estado, marca } = p;
  const [menu, setMenu] = useState(false);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('');
  const [aba, setAba] = useState<'todas' | 'naolidas'>('todas');
  const [lidas, setLidas] = useState(lerLidas);

  // Conversa aberta conta como lida.
  const aberta = estado.threads.find((t) => t.id === estado.threadId);
  useEffect(() => {
    if (!aberta || p.vista !== 'chat') return;
    if (lidas[aberta.id] === aberta.mensagens.length) return;
    const n = { ...lidas, [aberta.id]: aberta.mensagens.length };
    setLidas(n);
    localStorage.setItem(CHAVE_LIDAS, JSON.stringify(n));
  }, [aberta?.id, aberta?.mensagens.length, p.vista]); // eslint-disable-line react-hooks/exhaustive-deps

  const grupos = useMemo(() => {
    const f = filtro.trim().toLowerCase();
    const mapa = new Map<string, Marca[]>();
    for (const m of estado.marcas) {
      if (f && !(m.nome + ' ' + m.segmento).toLowerCase().includes(f)) continue;
      const g = m.squad ?? 'Outros';
      mapa.set(g, [...(mapa.get(g) ?? []), m]);
    }
    return [...mapa.entries()];
  }, [estado.marcas, filtro]);

  const threads = useMemo(
    () =>
      estado.threads
        .filter((t) => t.marcaId === marca.id)
        .filter((t) => !busca || (t.titulo + previa(t)).toLowerCase().includes(busca.toLowerCase()))
        .sort((a, b) => b.atualizado - a.atualizado),
    [estado.threads, marca.id, busca],
  );
  const naoLida = (t: Thread) => ultimaMsg(t)?.autor === 'bot' && (lidas[t.id] ?? 0) < t.mensagens.length;
  const naoLidas = threads.filter(naoLida);
  const lider = estado.bots.find((b) => b.id === 'coordenacao')!;
  const time = estado.bots.filter((b) => b.id !== 'coordenacao' && !b.desligado);

  const abrirBot = (id: BotId) => {
    const t = threads.find((x) => x.botId === id);
    if (t) p.onThread(t.id);
    else p.onNovaThread(id);
  };

  const linhaThread = (t: Thread) => {
    const b = estado.bots.find((x) => x.id === t.botId)!;
    const m = ultimaMsg(t);
    return (
      <button key={t.id} className={`pessoa ${t.id === estado.threadId && p.vista === 'chat' ? 'on' : ''}`} onClick={() => p.onThread(t.id)}>
        <span className="pessoa-av">
          <MausAvatar bot={b.id} size={40} working={p.trabalhando === b.id} />
          {naoLida(t) && <em className="bolinha-num">{t.mensagens.length - (lidas[t.id] ?? 0)}</em>}
        </span>
        <span className="pessoa-txt">
          <span className="pessoa-linha1">
            <b>{t.titulo}</b>
            <small>{m?.hora}</small>
            <span className="pessoa-acoes">
              <span role="button" tabIndex={0} title="Resetar conversa (apaga as mensagens, mantém as peças)" aria-label="Resetar conversa" onClick={(e) => { e.stopPropagation(); p.onResetarThread(t.id); }}><RotateCcw size={13} /></span>
              <span role="button" tabIndex={0} title="Apagar conversa" aria-label="Apagar conversa" onClick={(e) => { e.stopPropagation(); p.onApagarThread(t.id); }}><Trash2 size={13} /></span>
            </span>
          </span>
          <span className="pessoa-prev"><b>{b.nome.toUpperCase()}:</b> {previa(t)}</span>
        </span>
      </button>
    );
  };

  return (
    <aside className="side side-doug">
      <div className="side-topo">
        <button className="marca-btn" onClick={() => setMenu((v) => !v)} aria-expanded={menu}>
          <i className="sigla">{marca.icone ? <img src={marca.icone} alt="" /> : marca.sigla}</i>
          <span>{marca.nome}</span>
          <ChevronsUpDown size={15} className="muted" />
        </button>
        {menu && (
          <div className="menu menu-marcas" onMouseLeave={() => setMenu(false)}>
            <div className="menu-marcas-topo">
              <LogoPautaBot size={20} />
            </div>
            <label className="busca menu-busca">
              <Search size={14} />
              <input autoFocus placeholder={`Buscar entre ${estado.marcas.length} clientes`} value={filtro} onChange={(e) => setFiltro(e.target.value)} />
            </label>
            <div className="menu-lista">
              {grupos.map(([grupo, lista]) => (
                <div key={grupo}>
                  <p className="menu-tit">{grupo} · {lista.length}</p>
                  {lista.map((m) => (
                    <button key={m.id} className={`menu-item ${m.id === marca.id ? 'on' : ''}`} onClick={() => { p.onMarca(m.id); setMenu(false); setFiltro(''); }}>
                      <i className="sigla">{m.icone ? <img src={m.icone} alt="" /> : m.sigla}</i>
                      <span>{m.nome}<small>{m.segmento}</small></span>
                      {m.id === marca.id && <Check size={14} />}
                      {m.id !== 'livre' && p.onApagarMarca && (
                        <span
                          role="button"
                          tabIndex={0}
                          className="menu-apagar"
                          title={`Apagar ${m.nome}`}
                          aria-label={`Apagar ${m.nome}`}
                          onClick={(e) => { e.stopPropagation(); p.onApagarMarca!(m.id); }}
                          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); p.onApagarMarca!(m.id); } }}
                        ><Trash2 size={13} /></span>
                      )}
                    </button>
                  ))}
                </div>
              ))}
              {grupos.length === 0 && <p className="menu-tit">Nenhum cliente com esse nome</p>}
            </div>
            <div className="menu-sep" />
            <button className="menu-item" onClick={() => { p.onNovaMarca(); setMenu(false); }}>
              <Plus size={14} /> <span>Novo cliente pelo chat</span>
            </button>
          </div>
        )}
      </div>

      <div className="side-busca">
        <label className="busca">
          <Search size={16} />
          <input placeholder="Buscar" value={busca} onChange={(e) => setBusca(e.target.value)} />
          <SlidersHorizontal size={15} className="muted" />
        </label>
        <button className="mais-redondo" onClick={() => p.onNovaThread()} aria-label="Nova conversa" title="Nova conversa">
          <Plus size={20} />
        </button>
      </div>

      <div className="side-abas">
        <button className={aba === 'todas' ? 'on' : ''} onClick={() => setAba('todas')}>Todas</button>
        <button className={aba === 'naolidas' ? 'on' : ''} onClick={() => setAba('naolidas')}>
          Não lidas {naoLidas.length > 0 && <em>{naoLidas.length}</em>}
        </button>
      </div>

      <div className="side-rolagem">
        {aba === 'todas' && (
          <button className={`lider ${threads.some((t) => t.botId === 'coordenacao' && t.id === estado.threadId) && p.vista === 'chat' ? 'on' : ''}`} onClick={() => abrirBot('coordenacao')}>
            <span className="lider-av">
              <MausAvatar bot="coordenacao" size={62} working={p.trabalhando === 'coordenacao'} />
              <span className="ponto-on" />
            </span>
            <b>{lider.nome}</b>
            <small>{p.trabalhando === 'coordenacao' ? 'Trabalhando…' : lider.papel}</small>
          </button>
        )}

        {naoLidas.length > 0 && (
          <div className="grupo">
            <p className="grupo-tit">Não lidas <em>{naoLidas.length}</em></p>
            {naoLidas.map(linhaThread)}
          </div>
        )}

        {aba === 'todas' && (
          <>
            <div className="grupo">
              <p className="grupo-tit">Time</p>
              {time.map((bot) => {
                const ts = threads.filter((t) => t.botId === bot.id);
                const t0 = ts[0];
                const ativo = ts.some((t) => t.id === estado.threadId) && p.vista === 'chat';
                return (
                  <button key={bot.id} className={`pessoa ${ativo ? 'on' : ''}`} onClick={() => abrirBot(bot.id)}>
                    <span className="pessoa-av">
                      <MausAvatar bot={bot.id} size={40} working={p.trabalhando === bot.id} />
                      <span className="ponto-on" />
                    </span>
                    <span className="pessoa-txt">
                      <span className="pessoa-linha1">
                        <b>{bot.nome.toUpperCase()}</b>
                        <i className="tag-papel">{bot.papel}</i>
                        <small>{t0 ? ultimaMsg(t0)?.hora : ''}</small>
                      </span>
                      <span className="pessoa-prev">{p.trabalhando === bot.id ? 'Trabalhando…' : t0 ? previa(t0) : bot.faz}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {threads.length > 0 && (
              <div className="grupo">
                <p className="grupo-tit">Conversas · {marca.nome}</p>
                {threads.slice(0, 30).map(linhaThread)}
              </div>
            )}
          </>
        )}
        {aba === 'naolidas' && naoLidas.length === 0 && <p className="muted vazio-side">Tudo lido por aqui.</p>}
      </div>

      <div className="side-pe">
        <span className="voce-av">{(p.nomeUsuario || 'V').slice(0, 1).toUpperCase()}</span>
        <span>{p.nomeUsuario || 'Você'}</span>
        <button className="icone" onClick={p.onSkin} aria-label="Trocar tema" title="Trocar tema">
          {estado.skin === 'midnight' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button className="icone" onClick={p.onConfig} aria-label="Configurações" title="Configurações">
          <Settings size={17} />
        </button>
      </div>
    </aside>
  );
}
