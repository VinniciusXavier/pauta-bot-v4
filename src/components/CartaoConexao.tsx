import { useEffect, useState } from 'react';
import { Check, ExternalLink, KeyRound, Plug } from 'lucide-react';

/**
 * Cartão de conexão que o agente faz aparecer dentro do chat (ferramenta `pedir_conexao`).
 * A chave vai direto do campo para o servidor local: nunca passa pelo modelo nem fica no histórico.
 */
export type ServicoConexao = 'magnific' | 'composio' | 'mcp' | 'ia';

const NOMES: Record<ServicoConexao, string> = {
  magnific: 'Magnific',
  composio: 'Composio',
  mcp: 'servidor MCP',
  ia: 'conta de IA por chave',
};

const PROVEDORES_IA: Array<{ id: string; nome: string }> = [
  { id: 'claude-api', nome: 'Claude (chave da API Anthropic)' },
  { id: 'openai-api', nome: 'OpenAI (chave da API)' },
  { id: 'gemini-api', nome: 'Gemini (chave da API Google)' },
  { id: 'openrouter', nome: 'OpenRouter' },
  { id: 'grok', nome: 'Grok (xAI)' },
  { id: 'kimi', nome: 'Kimi (Moonshot)' },
];

const postJson = async (url: string, corpo: unknown) => {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j?.erro) throw new Error(j?.erro || `O servidor respondeu ${r.status}`);
  return j;
};

const NOMES_APPS: Record<string, string> = {
  googledrive: 'Google Drive', googledocs: 'Google Docs', googlesheets: 'Google Sheets', gmail: 'Gmail',
  googlecalendar: 'Google Agenda', googleslides: 'Google Slides', notion: 'Notion', slack: 'Slack',
};

