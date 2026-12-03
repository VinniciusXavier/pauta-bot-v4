import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Check,
  ExternalLink,
  Layers,
  Pause,
  Play,
  ScanEye,
  Sparkles,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { MODO_BASE_LIMPO } from '../data/seed';
import { CartaoConexao } from './CartaoConexao';
import { IconePautaBot, LogoPautaBot } from './Configuracoes';
import { PROVEDORES } from './ContasIA';
import { MausAvatar } from './MausAvatar';

type ProvedorLocal = 'claude' | 'chatgpt' | 'antigravity' | 'gemini';
type AppRapido = 'composio' | 'drive' | 'ekyte' | 'magnific' | 'figma';
type EtapaOnb = 'conectar' | 'tour';
type CenaTour = 'agentes' | 'clientes' | 'analise' | 'criacao';

interface ChatLocalInfo {
  provedor: ProvedorLocal;
  nome: string;
  descricao: string;
  instalado: boolean;
  logadoNoPc: boolean;
  conectado: boolean;
  contaId?: string;
  aguardando?: boolean;
  aviso?: string;
}

interface Props {
  inicial?: { nome?: string; funcao?: string };
  onConcluir: (perfil: { nome: string; funcao: string; agencia?: string }) => void;
  onPular: () => void;
  onAbrirConexoes?: () => void;
}

const LOCAIS_FALLBACK: ChatLocalInfo[] = [
  { provedor: 'claude', nome: 'Claude', descricao: 'Assinatura Pro, Max ou Team', instalado: false, logadoNoPc: false, conectado: false },
  { provedor: 'chatgpt', nome: 'ChatGPT', descricao: 'Assinatura Plus ou Pro', instalado: false, logadoNoPc: false, conectado: false },
  { provedor: 'antigravity', nome: 'Antigravity', descricao: 'Conta Google · Gemini 4', instalado: false, logadoNoPc: false, conectado: false },
  { provedor: 'gemini', nome: 'Gemini', descricao: 'Conta Google · Gemini CLI', instalado: false, logadoNoPc: false, conectado: false },
];

const CENAS_TOUR: Array<{
  id: CenaTour;
  rotulo: string;
  titulo: string;
  resumo: string;
  dica: string;
}> = [
  {
    id: 'agentes',
    rotulo: '1. Agentes',
    titulo: 'Um time inteiro no mesmo chat, sem perder o fio',
    resumo: 'O Pauta coordena tudo no chat direto, ou você chama Estratégia, Design, Motion e Web na barra lateral mantendo uma única conversa contínua.',
    dica: 'Você não precisa repetir briefing: o histórico e os anexos acompanham cada etapa.',
  },
  {
    id: 'clientes',
    rotulo: '2. Clientes',
    titulo: 'Cada cliente tem seu próprio Cérebro e memória',
    resumo: 'Ao trocar de cliente no topo, o agente carrega automaticamente paleta, fontes, tom de voz, regras e aprendizados daquela marca.',
    dica: 'Use o modo "Sem cliente" para tarefas soltas, pesquisas rápidas e configurações gerais.',
  },
  {
    id: 'analise',
    rotulo: '3. Análise',
    titulo: 'Anexe criativos e transforme referências em modelo',
    resumo: 'Mande prints ou anúncios em alta resolução no chat. O agente lê tipografia, contraste e estrutura de copy — e se pedir "estuda esse criativo", vira modelo salvo.',
    dica: 'Os estudos aprovados ficam na aba Estudos e guiam as próximas criações da marca.',
  },
  {
    id: 'criacao',
    rotulo: '4. Criação',
    titulo: 'Da ideia à tela ao vivo e ao PSD em camadas',
    resumo: 'Peça um post, carrossel, vídeo ou LP. A prévia abre na aba Tela para você editar textos clicando direto nela, gerar fotos e exportar arte final no PhotoCraft.',
    dica: 'Aprovações, versões (v1, v2...) e entregas ficam organizadas sem sair do app.',
  },
];

const HERO_BOTS = ['coordenacao', 'estrategia', 'design', 'motion', 'web'] as const;

