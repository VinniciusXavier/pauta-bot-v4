import { Check, ChevronDown, ChevronRight, Cpu, Globe, KeyRound, Laptop, Menu, Monitor, Plug, Plus, Power, RefreshCw, RotateCcw, Search, Sparkles, Trash2 } from 'lucide-react';
import { OCULTAS } from './Configuracoes';
import { useEffect, useState } from 'react';
import { ROTULO_STATUS } from '../lib/engine';
import type { SkillViva } from '../lib/skills';
import type { AprendizadoBase, BotId, Estado, Integracao, Peca } from '../types';
import { ContasIA } from './ContasIA';
import { MausAvatar } from './MausAvatar';
import { PainelOrganizadores, type OrgProps } from './Organizadores';
import { Miniatura } from './Previews';

const Topo = ({ onMenuMobile }: { onMenuMobile: () => void }) => (
  <header className="topo"><button className="icone so-mobile" onClick={onMenuMobile} aria-label="Menu"><Menu size={18} /></button></header>
);

/* ---------------- Caixa de entrada ---------------- */

export function Inbox({ estado, esperando, onAbrir, onMenuMobile }: { estado: Estado; esperando: Peca[]; onAbrir: (id: string) => void; onMenuMobile: () => void }) {
  const rascunhos = estado.pecas.filter((p) => p.status === 'rascunho');
  const Lista = ({ itens }: { itens: Peca[] }) => (
    <div className="entregas">
      {itens.map((x) => {
        const marca = estado.marcas.find((m) => m.id === x.marcaId)!;
        const bot = estado.bots.find((b) => b.id === x.botId)!;
        const v = x.versoes.find((y) => y.n === x.ativa) ?? x.versoes[0];
        return (
          <button key={x.id} className="entrega" onClick={() => onAbrir(x.id)}>
            <Miniatura c={v.conteudo} marca={marca} />
            <span>
              <b>{x.titulo}</b>
              <small><i className="sigla mini-sigla">{marca.icone ? <img src={marca.icone} alt="" /> : marca.sigla}</i> {marca.nome} · <MausAvatar bot={bot.id} size={14} /> {bot.nome} · v{x.ativa}</small>
            </span>
            <span className={`status s-${x.status}`}>{ROTULO_STATUS[x.status]}</span>
          </button>
        );
      })}
    </div>
  );
  return (
    <main className="vista">
      <Topo onMenuMobile={onMenuMobile} />
      <div className="vista-col">
        <h1>Caixa de entrada</h1>
        <p className="muted">O que depende de você, de todas as marcas.</p>
        <section>
          <h3>Esperam você <em className="badge">{esperando.length}</em></h3>
          {esperando.length ? <Lista itens={esperando} /> : <div className="card vazio"><Check size={22} /><p>Nada esperando aprovação.</p></div>}
        </section>
        <section>
          <h3>Em rascunho</h3>
          <Lista itens={rascunhos} />
        </section>
      </div>
    </main>
  );
}

/* ---------------- Equipe: o que cada bot sabe e usa ---------------- */

