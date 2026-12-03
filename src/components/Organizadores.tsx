import { KeyRound } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ORGANIZADORES, agenteDaTarefa, api as orgApi, priorizar, type TarefaOrg } from '../lib/organizadores';
import type { Bot, BotId } from '../types';
import { MausAvatar } from './MausAvatar';

export type OrgProps = {
  tarefas: TarefaOrg[];
  fonte?: string;
  carregando: boolean;
  recarregar: () => void;
  abrir: (t: TarefaOrg) => void;
  nomeMarca: (t: TarefaOrg) => string | undefined;
};

/** Organizadores de tarefas: Kite (eKyte) de ponta a ponta; os outros ficam "em breve". */
/** Domínio de cada organizador (logo em public/conexoes). */
const DOMINIO: Record<string, string> = { ekyte: 'ekyte.com', clickup: 'clickup.com', trello: 'trello.com', asana: 'asana.com', notion: 'notion.so', monday: 'monday.com', linear: 'linear.app' };

export function PainelOrganizadores({ org, nomeBot }: { org: OrgProps; nomeBot: (b: BotId) => Bot }) {
  const [st, setSt] = useState<any>(null);
  const [aberto, setAberto] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [modo, setModo] = useState<'minhas' | 'projeto'>('minhas');
  const [projeto, setProjeto] = useState('');
  const [aviso, setAviso] = useState('');
  const [ordem, setOrdem] = useState(false);
  useEffect(() => {
    const verificar = () => { void orgApi.status().then(setSt).catch(() => setSt({})); };
    verificar();
    window.addEventListener('focus', verificar);
    const timer = setInterval(() => { if (!document.hidden) verificar(); }, 60_000);
    return () => { window.removeEventListener('focus', verificar); clearInterval(timer); };
  }, []);
  const ek = st?.ekyte;
  const projetos = [...new Set(org.tarefas.map((t) => t.projeto).filter(Boolean))] as string[];

  const conectar = async (e: FormEvent) => {
    e.preventDefault();
    setAviso('Conectando…');
    const r = await orgApi.conectar({ id: 'ekyte', url: url || undefined, token: token || undefined, filtro: modo === 'projeto' ? { modo, projetoId: projeto } : { modo } });
    if (r.erro) return setAviso(r.erro);
    setSt(r);
    setToken('');
    setAviso(r.ekyte?.conectado ? 'Acesso confirmado. Puxando as tarefas…' : 'Cópia local disponível para consulta.');
    org.recarregar();
  };
  const lista = ordem ? priorizar(org.tarefas) : org.tarefas;

  return (
    <section>
      <h3>Organizadores de tarefas</h3>
      <div className="apps-card">
        {ORGANIZADORES.map((o) => {
          const ligado = o.id === 'ekyte' && ek?.conectado;
          return (
            <div key={o.id} className={`app-linha ${aberto === o.id ? 'aberta' : ''}`}>
              <button className="app-cab" onClick={() => o.pronto && setAberto(aberto === o.id ? null : o.id)} style={o.pronto ? undefined : { opacity: 0.6, cursor: 'default' }}>
                <i className="app-ic app-ic-logo"><img src={`/conexoes/dom-${DOMINIO[o.id]}.png`} alt="" /></i>
                <span className="app-txt">
                  <b>{o.nome}</b>
                  <small>{o.papel}</small>
                </span>
                <span className={`status ${ligado ? 's-aprovada' : 's-rascunho'}`}>{!o.pronto ? 'Em breve' : ligado ? 'Conectado' : 'Conectar'}</span>
              </button>
              {aberto === o.id && o.id === 'ekyte' && (
                <div className="app-corpo">
                  <div className="magnific">
                    <div className="mg-rota">
                      <b>
                        Rota: {ek?.rota === 'mcp' ? 'MCP do eKyte' : ek?.snapshot ? 'conector do Claude Code (só leitura)' : 'nenhuma'}{' '}
                        <em className={`custo ${ek?.conectado ? 'ok' : ''}`}>{ek?.conectado ? 'Verificada' : ek?.snapshot ? 'Cópia local' : 'Não conectada'}</em>
                      </b>
                      <small>
                        {ek?.usuario ? `Conta: ${ek.usuario}${ek.empresa ? ` · ${ek.empresa}` : ''}. ` : ''}
                        {ek?.sincronizado && ek?.rota !== 'mcp' ? `Última sincronização: ${String(ek.sincronizado).slice(0, 16).replace('T', ' ')}. Para atualizar, peça no Claude Code: "sincroniza o eKyte do Pauta Bot". ` : ''}
                        O app só lê as tarefas. Comentar ou mudar fase no eKyte só com o seu "aprovar".
                      </small>
                    </div>
                    <form className="mg-rota" onSubmit={conectar}>
                      <b>Puxar quais tarefas</b>
                      <div className="atalhos esq">
                        <button type="button" className={`chip ${modo === 'minhas' ? 'on' : ''}`} onClick={() => setModo('minhas')}>Minhas (sou o executor)</button>
                        <button type="button" className={`chip ${modo === 'projeto' ? 'on' : ''}`} onClick={() => setModo('projeto')}>De um projeto</button>
                      </div>
                      {modo === 'projeto' && (
                        <select value={projeto} onChange={(e) => setProjeto(e.target.value)}>
                          <option value="">Escolha o projeto</option>
                          {projetos.map((p) => <option key={p}>{p}</option>)}
                        </select>
                      )}
                      <small>MCP do eKyte com token (opcional: atualiza ao vivo e libera comentar). Fica só neste computador, em ~/.bot-design.</small>
                      <input placeholder={ek?.url ?? 'URL do MCP do eKyte (https://…)'} value={url} onChange={(e) => setUrl(e.target.value)} />
                      <input type="password" placeholder={ek?.token ? `Token salvo (${ek.token})` : 'Token do eKyte'} value={token} onChange={(e) => setToken(e.target.value)} />
                      <div className="mg-cmd">
                        <button className="btn btn-forte"><KeyRound size={14} /> {ek?.conectado ? 'Salvar' : 'Conectar'}</button>
                        {ek?.conectado && <button type="button" className="btn" onClick={() => org.recarregar()}>Puxar tarefas</button>}
                        {ek?.conectado && <button type="button" className="btn" onClick={async () => { setSt(await orgApi.desconectar('ekyte')); setAviso('Desconectado'); }}>Desconectar</button>}
                      </div>
                    </form>
                    {aviso && <p className="muted">{aviso}</p>}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {(ek?.conectado || ek?.snapshot) && (
        <>
          <h3 style={{ marginTop: 18 }}>
            Tarefas puxadas <em className="muted" style={{ fontStyle: 'normal', fontWeight: 500 }}>{org.carregando ? 'carregando…' : `${org.tarefas.length}${org.fonte ? ` · ${org.fonte}` : ''}`}</em>
          </h3>
          <div className="atalhos esq" style={{ marginBottom: 10 }}>
            <button className={`chip ${ordem ? 'on' : ''}`} onClick={() => setOrdem(!ordem)}>Coordenação: ordenar por prioridade e prazo</button>
          </div>
          <div className="apps-card">
            {lista.map((t) => {
              const b = nomeBot(agenteDaTarefa(t).bot);
              const m = org.nomeMarca(t);
              return (
                <div key={t.id} className="app-linha">
                  <div className="app-cab">
                    <MausAvatar bot={b.id} size={22} />
                    <span className="app-txt">
                      <b>{t.titulo}</b>
                      <small>{t.cliente}{m ? ` → marca ${m}` : ' (sem marca cadastrada)'} · {t.fase} · prazo {t.prazo}{t.comentarios.length ? ` · ${t.comentarios.length} coment.` : ''}</small>
                    </span>
                    <button className="btn" onClick={() => org.abrir(t)}>Abrir no {b.nome}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

/** Pop-up: "Fazer X da tarefa Y?". Aprovar abre o agente certo com o briefing carregado. */
export function PerguntaTarefa({ t, bot, acao, marca, onAprovar, onDepois, onIgnorar }: { t: TarefaOrg; bot: Bot; acao: string; marca?: string; onAprovar: () => void; onDepois: () => void; onIgnorar: () => void }) {
  return (
    <div className="modal" onClick={onDepois}>
      <div className="modal-caixa" style={{ maxWidth: 480, padding: 20, height: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <p className="muted" style={{ margin: 0 }}>Tarefa nova do Kite · {t.cliente}</p>
        <h3 style={{ margin: '6px 0 10px', display: 'flex', gap: 8, alignItems: 'center' }}>
          <MausAvatar bot={bot.id} size={26} /> Fazer {acao} da tarefa "{t.titulo}"?
        </h3>
        <p className="muted">
          {bot.nome} cuida dela{marca ? `, com a marca ${marca}` : ' (cliente sem marca cadastrada: uso a marca aberta)'}. Fase {t.fase}, prazo {t.prazo}. Eu abro a conversa com a descrição, {t.comentarios.length} comentário(s) e anexos. Nada é gerado nem escrito no Kite sem você pedir.
        </p>
        <div className="mg-cmd" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
          <button className="btn" onClick={onIgnorar}>Ignorar</button>
          <button className="btn" onClick={onDepois}>Depois</button>
          <button className="btn btn-forte" onClick={onAprovar}>Aprovar e abrir</button>
        </div>
      </div>
    </div>
  );
}