export function OnboardingInicial({ inicial, onConcluir, onPular, onAbrirConexoes }: Props) {
  const [etapa, setEtapa] = useState<EtapaOnb>('conectar');
  const [cena, setCena] = useState<CenaTour>('agentes');
  const [autoPlay, setAutoPlay] = useState(true);

  const [nome, setNome] = useState(inicial?.nome && inicial.nome !== 'Você' ? inicial.nome : '');
  const [locais, setLocais] = useState<ChatLocalInfo[]>(LOCAIS_FALLBACK);
  const [carregando, setCarregando] = useState(true);
  const [conectandoTudo, setConectandoTudo] = useState(false);
  const [conectandoProv, setConectandoProv] = useState<ProvedorLocal | null>(null);
  const [aguardandoProv, setAguardandoProv] = useState<ProvedorLocal | null>(null);
  const [aviso, setAviso] = useState('');

  // Status dos apps rápidos (Composio MCP, Google Drive, eKyte, Magnific, Figma Desktop)
  const [appsOk, setAppsOk] = useState<Record<AppRapido, boolean>>({
    composio: false,
    drive: false,
    ekyte: false,
    magnific: false,
    figma: false,
  });
  const [ekyteAberto, setEkyteAberto] = useState(false);
  const [aguardandoApp, setAguardandoApp] = useState<'composio' | 'drive' | 'magnific' | 'figma' | null>(null);
  const [conectandoDrive, setConectandoDrive] = useState(false);
  const [salvandoApp, setSalvandoApp] = useState(false);
  const [urlEkyte, setUrlEkyte] = useState('');
  // Quem não tem nenhum programa de IA no PC entra com uma chave de API (Claude, OpenAI, Gemini, OpenRouter...).
  const [chaveAberta, setChaveAberta] = useState(false);
  const [apiOk, setApiOk] = useState(false);
  const [verificandoContas, setVerificandoContas] = useState(false);

  const carregarContas = useCallback(async () => {
    try {
      const r = await fetch('/api/contas');
      if (!r.ok) throw new Error('O servidor local não respondeu.');
      const d = await r.json();
      if (Array.isArray(d?.contas)) {
        setApiOk(d.contas.some((c: { ativa?: boolean; verificada?: boolean; provedor: string }) =>
          c.ativa && c.verificada && PROVEDORES[c.provedor as keyof typeof PROVEDORES]?.via === 'chave'));
        setVerificandoContas(d.contas.some((c: { verificandoModelo?: boolean }) => c.verificandoModelo));
      }
      if (Array.isArray(d?.locais) && d.locais.length > 0) {
        setLocais(d.locais);
        if (aguardandoProv) {
          const alvo = (d.locais as ChatLocalInfo[]).find((item) => item.provedor === aguardandoProv);
          if (alvo?.conectado) {
            setAguardandoProv(null);
            setAviso(`${alvo.nome} conectado e pronto para conversar.`);
          } else if (alvo?.aviso && !alvo.aguardando) {
            setAguardandoProv(null);
            setAviso(alvo.aviso);
          }
        }
      }
    } catch {
      setLocais((atual) => atual.map((item) => ({ ...item, conectado: false })));
      setApiOk(false);
    } finally {
      setCarregando(false);
    }
  }, [aguardandoProv]);

  const carregarApps = useCallback(async () => {
    const [rComp, rOrg, rMag, rFig] = await Promise.all([
      fetch('/api/composio/status?apps=googledrive').then((r) => r.json()).catch(() => null),
      fetch('/api/organizadores/status').then((r) => r.json()).catch(() => null),
      fetch('/api/magnific/status').then((r) => r.json()).catch(() => null),
      fetch('/api/figma-desktop/status').then((r) => r.json()).catch(() => null),
    ]);

    const composioOk = rComp?.conectado === true;
    const driveOk = rComp?.apps?.googledrive === true;
    const ekyteOk = !!rOrg?.ekyte?.conectado;
    const magnificOk = !!(rMag?.login?.ok || rMag?.mcp?.ok || rMag?.api?.ok || rMag?.navegador?.ok);
    const figmaOk = !!rFig?.connected;

    setAppsOk((prev) => ({ ...prev, composio: composioOk, drive: driveOk, ekyte: ekyteOk, magnific: magnificOk, figma: figmaOk }));

    if (aguardandoApp === 'composio' && composioOk) {
      setAguardandoApp(null);
      setAviso('Composio MCP conectado! Agora você já pode clicar em Google Drive para autorizar suas pastas.');
    }
    if (aguardandoApp === 'drive' && driveOk) {
      setAguardandoApp(null);
      setAviso('Acesso ao Google Drive confirmado no Composio.');
    }
    if (aguardandoApp === 'magnific' && magnificOk) {
      setAguardandoApp(null);
      setAviso('Magnific AI conectado e pronto.');
    }
    if (aguardandoApp === 'figma' && figmaOk) {
      setAguardandoApp(null);
      setAviso('Figma Desktop conectado.');
    }
  }, [aguardandoApp]);

  useEffect(() => {
    void carregarContas();
    void carregarApps();
  }, [carregarContas, carregarApps]);

  useEffect(() => {
    if (!aguardandoProv && !aguardandoApp && !verificandoContas) return;
    const timer = setInterval(() => {
      if (aguardandoProv || verificandoContas) void carregarContas();
      if (aguardandoApp) void carregarApps();
    }, 2500);
    return () => clearInterval(timer);
  }, [aguardandoProv, aguardandoApp, verificandoContas, carregarContas, carregarApps]);

  useEffect(() => {
    if (etapa !== 'tour' || !autoPlay) return;
    const ordem: CenaTour[] = ['agentes', 'clientes', 'analise', 'criacao'];
    const timer = setInterval(() => {
      setCena((atual) => ordem[(ordem.indexOf(atual) + 1) % ordem.length]);
    }, 6200);
    return () => clearInterval(timer);
  }, [etapa, autoPlay]);

  const salvarPerfil = async () => {
    const p = {
      nome: nome.trim() || 'Você',
      funcao: inicial?.funcao ?? '',
    };
    localStorage.setItem('bd-perfil', JSON.stringify(p));
    await fetch('/api/runtime/perfil', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ perfil: p }),
    }).catch(() => {});
    return p;
  };

  const finalizar = async () => {
    const p = await salvarPerfil();
    localStorage.setItem('pauta-bot:onboarded', '1');
    onConcluir(p);
  };

  const pularTudo = () => {
    localStorage.setItem('pauta-bot:onboarded', '1');
    onPular();
  };

  const conectarTudo = async (entrarDepois: boolean) => {
    setConectandoTudo(true);
    setAviso('');
    try {
      const r = await fetch('/api/contas/conectar-rapido', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ todos: true }),
      });
      const d = await r.json();
      if (!r.ok || d.erro) throw new Error();
      let encontrados: ChatLocalInfo[] = Array.isArray(d.locais) ? d.locais : [];
      setLocais(encontrados);
      if (entrarDepois) {
        for (let i = 0; i < 18 && encontrados.some((item) => item.aguardando); i++) {
          await new Promise((r) => setTimeout(r, 2_000));
          const status = await fetch('/api/contas').then((r) => r.json());
          encontrados = Array.isArray(status?.locais) ? status.locais : [];
          setLocais(encontrados);
        }
        const faltando = encontrados.filter((item) => (item.logadoNoPc || item.aguardando) && !item.conectado);
        if (faltando.length) {
          setAviso('A conexão ainda não foi confirmada para ' + faltando.map((item) => item.nome).join(', ') + '.');
          return;
        }
        if (!encontrados.some((item) => item.conectado) && !apiOk) {
          setAviso('Nenhuma conta respondeu ao teste. Escolha uma conta para conectar.');
          return;
        }
        await finalizar();
      } else {
        setEtapa('tour');
        setCena('agentes');
        setAutoPlay(true);
      }
    } catch {
      setAviso('Não consegui conectar agora. Tente clicar em um dos chats abaixo.');
    } finally {
      setConectandoTudo(false);
    }
  };

  const abrirTour = () => {
    void salvarPerfil();
    if (naoConectadosMasProntos.length > 0) {
      void conectarTudo(false);
      return;
    }
    setEtapa('tour');
    setCena('agentes');
    setAutoPlay(true);
  };

  const conectarChatLocal = async (item: ChatLocalInfo) => {
    if (item.conectado) return;
    setConectandoProv(item.provedor);
    setAviso('');
    try {
      const r = await fetch('/api/contas/conectar-rapido', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provedor: item.provedor }),
      });
      const d = await r.json();
      if (Array.isArray(d?.locais)) setLocais(d.locais);
      if (d?.erro) {
        setAviso(String(d.erro));
      } else if (d?.logada) {
        setAguardandoProv(null);
        setAviso(`${item.nome} conectado com a conta já salva neste PC.`);
      } else if (d?.abriuLogin || d?.aguardando) {
        setAguardandoProv(item.provedor);
        setAviso(
          d?.usouNpx
            ? `Abrindo terminal para entrar no ${item.nome} (na primeira vez pode levar alguns segundos para preparar o login).`
            : d?.abriuLogin
              ? `Conclua o login do ${item.nome} no navegador.`
              : `Testando a conexão do ${item.nome}…`,
        );
      } else if (d?.aviso) {
        setAviso(d.aviso);
      }
    } catch {
      setAviso(`Não consegui iniciar a conexão com ${item.nome}.`);
    } finally {
      setConectandoProv(null);
    }
  };

  const conectarComposioUmClique = () => {
    setEkyteAberto(false);
    setAguardandoApp('composio');
    window.open('/api/composio/entrar', '_blank', 'noopener');
    setAviso('Abri o login do Composio no navegador — assim que concluir, conectamos automaticamente.');
  };

  const conectarDriveUmClique = async () => {
    setEkyteAberto(false);
    setConectandoDrive(true);
    setAviso('');
    try {
      const res = await fetch('/api/composio/conectar-app', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ app: 'googledrive' }),
      }).then((x) => x.json());

      if (res?.precisaLoginComposio) {
        setAguardandoApp('composio');
        window.open('/api/composio/entrar', '_blank', 'noopener');
        setAviso('Primeiro autorize o Composio na aba que abriu — depois clique em Google Drive para liberar suas pastas.');
        return;
      }
      if (res?.conectado) {
        setAppsOk((prev) => ({ ...prev, drive: true }));
        setAviso('Google Drive já está conectado no seu Composio.');
        return;
      }
      if (res?.redirectUrl) {
        window.open(String(res.redirectUrl), '_blank', 'noopener');
        setAguardandoApp('drive');
        setAviso('Conclua a autorização do Google Drive no navegador. O Pauta verifica quando o acesso for confirmado.');
        return;
      }
      setAviso(res?.erro || 'Não consegui iniciar a conexão do Google Drive agora.');
    } catch {
      setAviso('Erro ao tentar conectar o Google Drive.');
    } finally {
      setConectandoDrive(false);
    }
  };

  const salvarEkyte = async (e: FormEvent) => {
    e.preventDefault();
    if (!urlEkyte.trim()) return;
    setSalvandoApp(true);
    setAviso('');
    try {
      const res = await fetch('/api/organizadores/conectar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'ekyte', url: urlEkyte.trim(), filtro: { modo: 'minhas' } }),
      }).then((x) => x.json());
      if (res?.erro) {
        setAviso(String(res.erro));
        return;
      }
      setUrlEkyte('');
      setEkyteAberto(false);
      await carregarApps();
      setAviso(res?.ekyte?.conectado ? 'Acesso às tarefas do eKyte confirmado.' : 'A conexão ao eKyte ainda não foi confirmada.');
    } catch {
      setAviso('Erro ao conectar no eKyte.');
    } finally {
      setSalvandoApp(false);
    }
  };

  const conectarMagnific = () => {
    setEkyteAberto(false);
    setAguardandoApp('magnific');
    window.open('/api/magnific/entrar', '_blank', 'noopener');
    setAviso('Abri o login do Magnific no seu navegador — assim que concluir, atualizamos aqui.');
  };

  const conectarFigma = async () => {
    setEkyteAberto(false);
    setAviso('');
    try {
      const res = await fetch('/api/figma-desktop/abrir', { method: 'POST' }).then((x) => x.json());
      if (res?.erro) {
        setAviso(`Não consegui abrir o Figma: ${res.erro}`);
        return;
      }
      setAguardandoApp('figma');
      setAviso('Abri o Figma Desktop. Rode Plugins → Development → PluginOS Bridge no arquivo que deseja editar.');
    } catch {
      setAviso('Erro ao tentar abrir o Figma Desktop.');
    }
  };

  const conectados = locais.filter((item) => item.conectado);
  const prontosNoPc = locais.filter((item) => item.logadoNoPc);
  const naoConectadosMasProntos = prontosNoPc.filter((item) => !item.conectado);

  const indiceCena = CENAS_TOUR.findIndex((c) => c.id === cena);
  const cenaInfo = CENAS_TOUR[indiceCena] ?? CENAS_TOUR[0];

  const irCena = (id: CenaTour) => {
    setCena(id);
    setAutoPlay(false);
  };

  const avancarCena = () => {
    if (indiceCena < CENAS_TOUR.length - 1) {
      setCena(CENAS_TOUR[indiceCena + 1].id);
      setAutoPlay(false);
    } else {
      void finalizar();
    }
  };

  const voltarCena = () => {
    if (indiceCena > 0) {
      setCena(CENAS_TOUR[indiceCena - 1].id);
      setAutoPlay(false);
    } else {
      setEtapa('conectar');
    }
  };

  return (
    <div className="modal" role="dialog" aria-label="Boas-vindas ao Pauta Bot">
      <div className="modal-caixa onb-caixa onb-rico" onClick={(e) => e.stopPropagation()}>
        <div className="onb-topo">
          <div className="onb-linha" style={{ flexWrap: 'wrap' }}>
            <LogoPautaBot size={26} />
            <div className="onb-etapas-pills" role="tablist" aria-label="Etapas iniciais">
              <button
                type="button"
                role="tab"
                aria-selected={etapa === 'conectar'}
                className={etapa === 'conectar' ? 'on' : ''}
                onClick={() => setEtapa('conectar')}
              >
                1. Conectar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={etapa === 'tour'}
                className={etapa === 'tour' ? 'on' : ''}
                onClick={() => setEtapa('tour')}
              >
                2. Como funciona
              </button>
            </div>
          </div>
          <button className="btn" onClick={pularTudo}><X size={14} /> Pular</button>
        </div>

        {etapa === 'conectar' ? (
          <>
            <div className="onb-hero">
              <div className="onb-hero-logo">
                <IconePautaBot size={40} />
              </div>
              <div className="onb-hero-txt">
                <h2 className="onb-tit">
                  {conectados.length > 0 || apiOk ? 'Chat disponível' : 'Conecte seu chat para começar'}
                </h2>
                <p className="onb-sub">
                  O Pauta Bot roda no seu computador. Conecte sua IA e os apps que usa. Cada conexão é verificada separadamente.
                </p>
              </div>
              <div className="onb-hero-bots" aria-hidden>
                {HERO_BOTS.map((b, i) => (
                  <span key={b} className="onb-hero-av" style={{ animationDelay: `${i * 70}ms` }}>
                    <MausAvatar bot={b} size={28} />
                  </span>
                ))}
              </div>
            </div>

            {prontosNoPc.length > 0 && (
              <div className="onb-banner-rapido">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b className="onb-banner-tit">
                    <Zap size={15} />{' '}
                    {naoConectadosMasProntos.length > 0
                      ? `Contas detectadas: ${prontosNoPc.map((x) => x.nome).join(', ')}`
                      : `Conectado com ${conectados.map((x) => x.nome).join(', ')}`}
                  </b>
                  <p className="onb-sub" style={{ fontSize: 12.5, marginTop: 2 }}>
                    {naoConectadosMasProntos.length > 0
                      ? 'O Pauta testa as contas detectadas antes de confirmar a conexão.'
                      : 'Seu chat já está ligado. Veja o tour rápido ou entre direto.'}
                  </p>
                </div>
                <button
                  className="btn btn-forte"
                  disabled={conectandoTudo}
                  onClick={() => void conectarTudo(true)}
                >
                  <Sparkles size={14} />
                  {conectandoTudo ? 'Conectando...' : 'Conectar tudo e entrar'}
                </button>
              </div>
            )}

            <div>
              <div className="onb-sec-cab">
                <b>Você tem estas opções de chat para conectar</b>
                <span>Usa a assinatura que você já tem. Sem nenhum programa no PC? Clique em Claude que o app instala e abre o login, ou use uma chave de API.</span>
              </div>
              <div className="onb-chats-grade">
                {locais.map((item) => {
                  const info = PROVEDORES[item.provedor];
                  const ocupada = conectandoProv === item.provedor;
                  const aguardando = aguardandoProv === item.provedor && !item.conectado;
                  const statusTxt = item.conectado
                    ? 'Conectado'
                    : ocupada
                      ? 'Abrindo...'
                      : aguardando
                        ? 'Verificando conexão…'
                        : item.logadoNoPc
                          ? 'Conta detectada'
                          : 'Conectar';
                  return (
                    <button
                      key={item.provedor}
                      type="button"
                      className={`onb-chat-card ${item.conectado ? 'ok' : ''} ${item.logadoNoPc && !item.conectado ? 'pronto' : ''}`}
                      disabled={item.conectado || ocupada}
                      onClick={() => void conectarChatLocal(item)}
                    >
                      <img src={info.logo} alt="" />
                      <div className="onb-chat-txt">
                        <b>{item.nome}</b>
                        <small>{item.descricao}</small>
                      </div>
                      <span className={`onb-chat-status ${item.conectado ? 'ok' : item.logadoNoPc ? 'pronto' : ''}`}>
                        {item.conectado && <Check size={12} />}
                        {statusTxt}
                      </span>
                    </button>
                  );
                })}
              </div>
              {apiOk ? (
                <p className="onb-sub" style={{ fontSize: 12.5, marginTop: 8 }}>
                  <Check size={12} /> Conta por chave de API conectada.
                </p>
              ) : !chaveAberta ? (
                <button type="button" className="onb-link-discreto" style={{ marginTop: 8 }} onClick={() => setChaveAberta(true)}>
                  Não uso nenhum desses: conectar com chave de API
                </button>
              ) : (
                <CartaoConexao
                  servico="ia"
                  motivo="Cole a chave do provedor que você usa. Ela fica só neste computador."
                  onConectado={() => {
                    setChaveAberta(false);
                    void carregarContas();
                  }}
                />
              )}
            </div>

            <div>
              <div className="onb-sec-cab">
                <b>Apps e conexões com 1 clique (opcional)</b>
                <span>Ligue Composio MCP, Google Drive, Magnific, Figma{MODO_BASE_LIMPO ? '' : ' ou eKyte'} agora ou depois em Conexões.</span>
              </div>
              <div className="onb-chats-grade">
                <button
                  type="button"
                  className={`onb-chat-card ${appsOk.composio ? 'ok' : ''}`}
                  disabled={appsOk.composio}
                  onClick={conectarComposioUmClique}
                >
                  <img src="/conexoes/dom-docs.google.com.png" alt="" />
                  <div className="onb-chat-txt">
                    <b>1. Composio MCP</b>
                    <small>Libera Drive, Docs, Sheets e Gmail</small>
                  </div>
                  <span className={`onb-chat-status ${appsOk.composio ? 'ok' : ''}`}>
                    {appsOk.composio && <Check size={12} />}
                    {appsOk.composio ? 'Conectado' : aguardandoApp === 'composio' ? 'Aguardando...' : 'Conectar'}
                  </span>
                </button>

                <button
                  type="button"
                  className={`onb-chat-card ${appsOk.drive ? 'ok' : ''}`}
                  disabled={conectandoDrive}
                  onClick={() => void conectarDriveUmClique()}
                >
                  <img src="/conexoes/dom-drive.google.com.png" alt="" />
                  <div className="onb-chat-txt">
                    <b>2. Google Drive</b>
                    <small>Pastas e arquivos dos clientes</small>
                  </div>
                  <span className={`onb-chat-status ${appsOk.drive ? 'ok' : ''}`}>
                    {appsOk.drive && <Check size={12} />}
                    {conectandoDrive ? 'Abrindo...' : appsOk.drive ? 'Conectado' : aguardandoApp === 'drive' ? 'Aguardando autorização' : 'Conectar'}
                  </span>
                </button>

                <button
                  type="button"
                  className={`onb-chat-card ${appsOk.magnific ? 'ok' : ''}`}
                  disabled={appsOk.magnific}
                  onClick={conectarMagnific}
                >
                  <img src="/conexoes/dom-magnific.ai.png" alt="" />
                  <div className="onb-chat-txt">
                    <b>Magnific AI</b>
                    <small>Geração de imagens e upscale</small>
                  </div>
                  <span className={`onb-chat-status ${appsOk.magnific ? 'ok' : ''}`}>
                    {appsOk.magnific && <Check size={12} />}
                    {appsOk.magnific ? 'Conectado' : aguardandoApp === 'magnific' ? 'Aguardando...' : 'Conectar'}
                  </span>
                </button>

                <button
                  type="button"
                  className={`onb-chat-card ${appsOk.figma ? 'ok' : ''}`}
                  disabled={appsOk.figma}
                  onClick={() => void conectarFigma()}
                >
                  <img src="/conexoes/dom-figma.com.png" alt="" />
                  <div className="onb-chat-txt">
                    <b>Figma Desktop</b>
                    <small>Editar artes no Figma aberto</small>
                  </div>
                  <span className={`onb-chat-status ${appsOk.figma ? 'ok' : ''}`}>
                    {appsOk.figma && <Check size={12} />}
                    {appsOk.figma ? 'Conectado' : aguardandoApp === 'figma' ? 'Aguardando...' : 'Conectar'}
                  </span>
                </button>

                {!MODO_BASE_LIMPO && <button
                  type="button"
                  className={`onb-chat-card ${appsOk.ekyte ? 'ok' : ''}`}
                  onClick={() => setEkyteAberto((v) => !v)}
                >
                  <img src="/conexoes/dom-ekyte.com.png" alt="" />
                  <div className="onb-chat-txt">
                    <b>eKyte</b>
                    <small>Puxar tarefas e prazos</small>
                  </div>
                  <span className={`onb-chat-status ${appsOk.ekyte ? 'ok' : ''}`}>
                    {appsOk.ekyte && <Check size={12} />}
                    {appsOk.ekyte ? 'Conectado' : 'Conectar'}
                  </span>
                </button>}
              </div>

              {ekyteAberto && !MODO_BASE_LIMPO && (
                <form className="onb-inline-form" onSubmit={(e) => void salvarEkyte(e)}>
                  <div className="onb-inline-cab">
                    <b>Conectar eKyte (Perfil → Integrações MCP → Copiar URL)</b>
                    <a className="onb-link-discreto" href="https://app.ekyte.com" target="_blank" rel="noreferrer">
                      <ExternalLink size={12} /> Abrir meu eKyte
                    </a>
                  </div>
                  <div className="onb-linha">
                    <input
                      className="onb-input"
                      placeholder="Cole a URL MCP do eKyte (https://api.ekyte.com/mcp?token=...)"
                      value={urlEkyte}
                      onChange={(e) => setUrlEkyte(e.target.value)}
                      style={{ flex: 1 }}
                    />
                    <button className="btn btn-forte" type="submit" disabled={salvandoApp || !urlEkyte.trim()}>
                      {salvandoApp ? 'Conectando...' : 'Conectar'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {(aviso || (!carregando && conectados.length === 0 && prontosNoPc.length === 0)) && (
              <div className="aviso" style={{ fontSize: 12.5 }}>
                {aviso || 'Clique em um dos chats acima para entrar com a sua assinatura no navegador. Assim que concluir o login, liberamos automaticamente.'}
              </div>
            )}

            <label className="onb-campo">
              <span>Como posso te chamar? (opcional)</span>
              <input
                className="onb-input"
                placeholder="Ex.: Ana"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    abrirTour();
                  }
                }}
              />
            </label>

            <div className="onb-rodape">
              {onAbrirConexoes ? (
                <button type="button" className="onb-link-discreto" onClick={onAbrirConexoes}>
                  <ExternalLink size={13} /> Ver todas as Conexões
                </button>
              ) : <span />}
              <div className="onb-linha">
                <button type="button" className="btn" onClick={() => void finalizar()}>
                  Entrar direto
                </button>
                <button type="button" className="btn btn-forte" disabled={conectandoTudo} onClick={abrirTour}>
                  Ver como funciona <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="onb-tour">
            <div className="onb-tour-tabs" role="tablist" aria-label="Cenas do tutorial">
              {CENAS_TOUR.map((item) => {
                const ativa = item.id === cena;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={ativa}
                    className={`onb-tour-tab ${ativa ? 'on' : ''}`}
                    onClick={() => irCena(item.id)}
                  >
                    <span>{item.rotulo}</span>
                    {ativa && autoPlay && <i key={cena} className="onb-tour-prog" />}
                  </button>
                );
              })}
              <button
                type="button"
                className="icone mini"
                onClick={() => setAutoPlay((v) => !v)}
                title={autoPlay ? 'Pausar apresentação automática' : 'Reproduzir apresentação automática'}
                aria-label={autoPlay ? 'Pausar' : 'Reproduzir'}
              >
                {autoPlay ? <Pause size={13} /> : <Play size={13} />}
              </button>
            </div>

            <div key={cena} className="onb-motion-stage" aria-live="polite">
              {cena === 'agentes' && (
                <div className="onb-scene onb-scene-agentes">
                  <div className="onb-sc-prompt">
                    <Sparkles size={13} />
                    <span>"Cria uma campanha completa para o lançamento de verão"</span>
                  </div>
                  <div className="onb-sc-hub">
                    <div className="onb-sc-pauta">
                      <span className="onb-sc-pulse" aria-hidden />
                      <MausAvatar bot="coordenacao" size={44} />
                      <b>Pauta</b>
                    </div>
                    <div className="onb-sc-spokes">
                      {[
                        { bot: 'estrategia' as const, nome: 'Estratégia', entrega: 'Copy & Ângulo' },
                        { bot: 'design' as const, nome: 'Design', entrega: 'Post 4:5 · PSD' },
                        { bot: 'motion' as const, nome: 'Motion', entrega: 'Reel 30s' },
                        { bot: 'web' as const, nome: 'Web', entrega: 'Landing Page' },
                      ].map((ag, idx) => (
                        <div key={ag.bot} className="onb-sc-agent-card" style={{ animationDelay: `${220 + idx * 90}ms` }}>
                          <MausAvatar bot={ag.bot} size={30} />
                          <div>
                            <b>{ag.nome}</b>
                            <small>{ag.entrega}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {cena === 'clientes' && (
                <div className="onb-scene onb-scene-clientes">
                  <div className="onb-sc-brand-bar">
                    <Users size={14} />
                    <span className="onb-sc-brand-pill ativa">Clínica Aura</span>
                    <span className="onb-sc-brand-pill">Estúdio Norte</span>
                    <span className="onb-sc-brand-pill">Sem cliente</span>
                  </div>
                  <div className="onb-sc-brain-wrap">
                    <div className="onb-sc-brain-core">
                      <Brain size={22} />
                      <b>Cérebro da Marca</b>
                    </div>
                    <div className="onb-sc-brain-nodes">
                      {[
                        { tit: 'Paleta & Fontes', desc: 'Cores e tipografia oficiais' },
                        { tit: 'Tom & Regras', desc: 'O que pode e o que evitar' },
                        { tit: 'Memória viva', desc: 'Histórico do que foi aprovado' },
                      ].map((no, idx) => (
                        <div key={no.tit} className="onb-sc-node" style={{ animationDelay: `${180 + idx * 90}ms` }}>
                          <b>{no.tit}</b>
                          <small>{no.desc}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {cena === 'analise' && (
                <div className="onb-scene onb-scene-analise">
                  <div className="onb-sc-ad-mock">
                    <div className="onb-sc-scan-beam" aria-hidden />
                    <div className="onb-sc-ad-tag">Anúncio anexado · 1568 px</div>
                    <div className="onb-sc-ad-title">Sua pele merece pausa</div>
                    <div className="onb-sc-ad-cta">Agendar sessão</div>
                  </div>
                  <div className="onb-sc-checks">
                    {[
                      { rot: 'Contraste 9.4:1', sub: 'Leitura nítida em mobile' },
                      { rot: 'Estrutura de Copy', sub: 'Gancho + benefício + CTA' },
                      { rot: 'Modelo salvo no Cérebro', sub: 'Pronto para virar referência' },
                    ].map((ck, idx) => (
                      <div key={ck.rot} className="onb-sc-check-pill" style={{ animationDelay: `${200 + idx * 120}ms` }}>
                        <ScanEye size={14} />
                        <div>
                          <b>{ck.rot}</b>
                          <small>{ck.sub}</small>
                        </div>
                        <Check size={14} className="ok" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {cena === 'criacao' && (
                <div className="onb-scene onb-scene-criacao">
                  <div className="onb-sc-canvas">
                    <div className="onb-sc-layer-bg" />
                    <div className="onb-sc-layer-type">
                      <span className="onb-sc-kicker">Campanha · 4:5</span>
                      <b>Ritual de bem-estar</b>
                      <span className="onb-sc-btn-fake">Quero agendar</span>
                    </div>
                  </div>
                  <div className="onb-sc-export-col">
                    <div className="onb-sc-export-pill" style={{ animationDelay: '180ms' }}>
                      <Layers size={14} />
                      <span>Tela ao vivo · texto editável</span>
                    </div>
                    <div className="onb-sc-export-pill" style={{ animationDelay: '300ms' }}>
                      <Sparkles size={14} />
                      <span>PhotoCraft PSD em camadas</span>
                    </div>
                    <div className="onb-sc-export-pill ok" style={{ animationDelay: '420ms' }}>
                      <Check size={14} />
                      <span>Aprovar v1 e entregar</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div key={`txt-${cena}`} className="onb-tour-texto">
              <h3>{cenaInfo.titulo}</h3>
              <p>{cenaInfo.resumo}</p>
              <small>{cenaInfo.dica}</small>
            </div>

            <div className="onb-rodape">
              <button type="button" className="btn" onClick={voltarCena}>
                <ArrowLeft size={14} /> {indiceCena === 0 ? 'Voltar para conexões' : 'Anterior'}
              </button>
              <button type="button" className="btn btn-forte" onClick={avancarCena}>
                {indiceCena === CENAS_TOUR.length - 1 ? (
                  <>
                    <Sparkles size={14} /> Começar a usar o Pauta Bot
                  </>
                ) : (
                  <>
                    Próxima cena <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