/** Composio pelo login de 1 clique (OAuth): entra na conta e, se o agente pediu, libera o app (Drive, Gmail...). */
function CartaoComposio(p: { motivo?: string; app?: string; onConectado: (resumo: string) => void; onManual: () => void }) {
  const [logado, setLogado] = useState<boolean | null>(null);
  const [abriuLogin, setAbriuLogin] = useState(false);
  const [abriuApp, setAbriuApp] = useState(false);
  const [feito, setFeito] = useState(false);
  const [erro, setErro] = useState('');
  const nomeApp = p.app ? NOMES_APPS[p.app] ?? p.app : '';

  const status = () => fetch('/api/composio/status').then((r) => r.json()).catch(() => null);
  useEffect(() => {
    void status().then((st) => setLogado(st?.conectado === true));
  }, []);

  const concluir = (resumo: string) => {
    setFeito(true);
    p.onConectado(resumo);
  };

  const conferirLogin = async () => {
    setErro('');
    const st = await status();
    if (st?.conectado !== true) {
      setErro('Ainda não vi o login. Termine na aba que abriu e clique de novo.');
      return;
    }
    setLogado(true);
    if (!p.app) concluir('Conectei o Composio. Pode seguir.');
  };

  const liberarApp = async () => {
    setErro('');
    try {
      const r = await postJson('/api/composio/conectar-app', { app: p.app });
      if (r?.precisaLoginComposio) {
        setLogado(false);
        return;
      }
      if (r?.conectado && !r?.redirectUrl) {
        concluir(`O ${nomeApp} já estava liberado no Composio. Pode seguir.`);
        return;
      }
      if (r?.redirectUrl) window.open(String(r.redirectUrl), '_blank', 'noopener');
      setAbriuApp(true);
    } catch (er) {
      setErro(er instanceof Error ? er.message : String(er));
    }
  };

  if (feito) {
    return (
      <div className="cartao-conexao feito" role="status">
        <Check size={15} /> {nomeApp || 'Composio'} conectado
      </div>
    );
  }

  return (
    <div className="cartao-conexao">
      <div className="cartao-conexao-topo">
        <Plug size={15} />
        <strong>{logado && nomeApp ? `Liberar ${nomeApp} no Composio` : 'Conectar Composio'}</strong>
      </div>
      {p.motivo && <p className="cartao-conexao-motivo">{p.motivo}</p>}
      <small className="cartao-conexao-nota">
        {logado
          ? `Abre a página do ${nomeApp} para você autorizar. Nada de senha ou chave passa pela conversa.`
          : 'Abre o login do Composio no navegador. Você entra com a sua conta e volta aqui. Nada de senha ou chave passa pela conversa.'}
      </small>
      {erro && <small className="cartao-conexao-erro">{erro}</small>}
      <div className="cartao-conexao-acoes">
        {logado === null && <span className="cartao-conexao-nota">Conferindo...</span>}
        {logado === false && (
          <>
            <a className="btn btn-forte" href="/api/composio/entrar" target="_blank" rel="noreferrer" onClick={() => setAbriuLogin(true)}>
              <ExternalLink size={13} /> Entrar no Composio
            </a>
            {abriuLogin && <button className="btn" type="button" onClick={() => void conferirLogin()}>Já entrei</button>}
            <button className="btn" type="button" onClick={p.onManual} title="Para quem já tem a URL do MCP do Composio">Colar URL</button>
          </>
        )}
        {logado && nomeApp && (
          <>
            <button className="btn btn-forte" type="button" onClick={() => void liberarApp()}>
              <ExternalLink size={13} /> Liberar {nomeApp}
            </button>
            {abriuApp && (
              <button className="btn" type="button" onClick={() => concluir(`Liberei o ${nomeApp} no Composio. Pode seguir.`)}>
                Já liberei
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function CartaoConexao(p: { servico: ServicoConexao; motivo?: string; app?: string; onConectado: (resumo: string) => void }) {
  const [manual, setManual] = useState(false);
  if (p.servico === 'composio' && !manual) {
    return <CartaoComposio motivo={p.motivo} app={p.app} onConectado={p.onConectado} onManual={() => setManual(true)} />;
  }
  return <CartaoChave {...p} />;
}

function CartaoChave(p: { servico: ServicoConexao; motivo?: string; onConectado: (resumo: string) => void }) {
  const [chave, setChave] = useState('');
  const [url, setUrl] = useState('');
  const [nome, setNome] = useState('');
  const [provedor, setProvedor] = useState(PROVEDORES_IA[0].id);
  const [estado, setEstado] = useState<'aberto' | 'salvando' | 'feito'>('aberto');
  const [erro, setErro] = useState('');
  const [abriuLogin, setAbriuLogin] = useState(false);
  const nomeServico = NOMES[p.servico] ?? p.servico;

  const concluir = (resumo: string) => {
    setEstado('feito');
    setChave('');
    p.onConectado(resumo);
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setEstado('salvando');
    try {
      if (p.servico === 'magnific') {
        if (!chave.trim()) throw new Error('Cole a chave da API do Magnific.');
        const st = await postJson('/api/magnific/chave', { chave: chave.trim() });
        if (!st?.api?.ok) throw new Error('A chave não foi aceita.');
        concluir('Conectei o Magnific pela chave da API. Pode seguir.');
      } else if (p.servico === 'composio' || p.servico === 'mcp') {
        const alvo = url.trim();
        if (!/^https?:\/\//i.test(alvo)) throw new Error('Cole a URL completa do servidor (começa com https://).');
        const headers: Record<string, string> = {};
        if (chave.trim()) headers['x-api-key'] = chave.trim();
        const nomeSrv = nome.trim() || (p.servico === 'composio' ? 'Composio' : 'MCP');
        const r = await postJson('/api/mcps', { servidor: { nome: nomeSrv, tipo: 'http', url: alvo, headers, ativo: true } });
        const salvo = (r.servidores ?? []).slice(-1)[0];
        if (!salvo?.id) throw new Error('Não consegui recuperar o MCP salvo para testar.');
        let qtd = '';
        {
          let t: any;
          try {
            t = await postJson('/api/mcps/testar', { id: salvo.id });
          } catch (er) {
            throw new Error(`Salvei, mas o servidor não respondeu: ${er instanceof Error ? er.message : er}. Confira a URL e a chave.`);
          }
          if (typeof t?.total === 'number') qtd = ` (${t.total} ferramentas)`;
        }
        concluir(`Conectei o ${nomeSrv}${qtd}. Pode seguir.`);
      } else {
        if (!chave.trim()) throw new Error('Cole a chave da API.');
        const prov = PROVEDORES_IA.find((x) => x.id === provedor);
        const r = await postJson('/api/contas', { conta: { provedor, apelido: prov?.nome.split(' (')[0] ?? provedor, tipo: 'api', chave: chave.trim() } });
        for (let i = 0; i < 24; i++) {
          const estado = await fetch('/api/contas').then((r) => r.json());
          const conta = estado.contas?.find((c: { id: string }) => c.id === r.id);
          if (conta?.verificada === true) {
            concluir(`Conectei a conta ${prov?.nome ?? provedor}. Pode seguir.`);
            return;
          }
          if (!conta?.verificandoModelo) throw new Error(conta?.avisoConexao || 'A conta não foi confirmada.');
          await new Promise((r) => setTimeout(r, 1_500));
        }
        throw new Error('O modelo ainda não respondeu ao teste. Confira em Conexões → IAs.');
      }
    } catch (er) {
      setEstado('aberto');
      setErro(er instanceof Error ? er.message : String(er));
    }
  };

  if (estado === 'feito') {
    return (
      <div className="cartao-conexao feito" role="status">
        <Check size={15} /> {nomeServico} conectado
      </div>
    );
  }

  return (
    <form className="cartao-conexao" onSubmit={enviar}>
      <div className="cartao-conexao-topo">
        <Plug size={15} />
        <strong>Conectar {nomeServico}</strong>
      </div>
      {p.motivo && <p className="cartao-conexao-motivo">{p.motivo}</p>}

      {p.servico === 'ia' && (
        <select value={provedor} onChange={(e) => setProvedor(e.target.value)} aria-label="Provedor">
          {PROVEDORES_IA.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
        </select>
      )}
      {(p.servico === 'composio' || p.servico === 'mcp') && (
        <>
          {p.servico === 'mcp' && <input placeholder="Nome (ex.: Figma)" value={nome} onChange={(e) => setNome(e.target.value)} />}
          <input
            placeholder={p.servico === 'composio' ? 'URL do MCP do Composio (https://...)' : 'URL do servidor MCP (https://...)'}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            autoFocus
          />
        </>
      )}
      <div className="cartao-conexao-linha">
        <KeyRound size={14} aria-hidden />
        <input
          type="password"
          autoComplete="off"
          placeholder={p.servico === 'magnific' ? 'Chave da API do Magnific' : p.servico === 'ia' ? 'Chave da API' : 'Chave x-api-key (se o servidor pedir)'}
          value={chave}
          onChange={(e) => setChave(e.target.value)}
          autoFocus={p.servico === 'magnific' || p.servico === 'ia'}
        />
      </div>
      <small className="cartao-conexao-nota">A chave fica só neste computador. Ela não vai para a conversa nem para a IA.</small>
      {erro && <small className="cartao-conexao-erro">{erro}</small>}

      <div className="cartao-conexao-acoes">
        <button className="btn btn-forte" type="submit" disabled={estado === 'salvando'}>
          {estado === 'salvando' ? 'Conectando...' : 'Conectar'}
        </button>
        {p.servico === 'magnific' && !abriuLogin && (
          <a
            className="btn"
            href="/api/magnific/entrar"
            target="_blank"
            rel="noreferrer"
            title="Entrar com a conta do Magnific em vez de colar a chave"
            onClick={() => setAbriuLogin(true)}
          >
            <ExternalLink size={13} /> Entrar com login
          </a>
        )}
        {p.servico === 'magnific' && abriuLogin && (
          <button
            className="btn"
            type="button"
            onClick={async () => {
              setErro('');
              const st = await fetch('/api/magnific/status').then((r) => r.json()).catch(() => null);
              if (st?.login?.ok) concluir('Entrei no Magnific pelo login. Pode seguir.');
              else setErro('Ainda não vi o login. Termine na aba que abriu e clique de novo.');
            }}
          >
            Já entrei
          </button>
        )}
      </div>
    </form>
  );
}
