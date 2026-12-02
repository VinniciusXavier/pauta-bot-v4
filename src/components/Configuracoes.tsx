import { Bot as BotIcon, Cpu, Laptop, Monitor, Moon, Palette, Plug, RotateCcw, Search, SlidersHorizontal, Sun, User, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { Estado, Integracao } from '../types';
import { cor2Padrao, sombraPadrao, setEstiloBot, setModoGlobal, useEstilosBots, useModoGlobal, type ModoCor } from '../lib/coresBots';
import { ContasIA } from './ContasIA';
import { BOT_SHAPES, MausAvatar } from './MausAvatar';
import { PainelTrabalhaEm } from './Views';
import { ligarSons, sonsLigados, tocar } from '../lib/sons';

const MODOS: [ModoCor, string][] = [['tons', 'Tons'], ['solida', 'Sólida'], ['duas-degrade', '2 em degradê'], ['duas-solidas', 'Sombra marcada']];

type Aba = 'ias' | 'navegador' | 'perfis' | 'aparencia' | 'sistema';
/** Conectores que não vamos desenvolver: somem da interface. */
export const OCULTAS = ['airtable'];
const PALETA = ['#0072B2', '#D55E00', '#009E73', '#7B3FBF', '#E8C300', '#E69F00', '#CC79A7', '#56B4E9', '#E5362B', '#4B5563'];
const CHAVE_PERFIL = 'bd-perfil';

export function lerPerfil(): { nome: string; funcao: string } {
  try { return { nome: 'Você', funcao: '', ...JSON.parse(localStorage.getItem(CHAVE_PERFIL) ?? '{}') }; } catch { return { nome: 'Você', funcao: '' }; }
}

/** Logo do sistema · direção A "Módulo" (branding/logo/a-modulo). Tinta segue o tema; o círculo é o acento. */
/** Ícone do Pauta Bot: a prancheta do Pauta entrando pelo canto, em vermelho com luz, sombra e grão. */
export function IconePautaBot({ size = 22 }: { size?: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className="pb-icone" width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <radialGradient id={`f${id}`} cx=".22" cy=".12" r="1.1">
          <stop offset="0" stopColor="#FF9A7A" />
          <stop offset=".42" stopColor="#E5362B" />
          <stop offset="1" stopColor="#8E1512" />
        </radialGradient>
        <linearGradient id={`c${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="110">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#F3E6D8" />
        </linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".45" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`s${id}`}><rect width="64" height="64" rx="15" /></clipPath>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160">
          <rect x="-20" y="-20" width="160" height="160" fill="#fff" />
          <rect x="38" y="8" width="44" height="26" rx="10" fill="#000" />
        </mask>
      </defs>
      <g clipPath={`url(#s${id})`}>
        <rect width="64" height="64" fill={`url(#f${id})`} />
        <g transform="translate(3 9) scale(.66) rotate(-14 60 60)">
          <g fill="#5A0B08" opacity=".4" transform="translate(-3 5)">
            <rect x="24" y="22" width="72" height="88" rx="16" mask={`url(#m${id})`} />
            <rect x="42" y="12" width="36" height="18" rx="7" />
          </g>
          <rect x="24" y="22" width="72" height="88" rx="16" fill={`url(#c${id})`} mask={`url(#m${id})`} />
          <rect x="42" y="12" width="36" height="18" rx="7" fill={`url(#c${id})`} />
          <rect className="pb-olho" x="45.5" y="48.5" width="8" height="19" rx="4" fill="#1E0B0A" />
          <rect className="pb-olho" x="66.5" y="48.5" width="8" height="19" rx="4" fill="#1E0B0A" />
        </g>
        <rect x=".5" y=".5" width="63" height="63" rx="14.5" fill="none" stroke={`url(#b${id})`} strokeWidth="1" />
      </g>
    </svg>
  );
}

export function LogoPautaBot({ size = 22 }: { size?: number }) {
  return (
    <span className="bd-logo">
      <IconePautaBot size={size} />
      <span className="bd-logo-nome"><b>pauta</b>bot</span>
    </span>
  );
}
export const LogoBotDesign = LogoPautaBot;

const STATUS: Record<Integracao['status'], string> = { conectada: 'Conectada', local: 'Local', falta: 'Falta conectar' } as Record<Integracao['status'], string>;

export function Configuracoes(props: {
  estado: Estado;
  onFechar: () => void;
  onSkin: () => void;
  onConexoes: () => void;
  onPerfil: (p: { nome: string; funcao: string }) => void;
  onLarguraPadrao: () => void;
  onReativarRegras: () => void;
  onLimparVistas: () => void;
  onReset: () => void;
  onRefazerOnboarding?: () => void;
}) {
  const { estado, onFechar, onSkin, onConexoes, onPerfil, ...sis } = props;
  const [aba, setAba] = useState<Aba>('ias');
  const [busca, setBusca] = useState('');
  const [perfil, setPerfil] = useState(lerPerfil);
  const [somOn, setSomOn] = useState(sonsLigados);
  const salvarPerfilTimer = useRef<ReturnType<typeof setTimeout>>();
  const estilos = useEstilosBots();
  const modoCor = useModoGlobal();
  const [alvoCor, setAlvoCor] = useState<Record<string, 1 | 2>>({});

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onFechar();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onFechar]);

  const ias = estado.integracoes.filter((i) => i.grupo !== 'Composio' && i.grupo !== 'Publicação' && !OCULTAS.includes(i.id));
  const salvarPerfil = (p: typeof perfil) => {
    setPerfil(p);
    localStorage.setItem(CHAVE_PERFIL, JSON.stringify(p));
    onPerfil(p);
    // O agente lê o perfil do servidor (~/.pauta-bot/config.json); sem isso o nome novo não chegava nele.
    clearTimeout(salvarPerfilTimer.current);
    salvarPerfilTimer.current = setTimeout(() => {
      void fetch('/api/runtime/perfil', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ perfil: { nome: p.nome, funcao: p.funcao } }) }).catch(() => null);
    }, 500);
  };

  const abas: [Aba, string, typeof Cpu][] = [
    ['ias', 'IA', Cpu],
    ['navegador', 'Navegador e computador', Monitor],
    ['perfis', 'Você e seus bots', User],
    ['aparencia', 'Aparência', Palette],
    ['sistema', 'Geral', SlidersHorizontal],
  ];
  const abasFiltradas = busca.trim()
    ? abas.filter(([, n]) => n.toLowerCase().includes(busca.trim().toLowerCase()))
    : abas;

  return (
    <div className="modal" onClick={onFechar}>
      <div className="modal-caixa cfg" role="dialog" aria-label="Configurações" onClick={(e) => e.stopPropagation()}>
        <nav className="cfg-nav">
          <LogoBotDesign />
          <label className="busca" style={{ margin: '8px 0 6px' }}>
            <Search size={14} />
            <input placeholder="Buscar nas configurações..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <p className="cfg-tit"><Laptop size={12} style={{ verticalAlign: -2, marginRight: 4 }} /> Este computador</p>
          {abasFiltradas.map(([id, nome, Ic]) => (
            <button key={id} className={`linha ${aba === id ? 'on' : ''}`} onClick={() => setAba(id)}>
              <Ic size={16} /> <span>{nome}</span>
            </button>
          ))}
          <button className="linha" onClick={onConexoes} style={{ marginTop: 6 }}>
            <Plug size={16} /> <span>Apps e ferramentas</span>
          </button>
        </nav>

        <section className="cfg-corpo">
          <header>
            <h2>{abas.find((a) => a[0] === aba)![1]}</h2>
            <button className="icone" onClick={onFechar} aria-label="Fechar"><X size={18} /></button>
          </header>

          {aba === 'ias' && (
            <>
              <ContasIA bots={estado.bots} busca={busca} />
              <h3 style={{ marginTop: 18 }}>Outros serviços</h3>
              <p className="muted">Chaves para imagem, vídeo e voz além dos seus modelos principais.</p>
              <div className="apps-card">
                {ias.map((i) => (
                  <div key={i.id} className="cfg-linha">
                    <span className="cfg-txt"><b>{i.nome}{i.custo === 'crédito' && <em className="custo">gasta crédito</em>}</b><small>{i.papel}</small></span>
                    <span className="app-bots">{i.bots.map((b) => <MausAvatar key={b} bot={b} size={18} />)}</span>
                    <em className={`cfg-status s-${i.status}`}>{STATUS[i.status] ?? i.status}</em>
                  </div>
                ))}
              </div>
              <button className="btn btn-p" onClick={onConexoes}>Abrir Apps e ferramentas</button>
            </>
          )}

          {aba === 'navegador' && <PainelTrabalhaEm />}

          {aba === 'perfis' && (
            <>
              <h3>Seu perfil</h3>
              <div className="cfg-perfil">
                <span className="voce-av grande">{(perfil.nome || 'V').slice(0, 1).toUpperCase()}</span>
                <label>Nome<input value={perfil.nome} onChange={(e) => salvarPerfil({ ...perfil, nome: e.target.value })} /></label>
                <label>Função<input placeholder="Ex.: designer" value={perfil.funcao} onChange={(e) => salvarPerfil({ ...perfil, funcao: e.target.value })} /></label>
              </div>
              <h3>Agentes</h3>
              <div className="apps-card">
                {estado.bots.map((b) => (
                  <div key={b.id} className="cfg-linha">
                    <MausAvatar bot={b.id} size={30} />
                    <span className="cfg-txt"><b>{b.nome} <small>{b.papel}</small></b><small>{b.faz}</small></span>
                  </div>
                ))}
              </div>
            </>
          )}

          {aba === 'aparencia' && (
            <>
              <h3>Sons</h3>
              <div className="apps-card">
                <label className="cfg-linha" style={{ cursor: 'pointer' }}>
                  <span className="cfg-txt"><b>Sons do chat</b><small>Toque curto ao enviar, quando a resposta chega e quando eu preciso de você.</small></span>
                  <input type="checkbox" className="cfg-check" checked={somOn} onChange={(e) => { ligarSons(e.target.checked); setSomOn(e.target.checked); if (e.target.checked) tocar('resposta'); }} />
                </label>
              </div>
              <h3>Tema</h3>
              <div className="cfg-temas">
                {(['daylight', 'midnight'] as const).map((sk) => (
                  <button key={sk} className={`cfg-tema t-${sk} ${estado.skin === sk ? 'on' : ''}`} onClick={() => estado.skin !== sk && onSkin()}>
                    <span className="cfg-tema-amostra"><i /><i /><i /></span>
                    {sk === 'daylight' ? <><Sun size={14} /> Claro</> : <><Moon size={14} /> Escuro</>}
                  </button>
                ))}
              </div>
              <h3>Estilo das cores (vale para o time todo)</h3>
              <div className="segmento estilo-global">
                {MODOS.map(([m, rotulo]) => (
                  <button key={m} className={modoCor === m ? 'on' : ''} onClick={() => setModoGlobal(m)}>{rotulo}</button>
                ))}
              </div>
              <h3>Agentes: nome e cores</h3>
              <div className="apps-card">
                {estado.bots.map((b) => {
                  const e = estilos[b.id] ?? {};
                  const cor1 = e.cor ?? BOT_SHAPES[b.id]?.cor;
                  const cor2 = e.cor2 ?? (modoCor === 'duas-solidas' ? sombraPadrao(cor1) : cor2Padrao(cor1));
                  const duas = modoCor === 'duas-degrade' || modoCor === 'duas-solidas';
                  const slot = duas ? alvoCor[b.id] ?? 1 : 1;
                  const atual = slot === 1 ? cor1 : cor2;
                  const pintar = (c: string) => setEstiloBot(b.id, slot === 1 ? { cor: c } : { cor2: c });
                  return (
                    <div key={b.id} className="cfg-linha cfg-agente">
                      <MausAvatar bot={b.id} size={44} />
                      <span className="cfg-txt">
                        <input className="cfg-nome" value={e.nome ?? b.nome} placeholder={b.nome} aria-label={`Nome de ${b.nome}`} onChange={(ev) => setEstiloBot(b.id, { nome: ev.target.value })} />
                        <small>{b.papel}</small>
                      </span>
                      <span className="cfg-agente-cores">
                        <span className="cor-slots">
                          <button className={`cor-slot ${slot === 1 ? 'on' : ''}`} onClick={() => setAlvoCor({ ...alvoCor, [b.id]: 1 })}><i style={{ background: cor1 }} /> Cor 1</button>
                          {duas && <button className={`cor-slot ${slot === 2 ? 'on' : ''}`} onClick={() => setAlvoCor({ ...alvoCor, [b.id]: 2 })}><i style={{ background: cor2 }} /> {modoCor === 'duas-solidas' ? 'Sombra' : 'Cor 2'}</button>}
                        </span>
                        <span className="cfg-cores">
                          {PALETA.map((c) => (
                            <button key={c} className={`cfg-cor ${atual?.toLowerCase() === c.toLowerCase() ? 'on' : ''}`} style={{ background: c }} aria-label={`Cor ${c}`} onClick={() => pintar(c)} />
                          ))}
                          <label className="cfg-cor livre" title="Outra cor"><input type="color" value={atual} onChange={(ev) => pintar(ev.target.value)} /></label>
                          {(e.cor || e.cor2 || e.nome) && <button className="icone" title="Voltar ao original" onClick={() => setEstiloBot(b.id, null)}><RotateCcw size={14} /></button>}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="muted"><BotIcon size={13} /> Em "Sombra marcada", a Cor 1 é o corpo e a Cor 2 é a sombra dura, como num desenho. Tudo fica salvo neste navegador. As cores padrão usam a paleta Okabe-Ito, feita para quem tem daltonismo.</p>
            </>
          )}
          {aba === 'sistema' && (
            <>
              <div className="apps-card">
                <div className="cfg-linha">
                  <span className="cfg-txt"><b>Largura do painel</b><small>Painel da direita em {estado.painel}px. Volta ao tamanho padrão.</small></span>
                  <button className="btn" onClick={sis.onLarguraPadrao}>Padrão</button>
                </div>
                <div className="cfg-linha">
                  <span className="cfg-txt"><b>Regras de skill pausadas</b><small>{(estado.pausadas ?? []).length} pausada(s) só no Pauta Bot.</small></span>
                  <button className="btn" disabled={!(estado.pausadas ?? []).length} onClick={sis.onReativarRegras}>Reativar todas</button>
                </div>
                <div className="cfg-linha">
                  <span className="cfg-txt"><b>Tarefas do Kite já vistas</b><small>Mostra de novo as sugestões de tarefas que você dispensou.</small></span>
                  <button className="btn" onClick={sis.onLimparVistas}>Mostrar de novo</button>
                </div>
                {sis.onRefazerOnboarding && (
                  <div className="cfg-linha">
                    <span className="cfg-txt"><b>Boas-vindas e setup inicial</b><small>Reabre o passo a passo de perfil, IA e Composio.</small></span>
                    <button className="btn" onClick={sis.onRefazerOnboarding}>Refazer boas-vindas</button>
                  </div>
                )}
              </div>
              <h3>Zona de perigo</h3>
              <div className="apps-card">
                <div className="cfg-linha">
                  <span className="cfg-txt"><b>Voltar aos dados de exemplo</b><small>Apaga marcas, conversas e peças deste navegador.</small></span>
                  <button className="btn" style={{ color: 'var(--color-danger)' }} onClick={sis.onReset}>Apagar tudo</button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
