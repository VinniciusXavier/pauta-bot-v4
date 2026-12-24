import { ArrowDown, ArrowUp, ChevronLeft, KeyRound, LogIn, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { Bot } from '../types';
import { EvidenciasConexao, type ResumoDeConexao } from './EvidenciasConexao';
import { MausAvatar } from './MausAvatar';

export type Provedor = 'antigravity' | 'claude' | 'claude-api' | 'chatgpt' | 'openai-api' | 'gemini' | 'gemini-api' | 'grok' | 'kimi' | 'openrouter';
export interface ContaIA {
  id: string;
  provedor: Provedor;
  apelido: string;
  tipo: 'assinatura' | 'api';
  plano?: string;
  modelo?: string;
  modeloChat?: string;
  bots: string[];
  ativa: boolean;
  ordem: number;
  logada: boolean;
  verificada?: boolean;
  aguardandoLogin?: boolean;
  verificandoModelo?: boolean;
  avisoConexao?: string;
  status?: string;
  evidencias?: ResumoDeConexao;
  chaveFinal?: string;
  ultimoUso?: string;
  ultimoLimite?: string;
}
type Modelo = { id: string; label: string };
interface ItemCatalogo { nome: string; via: 'login' | 'chave'; dominio: string; dica: string }

/** Nome e logo de cada provedor (as logos ficam em public/conexoes). */
export const PROVEDORES: Record<Provedor, { nome: string; logo: string; via: 'login' | 'chave' }> = {
  claude: { nome: 'Claude', logo: '/conexoes/dom-claude.ai.png', via: 'login' },
  'claude-api': { nome: 'Claude API', logo: '/conexoes/dom-claude.ai.png', via: 'chave' },
  chatgpt: { nome: 'ChatGPT', logo: '/conexoes/dom-chatgpt.com.png', via: 'login' },
  'openai-api': { nome: 'OpenAI API', logo: '/conexoes/dom-openai.com.png', via: 'chave' },
  antigravity: { nome: 'Antigravity', logo: '/conexoes/dom-gemini.google.com.png', via: 'login' },
  gemini: { nome: 'Gemini', logo: '/conexoes/dom-gemini.google.com.png', via: 'login' },
  'gemini-api': { nome: 'Gemini API', logo: '/conexoes/dom-gemini.google.com.png', via: 'chave' },
  grok: { nome: 'Grok', logo: '/conexoes/dom-x.ai.png', via: 'chave' },
  kimi: { nome: 'Kimi', logo: '/conexoes/dom-kimi.com.png', via: 'chave' },
  openrouter: { nome: 'OpenRouter', logo: '/conexoes/dom-openrouter.ai.png', via: 'chave' },
};

/** Lista de contas do servidor local (~/.pauta-bot/contas.json). */
export function useContasIA() {
  const [dados, setDados] = useState<{ contas: ContaIA[]; modelos: Record<string, Modelo[]>; catalogo: Record<Provedor, ItemCatalogo> } | null>(null);
  const [erro, setErro] = useState<string>();
  const carregar = useCallback(async () => {
    try {
      const r = await fetch('/api/contas');
      if (!r.ok) throw new Error();
      setDados(await r.json());
      setErro(undefined);
    } catch {
      setDados((atual) => atual && { ...atual, contas: atual.contas.map((c) => ({ ...c, verificada: false })) });
      setErro('O servidor local não respondeu');
    }
  }, []);
  useEffect(() => {
    void carregar();
    const foco = () => { void carregar(); };
    window.addEventListener('focus', foco);
    return () => window.removeEventListener('focus', foco);
  }, [carregar]);
  const pendente = dados?.contas.some((c) => c.aguardandoLogin || c.verificandoModelo);
  useEffect(() => {
    if (!pendente) return;
    const timer = setInterval(() => void carregar(), 2_500);
    return () => clearInterval(timer);
  }, [pendente, carregar]);
  const salvar = async (conta: Partial<ContaIA> & { chave?: string }) => {
    const r = await fetch('/api/contas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ conta }) });
    const d = await r.json();
    await carregar();
    return d.id as string | undefined;
  };
  const acao = async (rota: 'remover' | 'entrar', id: string) => {
    const r = await fetch(`/api/contas/${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    const d = await r.json();
    if (!r.ok || d.erro) throw new Error(d.erro || 'O servidor local não respondeu.');
    await carregar();
  };
  const reordenar = async (ids: string[]) => {
    await fetch('/api/contas/reordenar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }) });
    carregar();
  };
  return { dados, erro, carregar, salvar, acao, reordenar };
}

const quando = (iso?: string) => {
  if (!iso) return '—';
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  return min < 1 ? 'agora' : min < 60 ? `há ${min} min` : min < 1440 ? `há ${Math.round(min / 60)} h` : `há ${Math.round(min / 1440)} d`;
};

/** Situação da conta para a tabela e para o "Uso das IAs". */
export function situacao(c: ContaIA): { txt: string; cls: string } {
  if (!c.ativa) return { txt: 'Pausada', cls: 'st-falta' };
  if (c.aguardandoLogin) return { txt: 'Aguardando login', cls: 'st-limite' };
  if (c.verificandoModelo) return { txt: 'Testando modelo', cls: 'st-limite' };
  if (c.status === 'limite-relatado') return { txt: `Limite sinalizado ${quando(c.ultimoLimite)}`, cls: 'st-limite' };
  if (c.logada && c.avisoConexao) return { txt: 'Modelo sem resposta', cls: 'st-falta' };
  if (!c.logada) return { txt: PROVEDORES[c.provedor]?.via === 'chave' ? 'Falta a chave' : 'Falta entrar', cls: 'st-falta' };

  return c.verificada ? { txt: 'Pronta', cls: 'st-conectada' } : { txt: 'Sem verificação', cls: 'st-falta' };
}

/* ---------------- Janela de adicionar conta ---------------- */

function NovaConta({ catalogo, modelos, onFechar, onCriar }: {
  catalogo: Record<Provedor, ItemCatalogo>;
  modelos: Record<string, Modelo[]>;
  onFechar: () => void;
  onCriar: (c: { provedor: Provedor; apelido: string; tipo: 'assinatura' | 'api'; chave?: string; modelo?: string }, entrar: boolean) => void;
}) {
  const [prov, setProv] = useState<Provedor | null>(null);
  const [apelido, setApelido] = useState('');
  const [chave, setChave] = useState('');
  const [modelo, setModelo] = useState('');
  const [outro, setOutro] = useState('');
  const grupos: [string, 'login' | 'chave'][] = [['Entrar com a assinatura', 'login'], ['Usar uma chave de API', 'chave']];
  const info = prov ? catalogo[prov] : null;
  const pronto = !!prov && apelido.trim() && (info?.via === 'login' || chave.trim().length > 8);

  return (
    <div className="nova-conta-veu" onClick={onFechar}>
      <div className="nova-conta" role="dialog" aria-label="Adicionar conta" onClick={(e) => e.stopPropagation()}>
        <header>
          {prov && <button className="icone" onClick={() => setProv(null)} aria-label="Voltar"><ChevronLeft size={18} /></button>}
          <b>{prov ? `Nova conta · ${PROVEDORES[prov].nome}` : 'Adicionar conta de IA'}</b>
          <button className="icone" onClick={onFechar} aria-label="Fechar"><X size={18} /></button>
        </header>

        {!prov ? (
          <div className="nova-conta-corpo">
            {grupos.map(([titulo, via]) => (
              <section key={via}>
                <p className="nova-conta-grupo">{via === 'login' ? <LogIn size={14} /> : <KeyRound size={14} />} {titulo}</p>
                <div className="prov-grade">
                  {(Object.keys(catalogo) as Provedor[]).filter((p) => catalogo[p].via === via).map((p) => (
                    <button key={p} className="prov-card" onClick={() => { setProv(p); setApelido(PROVEDORES[p].nome); setModelo(''); }}>
                      <img src={PROVEDORES[p].logo} alt="" />
                      <b>{PROVEDORES[p].nome}</b>
                      <small>{catalogo[p].dica}</small>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <form className="nova-conta-corpo nova-conta-form" onSubmit={(e) => {
            e.preventDefault();
            if (!pronto) return;
            onCriar({ provedor: prov, apelido: apelido.trim(), tipo: info!.via === 'chave' ? 'api' : 'assinatura', chave: chave.trim() || undefined, modelo: (modelo === '__outro' ? outro.trim() : modelo) || undefined }, info!.via === 'login');
          }}>
            <div className="nova-conta-cab">
              <img src={PROVEDORES[prov].logo} alt="" />
              <div><b>{PROVEDORES[prov].nome}</b><small>{info?.dica}</small></div>
            </div>
            <label>Nome da conta<input autoFocus value={apelido} onChange={(e) => setApelido(e.target.value)} placeholder="Ex.: Claude do trabalho" /></label>
            {info?.via === 'chave' && (
              <label>Chave de API<input type="password" autoComplete="off" value={chave} onChange={(e) => setChave(e.target.value)} placeholder="Cole a chave aqui" />
                <small>Fica só neste PC, em ~/.pauta-bot. A tela mostra só os 4 últimos caracteres.</small>
              </label>
            )}
            <label>Modelo padrão
              <select value={modelo} onChange={(e) => setModelo(e.target.value)}>
                <option value="">Padrão do app</option>
                {(modelos[prov] ?? []).map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                <option value="__outro">Outro modelo (digitar)…</option>
              </select>
            </label>
            {modelo === '__outro' && <label>Nome exato do modelo<input value={outro} onChange={(e) => setOutro(e.target.value)} placeholder="Ex.: deepseek/deepseek-v4" /></label>}
            <div className="nova-conta-acoes">
              <button type="button" className="btn" onClick={onFechar}>Cancelar</button>
              <button type="submit" className="btn btn-forte" disabled={!pronto}>{info?.via === 'login' ? <><LogIn size={15} /> Adicionar e entrar</> : <><Plus size={15} /> Adicionar</>}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------------- Lista de provedores e contas (estilo OpenMausBot) ---------------- */

const ORDEM_CATALOGO: Provedor[] = ['claude', 'chatgpt', 'antigravity', 'gemini', 'claude-api', 'openai-api', 'gemini-api', 'grok', 'kimi', 'openrouter'];

export function ContasIA({ bots, busca = '' }: { bots: Bot[]; busca?: string }) {
  const { dados, erro, carregar, salvar, acao, reordenar } = useContasIA();
  const [nova, setNova] = useState(false);
  const [abertaId, setAbertaId] = useState<string | null>(null);
  const [configProv, setConfigProv] = useState<Provedor | null>(null);
  const [chaveInline, setChaveInline] = useState('');
  const [verificando, setVerificando] = useState(false);
  const [erroAcao, setErroAcao] = useState('');
  const [entrando, setEntrando] = useState<string | null>(null);
  const contas = [...(dados?.contas ?? [])].sort((a, b) => a.ordem - b.ordem);
  const q = busca.trim().toLowerCase();

  const mover = (c: ContaIA, d: -1 | 1) => {
    const idx = contas.findIndex((x) => x.id === c.id);
    const outroIdx = idx + d;
    if (idx < 0 || outroIdx < 0 || outroIdx >= contas.length) return;
    const novaLista = [...contas];
    [novaLista[idx], novaLista[outroIdx]] = [novaLista[outroIdx], novaLista[idx]];
    void reordenar(novaLista.map((x) => x.id));
  };

  const [resultadoTeste, setResultadoTeste] = useState('');
  const verificarNovamente = async (c?: ContaIA) => {
    const paga = !!c && PROVEDORES[c.provedor]?.via === 'chave';
    if (paga && !window.confirm(`Testar ${c!.apelido}? O Pauta enviará apenas um pedido curto de teste à API. Pode haver cobrança; o preço não foi informado.`)) return;
    setResultadoTeste('');
    setVerificando(true);
    setErroAcao('');
    try {
      const res = await fetch('/api/contas/verificar', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c ? { id: c.id, confirmarUso: paga } : {}),
      });
      const resposta = await res.json();
      if (!res.ok || resposta.erro) throw new Error();
      setResultadoTeste(resposta.iniciados ? 'Teste solicitado. Acompanhe o resultado na conta.' : 'Nenhum login local disponível para testar.');
      await carregar();
    } catch {
      setErroAcao('Não consegui verificar as conexões. Tente novamente.');
    } finally {
      setVerificando(false);
    }
  };

  const entrar = async (id: string) => {
    setEntrando(id);
    setErroAcao('');
    try {
      await acao('entrar', id);
    } catch (e) {
      setErroAcao(e instanceof Error ? e.message : 'Não consegui abrir o login. Tente novamente.');
    } finally {
      setEntrando(null);
    }
  };

  const configurarRapido = async (p: Provedor) => {
    const info = dados?.catalogo[p];
    if (!info) return;
    if (info.via === 'login') {
      setErroAcao('');
      setEntrando(p);
      try {
        const r = await fetch('/api/contas/conectar-rapido', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provedor: p }),
        });
        const d = await r.json();
        if (!r.ok || d.erro) throw new Error(d.erro || 'Não consegui abrir o login.');
      } catch (e) {
        setErroAcao(e instanceof Error ? e.message : 'Não consegui abrir o login.');
      } finally {
        await carregar();
        setEntrando(null);
      }
      return;
    }
    setConfigProv((atual) => (atual === p ? null : p));
    setChaveInline('');
  };

  const salvarChaveRapida = async (p: Provedor) => {
    if (!chaveInline.trim()) return;
    await salvar({
      provedor: p,
      apelido: PROVEDORES[p].nome,
      tipo: 'api',
      chave: chaveInline.trim(),
      bots: [],
    });
    setChaveInline('');
    setConfigProv(null);
  };

  const naoConfigurados = ORDEM_CATALOGO.filter((p) => {
    if (contas.some((c) => c.provedor === p)) return false;
    if (!q) return true;
    return `${PROVEDORES[p].nome} ${dados?.catalogo[p]?.dica ?? ''}`.toLowerCase().includes(q);
  });

  const contasFiltradas = contas.filter((c) => {
    if (!q) return true;
    return `${c.apelido} ${PROVEDORES[c.provedor]?.nome ?? ''} ${c.modelo ?? ''}`.toLowerCase().includes(q);
  });

  return (
    <div className="omb-sec">
      <div className="omb-sec-topo">
        <span>Provedores</span>
        <div className="omb-sec-acoes">
          <button type="button" className="omb-link-btn" disabled={verificando || contas.some((c) => c.verificandoModelo)} onClick={() => void verificarNovamente()}>
            <RefreshCw size={12} className={verificando ? 'girando' : ''} /> Testar logins locais
          </button>
          <button type="button" className="omb-pill-btn" onClick={() => setNova(true)}>
            <Plus size={13} /> Adicionar conta
          </button>
        </div>
      </div>

      {resultadoTeste && <p className="muted" role="status">{resultadoTeste}</p>}
      {(erroAcao || erro) && <p className="muted" role="alert">{erroAcao || erro}</p>}

      <div className="omb-card">
        {contasFiltradas.map((c) => {
          const idx = contas.findIndex((x) => x.id === c.id);
          const st = situacao(c);
          const lista = dados?.modelos[c.provedor] ?? [];
          const fora = c.modelo && !lista.some((m) => m.id === c.modelo);
          const aberta = abertaId === c.id;
          const pronta = c.ativa && c.logada && st.cls === 'st-conectada';
          return (
            <div key={c.id} className={`omb-row-wrap ${!c.ativa ? 'pausada' : ''}`}>
              <div className="omb-row">
                <i className="omb-icon-circle">
                  <img src={PROVEDORES[c.provedor]?.logo} alt="" />
                </i>
                <div className="omb-row-info">
                  <b>
                    {c.apelido}
                    <em className="omb-ordem-badge">#{idx + 1}</em>
                  </b>
                  <small>
                    <i className={`omb-dot ${pronta ? 'ok' : st.cls === 'st-limite' ? 'warn' : 'off'}`} />
                    {st.txt}
                    {' · '}
                    {c.modelo || c.modeloChat || 'Modelo padrão da conexão'}
                    {c.tipo === 'api' && c.chaveFinal ? ` · ${c.chaveFinal}` : ''}
                  </small>
                  {c.avisoConexao && <small role="status">{c.avisoConexao}</small>}
                </div>
                <div className="omb-row-right">
                  <button
                    type="button"
                    className="icone mini"
                    disabled={idx === 0}
                    onClick={() => mover(c, -1)}
                    aria-label={'Aumentar prioridade de ' + c.apelido}
                    title="Subir prioridade"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="icone mini"
                    disabled={idx === contas.length - 1}
                    onClick={() => mover(c, 1)}
                    aria-label={'Diminuir prioridade de ' + c.apelido}
                    title="Descer prioridade"
                  >
                    <ArrowDown size={13} />
                  </button>
                  {c.provedor === 'claude' && c.ativa && !c.logada && !aberta && (
                    <button type="button" className="omb-pill-btn" disabled={entrando !== null || c.aguardandoLogin} onClick={() => void entrar(c.id)}>
                      <LogIn size={13} /> Entrar
                    </button>
                  )}
                  <button
                    type="button"
                    className={`omb-pill-btn ${aberta ? 'on' : ''}`}
                    onClick={() => setAbertaId(aberta ? null : c.id)}
                  >
                    {aberta ? 'Fechar' : 'Gerenciar'}
                  </button>
                </div>
              </div>

              {aberta && (
                <div className="omb-row-drawer">
                  <EvidenciasConexao evidencias={c.evidencias} />
                  <button type="button" className="omb-link-btn" disabled={!c.logada || !c.ativa || verificando || c.verificandoModelo}
                    onClick={() => void verificarNovamente(c)}>Testar esta conta{PROVEDORES[c.provedor]?.via === 'chave' ? ' (pode cobrar)' : ' (consome uso do plano)'}</button>
                  <div className="omb-drawer-grid">
                    <label>
                      <span>Nome da conta</span>
                      <input
                        className="onb-input"
                        style={{ height: 36, fontSize: 13 }}
                        defaultValue={c.apelido}
                        onBlur={(e) => e.target.value !== c.apelido && salvar({ id: c.id, provedor: c.provedor, apelido: e.target.value || c.apelido })}
                      />
                    </label>
                    <label>
                      <span>Modelo principal</span>
                      <select
                        className="onb-select"
                        style={{ height: 36, fontSize: 13 }}
                        value={c.modelo ?? ''}
                        onChange={(e) => {
                          let v = e.target.value;
                          if (v === '__outro') v = prompt('Nome exato do modelo:', c.modelo ?? '')?.trim() ?? '';
                          void salvar({ id: c.id, provedor: c.provedor, apelido: c.apelido, modelo: v });
                        }}
                      >
                        <option value="">{c.provedor === 'claude' || c.provedor === 'claude-api' ? 'Claude Opus 5.5 (padrão)' : c.provedor === 'antigravity' ? 'Gemini 4 Hydrogen (padrão)' : 'Padrão do app'}</option>
                        {lista.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                        {fora && <option value={c.modelo}>{c.modelo}</option>}
                        <option value="__outro">Outro modelo…</option>
                      </select>
                    </label>
                    {(c.provedor === 'claude' || c.provedor === 'claude-api') && (
                      <label>
                        <span>Modelo rápido (opcional)</span>
                        <select
                          className="onb-select"
                          style={{ height: 36, fontSize: 13 }}
                          value={c.modeloChat ?? ''}
                          onChange={(e) => void salvar({ id: c.id, provedor: c.provedor, apelido: c.apelido, modeloChat: e.target.value })}
                        >
                          <option value="">Claude Sonnet 5.5 (padrão)</option>
                          <option value="claude-sonnet-5-5">Claude Sonnet 5.5</option>
                          <option value="claude-haiku-5-5">Claude Haiku 5.5</option>
                        </select>
                      </label>
                    )}
                    {c.provedor === 'antigravity' && (
                      <label>
                        <span>Modelo rápido (opcional)</span>
                        <select
                          className="onb-select"
                          style={{ height: 36, fontSize: 13 }}
                          value={c.modeloChat ?? ''}
                          onChange={(e) => void salvar({ id: c.id, provedor: c.provedor, apelido: c.apelido, modeloChat: e.target.value })}
                        >
                          <option value="">Gemini 4 Carbon (padrão)</option>
                          <option value="gemini-4-carbon">Gemini 4 Carbon</option>
                          <option value="gemini-4-neon">Gemini 4 Neon</option>
                          <option value="gemini-4-hydrogen">Gemini 4 Hydrogen</option>
                        </select>
                      </label>
                    )}
                  </div>

                  <div className="omb-drawer-rodape">
                    <div className="contas-bots" title="Quais bots podem usar esta conta">
                      {bots.map((b) => {
                        const on = !c.bots.length || c.bots.includes(b.id);
                        return (
                          <button key={b.id} type="button" className={on ? 'on' : ''} title={`${b.nome}: ${on ? 'usa' : 'não usa'} esta conta`} onClick={() => {
                            const todos = bots.map((x) => x.id);
                            const atual = c.bots.length ? c.bots : todos;
                            const n = on ? atual.filter((x) => x !== b.id) : [...atual, b.id];
                            void salvar({ id: c.id, provedor: c.provedor, apelido: c.apelido, bots: n.length === todos.length ? [] : n });
                          }}>
                            <MausAvatar bot={b.id} size={18} />
                          </button>
                        );
                      })}
                    </div>

                    <div className="omb-row-right">
                      {PROVEDORES[c.provedor]?.via === 'login' && (
                        <button type="button" className="btn btn-p" disabled={entrando !== null || c.aguardandoLogin} onClick={() => void entrar(c.id)}>
                          <LogIn size={13} /> {c.logada ? 'Trocar login' : 'Entrar'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-p"
                        onClick={() => void salvar({ id: c.id, provedor: c.provedor, apelido: c.apelido, ativa: !c.ativa })}
                      >
                        {c.ativa ? 'Pausar' : 'Ativar'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-p btn-perigo"
                        onClick={() => confirm(`Excluir a conta "${c.apelido}"?`) && acao('remover', c.id).catch(() => setErroAcao('Não consegui remover a conta.'))}
                      >
                        <Trash2 size={13} /> Remover
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {naoConfigurados.map((p) => {
          const info = dados?.catalogo[p];
          const aberto = configProv === p;
          return (
            <div key={p} className="omb-row-wrap">
              <div className="omb-row">
                <i className="omb-icon-circle">
                  <img src={PROVEDORES[p].logo} alt="" />
                </i>
                <div className="omb-row-info">
                  <b>{PROVEDORES[p].nome}</b>
                  <small>Não configurado · {info?.via === 'login' ? 'Use sua conta do PC' : 'Use uma chave de API'}</small>
                </div>
                <div className="omb-row-right">
                  <button type="button" className="omb-pill-btn" disabled={entrando !== null} onClick={() => void configurarRapido(p)}>
                    Configurar
                  </button>
                </div>
              </div>
              {aberto && (
                <form
                  className="omb-row-drawer"
                  onSubmit={(e) => { e.preventDefault(); void salvarChaveRapida(p); }}
                >
                  <div className="onb-linha">
                    <input
                      autoFocus
                      className="onb-input"
                      style={{ height: 36, fontSize: 13, flex: 1 }}
                      type="password"
                      placeholder={`Cole sua chave de API (${PROVEDORES[p].nome})`}
                      value={chaveInline}
                      onChange={(e) => setChaveInline(e.target.value)}
                    />
                    <button className="btn btn-forte" type="submit" disabled={!chaveInline.trim()}>Salvar</button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>

      <p className="muted contas-nota" style={{ marginTop: 8 }}>
        A primeira conta habilitada para o agente tem prioridade. Em caso de limite ou falha, o pedido para. Você pode reconectar a conta, aguardar ou autorizar uma API para um novo envio.
      </p>

      {nova && dados && (
        <NovaConta
          catalogo={dados.catalogo}
          modelos={dados.modelos}
          onFechar={() => setNova(false)}
          onCriar={async (c, abrirLogin) => {
            setNova(false);
            const id = await salvar({ ...c, bots: [] });
            if (abrirLogin && id) await entrar(id);
          }}
        />
      )}
    </div>
  );
}