export function Equipe(p: {
  estado: Estado;
  base: AprendizadoBase[];
  skills: SkillViva[] | null;
  erroSkills: string | null;
  botId: BotId;
  onBot: (b: BotId) => void;
  onToggle: (a: AprendizadoBase) => void;
  onRemover: (id: string) => void;
  onNova: (regra: string, bot: BotId, skill: string | null) => Promise<void>;
  onConexoes: () => void;
  onMenuMobile: () => void;
}) {
  const [nova, setNova] = useState('');
  const [destino, setDestino] = useState<string | null>(null);
  const [gravando, setGravando] = useState(false);
  const bot = p.estado.bots.find((b) => b.id === p.botId)!;
  const doBot = (x: { bot: BotId | '*' }) => x.bot === bot.id || x.bot === '*';
  const regras = p.base.filter(doBot);
  const ativas = regras.filter((a) => a.ativo).length;
  const skillsDoBot = (p.skills ?? []).filter(doBot);
  const gravaveis = skillsDoBot.filter((s) => s.grava);
  const alvo = destino ?? gravaveis[0]?.id ?? '';
  const usa = p.estado.integracoes.filter((i) => i.bots.includes(bot.id) && i.grupo !== 'Composio');
  const apps = p.estado.integracoes.filter((i) => i.bots.includes(bot.id) && i.grupo === 'Composio');
  const grupos = [...new Set(regras.map((r) => r.skill ?? 'Só no Pauta Bot'))];
  const data = (iso: string | null) => (iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—');

  return (
    <main className="vista">
      <Topo onMenuMobile={p.onMenuMobile} />
      <div className="vista-col">
        <h1>Equipe</h1>
        <p className="muted">
          Cada bot lê as suas skills direto da pasta <code>~/.claude/skills</code>, a mesma que o Claude Code e o Codex usam. Mudou a skill lá, muda aqui na
          hora. Regra nova criada aqui é gravada na skill.
        </p>
        {p.erroSkills && <div className="aviso">Sem ligação com as skills ({p.erroSkills}). Mostrando a última cópia salva. Abra pelo servidor local (npm run dev).</div>}

        <div className="equipe-bots">
          {p.estado.bots.map((b) => {
            const n = p.base.filter((a) => a.ativo && (a.bot === b.id || a.bot === '*')).length;
            return (
              <button key={b.id} className={`bot-escolha ${b.id === bot.id ? 'on' : ''}`} onClick={() => { p.onBot(b.id); setDestino(null); }}>
                <MausAvatar bot={b.id} size={30} />
                <span><b>{b.nome}</b><small>{n} regras ativas</small></span>
              </button>
            );
          })}
        </div>

        {p.skills && (
          <section className="card">
            <div className="card-cab">
              <div>
                <p className="rot">Skills ligadas a {bot.nome}</p>
                <h3>{skillsDoBot.length} skills, ao vivo</h3>
              </div>
            </div>
            <div className="ferr-lista">
              {skillsDoBot.map((s) => (
                <div key={s.id} className="ferr">
                  <i className="vivo" title="Lida agora do arquivo" />
                  <span>
                    <b>{s.id}{s.bot === '*' && <em className="muted" style={{ fontStyle: 'normal', fontWeight: 500 }}> · todos os bots</em>}</b>
                    <small>{s.papel} · atualizada {data(s.atualizada)}</small>
                  </span>
                  <span className="muted" style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>{s.regras.length ? `${s.regras.length} regras` : 'consulta'}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="card">
          <div className="card-cab">
            <div>
              <p className="rot">Base de {bot.nome}</p>
              <h3>{ativas} de {regras.length} regras ativas</h3>
            </div>
          </div>
          <p className="muted">Pausar aqui só desliga no Pauta Bot; a skill não muda. Para tirar de vez, edite a skill.</p>
          {grupos.map((g) => (
            <div key={g} className="grupo-regras">
              <p className="rot">{g}</p>
              <div className="aprendizados">
                {regras.filter((r) => (r.skill ?? 'Só no Pauta Bot') === g).map((a) => (
                  <div key={a.id} className={`apr ${a.ativo ? '' : 'pausado'}`}>
                    <button className={`switch ${a.ativo ? 'on' : ''}`} onClick={() => p.onToggle(a)} aria-label={a.ativo ? 'Pausar' : 'Retomar'}><i /></button>
                    <span>
                      <b>{a.regra}</b>
                      <small>{a.fonte}</small>
                    </span>
                    {!a.skill && <button className="icone" onClick={() => p.onRemover(a.id)} aria-label="Excluir"><Trash2 size={14} /></button>}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <form
            className="apr-novo"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!nova.trim() || gravando) return;
              setGravando(true);
              try {
                await p.onNova(nova.trim(), bot.id, p.skills && alvo ? alvo : null);
                setNova('');
              } finally {
                setGravando(false);
              }
            }}
          >
            <input placeholder={`Nova regra para ${bot.nome}`} value={nova} onChange={(e) => setNova(e.target.value)} />
            <select value={p.skills ? alvo : ''} onChange={(e) => setDestino(e.target.value)} title="Onde gravar">
              {p.skills && gravaveis.map((s) => <option key={s.id} value={s.id}>Gravar em {s.id}</option>)}
              <option value="">Só no Pauta Bot</option>
            </select>
            <button className="btn btn-forte" aria-label="Adicionar" disabled={gravando}><Plus size={14} /></button>
          </form>
        </section>

        <section className="card">
          <div className="card-cab">
            <div>
              <p className="rot">Ferramentas de {bot.nome}</p>
              <h3>{usa.filter((i) => i.status !== 'falta').length} de {usa.length} prontas</h3>
            </div>
            <button className="btn btn-p" onClick={p.onConexoes}>Conexões</button>
          </div>
          <div className="ferr-lista">
            {usa.map((i) => (
              <div key={i.id} className="ferr">
                <AppIcone i={i} />
                <span><b>{i.nome}</b><small>{i.papel}</small></span>
                <Selo i={i} />
              </div>
            ))}
          </div>
          {apps.length > 0 && (
            <>
              <p className="rot" style={{ marginTop: 14 }}>Apps pelo Composio</p>
              <div className="apps-mini">{apps.map((i) => <span key={i.id} className={i.status === 'conectada' ? 'on' : ''} title={i.nome}><AppIcone i={i} /> {i.nome}</span>)}</div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

/* ---------------- Conexões (mesmas do Pauta, layout de apps do MausBot) ---------------- */

const COR_APP: Record<string, string> = { Estúdio: '#8057C8', Oficiais: '#377FE6', IA: '#E78531', Publicação: '#D84F8B', Composio: '#01A492' };

/** Logos guardadas em public/conexoes: ícones oficiais dos apps Craft e logo de cada serviço externo. */
const CRAFTS = ['photocraft', 'figcraft', 'vectorcraft', 'effectcraft', 'filmcraft', 'deckcraft'];
export const logoDaIntegracao = (i: Integracao) => (CRAFTS.includes(i.id) ? `/conexoes/${i.id}.png` : i.dominio ? `/conexoes/dom-${i.dominio}.png` : undefined);

export function AppIcone({ i }: { i: Integracao }) {
  const [falhou, setFalhou] = useState(false);
  const logo = logoDaIntegracao(i);
  const cor = COR_APP[i.grupo.split(' ')[0]] ?? '#6b6b6b';
  if (logo && !falhou) return <i className={`app-ic app-ic-logo ${CRAFTS.includes(i.id) ? 'cheio' : ''}`}><img src={logo} alt="" onError={() => setFalhou(true)} /></i>;
  return <i className="app-ic" style={{ background: `color-mix(in srgb, ${cor} 22%, transparent)`, color: cor }}>{i.nome.replace(/[^A-Za-z]/g, '').slice(0, 2)}</i>;
}

function Selo({ i }: { i: Integracao }) {
  const r = { conectada: 'Conectada', local: 'Instalado', falta: 'Conectar' }[i.status];
  return <span className={`status ${i.status === 'falta' ? 's-rascunho' : 's-aprovada'}`}>{r}</span>;
}

/** Uma rota de imagem por execução, sem repetição automática noutra integração. */
function PainelMagnific({ atualizar }: { atualizar: () => Promise<void> }) {
  const [st, setSt] = useState<any>(null);
  const [chave, setChave] = useState('');
  const [aviso, setAviso] = useState('');
  const [trocando, setTrocando] = useState(false);
  const nomesRota: Record<string, string> = { login: 'Magnific · login do Pauta', mcp: 'Magnific · conector Claude', api: 'Magnific · API', navegador: 'Magnific · navegador', gemini: 'Gemini · API' };
  const selecionarRota = async (rota: string) => {
    setTrocando(true);
    try {
      const res = await fetch('/api/magnific/rota', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rota }) });
      const d = await res.json();
      if (!res.ok || d.erro) throw new Error();
      setSt(d);
      setAviso('Rota salva. Nenhuma imagem foi enviada.');
    } catch { setAviso('Não foi possível salvar. A rota anterior não foi alterada na tela.'); }
    finally { setTrocando(false); }
  };
  const ler = () => fetch('/api/magnific/status').then((r) => r.json()).then(setSt).catch(() => setSt({ erro: true }));
  useEffect(() => {
    ler();
  }, []);
  if (!st) return <p className="muted">Conferindo as rotas…</p>;
  if (st.erro) return <p className="muted">O servidor local não respondeu.</p>;
  const ok = (b: boolean, configurada = false) => <em className={`custo ${b ? 'ok' : ''}`}>{b ? 'Verificada' : configurada ? 'Sem verificação' : 'Não conectada'}</em>;
  return (
    <div className="magnific">
      <label>Rota para as próximas imagens <select aria-describedby="ajuda-rota-imagem" disabled={trocando} value={st.rotaSelecionada ?? ''}
        onChange={e => void selecionarRota(e.target.value)}>
        {!nomesRota[st.rotaSelecionada] && <option value={st.rotaSelecionada ?? ''}>Escolher rota</option>}
        {Object.entries(nomesRota).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
      </select></label>
      <p className="muted" id="ajuda-rota-imagem">Só a rota selecionada recebe o próximo pedido. A geração pode consumir créditos. Se falhar, o Pauta para sem reenviar a imagem.</p>

      <div className="mg-rota">
        <b>Login do Pauta Bot {ok(st.login?.ok, st.login?.configurada)}</b>
        <small>Você entra no Magnific uma vez; o app guarda o login e chama o Magnific direto, sem passar pelo Claude.</small>
        <div className="mg-cmd">
          <a className="btn btn-forte" href="/api/magnific/entrar" target="_blank" rel="noreferrer" onClick={() => setAviso('Entre no Magnific na aba nova; quando aparecer "Pronto", volte e clique em "Já entrei".')}>{st.login?.ok ? 'Entrar de novo' : 'Entrar no Magnific'}</a>
          <button className="btn" onClick={() => { void ler(); void atualizar(); setAviso(''); }}>Já entrei</button>
        </div>
      </div>

      <div className="mg-rota">
        <b>Conector do Magnific no claude.ai (opcional) {ok(st.mcp.ok, true)}</b>
        {st.mcp.ok ? (
          <small>Usa o {st.mcp.nome}, já logado.</small>
        ) : (
          <>
            <small>Esta rota fica verificada após uma geração bem-sucedida. Para conectá-la:</small>
            <div className="mg-cmd">
              <code>{st.mcp.comando}</code>
              <button className="btn" onClick={() => { navigator.clipboard.writeText(st.mcp.comando); setAviso('Comando copiado'); }}>Copiar</button>
            </div>
          </>
        )}
      </div>

      <div className="mg-rota">
        <b>API {ok(st.api.ok, st.api.configurada)}</b>
        <small>Ao salvar, o Pauta testa a chave consultando a lista de tarefas na API do Magnific/Freepik. Não gera imagem.</small>
        <form className="apr-novo" onSubmit={async (e) => { e.preventDefault(); if (!chave.trim()) return; const r = await fetch('/api/magnific/chave', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chave }) }); const d = await r.json(); if (!r.ok) { setAviso(d.erro || 'O Magnific não confirmou a chave.'); return; } setSt(d); setChave(''); setAviso('Acesso à API verificado.'); void atualizar(); }}>
          <input type="password" placeholder={st.api.ok ? 'Trocar a chave' : 'Chave da API'} value={chave} onChange={(e) => setChave(e.target.value)} />
          <button className="btn btn-forte"><KeyRound size={14} /> Salvar</button>
        </form>
      </div>

      <div className="mg-rota">
        <b>3. Navegador do Pauta Bot {ok(st.navegador.ok, st.navegador.configurada)}</b>
        <small>Um Chrome com perfil próprio. Você faz login no Magnific uma vez e ele lembra; depois um agente abre o site, gera, confere e baixa as imagens sozinho, usando a conta desse perfil.</small>
        <div className="mg-cmd">
          <button className="btn btn-forte" disabled={!st.navegador.chrome} onClick={async () => { await fetch('/api/magnific/login', { method: 'POST' }); setAviso('Abri o Chrome do Pauta Bot no Magnific. Faça o login, feche a janela e clique em "Já loguei".'); }}>Fazer login</button>
          <button className="btn" onClick={() => { ler(); setAviso(''); }}>Já loguei</button>
        </div>
      </div>

      <div className="mg-rota">
        <b>Gemini por API {ok(st.gemini.ok, st.gemini.configurada)}</b>
        <small>{st.gemini.acessoModelo ? 'Acesso ao modelo confirmado. A geração de imagem depende da cota da conta.' : 'Usa a GEMINI_API_KEY e depende de cota de imagem.'}</small>
      </div>
      {aviso && <p className="muted">{aviso}</p>}
    </div>
  );
}

/** Figma desktop pela ponte PluginOS (a mesma do Claude Code): os bots desenham e editam no seu Figma aberto. */
function PainelFigma() {
  const [st, setSt] = useState<{ manifest?: string; connected?: boolean; fileName?: string; currentPage?: string; connectedFiles?: number; erro?: string } | null>(null);
  const [esperando, setEsperando] = useState(false);
  const [aviso, setAviso] = useState('');
  const ler = () => fetch('/api/figma-desktop/status').then((r) => r.json()).then((j) => { setSt(j); return j; }).catch(() => { setSt({ erro: 'o servidor local não respondeu' }); return null; });
  useEffect(() => {
    ler();
  }, []);
  useEffect(() => {
    if (!esperando) return;
    let vivo = true;
    (async () => {
      for (let i = 0; i < 60 && vivo; i++) {
        const j = await ler();
        if (j?.connected) {
          setEsperando(false);
          setAviso('');
          return;
        }
        await new Promise((r) => setTimeout(r, 4000));
      }
      if (vivo) setEsperando(false);
    })();
    return () => { vivo = false; };
  }, [esperando]);
  const conectar = async () => {
    const r = await fetch('/api/figma-desktop/abrir', { method: 'POST' }).then((x) => x.json()).catch(() => ({ erro: 'o servidor local não respondeu' }));
    if (r.erro) return setAviso(`Não abri o Figma: ${r.erro}`);
    setAviso('Abri o Figma desktop. Abra o arquivo onde quer trabalhar e rode: menu Plugins → Development → PluginOS Bridge (ou Ctrl+/ e digite "PluginOS"). Deixe a janelinha do plugin aberta; eu conecto sozinho.');
    setEsperando(true);
  };
  if (!st) return <p className="muted">Conferindo o Figma…</p>;
  return (
    <div className="magnific">
      <div className="mg-rota">
        <b>Figma desktop <em className={`custo ${st.connected ? 'ok' : ''}`}>{st.connected ? 'conectado' : esperando ? 'esperando o plugin' : 'desconectado'}</em></b>
        <small>
          {st.connected
            ? `Arquivo aberto: ${st.fileName ?? '?'}${st.currentPage ? ` · página ${st.currentPage}` : ''}${(st.connectedFiles ?? 0) > 1 ? ` (+${(st.connectedFiles ?? 1) - 1} arquivo)` : ''}. Peça no chat "manda pro Figma" ou "no Figma, muda…": os bots desenham e editam direto nele.`
            : 'Os bots editam o seu Figma desktop pela ponte PluginOS, igual ao Claude Code. Ela só funciona com o plugin PluginOS Bridge aberto num arquivo.'}
        </small>
        <div className="mg-cmd">
          {!st.connected && <button className="btn btn-forte" onClick={conectar} disabled={esperando}>{esperando ? 'Esperando o plugin…' : 'Conectar'}</button>}
          <button className="btn" onClick={() => ler()}>Conferir de novo</button>
        </div>
      </div>
      {!st.connected && (
        <div className="mg-rota">
          <b>Primeira vez?</b>
          <small>No Figma: Plugins → Development → Import plugin from manifest… e escolha o manifest.json do PluginOS{st.manifest ? ':' : '.'} Depois disso ele aparece sempre em Plugins → Development.</small>
          {st.manifest && (
            <div className="mg-cmd">
              <code>{st.manifest}</code>
              <button className="btn" onClick={() => { navigator.clipboard.writeText(st.manifest!); setAviso('Caminho copiado'); }}>Copiar</button>
            </div>
          )}
        </div>
      )}
      {aviso && <p className="muted">{aviso}</p>}
    </div>
  );
}

interface ServidorMcpUI {
  id: string;
  nome: string;
  tipo: 'http' | 'stdio';
  origem?: 'composio' | 'local' | 'externo';
  ativo: boolean;
  conectado?: boolean;
  url?: string;
  comando?: string;
}

function HubMcpComposio() {
  const [servidores, setServidores] = useState<ServidorMcpUI[]>([]);
  const [composioOk, setComposioOk] = useState(false);
  const [manualAberto, setManualAberto] = useState(false);
  const [urlComp, setUrlComp] = useState('');
  const [chaveComp, setChaveComp] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [testandoId, setTestandoId] = useState<string | null>(null);
  const [outroAberto, setOutroAberto] = useState(false);
  const [outroNome, setOutroNome] = useState('');
  const [outroTipo, setOutroTipo] = useState<'http' | 'stdio'>('http');
  const [outroAlvo, setOutroAlvo] = useState('');

  const carregar = async () => {
    try {
      const [r, st] = await Promise.all([
        fetch('/api/mcps').then((x) => x.json()),
        fetch('/api/composio/status').then((x) => x.json()).catch(() => null),
      ]);
      setServidores(Array.isArray(r.servidores) ? r.servidores : []);
      setComposioOk(!!st?.conectado);
    } catch { setServidores([]); setComposioOk(false); }
  };
  useEffect(() => {
    const foco = () => { void carregar(); };
    foco();
    window.addEventListener('focus', foco);
    const timer = setInterval(() => { if (!document.hidden) foco(); }, 60_000);
    return () => { window.removeEventListener('focus', foco); clearInterval(timer); };
  }, []);

  const conectarComposioNavegador = () => {
    window.open('/api/composio/entrar', '_blank', 'noopener');
    setStatusMsg('Abri o login do Composio no navegador. Assim que concluir lá, clique em "Já entrei" ou aguarde.');
  };

  const conectarComposio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlComp.trim()) return;
    setStatusMsg('Conectando e testando Composio…');
    const headers: Record<string, string> = {};
    if (chaveComp.trim()) headers['x-api-key'] = chaveComp.trim();
    const res = await fetch('/api/mcps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        servidor: { nome: 'Composio (Drive, Docs, Gmail, Apps)', tipo: 'http', origem: 'composio', ativo: true, url: urlComp.trim(), headers },
      }),
    }).then((x) => x.json()).catch(() => null);
    if (!res?.ok) return setStatusMsg(res?.erro || 'Erro ao salvar Composio.');
    const novo = (res.servidores as ServidorMcpUI[]).find((s) => s.url === urlComp.trim()) ?? res.servidores[res.servidores.length - 1];
    setUrlComp('');
    setChaveComp('');
    await carregar();
    if (novo) await testar(novo.id);
  };

  const salvarOutro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!outroNome.trim() || !outroAlvo.trim()) return;
    await fetch('/api/mcps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        servidor: outroTipo === 'http'
          ? { nome: outroNome.trim(), tipo: 'http', ativo: true, url: outroAlvo.trim() }
          : { nome: outroNome.trim(), tipo: 'stdio', ativo: true, comando: outroAlvo.trim().split(/\s+/)[0], args: outroAlvo.trim().split(/\s+/).slice(1) },
      }),
    });
    setOutroNome('');
    setOutroAlvo('');
    setOutroAberto(false);
    await carregar();
  };

  const testar = async (id: string) => {
    setTestandoId(id);
    try {
      const r = await fetch('/api/mcps/testar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      }).then((x) => x.json());
      setStatusMsg(r.ok ? `Conectado: ${r.total} ferramentas disponíveis.` : `Falha ao testar: ${r.erro}`);
      await carregar();
    } catch {
      setStatusMsg('Servidor local não respondeu ao teste.');
    } finally {
      setTestandoId(null);
    }
  };

  const remover = async (id: string) => {
    await fetch('/api/mcps/remover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    await carregar();
  };

  return (
    <div className="apps-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <b style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Plug size={15} /> Composio & Servidores MCP</b>
          <small className="muted">1 clique conecta Google Drive, Docs, Sheets, Gmail, Calendar e Notion pelo navegador, sem depender da sua conta Claude.</small>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button className="btn btn-forte" type="button" onClick={conectarComposioNavegador}>
            <Sparkles size={14} /> {composioOk ? 'Reconectar Composio' : 'Conectar Composio pelo navegador'}
          </button>
          <button className="btn" type="button" onClick={() => void carregar()}>
            <RefreshCw size={13} /> Já entrei
          </button>
          <button className="btn" type="button" onClick={() => setManualAberto((v) => !v)}>Colar URL manual</button>
          <button className="btn" type="button" onClick={() => setOutroAberto((v) => !v)}><Plus size={14} /> Outro MCP</button>
        </div>
      </div>

      {manualAberto && (
        <form className="apr-novo" onSubmit={conectarComposio} style={{ flexWrap: 'wrap' }}>
          <input
            placeholder="URL do MCP Composio (ex.: https://connect.composio.dev/mcp)"
            value={urlComp}
            onChange={(e) => setUrlComp(e.target.value)}
            style={{ flex: 2, minWidth: 220 }}
          />
          <input
            type="password"
            placeholder="Chave x-api-key (opcional)"
            value={chaveComp}
            onChange={(e) => setChaveComp(e.target.value)}
            style={{ flex: 1, minWidth: 150 }}
          />
          <button className="btn btn-forte" type="submit"><Sparkles size={14} /> Salvar URL</button>
        </form>
      )}

      {outroAberto && (
        <form className="apr-novo" onSubmit={salvarOutro} style={{ flexWrap: 'wrap' }}>
          <input placeholder="Nome (ex.: Figma MCP)" value={outroNome} onChange={(e) => setOutroNome(e.target.value)} />
          <select value={outroTipo} onChange={(e) => setOutroTipo(e.target.value as 'http' | 'stdio')}>
            <option value="http">HTTP / SSE</option>
            <option value="stdio">Comando local (stdio)</option>
          </select>
          <input
            placeholder={outroTipo === 'http' ? 'URL do servidor MCP' : 'Ex.: npx -y @modelcontextprotocol/server-filesystem'}
            value={outroAlvo}
            onChange={(e) => setOutroAlvo(e.target.value)}
            style={{ flex: 2 }}
          />
          <button className="btn btn-forte" type="submit">Salvar MCP</button>
        </form>
      )}

      {servidores.length > 0 && (
        <div className="ferr-lista">
          {servidores.map((s) => (
            <div key={s.id} className="ferr">
              {s.conectado && <i className="vivo" />}
              <span>
                <b>{s.nome} <em className={`custo ${s.conectado ? 'ok' : ''}`}>{s.conectado ? 'Conectado' : s.ativo ? 'Sem conexão verificada' : 'Inativo'}</em></b>
                <small>{s.url || s.comando}</small>
              </span>
              <button className="btn" disabled={testandoId === s.id} onClick={() => void testar(s.id)}>
                <RefreshCw size={13} /> {testandoId === s.id ? 'Testando…' : 'Testar'}
              </button>
              <button className="icone" onClick={() => void remover(s.id)} aria-label="Remover"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}
      {statusMsg && <p className="muted" style={{ margin: 0 }}>{statusMsg}</p>}
    </div>
  );
}

function GradeCrafts() {
  const [crafts, setCrafts] = useState<Array<{ nome: string; caminho?: string; empacotadoNoApp: boolean; disponivel: boolean }>>([]);
  useEffect(() => {
    fetch('/api/runtime/crafts').then((r) => r.json()).then((d) => setCrafts(Array.isArray(d.crafts) ? d.crafts : [])).catch(() => {});
  }, []);
  if (!crafts.length) return null;
  return (
    <div className="apps-card" style={{ padding: 14 }}>
      <div className="ferr-lista">
        {crafts.map((c) => (
          <div key={c.nome} className="ferr">
            <AppIcone i={{ id: c.nome, nome: c.nome, grupo: 'Estúdio local', status: c.disponivel ? 'local' : 'falta', papel: '', bots: [] }} />
            <span>
              <b style={{ textTransform: 'capitalize' }}>{c.nome}</b>
              <small>{c.disponivel ? (c.empacotadoNoApp ? 'Empacotado no app (./bin)' : c.caminho) : 'Não encontrado em ./bin nem em ~/.cargo/bin'}</small>
            </span>
            <span className={`status ${c.disponivel ? 's-aprovada' : 's-rascunho'}`}>{c.disponivel ? 'Instalado' : 'Ausente'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

type ModoTrabalho = 'auto' | 'computador' | 'navegador' | 'desligado';
type SecaoConexao = 'ia' | 'apps' | 'navegador';

export function PainelTrabalhaEm() {
  const [navPermitido, setNavPermitido] = useState(true);
  const [modo, setModo] = useState<ModoTrabalho>('auto');

  useEffect(() => {
    fetch('/api/runtime/preferencias')
      .then((r) => r.json())
      .then((d) => {
        if (typeof d?.navegadorPermitido === 'boolean') setNavPermitido(d.navegadorPermitido);
        if (d?.modoTrabalho) setModo(d.modoTrabalho);
      })
      .catch(() => {});
  }, []);

  const salvarPref = async (patch: { navegadorPermitido?: boolean; modoTrabalho?: ModoTrabalho }) => {
    if (typeof patch.navegadorPermitido === 'boolean') setNavPermitido(patch.navegadorPermitido);
    if (patch.modoTrabalho) setModo(patch.modoTrabalho);
    await fetch('/api/runtime/preferencias', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }).catch(() => {});
  };

  const OPCOES: Array<{ id: ModoTrabalho; titulo: string; desc: string; icone: typeof Sparkles }> = [
    { id: 'auto', titulo: 'Auto', desc: 'Escolher automaticamente', icone: Sparkles },
    { id: 'computador', titulo: 'Este computador', desc: 'Seus arquivos e apps', icone: Laptop },
    { id: 'navegador', titulo: 'Navegador', desc: 'Só sites e pesquisas', icone: Globe },
    { id: 'desligado', titulo: 'Desligado', desc: 'Sem acesso a computador', icone: Power },
  ];

  return (
    <div className="omb-sec">
      <div className="omb-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="nav-omb-toggle-card" style={{ border: 0, padding: 0, background: 'transparent' }}>
          <span className="nav-omb-toggle-label">
            <Globe size={16} />
            <span>Deixar o agente usar o navegador ao vivo</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={navPermitido}
            className={`omb-switch ${navPermitido ? 'on' : ''}`}
            onClick={() => void salvarPref({ navegadorPermitido: !navPermitido })}
          >
            <span />
          </button>
        </div>

        <div style={{ borderTop: '1px solid var(--color-hairline)', paddingTop: 12 }}>
          <b style={{ fontSize: 14, display: 'block', marginBottom: 2 }}>Trabalha em</b>
          <small className="muted" style={{ display: 'block', marginBottom: 10 }}>Escolha onde o agente trabalha por padrão.</small>
          <div className="omb-trabalha-grid">
            {OPCOES.map((op) => {
              const Ic = op.icone;
              const ativo = modo === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  className={`omb-trabalha-card ${ativo ? 'on' : ''}`}
                  onClick={() => void salvarPref({ modoTrabalho: op.id })}
                >
                  <b>{ativo ? <Check size={14} /> : <Ic size={14} />} {op.titulo}</b>
                  <small>{op.desc}</small>
                </button>
              );
            })}
          </div>
          <p className="muted" style={{ fontSize: 12, margin: '10px 0 0' }}>
            Conforme a tarefa, usa o navegador integrado, seus arquivos locais ou o pacote *Craft neste computador.
          </p>
        </div>
      </div>
    </div>
  );
}

export function Conexoes({ estado, focoId, atualizarConexoes, onReset, onMenuMobile, org }: { estado: Estado; focoId?: string | null; atualizarConexoes: () => Promise<void>; onReset: () => void; onMenuMobile: () => void; org: OrgProps }) {
  const [secao, setSecao] = useState<SecaoConexao>('ia');
  const [aberta, setAberta] = useState<string | null>(focoId ?? null);
  const [chave, setChave] = useState('');
  const [avisoConexao, setAvisoConexao] = useState('');
  const [busca, setBusca] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [acordeaoApps, setAcordeaoApps] = useState(true);
  const [acordeaoCrafts, setAcordeaoCrafts] = useState(false);

  useEffect(() => {
    if (!focoId) return;
    setAberta(focoId);
    if (focoId === 'ias') setSecao('ia');
    else if (focoId === 'navegador') setSecao('navegador');
    else setSecao('apps');
  }, [focoId]);

  const nomeBot = (id: BotId) => estado.bots.find((b) => b.id === id)!;
  const q = busca.trim().toLowerCase();
  const casa = (i: Integracao) => !q || (i.nome + ' ' + i.papel + ' ' + i.grupo).toLowerCase().includes(q);
  const composio = estado.integracoes.filter((i) => i.grupo === 'Composio');
  const cats = [...new Set(composio.map((i) => i.categoria!))];
  const appsComposio = composio.filter((i) => (!cat || i.categoria === cat) && casa(i));
  const ferramentas = estado.integracoes.filter((i) => i.grupo !== 'Composio' && !OCULTAS.includes(i.id) && casa(i));
  const prontas = estado.integracoes.filter((i) => i.status === 'conectada').length;

  const Linha = ({ i }: { i: Integracao }) => (
    <div className={`app-linha ${aberta === i.id ? 'aberta' : ''}`}>
      <button className="app-cab" onClick={() => { setAberta(aberta === i.id ? null : i.id); setChave(''); setAvisoConexao(''); }}>
        <AppIcone i={i} />
        <span className="app-txt">
          <b>{i.nome} {i.custo === 'crédito' && <em className="custo">gasta crédito</em>}</b>
          <small>{i.papel}</small>
        </span>
        <span className="app-bots">{i.bots.map((b) => <MausAvatar key={b} bot={nomeBot(b).id} size={18} />)}</span>
        <Selo i={i} />
      </button>
      {aberta === i.id && (
        <div className="app-corpo">
          <p className="muted">
            Usado por {i.bots.map((b) => nomeBot(b).nome).join(', ')}.{' '}
            {i.status === 'local' && 'Roda localmente sem custo.'}
            {i.status === 'conectada' && `Conectado${i.chave ? ` (${i.chave})` : ''}.`}
            {i.id === 'meta' && ' Publica só post aprovado, com PIN.'}
            {i.id === 'zernio' && ' Agendamento complementar de post já aprovado.'}
            {i.grupo === 'Composio' && ' Conexão com 1 clique pelo navegador via Composio MCP.'}
          </p>
          {i.id === 'magnific' && <PainelMagnific atualizar={atualizarConexoes} />}
          {i.id === 'figma' && <PainelFigma />}
          {i.grupo === 'Composio' && (
            <div className="mg-cmd">
              <button
                type="button"
                className="btn btn-forte"
                onClick={async () => {
                  const res = await fetch('/api/composio/conectar-app', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ app: i.id }),
                  }).then((x) => x.json()).catch(() => null);
                  if (res?.precisaLoginComposio) {
                    window.open('/api/composio/entrar', '_blank', 'noopener');
                    return;
                  }
                  if (res?.redirectUrl) {
                    window.open(String(res.redirectUrl), '_blank', 'noopener');
                    setAvisoConexao('Conclua a autorização na outra aba. O estado será atualizado ao voltar.');
                  } else if (res?.conectado) {
                    await atualizarConexoes();
                    setAvisoConexao('Conexão confirmada pelo Composio.');
                  } else {
                    setAvisoConexao(res?.erro || 'O Composio ainda não confirmou a conexão.');
                  }
                }}
              >
                <Sparkles size={14} /> Conectar {i.nome} pelo navegador
              </button>
            </div>
          )}
          {i.id === 'elevenlabs' && (
            <form className="apr-novo" onSubmit={async (e) => {
              e.preventDefault();
              if (!chave.trim()) return;
              const r = await fetch('/api/elevenlabs', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chave: chave.trim() }),
              }).then((x) => x.json()).catch(() => null);
              setAvisoConexao(r?.conectado ? 'Chave verificada.' : r?.erro || 'O ElevenLabs não respondeu.');
              if (r?.conectado) { setChave(''); await atualizarConexoes(); }
            }}>
              <input type="password" placeholder="Chave da API do ElevenLabs" value={chave} onChange={(e) => setChave(e.target.value)} />
              <button className="btn btn-forte"><KeyRound size={14} /> Verificar e salvar</button>
            </form>
          )}
          {i.grupo === 'Publicação' && <p className="muted">Conexão direta ainda indisponível no Pauta.</p>}
          {avisoConexao && <p className="muted" role="status">{avisoConexao}</p>}
        </div>
      )}
    </div>
  );

  const MENU: Array<{ id: SecaoConexao; nome: string; icone: typeof Cpu }> = [
    { id: 'ia', nome: 'IA', icone: Sparkles },
    { id: 'apps', nome: 'Apps e ferramentas', icone: Plug },
    { id: 'navegador', nome: 'Navegador e computador', icone: Monitor },
  ];

  const tituloSecao = MENU.find((m) => m.id === secao)?.nome ?? 'Conexões';

  return (
    <main className="vista">
      <Topo onMenuMobile={onMenuMobile} />
      <div className="omb-scroll">
        <div className="omb-layout">
        <aside className="omb-side">
          <label className="busca" style={{ margin: 0 }}>
            <Search size={15} />
            <input placeholder="Buscar nas conexões..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <div className="omb-side-grupo">
            <span className="omb-side-rot">Este computador</span>
            {MENU.map((m) => {
              const Ic = m.icone;
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`omb-side-item ${secao === m.id ? 'on' : ''}`}
                  onClick={() => setSecao(m.id)}
                >
                  <Ic size={15} />
                  <span>{m.nome}</span>
                </button>
              );
            })}
          </div>
          <div className="omb-side-rodape">
            <small className="muted">{prontas} conexões verificadas</small>
          </div>
        </aside>

        <div className="omb-main">
          <div className="omb-main-cab">
            <div>
              <h1>{tituloSecao}</h1>
              <p className="muted" style={{ margin: '2px 0 0', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                <Laptop size={13} /> Para <b>Este computador</b>
              </p>
            </div>
          </div>

          {secao === 'ia' && <ContasIA bots={estado.bots} busca={busca} />}

          {secao === 'apps' && (
            <div className="omb-sec" style={{ gap: 14 }}>
              <div className="omb-card">
                <button type="button" className="omb-acc-cab" onClick={() => setAcordeaoApps((v) => !v)}>
                  <span>
                    <b>Apps e ferramentas</b>
                    <small>Composio (Drive, Docs, Sheets, Gmail), Magnific, Figma e eKyte.</small>
                  </span>
                  <span className="omb-acc-dir">
                    <em className="muted">Conexões: {prontas}</em>
                    {acordeaoApps ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </span>
                </button>
                {acordeaoApps && (
                  <div className="omb-acc-corpo">
                    <HubMcpComposio />
                    <div className="atalhos esq" style={{ margin: '12px 0 8px' }}>
                      <button className={`chip ${!cat ? 'on' : ''}`} onClick={() => setCat(null)}>Todos os apps Composio</button>
                      {cats.map((c) => <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
                    </div>
                    <div className="apps-card">{appsComposio.map((i) => <Linha key={i.id} i={i} />)}</div>
                    <div style={{ marginTop: 14 }}>
                      <PainelOrganizadores org={org} nomeBot={nomeBot} />
                    </div>
                    <div className="apps-card" style={{ marginTop: 10 }}>{ferramentas.map((i) => <Linha key={i.id} i={i} />)}</div>
                  </div>
                )}
              </div>

              <div className="omb-card">
                <button type="button" className="omb-acc-cab" onClick={() => setAcordeaoCrafts((v) => !v)}>
                  <span>
                    <b>Pacote ArtCraft (*Craft)</b>
                    <small>PhotoCraft, FigCraft, VectorCraft, EffectCraft, FilmCraft, PdfCraft e DeckCraft locais.</small>
                  </span>
                  <span className="omb-acc-dir">
                    {acordeaoCrafts ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </span>
                </button>
                {acordeaoCrafts && (
                  <div className="omb-acc-corpo">
                    <GradeCrafts />
                  </div>
                )}
              </div>
            </div>
          )}

          {secao === 'navegador' && (
            <div className="omb-sec" style={{ gap: 14 }}>
              <PainelTrabalhaEm />
              <div className="omb-card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div>
                  <b style={{ fontSize: 13.5 }}>Dados locais do aplicativo</b>
                  <small className="muted" style={{ display: 'block' }}>Restaura marcas, conversas e peças de exemplo neste computador.</small>
                </div>
                <button className="btn" onClick={onReset}><RotateCcw size={14} /> Voltar aos dados de exemplo</button>
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
    </main>
  );
}
