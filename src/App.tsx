import { comLogo, finalizarModelo, salvarLogo } from './lib/logo';
import { SUFIXO_V4 } from './lib/edicao';
import { acompanharProducao, lerFigma, blocosGreatpages, esquecerJob, gerarFotoPost, gerarImagensLP, guardarJob, imagemDireto, jobsSalvos, mandarFigma, pedirDocumentoV4, pedirEspecialista, pedirMotion, pedirWeb, produzirVideo, type TipoDocV4 } from './lib/motores';
import { aplicarKit, enviarLote, importarMarca, importarSite, resumoKit, vetorizar } from './lib/marcaKit';
import { arquivoDeLink, imagemParaAgente, original } from './lib/arquivos';
import { ehRecusa, motivoRecusa } from './lib/recusa';
import { copysDoBriefing, documentosDaConversa, ehDocumento, lerDocumento, linksGoogle, querExecutarBriefing, resumoDoc } from './lib/documentos';
import { criativoParaPost, estudarArquivo, estudoDaAnalise, nomeFormato, pedirCriativo, produzirCriativoPSD, progressoCriativo, resumoDoEstudo, type ResultadoCriativo } from './lib/criativo';
import { X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { editarVersao } from './lib/revisaoPeca';
import { Chat, type Rascunho } from './components/Chat';
import { Central } from './components/Central';
import { Panel, type Aba } from './components/Panel';
import { Preview } from './components/Previews';
import { Sidebar, type Vista } from './components/Sidebar';
import { Conexoes, Equipe, Inbox } from './components/Views';
import { useIntegracoesVerificadas } from './lib/conexoes';
import { Cronograma } from './components/Cronograma';
import { Portal } from './components/Portal';
import { Rail } from './components/Rail';
import { Configuracoes, lerPerfil } from './components/Configuracoes';
import { OnboardingInicial } from './components/OnboardingInicial';
import { agenteDaTarefa, api as orgApi, briefingDaTarefa, marcaDaTarefa, type TarefaOrg } from './lib/organizadores';
import { MODO_BASE_LIMPO, SEED } from './data/seed';

/** Na edição limpa o padrão dos documentos não leva o nome da agência V4. */
const PADRAO_DOC = MODO_BASE_LIMPO ? 'padrão visual da agência' : 'padrão visual V4 Borges&Co.';
import { useEstilosBots } from './lib/coresBots';
import { aplicarEstudo, caminhoNoTexto, hora, leituraDoProjeto, responder, rotear, uid, type Resposta } from './lib/engine';
import { baseCompleta, gravarRegraNaSkill, useSkillsVivas } from './lib/skills';
import { estudoDoPedido, pedePostNovo } from './lib/referencias';
import { entenderPedido, type ClienteNovo } from './lib/intencao';
import { conversarComConta as conversarStream } from './lib/contaTurno';
import { guardarReuniao, REUNIAO } from './lib/cerebro';
import { tocar } from './lib/sons';
import type { Arquivo, BotId, ItemCrono, RetornoPortal, Conteudo, ConteudoPost, ConteudoVideo, Estado, Formato, Marca, Mensagem, Passo, Peca, Thread } from './types';

const STORAGE_KEY = 'bot-design:v7';

/** Dados de marca vêm do código (sempre atualizados); o que você criou no app (aprendizados, estudos, arquivos, marcas novas) é mantido. */
function juntarMarcas(salvas?: Marca[]): Marca[] {
  if (!Array.isArray(salvas)) return SEED.marcas;
  const porId = new Map(salvas.map((m) => [m.id, m]));
  const extras = <T extends { id: string }>(base: T[], meus?: T[]) => [...base, ...(meus ?? []).filter((x) => !base.some((b) => b.id === x.id))];
  const doCodigo = SEED.marcas.map((m) => {
    const s = porId.get(m.id);
    return s ? { ...m, logo: { ...m.logo, ...Object.fromEntries(Object.entries(s.logo ?? {}).filter(([, v]) => !!v)) }, aprendizados: s.aprendizados, estudos: extras(m.estudos, s.estudos), arquivos: extras(m.arquivos, s.arquivos) } : m;
  });
  const novas = salvas.filter((m) => !SEED.marcas.some((x) => x.id === m.id));
  return [...doCodigo, ...novas];
}

function mesclarEstado(e: Partial<Estado>): Estado {
  const integracoesOk = Array.isArray(e.integracoes) && e.integracoes.every((i) => Array.isArray(i.bots));
  return {
    ...SEED,
    ...e,
    bots: SEED.bots,
    marcas: juntarMarcas(e.marcas).filter((m) => !(e.marcasApagadas ?? []).includes(m.id)),
    base: e.base ? [...e.base, ...SEED.base.filter((x) => !e.base!.some((y) => y.id === x.id))] : SEED.base,
    integracoes: integracoesOk
      ? e.integracoes!.map((i) => {
          const novo = SEED.integracoes.find((x) => x.id === i.id);
          return { ...(novo ?? i), chave: i.chave, status: 'falta' };
        })
      : SEED.integracoes,
  } as Estado;
}

function carregar(): Estado {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (s) return mesclarEstado(JSON.parse(s) as Partial<Estado>);
  } catch {
    /* usa o exemplo */
  }
  return SEED;
}

function resumirParaStorage(e: Estado): Estado {
  // Evita estourar 5 MB do localStorage mantendo textos gigantes de PDFs só no estado do servidor.
  return {
    ...e,
    threads: e.threads.map((t) => ({
      ...t,
      mensagens: t.mensagens.map((m) =>
        m.anexos?.some((a) => (a.texto?.length ?? 0) > 4000)
          ? { ...m, anexos: m.anexos.map((a) => (a.texto && a.texto.length > 4000 ? { ...a, texto: a.texto.slice(0, 4000) } : a)) }
          : m,
      ),
    })),
  };
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Pasta ou arquivo colado no chat (ex.: C:\Clientes\Marca ou "G:\Drive\logo.ai"). */
function pastaNoTexto(texto: string): string | undefined {
  const m = texto.match(/"([A-Za-z]:[\\/][^"\n]+)"|'([A-Za-z]:[\\/][^'\n]+)'|([A-Za-z]:[\\/][^\n]*)/);
  const p = (m?.[1] ?? m?.[2] ?? m?.[3])?.trim().replace(/[.,;:!?)]+$/, '');
  return p || undefined;
}
const QUER_VETOR = /\bvetori|\bvetor\b|\bem vetor|\bsvg\b|image ?trace/i;
/**
 * Título da conversa: a frase do pedido (não o "bom dia"), sem verbo de comando no começo,
 * cortada em palavra inteira. "Bom dia! O que eu priorizo hoje? Monta o plano da semana" → "Plano da semana…".
 */
function tituloDaConversa(texto: string): string {
  const frases = texto.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).map((f) => f.trim()).filter(Boolean)
    .filter((f) => !/^(bom dia|boa tarde|boa noite|oi+|ol[aá]|fala|e a[ií])\b[^a-z]*$/i.test(f));
  const pedido = frases.find((f) => /^(cri[ae]|fa[zç]a?|mont[ae]|ger[ae]|quero|prepar[ae]|escrev[ae]|analis[ae]|atualiz[ae]|refa[zç])\b/i.test(f)) ?? frases[0] ?? texto;
  let t = pedido.replace(/^(bom dia|boa tarde|boa noite|oi|ol[aá]|fala)[,!.\s]+/i, '')
    .replace(/^(cri[ae]|fa[zç]a?|mont[ae]|ger[ae]|quero( que voc[eê])?|prepar[ae]|escrev[ae])\s+(um[a]?\s+|o\s+|a\s+|os\s+|as\s+)?/i, '')
    .replace(/[.!?]+$/, '').trim();
  if (t.length > 44) t = t.slice(0, 44).replace(/\s+\S*$/, '').replace(/(\s+(da|de|do|das|dos|pra|para|com|e|a|o|as|os|que|no|na|em|um|uma))+$/i, '') + '…';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Pedido de cadastrar cliente novo: vai para o coordenador (cadastrar_clientes), não para o estudo da marca aberta. */
const QUER_CLIENTE = /\b(cri[ae]r?|cadastr\w*|adicion\w*|nov[oa]s?)\b[^.\n]{0,25}\bclientes?\b|\bclientes? nov[oa]s?\b/i;
const QUER_KIT = /manual|brand ?kit|kit de marca|identidade( visual)?|guia de marca|brandbook|logo|logotipo|pasta da marca|arquivos da marca/i;
const QUER_ADAPTAR = /adapt|redimension|transform|passa (pr|para|em)|vers[aã]o|tamanho|formato|\b(pro|para|em|no) (o )?(story|stories|feed|quadrado|\d)/i;

function formatoDoTexto(t: string): { f: Formato; tam?: [number, number] } | undefined {
  const px = t.match(/(\d{3,4}) ?[x×] ?(\d{3,4})/);
  if (px) {
    const w = Number(px[1]);
    const h = Number(px[2]);
    const fixo = ({ '1080x1350': '4x5', '1080x1080': '1x1', '1080x1920': '9x16', '1920x1080': '16x9' } as Record<string, Formato>)[`${w}x${h}`];
    return fixo ? { f: fixo } : { f: 'custom', tam: [w, h] };
  }
  if (/stor(y|ies)|9 ?[:x×] ?16/i.test(t)) return { f: '9x16' };
  if (/1 ?[:x×] ?1|quadrad/i.test(t)) return { f: '1x1' };
  if (/16 ?[:x×] ?9/i.test(t)) return { f: '16x9' };
  if (/4 ?[:x×] ?5|feed/i.test(t)) return { f: '4x5' };
  return undefined;
}

export function App() {
  const [estado, setEstado] = useState<Estado>(carregar);
  const [vista, setVista] = useState<Vista>('chat');
  /** Link do cliente (#portal/<id>): abre só o portal, sem menus do time. */
  const [portalPublico, setPortalPublico] = useState(() => location.hash.match(/^#portal\/(.+)$/)?.[1] ?? null);
  useEffect(() => {
    const ler = () => setPortalPublico(location.hash.match(/^#portal\/(.+)$/)?.[1] ?? null);
    window.addEventListener('hashchange', ler);
    return () => window.removeEventListener('hashchange', ler);
  }, []);
  const [config, setConfig] = useState(false);
  const conexoes = useIntegracoesVerificadas(estado.integracoes, vista === 'conexoes' || vista === 'equipe' || config);
  const estadoComConexoes = { ...estado, integracoes: conexoes.integracoes };
  const [perfil, setPerfil] = useState(lerPerfil);
  const [aba, setAba] = useState<Aba>('tela');
  const [painelAberto, setPainelAberto] = useState(() => window.innerWidth > 900);
  const [estudoNoPedido, setEstudoNoPedido] = useState<{ escopo: string; id: string } | null>(null);
  const rascunhos = useRef(new Map<string, Rascunho>());
  const [trabalho, setTrabalho] = useState<{ bot: BotId; tid?: string; marcaId: string } | null>(null);
  const trabalhando = trabalho?.bot ?? null;
  const [passosVivos, setPassosVivos] = useState<string[]>([]);
  const [streamingMsg, setStreamingMsg] = useState<{ tid: string; botId: BotId; texto: string; passos: Passo[]; galerias?: Mensagem['galerias']; equipes?: Mensagem['equipes'] } | null>(null);
  const streamAbortRef = useRef<AbortController | null>(null);
  const [homeBot, setHomeBot] = useState<BotId>('design');
  const [equipeBot, setEquipeBot] = useState<BotId>('design');
  const [onboarding, setOnboarding] = useState(false);
  const [mostrarOnboarding, setMostrarOnboarding] = useState(() => !localStorage.getItem('pauta-bot:onboarded'));
  const [focoConexao, setFocoConexao] = useState<string | null>(null);
  const [sideMobile, setSideMobile] = useState(false);
  const [expandido, setExpandido] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const drag = useRef<{ x: number; w: number } | null>(null);
  const { skills, erro: erroSkills, recarregar: recarregarSkills } = useSkillsVivas();

  const estadoHidratado = useRef(false);
  useEffect(() => {
    fetch('/api/estado')
      .then((r) => r.json())
      .then((d) => {
        if (d?.estado && typeof d.estado === 'object') {
          setEstado((atual) => {
            const servidor = mesclarEstado(d.estado as Partial<Estado>);
            // Usa o estado do servidor se o local estiver vazio ou com menos histórico.
            if (!atual.threads.length && servidor.threads.length) return servidor;
            if (servidor.threads.length > atual.threads.length || servidor.pecas.length > atual.pecas.length) return servidor;
            return atual;
          });
        }
      })
      .catch(() => null)
      .finally(() => { estadoHidratado.current = true; });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-skin', estado.skin);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resumirParaStorage(estado)));
    } catch {
      /* cota cheia: persiste no servidor */
    }
    if (!estadoHidratado.current) return;
    const t = window.setTimeout(() => {
      void fetch('/api/estado', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado }),
      }).catch(() => null);
    }, 700);
    return () => window.clearTimeout(t);
  }, [estado]);

  useEffect(() => {
    const mover = (e: PointerEvent) => {
      if (!drag.current) return;
      const w = Math.min(820, Math.max(360, drag.current.w + (drag.current.x - e.clientX)));
      setEstado((s) => ({ ...s, painel: w }));
    };
    const soltar = () => {
      drag.current = null;
      document.body.classList.remove('arrastando');
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setExpandido(false);
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('keydown', esc);
    };
  }, []);

  /* ---------- Organizador de tarefas (Kite/eKyte): só leitura até o "aprovar" ---------- */
  const [tarefasOrg, setTarefasOrg] = useState<TarefaOrg[]>([]);
  const [fonteOrg, setFonteOrg] = useState<string>();
  const [carregandoOrg, setCarregandoOrg] = useState(false);
  const [vistasOrg, setVistasOrg] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('bot-design-tarefas-vistas') ?? '[]'); } catch { return []; } });
  const marcarVista = (id: string) => setVistasOrg((v) => { const n = [...new Set([...v, id])]; localStorage.setItem('bot-design-tarefas-vistas', JSON.stringify(n)); return n; });
  const puxarTarefas = async () => {
    setCarregandoOrg(true);
    const r = await orgApi.tarefas().catch(() => ({ erro: 'servidor local não respondeu' }) as { erro: string; tarefas?: undefined; fonte?: undefined });
    setCarregandoOrg(false);
    if (r.tarefas) { setTarefasOrg(r.tarefas); setFonteOrg(r.fonte); }
  };
  useEffect(() => {
    orgApi.status().then((s) => s?.ekyte?.conectado && puxarTarefas()).catch(() => null);
  }, []);
  const abrirTarefa = (t: TarefaOrg) => {
    const { bot: b, acao } = agenteDaTarefa(t);
    let m = marcaDaTarefa(t, estado.marcas);
    if (!m) {
      if (marca.id === 'livre') return avisar('Abra a marca correta antes de importar esta tarefa sem vínculo.');
      if (!window.confirm(`A tarefa #${t.id} indica “${t.cliente || 'cliente não identificado'}”. Importar briefing e anexos em “${marca.nome}”?`)) return;
      m = marca;
    }
    setOnboarding(false);
    const tid = uid('t');
    const briefing = briefingDaTarefa(t);
    const nome = estado.bots.find((x) => x.id === b)!.nome;
    const nova: Thread = {
      id: tid, marcaId: m.id, botId: b, titulo: t.titulo.slice(0, 42), atualizado: Date.now(),
      mensagens: [
        { id: uid('m'), autor: 'voce', hora: hora(), texto: briefing },
        msgBot(b, `${nome} aqui. Li a tarefa #${t.id} inteira (descrição, ${t.comentarios.length} comentário(s) e anexos) e vou cuidar d${acao.startsWith('a ') ? 'a' : 'o'} ${acao.replace(/^(o|a) /, '')} para ${m.nome}. Não gerei nada ainda nem escrevi no Kite. Diga como quer começar.`, { sugestoes: ['Resumir o que pedem', 'Começar', 'Pro Motion faz um vídeo disso'] }),
      ],
    };
    marcarVista(t.id);
    setHomeBot(b);
    setEstado((s) => ({ ...s, marcaId: m.id, threads: [nova, ...s.threads], threadId: tid }));
    setVista('chat');
  };

  const avisar = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(null), 2600);
  };

  const marca = useMemo(() => estado.marcas.find((m) => m.id === estado.marcaId) ?? estado.marcas[0], [estado.marcas, estado.marcaId]);
  /** Nomes escolhidos em Aparência valem no app inteiro. */
  const estilosBots = useEstilosBots();
  useEffect(() => {
    setEstado((s) => ({ ...s, bots: SEED.bots.map((b) => ({ ...b, nome: estilosBots[b.id]?.nome?.trim() || b.nome })) }));
  }, [estilosBots]);

  /** Cor de destaque do app: vermelho do Pauta Bot, ou a cor mais viva da paleta do cliente aberto. */
  useEffect(() => {
    const viva = (hex: string) => {
      const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
      if (Number.isNaN(n)) return -1;
      const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const luz = (max + min) / 510;
      return luz < 0.18 || luz > 0.85 ? -1 : (max - min) / 255;
    };
    const cor = [...marca.paleta].map((c) => c.hex).filter((h) => viva(h) > 0.35).sort((a, b) => viva(b) - viva(a))[0] ?? '#E5362B';
    const raiz = document.documentElement.style;
    raiz.setProperty('--roxo', cor);
    raiz.setProperty('--roxo-claro', `color-mix(in srgb, ${cor} 62%, #ffffff)`);
    raiz.setProperty('--color-accent', cor);
    raiz.setProperty('--color-focus', cor);
  }, [marca]);

  const thread = useMemo(() => estado.threads.find((t) => t.id === estado.threadId && t.marcaId === marca.id) ?? null, [estado.threads, estado.threadId, marca.id]);
  const bot = estado.bots.find((b) => b.id === (thread?.botId ?? homeBot))!;
  const escopoConversa = JSON.stringify([marca.id, thread?.id ?? null, onboarding]);
  const setTrabalhando = (b: BotId | null, tid = thread?.id, marcaId = marca.id) =>
    setTrabalho(b ? { bot: b, tid, marcaId } : null);
  const ocupadoFora = !!trabalho && (trabalho.marcaId !== marca.id || trabalho.tid !== thread?.id);
  const peca = useMemo(() => estado.pecas.find((p) => p.id === thread?.pecaId && p.marcaId === marca.id), [estado.pecas, thread?.pecaId, marca.id]);
  const esperando = estado.pecas.filter((p) => p.status === 'esperando');
  const base = useMemo(() => baseCompleta(estado, skills), [estado, skills]);
  const versao = peca?.versoes.some((v) => v.n === peca.versaoVista) ? peca.versaoVista! : peca?.ativa ?? 1;
  const pecaVisivel = peca && (versao === peca.ativa ? peca : { ...peca, ativa: versao });
  const postVisivel = peca?.versoes.find((v) => v.n === versao)?.conteudo;
  const escopoEstudo = thread?.id ?? marca.id;
  const estudoSelecionado = estudoNoPedido?.escopo === escopoEstudo ? marca.estudos.find((e) => e.id === estudoNoPedido.id) : undefined;
  const destinoReferencia = (alvo?: Peca) => alvo ? `${alvo.titulo} · v${alvo.ativa}${alvo.destino ? ' · ' + alvo.destino : ''}` : 'Post novo · PhotoCraft · PSD';

  /* ---------- helpers de estado ---------- */

  const mudarMarca = (id: string, fn: (m: Marca) => Marca) => setEstado((s) => ({ ...s, marcas: s.marcas.map((m) => (m.id === id ? fn(m) : m)) }));
  const mudarThread = (id: string, fn: (t: Thread) => Thread) => setEstado((s) => ({ ...s, threads: s.threads.map((t) => (t.id === id ? fn(t) : t)) }));
  const mudarPeca = (id: string, fn: (p: Peca) => Peca) => setEstado((s) => ({ ...s, pecas: s.pecas.map((p) => (p.id === id ? fn(p) : p)) }));
  const addMsg = (tid: string, m: Mensagem) => mudarThread(tid, (t) => ({ ...t, mensagens: [...t.mensagens, m], atualizado: Date.now() }));

  /** Voz e quadros da produção aparecem no card da peça enquanto o vídeo é feito. */
  const mostrarParcial = (pecaId: string, parc?: { voz?: string; quadro?: string }) => {
    if (!parc?.voz && !parc?.quadro) return;
    setEstado((s) => ({ ...s, pecas: s.pecas.map((p) => {
      if (p.id !== pecaId) return p;
      const n = p.ativa;
      return { ...p, status: 'rascunho', versoes: p.versoes.map((v) => (v.n === n && v.conteudo.tipo === 'video' && (v.conteudo.vozUrl !== parc.voz || v.conteudo.quadroUrl !== parc.quadro) ? { ...v, conteudo: { ...v.conteudo, vozUrl: parc.voz, quadroUrl: parc.quadro } } : v)) };
    }) }));
  };

  const msgBot = (b: BotId, texto: string, extra: Partial<Mensagem> = {}): Mensagem => ({ id: uid('m'), autor: 'bot', botId: b, texto, hora: hora(), ...extra });

  /** Pedido que não passa pelo motor local (painel ou chat): usa a conversa aberta ou cria uma. */
  const garantirThread = (texto: string, b: BotId, anexos?: Arquivo[]) => {
    const msg: Mensagem = { id: uid('m'), autor: 'voce', texto, hora: hora(), anexos: anexos?.length ? anexos : undefined };
    if (thread) {
      addMsg(thread.id, msg);
      return thread.id;
    }
    const tid = uid('t');
    const nova: Thread = { id: tid, marcaId: marca.id, botId: b, titulo: tituloDaConversa(texto), mensagens: [msg], atualizado: Date.now() };
    setEstado((s) => ({ ...s, threads: [nova, ...s.threads], threadId: tid }));
    return tid;
  };

  const comPassos = async <T,>(etapas: string[], pedido: Promise<T>, ms: number): Promise<T> => {
    let pronto = false;
    const conclusao = pedido.then(() => { pronto = true; }, () => { pronto = true; });
    for (let i = 0; i < etapas.length && !pronto; i++) {
      setPassosVivos(etapas.slice(0, i + 1));
      await Promise.race([conclusao, esperar(ms)]);
    }
    return pedido;
  };

  const fim = () => {
    setTrabalhando(null);
    setPassosVivos([]);
  };

  /** Logo + manual de marca: arquivos enviados ou pasta do PC → Brand Kit da marca aberta. */
  const rodarKit = async (tid: string, b: BotId, arquivos: File[], pasta?: string, nota?: string) => {
    const m0 = marca;
    setTrabalhando(b, tid);
    let alvo: { lote?: string; pasta?: string } = { pasta };
    if (!pasta) {
      setPassosVivos([`Recebendo ${arquivos.length} arquivo${arquivos.length > 1 ? 's' : ''}`]);
      const up = await enviarLote(arquivos);
      if (!up.lote) {
        addMsg(tid, msgBot(b, `Não consegui receber os arquivos (${up.erro}).`));
        return fim();
      }
      alvo = { lote: up.lote };
    }
    const res = await comPassos(
      ['Lendo os arquivos da marca', 'Lendo o manual: paleta, tipografia e usos do logo', 'Achando o logo e limpando o fundo', 'Versão para fundo escuro e para fundo claro', 'Conferindo cada logo', 'Montando o Brand Kit'],
      importarMarca(m0, alvo, nota),
      15000,
    );
    if (res.kit) {
      mudarMarca(m0.id, (m) => aplicarKit(m, res.kit!));
      addMsg(tid, msgBot(b, resumoKit(m0.nome, res.kit), { sugestoes: ['Ver o Brand Kit'] }));
      setAba('marca');
      setPainelAberto(true);
    } else addMsg(tid, msgBot(b, `Não consegui ler a marca: ${res.erro}`));
    fim();
  };

  /** Vetorização (VectorCraft, skill vectorcraft-ilustracao): imagem do chat, arquivo do PC ou desenho do zero. */
  const rodarVetor = async (tid: string, texto: string, arqs: Arquivo[], caminho?: string) => {
    setTrabalhando('design', tid);
    let alvo: { lote?: string; caminho?: string } = caminho ? { caminho } : {};
    const files = arqs.map((a) => original(a.id)).filter(Boolean) as File[];
    if (!caminho && files.length) {
      setPassosVivos(['Recebendo a imagem']);
      const up = await enviarLote(files.slice(0, 1));
      if (!up.lote) {
        addMsg(tid, msgBot('design', `Não consegui receber a imagem (${up.erro}).`));
        return fim();
      }
      alvo = { lote: up.lote };
    }
    const res = await comPassos(
      files.length || caminho
        ? ['Abrindo no VectorCraft', 'Image Trace com as cores certas', 'Limpando pontos e unindo formas', 'Conferindo com o original', 'Exportando SVG e PNG']
        : ['Abrindo o VectorCraft', 'Desenhando por camadas', 'Conferindo o preview', 'Exportando SVG e PNG'],
      vetorizar(marca, alvo, texto),
      15000,
    );
    const lista = (xs?: string[]) => (xs ?? []).filter(Boolean).map((x) => `• ${x}`).join('\n');
    if (res.svg || res.png) {
      const anexos: Arquivo[] = [
        { id: uid('f'), nome: 'vetor.svg', tipo: 'imagem', url: res.svg, previewUrl: res.svg ?? res.png },
        ...(res.png ? [{ id: uid('f'), nome: 'vetor.png', tipo: 'imagem' as const, url: res.png, previewUrl: res.png }] : []),
        ...(res.ai ? [{ id: uid('f'), nome: 'vetor.ai (editável)', tipo: 'outro' as const, url: res.ai }] : []),
      ];
      const txt = [
        `Vetor pronto${res.nota ? ` (nota ${res.nota}/10)` : ''}${res.cores?.length ? `, ${res.cores.length} cores` : ''}.`,
        res.notas?.length ? `O que fiz:\n${lista(res.notas)}` : '',
        res.pendencias?.length ? `Falta conferir:\n${lista(res.pendencias)}` : '',
        res.pasta ? `Pasta: ${res.pasta}` : '',
      ].filter(Boolean).join('\n\n');
      addMsg(tid, msgBot('design', txt, { anexos }));
    } else addMsg(tid, msgBot('design', `Não vetorizei: ${res.erro ?? 'o VectorCraft não devolveu arquivo'}.`));
    fim();
  };

  /** Mesmo criativo em outra proporção: o motor reorganiza e vira uma versão nova (a anterior fica). */
  const rodarAdaptar = async (tid: string, pecaX: Peca, c: ConteudoPost, f: Formato, tam?: [number, number]) => {
    const novo: ConteudoPost = { ...c, formato: f, tamanho: f === 'custom' ? tam : undefined };
    const de = nomeFormato(c);
    const para = nomeFormato(novo);
    setTrabalhando('design', tid);
    const pedido = `Adaptar o criativo de ${de} para ${para}`;
    const res = await comPassos(
      ['Lendo a peça', `Reorganizando para ${para}`, 'Hierarquia, respiro e zonas seguras', 'Conferindo contraste e regras'],
      pedirCriativo({ modo: 'refinar', pedido, adaptar: { de, para } }, novo, marca, estado.pecas, pecaX),
      6000,
    );
    const base: Resposta = { mensagem: msgBot('design', ''), versao: { conteudo: novo, nota: '' }, ia: { modo: 'refinar', pedido } };
    let r: Resposta;
    if (res.criativo) {
      r = await juntarCriativo(base, res, undefined, pecaX);
      if (r.versao) r = { ...r, versao: { ...r.versao, nota: `Adaptado para ${para}` }, mensagem: { ...r.mensagem, texto: r.mensagem.texto.replace('Criativo completo na tela', `Adaptado para ${para}`), sugestoes: ['Outro tamanho', 'Aprovar'] } };
    } else {
      r = { mensagem: msgBot('design', `O motor não respondeu (${res.erro}); troquei só o tamanho. Peça de novo para eu reorganizar.`, { versao: pecaX.versoes.length + 1 }), versao: { conteudo: novo, nota: `${para} (sem ajuste)` } };
    }
    aplicarResposta(tid, r, pecaX);
    fim();
  };

  const adaptarPeloPainel = (f: Formato, tam?: [number, number]) => {
    const c = peca?.versoes.find((v) => v.n === versao)?.conteudo;
    if (!peca || c?.tipo !== 'post' || trabalhando) return;
    const tid = garantirThread(`Adapta para ${nomeFormato({ ...c, formato: f, tamanho: tam })}`, 'design');
    void rodarAdaptar(tid, peca, c, f, tam);
  };

  /** Resultado da produção de vídeo (vale para a produção acompanhada agora e para a retomada ao reabrir o app). */
  const respostaProducao = (res: { resultado?: any; erro?: string; job?: string }, atualV: ConteudoVideo, n: number, r: Resposta): Resposta => {
    const k = res.resultado ?? {};
    return res.resultado
      ? {
          ...r,
          motor: undefined,
          versao: { conteudo: { ...atualV, videoUrl: `${k.videoUrl}?v=${Date.now()}`, capaUrl: k.capaUrl, producao: res.job }, nota: 'Vídeo produzido' },
          mensagem: {
            ...r.mensagem,
            texto: [
              `(v${n}) Vídeo pronto${k.duracao ? ` (${k.duracao})` : ''}. Está na tela.`,
              k.voz ? `Voz: ${k.voz}` : '',
              k.notas ? `Notas: ${Object.entries(k.notas).map(([a, b]) => `${a} ${b}`).join(' · ')}` : '',
              k.creditos ? `Créditos: ${k.creditos}` : '',
              k.pendencias?.length ? `Falta confirmar:\n${k.pendencias.map((p: string) => `• ${p}`).join('\n')}` : '',
            ].filter(Boolean).join('\n\n'),
            versao: n,
            sugestoes: ['Ajustar o vídeo', 'Aprovar'],
          },
        }
      : {
          ...r,
          motor: undefined,
          // Guarda o id da produção para retomar sem refazer voz e imagens.
          versao: res.job ? { conteudo: { ...atualV, producao: res.job }, nota: 'Produção parada' } : undefined,
          mensagem: { ...r.mensagem, texto: `A produção parou: ${res.erro}\n\nO que já foi feito (voz, imagens, som) fica guardado; "Continuar a produção" retoma dali.`, versao: res.job ? n : undefined, sugestoes: ['Continuar a produção'] },
        };
  };

  // Produção que estava rodando quando a página fechou ou o servidor caiu: volta a acompanhar sozinha.
  const retomou = useRef(false);
  useEffect(() => {
    if (retomou.current) return;
    retomou.current = true;
    const ativos: Set<string> = ((window as any).__producoesAtivas ??= new Set());
    for (const j of jobsSalvos()) {
      if (ativos.has(j.job)) continue;
      const p0 = estado.pecas.find((x) => x.id === j.pecaId);
      const v0 = p0?.versoes.find((v) => v.n === p0.ativa)?.conteudo;
      if (!p0 || v0?.tipo !== 'video' || !estado.threads.some((t) => t.id === j.threadId)) {
        esquecerJob(j.job);
        continue;
      }
      setTrabalhando('motion', j.threadId, p0.marcaId);
      void acompanharProducao(j.job, (linhas, min, parc) => { setPassosVivos([...linhas.slice(-8), `${min} min de produção (retomada)`]); mostrarParcial(p0.id, parc); }).then((res) => {
        esquecerJob(j.job);
        aplicarResposta(j.threadId, respostaProducao(res, v0, p0.versoes.length + 1, { mensagem: msgBot('motion', '') }), p0);
        fim();
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps


  const sairDoDossie = () => setAba((a) => a === 'campanha' ? 'tela' : a);

  const abrirThread = (id: string) => {
    sairDoDossie();
    const t = estado.threads.find((x) => x.id === id);
    setEstado((s) => ({ ...s, threadId: id, marcaId: t?.marcaId ?? s.marcaId }));
    setVista('chat');
    setOnboarding(false);
    setSideMobile(false);
  };

  const novaThread = (b?: BotId) => {
    sairDoDossie();
    if (b) setHomeBot(b);
    else if (thread) setHomeBot(thread.botId);
    setEstado((s) => ({ ...s, threadId: null }));
    setVista('chat');
    setOnboarding(false);
    setSideMobile(false);
  };

  /* ---------- conversa ---------- */

  const aplicarResposta = (tid: string, r: Resposta, pecaAtual?: Peca) => {
    setEstado((s) => {
      const m = { ...r.mensagem };
      let pecas = s.pecas;
      let threads = s.threads;
      const t = s.threads.find((x) => x.id === tid);
      if (!t) return s;
      if (r.versao && (r.novaPeca || !pecaAtual)) {
        const id = uid('p');
        pecas = [
          ...pecas,
          {
            id,
            marcaId: t.marcaId,
            threadId: tid,
            botId: t.botId,
            titulo: t.pecaId ? r.novaPeca?.titulo ?? t.titulo : t.titulo,
            destino: r.novaPeca?.destino ?? '',
            versoes: [{ n: 1, nota: r.versao.nota, hora: hora(), conteudo: r.versao.conteudo }],
            ativa: 1,
            status: 'rascunho',
          },
        ];
        threads = threads.map((x) => (x.id === tid ? { ...x, pecaId: id } : x));
        m.pecaId = id;
        m.versao = 1;
      } else if (r.versao && pecaAtual) {
        const atual = pecas.find((p) => p.id === pecaAtual.id);
        if (!atual) return s;
        const n = Math.max(atual.ativa, ...atual.versoes.map((v) => v.n)) + 1;
        pecas = pecas.map((p) => (p.id === atual.id ? { ...p, versoes: [...p.versoes, { n, nota: r.versao!.nota, hora: hora(), conteudo: r.versao!.conteudo }], ativa: n, versaoVista: undefined, status: 'esperando' } : p));
        m.pecaId = pecaAtual.id;
        m.versao = n;
      }
      if (r.aprovar && pecaAtual) pecas = pecas.map((p) => (p.id === pecaAtual.id ? { ...p, ativa: pecaAtual.ativa, status: 'aprovada' } : p));
      const usados = m.usouEstudos ?? [];
      const marcas = s.marcas.map((mc) => (mc.id === t.marcaId ? { ...mc, estudos: mc.estudos.map((e) => (usados.includes(e.id) ? { ...e, usos: e.usos + 1 } : e)) } : mc));
      threads = threads.map((x) => (x.id === tid ? { ...x, mensagens: [...x.mensagens, m], atualizado: Date.now() } : x));
      return { ...s, pecas, threads, marcas };
    });
    if (r.versao) {
      setAba('tela');
      if (window.innerWidth > 900) setPainelAberto(true);
    }
  };

  /** Barra da mensagem: retroceder corta depois dela; editar corta a partir dela e reenvia; bifurcar copia até ela numa conversa nova. */
  const acaoMsg = (acao: 'editar' | 'retroceder' | 'bifurcar', msgId: string, novo?: string) => {
    if (!thread) return;
    const i = thread.mensagens.findIndex((m) => m.id === msgId);
    if (i < 0) return;
    if (acao === 'bifurcar') {
      const id = uid('t');
      const nova: Thread = { ...thread, id, titulo: `${thread.titulo} (bifurcação)`, atualizado: Date.now(), mensagens: thread.mensagens.slice(0, i + 1) };
      setEstado((s) => ({ ...s, threads: [nova, ...s.threads], threadId: id }));
      return;
    }
    const cortadas = thread.mensagens.slice(0, acao === 'editar' ? i : i + 1);
    mudarThread(thread.id, (t) => ({ ...t, mensagens: cortadas }));
    if (acao === 'editar' && novo) setTimeout(() => void enviar(novo, thread.mensagens[i].anexos ?? [], undefined, cortadas), 0);
  };

  const resumoPecaAberta = (p?: Peca) => {
    if (!p) return null;
    const c = p.versoes.find((v) => v.n === p.ativa)?.conteudo;
    if (!c) return { titulo: p.titulo, versao: p.ativa, status: p.status };
    if (c.tipo === 'post') return { titulo: p.titulo, tipo: 'post', versao: p.ativa, status: p.status, formato: c.formato, layout: c.layout, tituloPost: c.titulo, sub: c.sub, cta: c.cta, temFoto: /url\(/.test(c.foto), temPSD: !!c.psdUrl };
    if (c.tipo === 'lp') return { titulo: p.titulo, tipo: 'lp', versao: p.ativa, status: p.status, ideia: c.ideia, temHtml: !!c.html, secoes: c.secoes.map((s) => `${s.tipo}: ${s.titulo}`).slice(0, 6) };
    if (c.tipo === 'video') return { titulo: p.titulo, tipo: 'video', versao: p.ativa, status: p.status, ideia: c.ideia, temVideo: !!c.videoUrl, cenas: c.cenas.length };
    return { titulo: p.titulo, tipo: 'plano', versao: p.ativa, status: p.status, resumo: c.resumo, itens: c.itens.map((x) => `${x.texto} (${x.bot})`).slice(0, 6) };
  };

  const montarContextoChat = (texto: string, bx: BotId, anexos: Arquivo[], documentos: Arquivo[], hist: Mensagem[]) => ({
    texto,
    bot: bx,
    marca: {
      id: marca.id,
      nome: marca.nome,
      segmento: marca.segmento,
      publico: marca.publico,
      tom: marca.tom,
      paleta: marca.paleta.slice(0, 6),
      fonteTitulo: marca.fonteTitulo,
      fonteCorpo: marca.fonteCorpo,
      regras: marca.regras.slice(0, 12),
      aprendizados: marca.aprendizados.filter((a) => a.ativo).map((a) => a.regra).slice(0, 10),
      temLogo: Boolean(marca.logo?.fundoEscuro || marca.logo?.fundoClaro),
    },
    peca: resumoPecaAberta(pecaVisivel),
    estudos: marca.estudos.map((e) => ({ id: e.id, titulo: e.titulo, tags: e.tags, adotar: e.adotar.slice(0, 3) })),
    documentos: documentos.map((d) => ({
      nome: d.nome,
      trecho: (d.texto ?? '').slice(0, 3500),
      copys: copysDoBriefing([d]).map((c) => ({ numero: c.numero, titulo: c.titulo, cta: c.cta })),
    })),
    anexos: anexos.map((a) => ({ nome: a.nome, tipo: a.tipo })),
    andamento: estado.pecas.filter((x) => x.marcaId === marca.id && x.status !== 'aprovada').map((x) => `${x.titulo} (v${x.ativa}, ${x.status})`).slice(0, 8),
    tarefas: tarefasOrg.filter((t) => marcaDaTarefa(t, estado.marcas)?.id === marca.id).slice(0, 5).map((t) => `${t.titulo} (${t.fase ?? '-'}, prazo ${t.prazo ?? '-'})`),
    historico: hist.slice(-14).map((m) => ({ autor: m.autor, bot: m.botId, texto: m.texto.slice(0, 900), pergunta: m.pergunta?.texto })),
  });

  /** Apaga o cliente, as conversas e as peças dele (pede confirmação). O modelo de criativo em skills fica guardado. */
  const apagarMarca = (id: string): boolean => {
    const m = estado.marcas.find((x) => x.id === id);
    if (!m || id === 'livre') return false;
    const nT = estado.threads.filter((t) => t.marcaId === id).length;
    const nP = estado.pecas.filter((p) => p.marcaId === id).length;
    if (!window.confirm(`Apagar o cliente "${m.nome}"${nT || nP ? `, ${nT} conversa${nT === 1 ? '' : 's'} e ${nP} peça${nP === 1 ? '' : 's'}` : ''}? Não dá para desfazer. (O modelo de criativo salvo em skills continua lá.)`)) return false;
    for (const k of rascunhos.current.keys()) if (JSON.parse(k)[0] === id) rascunhos.current.delete(k);
    setEstado((s) => {
      const threads = s.threads.filter((t) => t.marcaId !== id);
      const atual = s.marcaId === id;
      return {
        ...s,
        marcas: s.marcas.filter((x) => x.id !== id),
        threads,
        pecas: s.pecas.filter((p) => p.marcaId !== id),
        marcasApagadas: [...new Set([...(s.marcasApagadas ?? []), id])],
        marcaId: atual ? 'livre' : s.marcaId,
        threadId: atual ? null : s.threadId,
      };
    });
    avisar(`${m.nome} apagado`);
    return true;
  };

  const enviar = async (texto: string, anexos: Arquivo[], estudoId?: string, historicoBase?: Mensagem[]) => {
    if (trabalhando) return avisar('Ainda estou no pedido anterior. Assim que terminar, mande de novo.');
    tocar('enviar');
    // "apaga o cliente X" pelo chat: mesma confirmação do botão.
    const pedeApagar = texto.match(/^\s*(?:apag[aue]r?|exclu[ia]r?|remov[ae]r?|delet[ae]r?)\s+(?:o\s+|a\s+)?cliente\s+(.+?)\s*[.!]?\s*$/i);
    if (pedeApagar) {
      const alvo = pedeApagar[1].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const achado = estado.marcas.find((m) => m.id !== 'livre' && m.nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(alvo));
      // Sem cliente com esse nome, a frase segue normal (ex.: "remove o cliente da foto" é ajuste de peça).
      if (achado) { apagarMarca(achado.id); return; }
    }
    // Tela "Qual marca vamos cadastrar?": nome curto cria direto; frase ("quero criar o cliente X, faz isso, PSDs na pasta Y")
    // vai para o coordenador, que cadastra, lê a pasta e estuda.
    if (onboarding) {
      const frase = texto.trim().split(/\s+/).length > 6 || /\n|https?:|www\.|[a-z]:\\|pasta|drive|estud/i.test(texto.trim());
      if (!frase) return criarMarca(texto, anexos);
      setOnboarding(false);
    }
    if (texto === 'Abrir conexões') return setVista('conexoes');
    if (texto === 'Ver o Brand Kit') {
      setAba('marca');
      return setPainelAberto(true);
    }
    if (texto === 'Comparar com a anterior' && peca) {
      setAba('tela');
      setPainelAberto(true);
      return avisar('Use o botão Comparar no topo da tela');
    }

    const textoVisivel = texto;
    let estudo = estudoId ? marca.estudos.find((e) => e.id === estudoId) : !anexos.length && !caminhoNoTexto(texto) && !pastaNoTexto(texto) ? estudoDoPedido(texto, marca.estudos) : undefined;
    let alvoEstudo = estudo && postVisivel?.tipo === 'post' && !pedePostNovo(texto) ? pecaVisivel : undefined;
    if (estudoId) setEstudoNoPedido(null);

    // Marca a partir de arquivos (manual, logos, pasta do PC), vetorização e troca de proporção: motores próprios.
    if (!estudo) {
      const caminho = pastaNoTexto(texto);
      const arqs = anexos.filter((a) => a.tipo !== 'link' && a.tipo !== 'audio');
      const soLogoImagem = arqs.length > 0 && arqs.length <= 2 && arqs.every((a) => a.tipo === 'imagem') && !caminho && !/manual|brand ?kit|identidade|pasta|guia/i.test(texto);
      if (QUER_VETOR.test(texto) && (arqs.length || caminho || /desenh|ilustr|ícone|icone|logo|mascote|sticker/i.test(texto))) {
        const tid = garantirThread(texto, 'design', anexos);
        return rodarVetor(tid, texto, arqs, caminho);
      }
      // Pasta colada + "estuda": lê cada criativo (PSD primeiro) camada por camada e guarda no repertório.
      if (caminho && !QUER_CLIENTE.test(texto) && !/\.[a-z0-9]{2,4}$/i.test(caminho) && /estud|aprend|anali|l[eê] os|olha/i.test(texto) && !QUER_VETOR.test(texto)) {
        const tid = garantirThread(texto, 'design', anexos);
        return rodarEstudoPasta(tid, caminho, texto);
      }
      if (marca.id !== 'livre' && QUER_KIT.test(texto) && (caminho || (arqs.length > 0 && !soLogoImagem))) {
        const b0 = thread?.botId ?? homeBot;
        const tid = garantirThread(texto, b0, anexos);
        return rodarKit(tid, b0, arqs.map((a) => original(a.id)).filter(Boolean) as File[], caminho, texto);
      }
      const cAberto = postVisivel;
      const alvo = formatoDoTexto(texto);
      if (peca && cAberto?.tipo === 'post' && alvo && QUER_ADAPTAR.test(texto)) {
        const tid = garantirThread(texto, 'design', anexos);
        return rodarAdaptar(tid, pecaVisivel!, cAberto, alvo.f, alvo.tam);
      }
    }

    const histAtual = historicoBase ?? thread?.mensagens ?? [];
    // Transcrição ou check-in colado direto no chat (texto longo).
    if (!anexos.length && texto.length > 600 && REUNIAO.test(texto.slice(0, 300)) && marca.id !== 'livre') {
      const bx = thread?.botId ?? homeBot;
      setTrabalhando(bx);
      setPassosVivos(['Salvando no cérebro da marca', 'Resumindo decisões e próximos passos']);
      const salvo = await guardarReuniao(marca, 'Mensagem do chat', texto, texto.slice(0, 200));
      const tid = garantirThread(texto.slice(0, 80), bx, anexos);
      const analise = await entenderPedido(montarContextoChat(`Acabei de salvar este check-in/reunião (${salvo}). Faça um resumo executivo curto com decisões, próximos passos e o que muda nas peças:\n${texto.slice(0, 2200)}`, bx, [], documentosDaConversa(histAtual), histAtual));
      addMsg(tid, msgBot(bx, analise?.resposta || `Guardei no cérebro de ${marca.nome}: ${salvo}.`, { sugestoes: analise?.sugestoes ?? ['Plano da semana', 'Criar criativo com isso'] }));
      fim();
      return;
    }
    // O briefing lido fica na conversa e entra no pedido atual quando há uma tarefa clara.
    let documentos = documentosDaConversa(histAtual);
    let passosDocs: Passo[] = [];
    // Recusa de criativo: sempre sai uma versão NOVA, do zero, corrigindo o motivo (nunca ajusta a recusada).
    // Vem antes da IA de intenção para o motivo ("fora do brand", "sem imagem") não virar ordem.
    if (!estudo && !anexos.length && peca && postVisivel?.tipo === 'post' && ehRecusa(texto)) {
      const motivo = motivoRecusa(texto, histAtual);
      return rodarRecusa(texto, textoVisivel, pecaVisivel!, postVisivel, motivo, documentos);
    }
    // "Arquivos enviados" (ou mensagem vazia) depois de "faça os criativos do briefing": vale o pedido anterior.
    const pedidoAnterior = histAtual.filter((m) => m.autor === 'voce').slice(-3).reverse().find((m) => querExecutarBriefing(m.texto))?.texto;
    const semOrdem = !texto.trim() || /^(arquivos? enviados?|segue|ta ai|tá aí|aqui|pronto|anexei|mandei)\.?$/i.test(texto.trim());
    // Só é "executar o briefing" se HÁ briefing (documento na conversa, anexo ou link do Google). Sem isso,
    // "monta o calendário de posts" pulava o cérebro e caía na regra fixa que pergunta o mote.
    const temBriefing = documentos.length > 0 || anexos.some((a) => a.tipo !== 'imagem' && a.tipo !== 'audio') || linksGoogle(texto).length > 0;
    const executarBriefing = temBriefing && (querExecutarBriefing(texto) || (semOrdem && !!pedidoAnterior));
    if (semOrdem && pedidoAnterior) texto = pedidoAnterior;
    // Documento já lido nesta conversa não é relido (o arquivo original some ao recarregar a página).
    const jaLido = (a: Arquivo) => !!a.texto || documentos.some((d) => d.nome === a.nome);
    const docs = [...anexos.filter((a) => ehDocumento(a) && !jaLido(a)), ...linksGoogle(texto).filter((u) => !anexos.some((a) => a.url === u)).map(arquivoDeLink)];
    if (docs.length) {
      const b0 = rotear(texto, thread?.botId ?? homeBot, pecaVisivel);
      setTrabalhando(b0);
      setPassosVivos(docs.map((d) => 'Lendo ' + d.nome));
      const lidos = await Promise.all(docs.map(lerDocumento));
      const ok = lidos.filter((d) => !d.erro);
      const novos: Arquivo[] = ok.map((d) => ({
        id: d.id, nome: d.nome, tipo: d.tipo === 'planilha' ? 'planilha' : d.tipo === 'pdf' ? 'pdf' : 'doc',
        texto: (d.texto ?? '').slice(0, 20_000), referencias: d.referencias, links: d.links,
      }));
      documentos = [...novos, ...documentos.filter((d) => !novos.some((n) => n.nome === d.nome))].slice(0, 4);
      passosDocs = lidos.map((d) => ({
        ferramenta: 'docs.ler',
        rotulo: d.erro ? `${d.nome} · ${d.erro}` : `${d.nome}${d.paginas ? ` · ${d.paginas} pág.` : ''}${d.referencias?.length ? ` · ${d.referencias.length} referências visuais` : ''}`,
      }));
      // Check-in, transcrição ou ata: vai para o cérebro do cliente com a data da reunião.
      if (REUNIAO.test(texto + ' ' + ok.map((d) => d.nome).join(' ')) && marca.id !== 'livre') {
        const salvos = await Promise.all(ok.map((d) => guardarReuniao(marca, d.nome, d.texto ?? '', texto)));
        const tid = garantirThread(texto, b0, anexos);
        const analise = await entenderPedido(montarContextoChat(`Li e salvei este check-in/ata (${salvos.join(', ')}). Resuma as decisões, próximos passos e o que muda nas peças.`, b0, [], documentos, histAtual));
        addMsg(tid, msgBot(b0, analise?.resposta || `Guardei no cérebro de ${marca.nome}:\n${salvos.map((x) => `• ${x}`).join('\n')}`, { passos: passosDocs, anexos: novos, sugestoes: analise?.sugestoes ?? ['Plano da semana', 'Criar criativo'] }));
        fim();
        return;
      }
      if (!executarBriefing || ok.length !== docs.length) {
        const tid = garantirThread(texto, b0, anexos);
        const copysCount = copysDoBriefing(novos).length;
        const resumo = lidos.map(resumoDoc).join('\n');
        const analise = ok.length
          ? await entenderPedido(montarContextoChat(`Li o documento "${ok.map((x) => x.nome).join(', ')}" (${copysCount} copys estruturadas detectadas). Faça uma leitura curta e objetiva do que o briefing pede e proponha o próximo passo.`, b0, [], documentos, histAtual))
          : null;
        addMsg(tid, msgBot(b0, analise?.resposta ? `${analise.resposta}\n\n${resumo}` : ok.length ? 'Briefing disponível nesta conversa.\n\n' + resumo : resumo, {
          passos: passosDocs,
          anexos: novos,
          sugestoes: ok.length ? (analise?.sugestoes ?? (copysCount > 1 ? ['Fazer Criativo 01', 'Fazer todos os criativos', 'Plano da semana'] : ['Fazer os criativos do briefing'])) : undefined,
        }));
        fim();
        return;
      }
      anexos = [...anexos.filter((a) => !novos.some((n) => n.id === a.id)), ...novos];
    }
    // Chat único (agente único): mensagens normais vão direto para o stream sem porteiro JSON nem telefone sem fio.
    void [rodarEspecialista, rodarDocumentoV4, rodarCadastroClientes];
    let forcarBriefing = false;
    let botSugerido: BotId | undefined;
    let moteSugerido: string | undefined;
    let acaoDecidida: string | undefined;
    let tidMostrado: string | undefined;
    // Imagem anexada vai para o agente (ele enxerga). Só desvia para o estudo de referência quando o pedido é estudar/salvar.
    const pedeEstudoImagem =
      anexos.some((a) => a.tipo === 'imagem') && /\b(estud\w*|aprend\w*|salv\w*\s+(?:como|de)\s+refer\w*|vira\s+modelo)\b/i.test(texto);
    if (!executarBriefing && !estudo && !/figma\.com\//.test(texto) && !pedeEstudoImagem) {
      const b0x = thread?.botId ?? homeBot;
      tidMostrado = garantirThread(textoVisivel, b0x, anexos);
      return rodarConversaLivre(tidMostrado, b0x, textoVisivel, histAtual, documentos, pecaVisivel, anexos);
    }
    const usarBriefing = (executarBriefing || forcarBriefing) && documentos.length > 0;

    let tid = tidMostrado ?? thread?.id;
    const b0 = thread?.botId ?? homeBot;
    const b = estudo || usarBriefing ? 'design' : botSugerido ?? rotear(texto, b0, pecaVisivel);
    const trocou = b !== b0;
    // Peça aberta é de outro bot: não ajusta, cria a da área nova.
    const pecaDoBot = estudo ? alvoEstudo : trocou ? undefined : pecaVisivel;
    if (trocou) setHomeBot(b);
    const msgVoce: Mensagem = {
      id: uid('m'), autor: 'voce', texto: textoVisivel, hora: hora(), anexos: anexos.length ? anexos : undefined,
      referencia: estudo ? { estudoId: estudo.id, destino: destinoReferencia(alvoEstudo) } : undefined,
    };
    if (!tid) {
      tid = uid('t');
      const titulo = textoVisivel.replace(/^(cria|faz|monta|quero)\s+/i, '').slice(0, 42);
      const nova: Thread = { id: tid, marcaId: marca.id, botId: b, titulo: titulo.charAt(0).toUpperCase() + titulo.slice(1), mensagens: [msgVoce], atualizado: Date.now() };
      setEstado((s) => ({ ...s, threads: [nova, ...s.threads], threadId: tid! }));
    } else {
      if (!tidMostrado) addMsg(tid, msgVoce);
      if (trocou) setEstado((s) => ({ ...s, threads: s.threads.map((x) => (x.id === tid ? { ...x, botId: b } : x)) }));
    }

    if (usarBriefing) {
      setTrabalhando('design', tid);
      try {
        const imagens = anexos.filter((a) => a.tipo === 'imagem' && a.previewUrl);
        const botDesign = estado.bots.find((x) => x.id === 'design')!;
        const copys = copysDoBriefing(documentos);
        const numero = texto.match(/\b(?:criativo|peça)\s*(?:n[º°.]\s*)?#?\s*(\d+)\b/i)?.[1];
        const multiplos = !numero && /\b(?:criativos|peças|todos)\b/i.test(texto);
        const escolhidas = numero ? copys.filter((c) => c.numero === Number(numero)) : multiplos ? copys : copys.slice(0, 1);
        if (numero && copys.length && !escolhidas.length) {
          addMsg(tid, msgBot('design', `O briefing traz os criativos ${copys.map((c) => c.numero).filter(Boolean).join(', ')}. Qual deles você quer montar?`));
          return;
        }
        const lote = escolhidas.length ? escolhidas : [undefined];
        const alvo = lote.length === 1 && !pedePostNovo(texto) && postVisivel?.tipo === 'post' ? pecaVisivel : undefined;
        const formato = formatoDoTexto(texto);
        const pulados: string[] = [];
        let pecasLocais = [...estado.pecas];
        for (const [i, copy] of lote.entries()) {
          const tituloI = copy?.numero ? `Criativo ${String(copy.numero).padStart(2, '0')}` : 'Criativo do briefing';
          // Mesmo criativo do mesmo briefing já existe: refina ele (nova versão), não cria outro igual.
          const norm = (x: string) => x.replace(/\*/g, '').toLowerCase().replace(/[^a-z0-9à-ú]+/g, ' ').trim();
          const mesmaCopy = (x: Peca) => !!copy && x.versoes.some((v) => v.conteudo.tipo === 'post' && norm(v.conteudo.titulo) === norm(copy.titulo));
          const existente = pecasLocais.find((x) => x.marcaId === marca.id && (x.titulo === tituloI || mesmaCopy(x)) && x.versoes.some((v) => v.conteudo.tipo === 'post'));
          // Recusou, voltou versão ou pediu de novo: refaz. Só pula o que está aprovado e ninguém pediu para mexer.
          const querRefazer = /refaz|refa[çc]a|de novo|dnv|recus|n[aã]o gostei|diferente|outra vers/i.test(texto);
          if (existente?.status === 'aprovada' && !pedePostNovo(texto) && !querRefazer) { pulados.push(`${tituloI} (já aprovado)`); continue; }
          const alvoI = alvo ?? (existente && !pedePostNovo(texto) ? existente : undefined);
          const atualI = alvoI?.versoes.find((v) => v.n === alvoI.ativa)?.conteudo;
          // O que já existe desta marca entra no pedido para a ideia e a foto não se repetirem.
          const feitos = pecasLocais.filter((x) => x.marcaId === marca.id && x.id !== alvoI?.id).flatMap((x) => { const v = x.versoes.find((y) => y.n === x.ativa)?.conteudo; return v?.tipo === 'post' ? [`${x.titulo}: "${v.titulo.replace(/\*/g, '')}"${v.fotoDesc ? ` · foto: ${v.fotoDesc.slice(0, 90)}` : ''}`] : []; }).slice(0, 8);
          const inicial = responder({ texto: 'Cria um post ' + texto, anexos: [], marca, bot: botDesign, integracoes: estado.integracoes, base, referencia: estudo });
          if (inicial.versao?.conteudo.tipo !== 'post') continue;
          const c = atualI?.tipo === 'post' ? atualI : inicial.versao.conteudo;
          const conteudo = { ...c, ...(formato ? { formato: formato.f, tamanho: formato.f === 'custom' ? formato.tam : undefined } : {}), ...(copy ? { titulo: copy.titulo, sub: copy.sub, cta: copy.cta, copyFixa: true, estiloTitulo: 'normal' as const } : {}) };
          const titulo = tituloI;
          const pedido = (copy?.numero ? `${texto}\nMonte somente o Criativo ${copy.numero} neste retorno.` : texto)
            + (feitos.length ? `\nJá existem estas peças da marca. Não repita ideia, composição nem foto delas:\n- ${feitos.join('\n- ')}` : '');
          // Refazer um criativo que já existe = versão nova do zero (motor vê a anterior só para não repetir).
          const ia = { modo: alvoI ? 'refinar' as const : 'novo' as const, pedido, estudoId: estudo?.id, recusa: alvoI && querRefazer ? motivoRecusa(texto, histAtual) : undefined };
          const refCount = documentos.reduce((n, d) => n + (d.referencias?.length ?? 0), imagens.length);
          const passos = [
            ...passosDocs,
            { ferramenta: 'briefing.ler', rotulo: `${titulo} · ${copy ? 'copy do briefing' : 'direção do briefing'}` },
            ...(marca.fontesPesquisa?.length ? [{ ferramenta: 'marca.fontes', rotulo: 'Fontes da marca · ' + marca.fontesPesquisa.map((f) => f.titulo).join(', ') }] : []),
            ...(refCount ? [{ ferramenta: 'briefing.referencias', rotulo: `${Math.min(4, refCount)} referências visuais enviadas ao motor` }] : []),
          ];
          const resposta: Resposta = { ...inicial, ia, novaPeca: alvoI ? undefined : { titulo, destino: 'PhotoCraft · PSD' }, versao: { conteudo, nota: titulo + ' · briefing' }, mensagem: { ...inicial.mensagem, passos, usouEstudos: estudo ? [estudo.id] : undefined } };
          const resultado = await comPassos([`Montando ${titulo} (${i + 1}/${lote.length})`, 'Conferindo marca, referências e copy do briefing'], pedirCriativo(ia, conteudo, marca, pecasLocais, alvoI, { documentos, copy, imagens }), 1600);
          const final = resultado.criativo
            ? await juntarCriativo(resposta, resultado, undefined, alvoI)
            : { ...resposta, mensagem: { ...resposta.mensagem, usouEstudos: undefined, texto: `Deixei ${titulo} como rascunho com ${copy ? 'a copy original' : 'o contexto'} do briefing. O motor ficou indisponível (${resultado.erro ?? 'sem resposta'}).` } };
          // "Imagem direto" ligado (ou pedido de imagem final): gera a foto junto, como no criativo comum.
          const cpI = final.versao?.conteudo;
          const comImagem = cpI?.tipo === 'post' && cpI.fotoDesc && (imagemDireto() || /imagem final|final direto|direto a imagem|j[aá] com a (imagem|foto)|gera a imagem/i.test(texto))
            ? await comFoto(final, cpI, alvoI, true) : final;
          aplicarResposta(tid, comImagem, alvoI);
          if (comImagem.versao) {
            if (alvoI) {
              pecasLocais = pecasLocais.map((x) => (x.id === alvoI.id ? { ...x, ativa: x.versoes.length + 1, versoes: [...x.versoes, { n: x.versoes.length + 1, nota: comImagem.versao!.nota, hora: hora(), conteudo: comImagem.versao!.conteudo }] } : x));
            } else {
              pecasLocais = [...pecasLocais, { id: uid('p'), marcaId: marca.id, threadId: tid!, botId: 'design', titulo, destino: 'PhotoCraft · PSD', ativa: 1, status: 'rascunho', versoes: [{ n: 1, nota: comImagem.versao.nota, hora: hora(), conteudo: comImagem.versao.conteudo }] }];
            }
          }
        }
        if (pulados.length) addMsg(tid, msgBot('design', `Não refiz ${pulados.join(', ')}. Para fazer outro, peça "criativo novo".`));
      } finally {
        fim();
      }
      return;
    }

    let r = responder({ texto, anexos, marca, bot: estado.bots.find((x) => x.id === b)!, peca: pecaDoBot, vindoDe: trocou ? b0 : undefined, pecas: estado.pecas, cronograma: estado.cronograma, integracoes: estado.integracoes, base, referencia: estudo || undefined });
    // Se a IA decidiu criar/planejar/especialista/produzir_psd, garante o fluxo certo mesmo quando o texto é livre.
    if (acaoDecidida === 'planejar' && b === 'coordenacao' && r.versao?.conteudo.tipo !== 'plano') {
      const itens = leituraDoProjeto(marca, { pecas: estado.pecas, crono: estado.cronograma ?? [] }).itens;
      r = { ...r, novaPeca: { titulo: moteSugerido ? `Plano da semana · ${moteSugerido}` : 'Plano da semana', destino: 'Checklist' }, versao: { conteudo: { tipo: 'plano', itens }, nota: 'Primeira versão' } };
    }
    if (r.motor?.tipo === 'produzir_psd') {
      if (pecaDoBot && postVisivel?.tipo === 'post') return rodarProduzirPSD(tid, pecaDoBot, postVisivel, textoVisivel);
      aplicarResposta(tid, { mensagem: msgBot('design', 'Abra um post na Tela primeiro para eu montar a arte final em PSD no PhotoCraft.') }, pecaDoBot);
      return;
    }
    setTrabalhando(b, tid);
    const passos = ['Lendo o pedido', ...(r.mensagem.passos ?? []).map((x) => x.rotulo)];
    if (r.logos?.length) {
      setPassosVivos(passos);
      const feitos: string[] = [];
      let m2 = marca;
      for (const id of r.logos) {
        const arq = original(id);
        if (!arq) continue;
        const res = await salvarLogo(arq, m2);
        if (res.url) {
          m2 = comLogo(m2, res.papel, res.url);
          feitos.push(`${arq.name} → fundo ${res.papel}${res.modelo ? ` (também no modelo ${res.modelo})` : ''}`);
        } else feitos.push(`${arq.name}: não salvei (${res.erro})`);
      }
      mudarMarca(marca.id, (m) => ({ ...m, logo: m2.logo }));
      aplicarResposta(tid, { mensagem: { ...r.mensagem, texto: feitos.length ? `Logos guardadas em ${marca.nome}; entram em todas as peças:\n${feitos.map((f) => `• ${f}`).join('\n')}` : 'Não achei o arquivo original da logo. Mande de novo pelo +.' } }, pecaDoBot);
      setTrabalhando(null);
      setPassosVivos([]);
      return;
    }
    if (r.finalizarModelo) {
      setPassosVivos(passos);
      const regras = marca.aprendizados.filter((a) => a.ativo && (a.bot === 'design' || a.bot === '*')).map((a) => a.regra);
      const res = await finalizarModelo(marca, regras);
      aplicarResposta(tid, {
        mensagem: {
          ...r.mensagem,
          texto: res.skill
            ? `Aprendido. Os estudos de ${marca.nome} viraram o modelo /${res.skill}: identidade, logo, receita, tipografia, oferta e ${regras.length} regra${regras.length === 1 ? '' : 's'} só desta marca. Vale aqui, no Claude Code e no Codex; para outro cliente, peça "no modelo ${marca.nome}".`
            : `Não consegui criar o modelo (${res.erro}).`,
        },
      }, pecaDoBot);
      setTrabalhando(null);
      setPassosVivos([]);
      return;
    }
    if (r.estudoIA) {
      const alvo = r.estudoIA;
      const etapas = [...passos, 'Extraindo camadas, textos, fontes e cores do arquivo', 'Lendo a peça como diretor de arte (Opus)', 'Composição, tipografia e paleta', 'Copy, oferta e fotografia', 'Receita para novas peças'];
      const pedido = estudarArquivo({ ...alvo, previewUrl: anexos.find((a) => a.id === alvo.anexoId)?.previewUrl }, marca, texto);
      let pronto = false;
      void pedido.finally(() => (pronto = true));
      for (let i = 0; i < etapas.length && !pronto; i++) {
        setPassosVivos(etapas.slice(0, i + 1));
        await esperar(i < passos.length ? 600 : 9000);
      }
      const res = await pedido;
      if (!res.estudo) {
        aplicarResposta(tid, { ...r, mensagem: { ...r.mensagem, texto: `Não consegui estudar o arquivo de verdade (${res.erro}). Abaixo uma leitura rápida só pelas cores.` } }, pecaDoBot);
        setTrabalhando(null);
        setPassosVivos([]);
        return;
      }
      const estudo = await estudoDaAnalise(res, alvo.nome, uid('es'));
      const msgId = uid('m');
      aplicarResposta(tid, {
        mensagem: {
          ...r.mensagem,
          id: msgId,
          texto: `${resumoDoEstudo(estudo)}${alvo.criar ? '\n\nGuardei no repertório e já vou criar o criativo a partir dele.' : '\n\nSe fizer sentido, guarde no repertório: eu passo a usar nas próximas peças.'}`,
          estudoProposto: estudo,
          estudoSalvo: alvo.criar || undefined,
        },
      }, pecaDoBot);
      if (!alvo.criar) {
        setTrabalhando(null);
        setPassosVivos([]);
        return;
      }
      // Guarda o estudo e cria o criativo com ele (mesmo motor do "criativo completo").
      const marca2: Marca = { ...marca, estudos: [estudo, ...marca.estudos] };
      mudarMarca(marca.id, (m) => ({ ...m, estudos: [estudo, ...m.estudos.filter((x) => x.id !== estudo.id)] }));
      const pedidoLimpo = texto.replace(caminhoNoTexto(texto) ?? '', '').replace(/["'@]/g, '').replace(/estud\w*|referência/gi, '').trim();
      const r2 = responder({ texto: `cria um post ${pedidoLimpo}`, anexos: [], marca: marca2, bot: estado.bots.find((x) => x.id === 'design')!, peca: undefined, pecas: estado.pecas, cronograma: estado.cronograma, integracoes: estado.integracoes, base });
      if (r2.ia && r2.versao?.conteudo.tipo === 'post') {
        const etapas2 = ['Ideia nova a partir do estudo', 'Copy com a oferta real', 'Layout com a tipografia e a paleta do cliente', 'Planejando a foto', 'Conferindo contraste e suas regras'];
        const p2 = pedirCriativo(r2.ia, r2.versao.conteudo, marca2, estado.pecas, undefined);
        let ok2 = false;
        void p2.finally(() => (ok2 = true));
        for (let i = 0; i < etapas2.length && !ok2; i++) {
          setPassosVivos(etapas2.slice(0, i + 1));
          await esperar(6000);
        }
        const final = await juntarCriativo({ ...r2, mensagem: { ...r2.mensagem, usouEstudos: [estudo.id] } }, await p2, undefined, undefined);
        aplicarResposta(tid, { ...final, novaPeca: final.novaPeca ?? { titulo: 'Post', destino: 'PhotoCraft · PSD' } }, undefined);
      }
      setTrabalhando(null);
      setPassosVivos([]);
      return;
    } else if (r.motor?.tipo === 'produzir') {
      const atualV = pecaDoBot?.versoes.find((v) => v.n === pecaDoBot.ativa)?.conteudo;
      if (atualV?.tipo === 'video') {
        setPassosVivos(['Começando a produção (voz, imagens, motion, som, render)']);
        const ajuste = atualV.videoUrl && atualV.producao ? r.motor.pedido : undefined;
        const continuar = ajuste || (/continu|retom/i.test(r.motor.pedido) && !atualV.videoUrl) ? atualV.producao : undefined;
        const res: any = await produzirVideo(marca, atualV, (linhas, min, parc) => { setPassosVivos([...linhas.slice(-8), `${min} min de produção`]); if (pecaDoBot) mostrarParcial(pecaDoBot.id, parc); }, continuar, ajuste, (job) => {
          ((window as any).__producoesAtivas ??= new Set()).add(job);
          if (pecaDoBot) guardarJob({ job, pecaId: pecaDoBot.id, threadId: tid!, marcaId: marca.id });
        });
        if (res.job) esquecerJob(res.job);
        const n = pecaDoBot ? pecaDoBot.versoes.length + 1 : 1;
        r = respostaProducao(res, atualV, n, r);
      }
    } else if (r.motor?.tipo === 'figmaLer') {
      setPassosVivos(['Lendo o Figma pelo conector oficial']);
      const res: any = await lerFigma(marca, r.motor.pedido, (linhas, min) => setPassosVivos([...linhas.slice(-8), `${min} min`]));
      const k = res.resultado ?? {};
      const lista = (xs?: string[]) => (xs ?? []).filter(Boolean).map((x) => `• ${x}`).join('\n');
      r = k.previaUrl
        ? {
            ...r,
            motor: undefined,
            versao: { conteudo: { tipo: 'lp', secoes: [], html: `${k.previaUrl}?v=${Date.now()}`, arquivo: k.pasta }, nota: res.destino === 'greatpages' ? 'Do Figma, em blocos do Greatpages' : 'Do Figma, em HTML' },
            mensagem: {
              ...r.mensagem,
              texto: [
                res.destino === 'greatpages'
                  ? `Figma convertido em ${k.secoes || k.arquivos?.length || ''} blocos do Greatpages. A prévia está na tela.`
                  : 'Figma convertido em HTML. A prévia está na tela.',
                k.arquivos?.length ? `Arquivos:\n${lista(k.arquivos)}` : '',
                k.notas?.length ? `O que fiz:\n${lista(k.notas)}` : '',
                k.pendencias?.length ? `Falta confirmar:\n${lista(k.pendencias)}` : '',
                `Pasta: ${k.pasta}${k.leiameUrl ? '\nO LEIA-ME tem a ordem dos blocos, os tamanhos e a posição do formulário.' : ''}`,
                'Nada foi publicado: colar no Greatpages é com você.',
              ].filter(Boolean).join('\n\n'),
              sugestoes: ['Aprovar'],
            },
          }
        : { ...r, motor: undefined, novaPeca: undefined, mensagem: { ...r.mensagem, texto: `Não converti o Figma: ${res.erro ?? k.erro ?? 'sem resposta'}` } };
    } else if (r.motor?.tipo === 'foto') {
      const atualP = pecaDoBot?.versoes.find((v) => v.n === pecaDoBot.ativa)?.conteudo;
      r = atualP?.tipo === 'post' ? await comFoto(r, atualP, pecaDoBot) : { mensagem: { ...r.mensagem, texto: 'Abra um post primeiro: a imagem entra na estrutura dele.' } };
    } else if (r.motor) {
      const mt = r.motor;
      const atual = pecaDoBot?.versoes.find((v) => v.n === pecaDoBot.ativa)?.conteudo;
      const etapas = mt.tipo === 'motion'
        ? [...passos, '3 ganchos de categorias diferentes', 'Auditoria do gancho (meta 80+)', 'Roteiro em cenas, voz BR, anti-IA', 'Efeito, curva e SFX por cena', 'Fechando o loop: fim emenda no começo']
        : mt.tipo === 'web'
          ? [...passos, 'Estrutura de conversão e dobras', 'Copy específica do segmento', 'Layout desktop 1920 e mobile 390', 'HTML compatível com o Greatpages', 'Conferindo suas regras']
          : mt.tipo === 'imagens'
            ? ['Gerando as imagens no Magnific', 'Colocando cada imagem na sua dobra']
          : mt.tipo === 'greatpages'
            ? ['Separando a LP em um HTML por dobra', 'Escrevendo o LEIA-ME']
            : ['Conferindo se o Figma está aberto (PluginOS)', 'Lendo o arquivo aberto', 'Criando e editando as camadas', 'Conferindo o resultado no Figma'];
      const pedido: Promise<any> = mt.tipo === 'motion'
        ? pedirMotion(marca, mt.pedido, mt.modo === 'refinar' && atual?.tipo === 'video' ? atual : undefined)
        : mt.tipo === 'web'
          ? pedirWeb(marca, mt.pedido, mt.modo === 'refinar' && atual?.tipo === 'lp' ? atual : undefined)
          : mt.tipo === 'figma' ? mandarFigma(marca, atual, mt.pedido)
          : atual?.tipo !== 'lp' ? Promise.resolve({ ok: false, motivo: 'não há LP aberta', erro: 'não há LP aberta' })
            : mt.tipo === 'greatpages' ? blocosGreatpages(atual) : gerarImagensLP(atual);
      let pronto = false;
      void pedido.finally(() => (pronto = true));
      for (let i = 0; i < etapas.length && !pronto; i++) {
        setPassosVivos(etapas.slice(0, i + 1));
        await esperar(i < passos.length ? 600 : mt.tipo === 'web' ? 20000 : 7000);
      }
      const res = await pedido;
      if (mt.tipo === 'imagens' && atual?.tipo === 'lp') {
        const ok = res.feitas?.length ?? 0;
        const n = pecaDoBot ? pecaDoBot.versoes.length + 1 : 1;
        r = {
          ...r,
          motor: undefined,
          versao: ok ? { conteudo: { ...atual, html: res.html, imagensGeradas: true }, nota: `Com ${ok} imagens` } : undefined,
          mensagem: {
            ...r.mensagem,
            texto: ok
              ? `(v${n}) ${ok} imagem${ok > 1 ? 'ns' : ''} na LP (${res.modelo}).${res.falhas?.length ? `\n\nNão saíram:\n${res.falhas.map((f: string) => `• ${f}`).join('\n')}` : ''}`
              : `Não gerei as imagens: ${res.erro ?? res.falhas?.join('; ')}`,
            versao: ok ? n : undefined,
            sugestoes: ['HTML pro Greatpages', 'Aprovar'],
          },
        };
      } else if (mt.tipo === 'greatpages') {
        r = {
          mensagem: {
            ...r.mensagem,
            texto: res.pasta
              ? `Blocos do Greatpages prontos: ${res.arquivos.length} arquivos, um por dobra, cada um com CSS e JS próprios para funcionar sozinho.\n\nPasta: ${res.pasta}\n${res.arquivos.map((a: string) => `• ${a}`).join('\n')}\n\nO LEIA-ME da pasta diz onde vai o formulário nativo, as fotos que faltam e o que conferir no preview antes de publicar.`
              : `Não separei os blocos: ${res.erro}`,
            sugestoes: ['Aprovar'],
          },
        };
      } else if (mt.tipo === 'figma') {
        const desconectado = /desconect|plugin/i.test(res.motivo ?? '');
        r = {
          mensagem: {
            ...r.mensagem,
            texto: res.ok
              ? `Feito no Figma${res.arquivo ? ` (${res.arquivo})` : ''}.${res.frames?.length ? `
Frames: ${res.frames.join(', ')}` : ''}${res.obs ? `

${res.obs}` : ''}`
              : `Não mexi no Figma: ${res.motivo ?? res.erro}${desconectado ? '\n\nEm Conexões → Figma desktop, clique em Conectar: eu abro o Figma e espero o plugin PluginOS Bridge.' : ''}`,
            sugestoes: res.ok ? ['Aprovar'] : desconectado ? ['Abrir conexões', 'Mandar para o Figma'] : ['Mandar para o Figma'],
          },
        };
      } else if (!res.conteudo) {
        const aviso = `Não consegui falar com o motor de ${mt.tipo === 'motion' ? 'Motion' : 'Web'} agora (${res.erro}).`;
        r = mt.modo === 'refinar'
          ? { mensagem: { ...r.mensagem, texto: `${aviso} A peça ficou como estava.` } }
          : { ...r, motor: undefined, mensagem: { ...r.mensagem, texto: `${aviso} Deixei um rascunho na tela.` } };
      } else {
        const n = mt.modo === 'refinar' && pecaDoBot ? pecaDoBot.versoes.length + 1 : 1;
        r = {
          ...r,
          motor: undefined,
          versao: { conteudo: res.conteudo, nota: mt.tipo === 'motion' ? 'Roteiro (IA)' : 'LP completa (IA)' },
          mensagem: {
            ...r.mensagem,
            texto: `${trocou ? `Assumi daqui: isso é com ${mt.tipo === 'motion' ? 'Motion' : 'Web'}. ` : ''}(v${n}) ${res.texto}`,
            versao: n,
            sugestoes: mt.tipo === 'motion' ? ['Aprovar roteiro e produzir', 'Outro gancho', 'Mais curto'] : res.conteudo.imagens?.length ? ['Gerar as imagens', 'HTML pro Greatpages', 'Mandar para o Figma'] : ['Mandar para o Figma', 'HTML pro Greatpages', 'Aprovar'],
          },
        };
      }
    } else if (r.versao?.conteudo.tipo === 'plano' && b === 'coordenacao') {
      // Plano pensado pela IA: tema, objetivo e formato de cada item, a partir do momento do projeto, cérebro e eKyte.
      const ld = leituraDoProjeto(marca, { pecas: estado.pecas, crono: estado.cronograma ?? [] });
      const rec = texto.match(/diferente desta[:.]?\s*(.*)$/i)?.[1]?.trim();
      const ant = pecaDoBot?.versoes.find((v) => v.n === pecaDoBot.ativa)?.conteudo;
      const pedido = fetch('/api/plano', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          marca: { id: marca.id, nome: marca.nome, segmento: marca.segmento, publico: marca.publico, tom: marca.tom, regras: marca.regras, aprendizados: marca.aprendizados.filter((a) => a.ativo).map((a) => a.regra) },
          pedido: moteSugerido ? `Mote: ${moteSugerido}. ${textoVisivel}` : texto,
          leitura: ld.frase,
          pecas: estado.pecas.filter((x) => x.marcaId === marca.id && x.botId !== 'coordenacao').map((x) => `${x.titulo} (${x.status})`),
          crono: (estado.cronograma ?? []).filter((c) => c.marcaId === marca.id).map((c) => `${c.titulo} · ${c.coluna}${c.data ? ` · ${c.data}` : ''}`),
          tarefas: tarefasOrg.filter((t) => marcaDaTarefa(t, estado.marcas)?.id === marca.id).map((t) => `${t.titulo} (${t.fase ?? '-'}, prazo ${t.prazo ?? '-'})`),
          documentos: documentos.map((d) => ({ nome: d.nome, texto: (d.texto ?? '').slice(0, 5000) })),
          historico: histAtual.slice(-6).map((m) => ({ autor: m.autor, texto: m.texto.slice(0, 300) })),
          recusa: /recusei/i.test(texto) ? rec || 'sem motivo' : undefined,
          anterior: ant?.tipo === 'plano' ? ant.itens.map((x) => x.texto) : undefined,
        }),
      }).then((x) => x.json()).catch((e) => ({ erro: String(e) }));
      const etapas = [...passos, 'Lendo o momento do projeto', 'Pensando temas e objetivos da semana', 'Distribuindo para o time'];
      let pronto = false;
      void pedido.finally(() => (pronto = true));
      for (let i = 0; i < etapas.length && !pronto; i++) {
        setPassosVivos(etapas.slice(0, i + 1));
        await esperar(i < passos.length ? 600 : 6000);
      }
      const res = await pedido;
      const BOTS_OK = ['estrategia', 'design', 'motion', 'web', 'social', 'trafego', 'coordenacao'];
      const itens = (res.plano?.itens ?? []).filter((x: { texto?: string }) => x?.texto).map((x: { texto: string; detalhe?: string; bot?: string }) => ({ id: uid('i'), texto: x.texto, detalhe: x.detalhe, bot: (BOTS_OK.includes(x.bot ?? '') ? x.bot : 'coordenacao') as BotId, feito: false }));
      if (itens.length && r.versao) r = { ...r, versao: { conteudo: { tipo: 'plano', itens }, nota: r.versao.nota }, mensagem: { ...r.mensagem, texto: res.plano.leitura || r.mensagem.texto, passos: registrarMotor(r.mensagem.passos, res) } };
      else r = { ...r, mensagem: { ...r.mensagem, texto: `${r.mensagem.texto}\n\n(Não consegui falar com a IA agora: ${res.erro ?? 'sem resposta'}. Este é o plano básico.)` } };
    } else if (r.ia && r.versao?.conteudo.tipo === 'post') {
      // O motor de IA pensa ideia, copy, layout e foto.
      const pedido = pedirCriativo(r.ia, r.versao.conteudo, marca, estado.pecas, pecaDoBot, undefined, tid);
      const etapas = [...passos, 'Ideia e ângulo', 'Copy em 3 níveis: gancho, oferta, CTA', 'Layout, hierarquia e cores da marca', 'Planejando a foto', 'Conferindo contraste e suas regras'];
      r = await juntarCriativo(r, await comPassos(etapas, pedido, 1800), trocou ? b0 : undefined, pecaDoBot);
      // Só gera a imagem junto se a chave "Imagem direto" estiver ligada ou ele pedir a final direto.
      const cp = r.versao?.conteudo;
      if (cp?.tipo === 'post' && cp.fotoDesc && (imagemDireto() || /imagem final|final direto|direto a imagem|j[aá] com a (imagem|foto)/i.test(texto))) {
        setPassosVivos([...passos, 'Estrutura pronta', 'Gerando a imagem no Magnific (usa crédito)']);
        r = await comFoto(r, cp, pecaDoBot, true);
      }
    } else if (!estudo) {
      for (let i = 0; i < passos.length; i++) {
        setPassosVivos(passos.slice(0, i + 1));
        await esperar(i === 0 ? 450 : 650);
      }
    }
    aplicarResposta(tid, r, pecaDoBot);
    setTrabalhando(null);
    setPassosVivos([]);
  };

  const registrarMotor = (passos: Resposta['mensagem']['passos'], { motor, trocou }: { motor?: string; trocou?: boolean }) =>
    motor ? [...(passos ?? []), { ferramenta: 'ia', rotulo: trocou ? `Troca automática para ${motor}` : `IA via ${motor}` }] : passos;

  /** Estratégia, Tráfego e Social Media reais (Claude Opus 5.5 + cérebro + pesquisa). */
  const rodarEspecialista = async (tid: string, b: 'estrategia' | 'trafego' | 'social', pedido: string, documentos: Arquivo[], hist: Mensagem[]) => {
    setTrabalhando(b, tid);
    try {
      // Documento V4 (check-in/briefing) aberto não vira versão de entrega do especialista.
      const cVis = pecaVisivel?.versoes.find((v) => v.n === pecaVisivel.ativa)?.conteudo;
      const ehDocV4 = cVis?.tipo === 'plano' && !!cVis.tipoDoc;
      const pecaAtual = pecaVisivel?.botId === b && !ehDocV4 ? pecaVisivel : undefined;
      const atualPlano = pecaAtual?.versoes.find((v) => v.n === pecaAtual.ativa)?.conteudo;
      const etapas = b === 'estrategia'
        ? ['Lendo cérebro e histórico da marca', 'Pesquisando concorrentes e dores do público', 'Criando ganchos e copy pronta', 'Organizando próximos passos']
        : b === 'trafego'
          ? ['Lendo histórico e objetivo da marca', 'Estruturando públicos (frio, morno, remarketing)', 'Definindo teste A/B e métricas', 'Fechando recomendações']
          : ['Lendo cérebro e peças da marca', 'Montando calendário semanal com mix de funil', 'Escrevendo legendas e ganchos', 'Revisando entregas'];
      const res = await comPassos(
        etapas,
        pedirEspecialista(b, marca, pedido, {
          documentos,
          historico: hist.map((m) => ({ autor: m.autor, texto: m.texto.slice(0, 400) })),
          pecas: estado.pecas.filter((x) => x.marcaId === marca.id).map((x) => `${x.titulo} (${x.status})`),
          crono: (estado.cronograma ?? []).filter((c) => c.marcaId === marca.id).map((c) => `${c.titulo} · ${c.data}`),
          atual: atualPlano?.tipo === 'plano' ? atualPlano : undefined,
        }),
        4500,
      );
      if (!res.conteudo) {
        aplicarResposta(tid, { mensagem: msgBot(b, `Não consegui rodar agora (${res.erro ?? 'sem resposta'}).`) }, pecaAtual);
        return;
      }
      aplicarResposta(tid, {
        novaPeca: pecaAtual ? undefined : { titulo: res.titulo ?? 'Entrega', destino: b === 'estrategia' ? 'Estratégia & Copy' : b === 'trafego' ? 'Meta/Google Ads' : 'Calendário' },
        versao: { conteudo: res.conteudo, nota: res.titulo ?? 'Entrega (IA)' },
        mensagem: msgBot(b, res.texto ?? 'Entrega pronta na Tela.', {
          passos: registrarMotor([{ ferramenta: b, rotulo: res.titulo ?? b }], res),
          sugestoes: b === 'estrategia' ? ['Criar criativo com essa copy', 'Plano da semana'] : ['Aprovar'],
        }),
      }, pecaAtual);
    } finally {
      fim();
    }
  };

  /** Check-in mensal/quinzenal ou Briefing padrão V4 Borges&Co. (com atualização por relatório/dados). */
  const rodarDocumentoV4 = async (tid: string, b: BotId, tipo: TipoDocV4, pedido: string, documentos: Arquivo[], hist: Mensagem[]) => {
    setTrabalhando(b, tid);
    try {
      // Só vira nova versão de um documento do MESMO tipo (check-in atualiza check-in). Plano da semana ou
      // briefing aberto não recebe o check-in como v2: sai documento novo.
      const docDoTipo = (p?: Peca) => {
        const c = p?.versoes.find((v) => v.n === p.ativa)?.conteudo;
        return c?.tipo === 'plano' && c.tipoDoc === tipo && c.dadosDoc ? c : undefined;
      };
      const querAtualizar = /atualiz|novos? (?:dados|n[uú]meros|relat)|refaz|corrig|ajust/i.test(pedido);
      const pecaAtual = docDoTipo(pecaVisivel)
        ? pecaVisivel
        : querAtualizar ? [...estado.pecas].reverse().find((p) => p.marcaId === marca.id && docDoTipo(p)) : undefined;
      const anterior = docDoTipo(pecaAtual)?.dadosDoc;
      const etapas = tipo === 'checkin'
        ? ['Lendo cérebro, relatórios e histórico', 'Consolidando KPIs, funil e melhores criativos', `Aplicando ${PADRAO_DOC}`, 'Montando apresentação imprimível em PDF']
        : ['Lendo marca, regras e histórico', MODO_BASE_LIMPO ? 'Estruturando briefing padrão' : 'Estruturando briefing padrão V4 Borges&Co.', 'Aplicando filtro anti-IA (Humanizer)', 'Gerando documento imprimível em PDF'];
      const res = await comPassos(
        etapas,
        pedirDocumentoV4(tipo, b, marca, pedido, {
          documentos,
          anterior,
          historico: hist.map((m) => ({ autor: m.autor, texto: m.texto.slice(0, 400) })),
          pecas: estado.pecas.filter((x) => x.marcaId === marca.id).map((x) => `${x.titulo} (${x.status})`),
          crono: (estado.cronograma ?? []).filter((c) => c.marcaId === marca.id).map((c) => `${c.titulo} · ${c.data}`),
          tarefas: tarefasOrg.filter((t) => marcaDaTarefa(t, estado.marcas)?.id === marca.id).map((t) => `${t.titulo} (${t.fase ?? '-'})`),
        }),
        4500,
      );
      if (!res.conteudo) {
        aplicarResposta(tid, { mensagem: msgBot(b, `Não consegui montar o documento${SUFIXO_V4} (${res.erro ?? 'sem resposta'}).`) }, pecaAtual);
        return;
      }
      aplicarResposta(tid, {
        novaPeca: pecaAtual ? undefined : { titulo: res.titulo ?? `Documento${SUFIXO_V4}`, destino: tipo === 'checkin' ? `Check-in${SUFIXO_V4} (PDF)` : `Briefing${SUFIXO_V4} (PDF)` },
        versao: { conteudo: res.conteudo, nota: res.titulo ?? tipo },
        mensagem: msgBot(b, [
          `${res.titulo} pronto no ${PADRAO_DOC}. Já está na Tela — clique em "Abrir / Salvar PDF" para exportar.`,
          res.pendencias?.length ? `Confirmar antes de enviar:\n${res.pendencias.map((p) => `• ${p}`).join('\n')}` : '',
        ].filter(Boolean).join('\n\n'), {
          passos: registrarMotor([{ ferramenta: 'v4', rotulo: res.titulo ?? tipo }], res),
          sugestoes: tipo === 'checkin' ? ['Atualizar com novos números', 'Plano da semana'] : ['Gerar criativos do briefing', 'Abrir / Salvar PDF'],
        }),
      }, pecaAtual);
    } finally {
      fim();
    }
  };

  const rodarConversaLivre = async (
    tid: string,
    botAlvo: BotId,
    texto: string,
    histAtual: Mensagem[],
    documentos: Arquivo[],
    pecaAlvo?: Peca,
    anexos: Arquivo[] = [],
  ) => {
    streamAbortRef.current?.abort();
    const ac = new AbortController();
    streamAbortRef.current = ac;
    setTrabalhando(botAlvo, tid);
    setPassosVivos(['Conectando ao agente...']);
    setStreamingMsg({ tid, botId: botAlvo, texto: '', passos: [] });

    let conteudoRef: Conteudo | undefined = pecaAlvo?.versoes.find((v) => v.n === pecaAlvo.ativa)?.conteudo;
    let pecaRef = pecaAlvo;
    let textoFinal = '';
    const passosAcum: Passo[] = [];
    let erroStream: string | null = null;
    // Interações que o agente pediu para aparecer no fim da resposta (botões de escolha, cartão de conexão).
    let perguntaPendente: Mensagem['pergunta'];
    let ferramentaDesdeTexto = false;
    let cartaoPendente: Mensagem['cartao'];
    let formularioPendente: Mensagem['formulario'];
    let pastaPendente: Mensagem['escolhaPasta'];
    const galerias: NonNullable<Mensagem['galerias']> = [];
    const equipes: NonNullable<Mensagem['equipes']> = [];
    // Imagens desta mensagem em boa resolução para o agente enxergar.
    const imagensAgente = (
      await Promise.all(
        anexos
          .filter((a) => a.tipo === 'imagem')
          .slice(0, 6)
          .map(async (a) => ({ nome: a.nome, dataUrl: (await imagemParaAgente(a)) ?? '' })),
      )
    ).filter((i) => i.dataUrl);

    try {
      await conversarStream(
        {
          threadId: tid,
          bot: botAlvo,
          marca: {
            id: marca.id, nome: marca.nome, segmento: marca.segmento, publico: marca.publico, tom: marca.tom,
            paleta: marca.paleta, fonteTitulo: marca.fonteTitulo, fonteCorpo: marca.fonteCorpo,
            logo: marca.logo, regras: marca.regras, estudos: marca.estudos, aprendizados: marca.aprendizados,
          },
          texto,
          historico: histAtual.map((m) => ({ autor: m.autor, botId: m.botId, texto: m.texto, hora: m.hora })),
          pecaAtual: conteudoRef,
          documentos: documentos.map((d) => ({ nome: d.nome, texto: d.texto })),
          imagens: imagensAgente.length ? imagensAgente : undefined,
        },
        {
          onStatus: (s) => setPassosVivos([s]),
          onTool: (ev) => {
            ferramentaDesdeTexto = true;
            if (ev.fase === 'inicio') {
              setPassosVivos((prev) => [...prev.slice(-4), ev.rotulo]);
            } else {
              passosAcum.push({ ferramenta: ev.ferramenta, rotulo: ev.rotulo });
              setStreamingMsg((s) => (s ? { ...s, passos: [...passosAcum] } : s));
            }
          },
          onDelta: (bruto) => {
            // Texto que volta depois de uma ferramenta começa um parágrafo novo (antes saía "copy.Escolhe").
            const delta = ferramentaDesdeTexto && textoFinal && !/\s$/.test(textoFinal) && !/^\s/.test(bruto) ? `\n\n${bruto}` : bruto;
            ferramentaDesdeTexto = false;
            textoFinal += delta;
            setStreamingMsg((s) => (s ? { ...s, texto: s.texto + delta } : s));
          },
          onAcao: (ev) => {
            if (ev.tipo === 'pergunta' && Array.isArray(ev.payload?.opcoes)) {
              perguntaPendente = { texto: String(ev.payload.pergunta ?? ''), opcoes: ev.payload.opcoes.map(String).slice(0, 6) };
              return;
            }
            if (ev.tipo === 'formulario' && Array.isArray(ev.payload?.perguntas)) {
              formularioPendente = { titulo: ev.payload.titulo ? String(ev.payload.titulo) : undefined, perguntas: ev.payload.perguntas };
              return;
            }
            if (ev.tipo === 'pasta' && Array.isArray(ev.payload?.sugestoes)) {
              pastaPendente = { motivo: ev.payload.motivo ? String(ev.payload.motivo) : undefined, sugestoes: ev.payload.sugestoes.map(String) };
              return;
            }
            if (ev.tipo === 'equipe' && ev.payload?.id && Array.isArray(ev.payload?.membros)) {
              const eq = { id: String(ev.payload.id), objetivo: ev.payload.objetivo ? String(ev.payload.objetivo) : undefined, membros: ev.payload.membros };
              const i = equipes.findIndex((x) => x.id === eq.id);
              if (i >= 0) equipes[i] = eq;
              else equipes.push(eq);
              setStreamingMsg((s) => (s ? { ...s, equipes: [...equipes] } : s));
              return;
            }
            if (ev.tipo === 'galeria' && Array.isArray(ev.payload?.imagens)) {
              galerias.push({ titulo: ev.payload.titulo ? String(ev.payload.titulo) : undefined, imagens: ev.payload.imagens, pasta: ev.payload.pasta ? String(ev.payload.pasta) : undefined });
              setStreamingMsg((s) => (s ? { ...s, galerias: [...galerias] } : s));
              return;
            }
            if (ev.tipo === 'conexao' && ev.payload?.servico) {
              cartaoPendente = {
                tipo: 'conexao',
                servico: ev.payload.servico,
                motivo: ev.payload.motivo ? String(ev.payload.motivo) : undefined,
                app: ev.payload.app ? String(ev.payload.app) : undefined,
              };
              return;
            }
            if (ev.tipo === 'criativo' && ev.payload?.criativo) {
              const basePost: ConteudoPost = conteudoRef?.tipo === 'post'
                ? conteudoRef
                : { tipo: 'post', formato: '4x5', selo: '', titulo: '', sub: '', cta: 'Saiba mais', fundo: marca.paleta[0]?.hex ?? '#111111', tinta: '#FFFFFF', acento: marca.paleta[1]?.hex ?? '#FFFFFF', alinhar: 'base', escala: 1, foto: '' };
              const novoPost = criativoParaPost(ev.payload.criativo, basePost);
              conteudoRef = novoPost;
              const pecaId = pecaRef?.id ?? uid('p');
              if (!pecaRef) {
                const nova: Peca = { id: pecaId, marcaId: marca.id, threadId: tid, botId: botAlvo, titulo: novoPost.titulo.replace(/\*/g, '').slice(0, 40) || 'Criativo', destino: 'Feed', status: 'rascunho', ativa: 1, versoes: [{ n: 1, hora: hora(), nota: 'Criativo (agente)', conteudo: novoPost }] };
                pecaRef = nova;
                setEstado((s) => ({ ...s, pecas: [...s.pecas, nova], threads: s.threads.map((t) => (t.id === tid ? { ...t, pecaId } : t)) }));
              } else {
                const n = pecaRef.versoes.length + 1;
                const versaoNova = { n, hora: hora(), nota: 'Ajuste (agente)', conteudo: novoPost };
                pecaRef = { ...pecaRef, ativa: n, versoes: [...pecaRef.versoes, versaoNova] };
                setEstado((s) => ({ ...s, pecas: s.pecas.map((p) => (p.id === pecaId ? { ...p, ativa: n, versaoVista: undefined, status: 'esperando', versoes: [...p.versoes, versaoNova] } : p)) }));
              }
              setPainelAberto(true);
              setAba('tela');
            } else if (ev.tipo === 'foto_gerada' && ev.payload?.urlPublica && pecaRef && conteudoRef?.tipo === 'post') {
              const n = pecaRef.versoes.length + 1;
              const comFotoPost: ConteudoPost = { ...conteudoRef, foto: `url("${ev.payload.urlPublica}")` };
              conteudoRef = comFotoPost;
              const versaoFoto = { n, hora: hora(), nota: 'Foto gerada', conteudo: comFotoPost };
              pecaRef = { ...pecaRef, ativa: n, versoes: [...pecaRef.versoes, versaoFoto] };
              const pid = pecaRef.id;
              setEstado((s) => ({ ...s, pecas: s.pecas.map((p) => (p.id === pid ? { ...p, ativa: n, versaoVista: undefined, status: 'esperando', versoes: [...p.versoes, versaoFoto] } : p)) }));
              setPainelAberto(true);
              setAba('tela');
            } else if (ev.tipo === 'produzir_psd' && ev.payload?.pngUrl && pecaRef && conteudoRef?.tipo === 'post') {
              const n = pecaRef.versoes.length + 1;
              const conteudoPsd: ConteudoPost = { ...conteudoRef, renderUrl: ev.payload.pngUrl, psdUrl: ev.payload.psdUrl, pastaSaida: ev.payload.pasta };
              conteudoRef = conteudoPsd;
              const versaoPsd = { n, hora: hora(), nota: conteudoPsd.psdUrl ? 'PhotoCraft (PNG + PSD para revisão)' : 'PhotoCraft (prévia PNG; sem PSD)', conteudo: conteudoPsd };
              pecaRef = { ...pecaRef, ativa: n, versoes: [...pecaRef.versoes, versaoPsd] };
              const pid = pecaRef.id;
              setEstado((s) => ({ ...s, pecas: s.pecas.map((p) => (p.id === pid ? { ...p, ativa: n, versaoVista: undefined, status: 'esperando', versoes: [...p.versoes, versaoPsd] } : p)) }));
              setPainelAberto(true);
              setAba('tela');
            } else if (ev.tipo === 'aprendizado' && ev.payload?.regra) {
              mudarMarca(marca.id, (m) => ({
                ...m,
                aprendizados: [...m.aprendizados, { id: uid('ap'), bot: (ev.payload.bot as BotId | '*') || '*', regra: String(ev.payload.regra), origem: 'manual', ativo: true }],
              }));
            } else if (ev.tipo === 'navegador' || ev.tipo === 'navegador_print') {
              setPainelAberto(true);
              setAba('navegador');
            } else if (ev.tipo === 'perfil_atualizado' && ev.payload) {
              const novoP = { nome: String(ev.payload.nome ?? perfil.nome), funcao: String(ev.payload.funcao ?? perfil.funcao) };
              setPerfil(novoP);
              localStorage.setItem('bd-perfil', JSON.stringify(novoP));
              avisar('Perfil atualizado');
            } else if (ev.tipo === 'navegar_app' && ev.payload) {
              const p = ev.payload as { vista?: Vista; aba?: Aba; focoIntegracao?: string; marcaId?: string; abrirOnboarding?: boolean };
              if (p.marcaId && estado.marcas.some((m) => m.id === p.marcaId)) {
                setEstado((s) => ({ ...s, marcaId: p.marcaId! }));
              }
              if (p.focoIntegracao) setFocoConexao(p.focoIntegracao);
              if (p.vista) { setVista(p.vista); setSideMobile(false); }
              if (p.aba) { setAba(p.aba); setPainelAberto(true); }
              if (p.abrirOnboarding) setMostrarOnboarding(true);
            }
          },
          onDone: (d) => {
            if (d.texto && !textoFinal) textoFinal = d.texto;
          },
          onErro: (e) => {
            erroStream = e;
          },
        },
        ac.signal,
      );
    } catch (e) {
      if (!ac.signal.aborted) erroStream = e instanceof Error ? e.message : String(e);
    } finally {
      if (streamAbortRef.current === ac) {
        setStreamingMsg(null);
        setTrabalhando(null);
        setPassosVivos([]);
        streamAbortRef.current = null;
      }
    }
    if (ac.signal.aborted) return;

    const interacao = {
      ...(perguntaPendente ? { pergunta: perguntaPendente } : {}),
      ...(cartaoPendente ? { cartao: cartaoPendente } : {}),
      ...(formularioPendente ? { formulario: formularioPendente } : {}),
      ...(pastaPendente ? { escolhaPasta: pastaPendente } : {}),
      ...(galerias.length ? { galerias } : {}),
      ...(equipes.length ? { equipes } : {}),
    };
    tocar(erroStream ? 'erro' : perguntaPendente || formularioPendente || pastaPendente || cartaoPendente ? 'pergunta' : 'resposta');
    if (erroStream) {
      const parcial = textoFinal.trim() ? `\n\nTrecho parcial, não concluído:\n${textoFinal.trim()}` : '';
      addMsg(tid, msgBot(botAlvo, `Não concluí este envio. ${erroStream}${parcial}`, interacao));
    } else if (textoFinal.trim() || perguntaPendente || cartaoPendente || formularioPendente || pastaPendente || galerias.length || equipes.length) {
      const textoMsg = textoFinal.trim() || perguntaPendente?.texto || formularioPendente?.titulo || pastaPendente?.motivo || cartaoPendente?.motivo || (galerias.length || equipes.length ? '' : 'Preciso de uma informação sua para seguir.');
      addMsg(tid, msgBot(botAlvo, textoMsg, { passos: passosAcum.length ? passosAcum : undefined, ...interacao }));
    }
  };

  /** Produção da arte final em PSD editável + PNG pelo PhotoCraft CLI (Claude Opus 5.5). */
  const rodarProduzirPSD = async (tid: string, alvo: Peca, atual: ConteudoPost, pedido: string) => {
    setTrabalhando('design', tid);
    try {
      // Progresso real: o servidor conta cada passo do crítico e do diretor.
      const job = uid('job');
      setPassosVivos(['Montando a 1ª versão no PhotoCraft']);
      const relogio = setInterval(async () => {
        const linhas = await progressoCriativo(job);
        if (linhas.length) setPassosVivos(linhas.slice(-6));
      }, 3000);
      const res = await produzirCriativoPSD(marca, atual, pedido, job, tid).finally(() => clearInterval(relogio));
      if (!res.pngUrl) {
        aplicarResposta(tid, { mensagem: msgBot('design', `Não consegui gerar o PSD no PhotoCraft (${res.erro ?? 'sem resposta'}).`) }, alvo);
        return;
      }
      const n = alvo.versoes.length + 1;
      const lista = (xs?: string[]) => (xs ?? []).filter(Boolean).map((x) => `• ${x}`).join('\n');
      aplicarResposta(tid, {
        versao: { conteudo: { ...atual, renderUrl: res.pngUrl, psdUrl: res.psdUrl, pastaSaida: res.pasta }, nota: res.psdUrl ? 'PhotoCraft (PNG + PSD para revisão)' : 'PhotoCraft (prévia PNG; sem PSD)' },
        mensagem: msgBot('design', [
          res.psdUrl ? `(v${n}) PNG e PSD na Tela. Reabra o PSD no editor e confira as camadas antes de entregar.` : `(v${n}) Só consegui gerar a prévia PNG. O PSD continua pendente.`,
          res.agente ? `Crítico: nota ${res.agente.nota}/10${res.agente.aprovada ? ' (aprovada)' : ' (abaixo de 8, entreguei a melhor tentativa)'} · versão escolhida: v${res.agente.versao}` : '',
          res.agente?.trilha.length ? `Caminho que o diretor escolheu:\n${lista(res.agente.trilha)}` : '',
          res.agente?.restam.length && !res.agente.aprovada ? `O crítico ainda vê:\n${lista(res.agente.restam)}` : '',
          res.notas?.length ? `O que fiz:\n${lista(res.notas.slice(-8))}` : '',
          res.pendencias?.length ? `Falta conferir:\n${lista(res.pendencias)}` : '',
          res.pasta ? `Pasta: \`${res.pasta}\`` : '',
        ].filter(Boolean).join('\n\n'), {
          passos: [{ ferramenta: 'photocraft', rotulo: res.psdUrl ? 'PNG e PSD para revisão no editor' : 'Só PNG de prévia; PSD pendente' }],
          anexos: [{ id: uid('f'), nome: 'arte-final.png', tipo: 'imagem', url: res.pngUrl, previewUrl: res.pngUrl }],
          versao: n,
          sugestoes: res.psdUrl ? ['Aprovar', 'Gerar outra variação'] : ['Gerar outra variação'],
        }),
      }, alvo);
    } finally {
      fim();
    }
  };

  const rodarEstudoPasta = async (tid: string, pasta: string, texto: string) => {
    const msg = (t: string, extra: Partial<Mensagem> = {}): Resposta => ({ mensagem: { id: uid('m'), autor: 'bot', botId: 'design', hora: hora(), texto: t, ...extra } as Mensagem });
    setTrabalhando('design', tid);
    setPassosVivos(['Procurando PSDs e criativos na pasta']);
    const lista = await fetch(`/api/listar-criativos?pasta=${encodeURIComponent(pasta)}`).then((x) => x.json()).catch(() => ({ erro: 'o servidor local não está rodando' }));
    if (!lista.arquivos?.length) {
      aplicarResposta(tid, msg(`Não achei criativos para estudar nessa pasta (${lista.erro ?? 'sem PSD, TIF, PNG ou JPG'}).`), undefined);
      setTrabalhando(null); setPassosVivos([]); return;
    }
    const feitos: string[] = [];
    const falhas: string[] = [];
    for (const [i, a] of (lista.arquivos as { caminho: string; nome: string }[]).entries()) {
      setPassosVivos([`${lista.arquivos.length} criativos achados (de ${lista.total})`, `Estudando ${i + 1}/${lista.arquivos.length}: ${a.nome}`]);
      const res = await estudarArquivo({ caminho: a.caminho, nome: a.nome }, marca, texto);
      if (!res.estudo) { falhas.push(`${a.nome}: ${res.erro}`); continue; }
      const e = await estudoDaAnalise(res, a.nome, uid('es'));
      mudarMarca(marca.id, (m) => ({ ...m, estudos: [e, ...m.estudos] }));
      feitos.push(`${e.titulo}: ${e.adotar.slice(0, 2).join('; ')}`);
    }
    aplicarResposta(tid, msg([
      `Estudei ${feitos.length} criativo${feitos.length === 1 ? '' : 's'} da pasta camada por camada e guardei no repertório de ${marca.nome}.`,
      feitos.length ? feitos.map((f) => `• ${f}`).join('\n') : '',
      falhas.length ? `Não li:\n${falhas.map((f) => `• ${f}`).join('\n')}` : '',
      'Diga "finaliza o estudo" para virar o modelo da marca.',
    ].filter(Boolean).join('\n\n'), { sugestoes: ['Finaliza o estudo', 'Cria um post'] }), undefined);
    setTrabalhando(null); setPassosVivos([]);
  };

  /**
   * Cadastro pelo chat: "cria o cliente X, faz isso, links tal, PSDs na pasta Y do drive, estuda".
   * Para cada cliente (vários de uma vez): cria a marca → lê a pasta (logo, paleta, fontes) → estuda os criativos → vira modelo.
   */
  const rodarCadastroClientes = async (tid: string, clientes: ClienteNovo[], texto: string) => {
    setTrabalhando('coordenacao', tid);
    const relatorio: string[] = [];
    const ids = new Set(estado.marcas.map((m) => m.id));
    try {
      for (const [ci, c] of clientes.entries()) {
        const etapa = (t: string) => setPassosVivos([`Cliente ${ci + 1}/${clientes.length}: ${c.nome}`, t]);
        etapa('Criando o cliente');
        const chave = (x: string) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const links: Arquivo[] = (c.links ?? []).map((u) => ({ id: uid('f'), nome: u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60), tipo: 'link', url: /^https?:/.test(u) ? u : `https://${u}` }));
        // Cliente que já existe com o mesmo nome: completa ele em vez de duplicar.
        const existente = estado.marcas.find((x) => x.id !== 'livre' && chave(x.nome) === chave(c.nome));
        const base = chave(c.nome) || uid('mc');
        let id = existente?.id ?? base;
        if (!existente) { for (let n = 2; ids.has(id); n++) id = `${base}-${n}`; ids.add(id); }
        let m: Marca = existente ? {
          ...existente,
          segmento: c.segmento || existente.segmento, publico: c.publico || existente.publico, tom: c.tom || existente.tom,
          regras: c.oferta ? [...existente.regras, `Oferta real: ${c.oferta}`] : existente.regras,
          arquivos: [...existente.arquivos, ...links.filter((l) => !existente.arquivos.some((a) => a.url === l.url))],
        } : {
          id, nome: c.nome, sigla: c.nome.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
          segmento: c.segmento || 'A definir', publico: c.publico || 'A definir',
          paleta: ['#1C1C1C', '#1084FE', '#E9E9E9', '#FCFCFC', '#6B6B6B'].map((hex, i) => ({ hex, nome: ['Base', 'Destaque', 'Apoio', 'Fundo', 'Neutra'][i] })),
          fonteTitulo: 'Manrope Bold', fonteCorpo: 'Manrope Regular', tom: c.tom || 'A definir.',
          regras: c.oferta ? [`Oferta real: ${c.oferta}`] : [], aprendizados: [], estudos: [], arquivos: links,
        };
        const m0 = m;
        // Recriar um cliente apagado: tira o id da lista de apagados, senão ele some ao recarregar.
        setEstado((s) => ({ ...s, marcas: existente ? s.marcas.map((x) => (x.id === id ? m0 : x)) : [...s.marcas, m0], marcasApagadas: (s.marcasApagadas ?? []).filter((x) => x !== id) }));
        const salvar = () => { const mm = m; mudarMarca(id, () => mm); };
        const linhas: string[] = [`**${c.nome}** ${existente ? 'já existia; completei' : 'criado'}${c.segmento ? ` (${c.segmento})` : ''}${links.length ? `, ${links.length} link${links.length > 1 ? 's' : ''} salvo${links.length > 1 ? 's' : ''}` : ''}.`];

        for (const pasta of c.pastas ?? []) {
          etapa(`Procurando a pasta "${pasta}"`);
          const lista = await fetch(`/api/listar-criativos?pasta=${encodeURIComponent(pasta)}&max=${clientes.length > 1 ? 6 : 10}`).then((x) => x.json()).catch(() => ({ erro: 'o servidor local não está rodando' }));
          if (!lista.pasta) { linhas.push(`• Pasta "${pasta}": ${lista.erro ?? 'não achei'}.`); continue; }
          // Logo, paleta e fontes saem da própria pasta (o logo real é o que mais pesa na peça).
          if (!m.logo?.fundoEscuro && !m.logo?.fundoClaro) {
            etapa('Achando o logo, a paleta e as fontes na pasta');
            const kit = await importarMarca(m, { pasta: lista.pasta }, `Cliente novo: ${c.nome}. ${c.segmento ?? ''}`);
            if (kit.kit) {
              m = { ...aplicarKit(m, kit.kit), segmento: c.segmento || kit.kit.segmento || m.segmento, publico: c.publico || kit.kit.publico || m.publico, tom: c.tom || kit.kit.tom || m.tom };
              salvar();
              linhas.push(`• Brand Kit lido: ${kit.kit.logos?.fundoEscuro || kit.kit.logos?.fundoClaro ? 'logo real' : 'sem logo achado'}${kit.kit.paleta?.length ? `, ${kit.kit.paleta.length} cores` : ''}${kit.kit.fonteTitulo ? `, ${kit.kit.fonteTitulo}` : ''}.`);
            } else linhas.push(`• Brand Kit: não consegui ler (${kit.erro}).`);
          }
          if (c.estudar === false || !lista.arquivos?.length) { if (!lista.arquivos?.length) linhas.push(`• Pasta "${pasta}": sem PSD, TIF, PNG ou JPG para estudar.`); continue; }
          let ok = 0;
          for (const [i, a] of (lista.arquivos as { caminho: string; nome: string }[]).entries()) {
            etapa(`Estudando ${i + 1}/${lista.arquivos.length}: ${a.nome}`);
            const res = await estudarArquivo({ caminho: a.caminho, nome: a.nome }, m, texto);
            if (!res.estudo) continue;
            const e = await estudoDaAnalise(res, a.nome, uid('es'));
            m = { ...m, estudos: [...m.estudos, e] };
            salvar();
            ok++;
          }
          linhas.push(`• Estudei ${ok} de ${lista.arquivos.length} criativos de ${lista.pasta}${lista.total > lista.arquivos.length ? ` (a pasta tem ${lista.total}; peguei um de cada campanha)` : ''}.`);
        }

        // Sem logo ainda e com site: lê o site (logo real, cores, fontes, tom, oferta literal).
        const sites = (c.links ?? []).filter((u) => !/instagram\.com|facebook\.com|tiktok\.com|wa\.me|whatsapp/i.test(u));
        if (sites.length && !m.logo?.fundoEscuro && !m.logo?.fundoClaro) {
          etapa(`Lendo o site ${sites[0].replace(/^https?:\/\/(www\.)?/, '')}`);
          const s = await importarSite(m, sites, `Cliente novo: ${c.nome}. ${c.segmento ?? ''}`);
          if (s.kit) {
            m = { ...aplicarKit(m, s.kit), segmento: c.segmento || s.kit.segmento || m.segmento, publico: c.publico || s.kit.publico || m.publico, tom: c.tom || s.kit.tom || m.tom };
            if (s.oferta && !c.oferta) m = { ...m, regras: [...m.regras, `Oferta do site (conferir se ainda vale): ${s.oferta}`] };
            salvar();
            const temLogo = !!(s.kit.logos?.fundoEscuro || s.kit.logos?.fundoClaro);
            linhas.push(`• Site lido: ${temLogo ? 'logo real' : 'não achei o logo'}${s.kit.paleta?.length ? `, ${s.kit.paleta.length} cores` : ''}${s.kit.fonteTitulo ? `, fonte ${s.kit.fonteTitulo}` : ''}${s.oferta ? `, oferta "${s.oferta}"` : ''}.`);
          } else linhas.push(`• Site: não consegui ler (${s.erro}).`);
        }
        if ((c.links ?? []).some((u) => /instagram\.com/i.test(u))) linhas.push('• Instagram salvo como link (ele pede login para ler).');

        if (m.estudos.length) {
          etapa(`Gerando o modelo criativos-${id}`);
          const r = await finalizarModelo(m, m.regras);
          linhas.push(r.skill ? `• Modelo pronto: /${r.skill}. As próximas peças já seguem ele.` : `• Modelo: não gerei (${r.erro}).`);
        } else if (!(c.pastas ?? []).length) linhas.push('• Sem pasta de criativos: diga onde estão os PSDs que eu estudo e gero o modelo.');
        relatorio.push(linhas.join('\n'));
      }
      addMsg(tid, msgBot('coordenacao', [
        `Cadastrei ${clientes.length} cliente${clientes.length > 1 ? 's' : ''}:`,
        ...relatorio,
        'Eles já estão no seletor de clientes.',
      ].join('\n\n'), { passos: [{ ferramenta: 'marca.criar', rotulo: clientes.map((c) => c.nome).join(', ') }] }));
    } finally {
      fim();
    }
  };

  /** Gera a foto planejada do post e põe na estrutura (nova versão, ou a mesma quando vem junto da criação). */
  const comFoto = async (r: Resposta, post: ConteudoPost, pecaAtual: Peca | undefined, junto = false): Promise<Resposta> => {
    if (!post.fotoDesc) return { mensagem: { ...r.mensagem, texto: 'Esta versão não tem foto planejada. Peça "criativo completo" que eu planejo a foto junto.' } };
    if (!junto) setPassosVivos(['Gerando a imagem no Magnific (usa crédito)']);
    const res = await gerarFotoPost(marca, post.fotoDesc, post.formato);
    if (!res.url) {
      // Erro curto, como uma pessoa diria; a cadeia técnica inteira fica no console.
      const e = res.erro ?? '';
      if (e) console.warn('[imagem]', e);
      const porque = /n[aã]o est[aá] logado|login|401|Unauthorized|invalid/i.test(e) ? 'o Magnific pediu login de novo. Entre em Conexões → Magnific e peça "gera a imagem"' : /cota|quota|cr[eé]dito/i.test(e) ? 'acabou a cota de imagem' : 'o gerador não respondeu agora; peça "gera a imagem" em instantes';
      const aviso = `Não gerei a foto: ${porque}. A estrutura nova já está na tela.`;
      return junto ? { ...r, mensagem: { ...r.mensagem, texto: `${r.mensagem.texto}\n\n${aviso}` } } : { mensagem: { ...r.mensagem, texto: aviso } };
    }
    const conteudo: ConteudoPost = { ...post, foto: `url(${res.url}) center/cover no-repeat` };
    if (junto) return { ...r, versao: { conteudo, nota: `${r.versao?.nota ?? 'Criativo'} + imagem` }, mensagem: { ...r.mensagem, texto: `${r.mensagem.texto}\n\nImagem gerada junto (${res.modelo ?? 'Magnific'}).`, sugestoes: ['Variação B', 'Aprovar'] } };
    const n = pecaAtual ? pecaAtual.versoes.length + 1 : 1;
    return {
      ...r,
      motor: undefined,
      versao: { conteudo, nota: 'Com a imagem' },
      mensagem: { ...r.mensagem, texto: `(v${n}) Imagem gerada (${res.modelo ?? 'Magnific'}) e encaixada na estrutura aprovada.`, versao: n, sugestoes: ['Gerar outra imagem', 'Aprovar'] },
    };
  };

  /** Recusou: mesma peça, versão nova pensada do zero, com o motivo tratado como defeito a corrigir. */
  const rodarRecusa = async (texto: string, textoVisivel: string, alvo: Peca, atual: ConteudoPost, motivo: string, documentos: Arquivo[]) => {
    const tid = garantirThread(textoVisivel, 'design');
    setTrabalhando('design', tid);
    try {
      const vRecusada = alvo.ativa;
      const copy = atual.copyFixa ? { titulo: atual.titulo, sub: atual.sub, cta: atual.cta } : undefined;
      const imagens: Arquivo[] = [];
      const pedido = [
        `Refazer do zero este criativo de ${marca.nome}${atual.ideia ? ` (ideia recusada: ${atual.ideia})` : ''}. A v${vRecusada} foi recusada.`,
        motivo ? `Problemas da v${vRecusada} (corrigir, não repetir): ${motivo}.` : 'Sem motivo dito: outra ideia e outra composição.',
        copy ? 'Mantenha a copy do briefing.' : '',
        `Pedido original dele: ${texto}`,
      ].filter(Boolean).join('\n');
      const ia = { modo: 'refinar' as const, pedido, recusa: motivo };
      const passos = [
        { ferramenta: 'recusa', rotulo: `v${vRecusada} recusada${motivo ? ` · ${motivo}` : ''}` },
        ...(documentos.length ? [{ ferramenta: 'briefing.ler', rotulo: 'Copy e referências do briefing' }] : []),
      ];
      const r0: Resposta = {
        ia,
        // Sem a foto da recusada: se não gerar outra, fica o fundo da marca, não a imagem antiga.
        versao: { conteudo: { ...atual, fotoDesc: undefined, foto: /url\(/.test(atual.foto) ? `linear-gradient(160deg, ${marca.paleta[2]?.hex ?? '#222'}, ${marca.paleta[0]?.hex ?? '#444'})` : atual.foto }, nota: 'Refeito após recusa' },
        mensagem: { id: uid('m'), autor: 'bot', botId: 'design', hora: hora(), texto: '', passos, pecaId: alvo.id },
      };
      const res = await comPassos(
        [`Lendo por que a v${vRecusada} não serviu`, 'Nova ideia, sem reaproveitar a recusada', 'Copy, layout e cores da marca', 'Planejando a foto', 'Conferindo contraste e regras'],
        pedirCriativo(ia, atual, marca, estado.pecas, alvo, documentos.length ? { documentos, copy, imagens } : undefined),
        1800,
      );
      let r = await juntarCriativo(r0, res, undefined, alvo);
      if (res.criativo) {
        const n = alvo.versoes.length + 1;
        const abre = motivo
          ? `Entendi: a v${vRecusada} estava ${motivo.replace(/[.!]+$/, '')}. Fiz a v${n} do zero, sem aproveitar nada dela.`
          : `Fiz a v${n} do zero, com outra ideia e outra composição. Se me disser o que não funcionou na v${vRecusada}, eu acerto mais rápido.`;
        r = { ...r, mensagem: { ...r.mensagem, texto: r.mensagem.texto.replace(/^Criativo completo na tela \(v\d+\)\./, abre) } };
      }
      // "Sem imagem" foi o problema (ou Imagem direto ligado): a nova já sai com a foto.
      const cp = r.versao?.conteudo;
      const pedeFoto = /sem (imagem|foto)|faltou (a )?(imagem|foto)|cad[eê] a (imagem|foto)|com (imagem|foto)/i.test(motivo + ' ' + texto);
      // A recusada já tinha foto real: a nova ideia ganha foto própria (não herda a antiga).
      const tinhaFoto = /url\(/.test(atual.foto);
      if (cp?.tipo === 'post' && cp.fotoDesc && (pedeFoto || tinhaFoto || imagemDireto())) {
        setPassosVivos(['Estrutura pronta', 'Gerando a imagem no Magnific (usa crédito)']);
        r = await comFoto(r, cp, alvo, true);
      }
      aplicarResposta(tid, r, alvo);
    } finally {
      fim();
    }
  };

  const juntarCriativo = async (r: Resposta, res: ResultadoCriativo, vindoDe: BotId | undefined, pecaAtual?: Peca): Promise<Resposta> => {
    const base = r.versao!.conteudo as ConteudoPost;
    const k = res.criativo;
    if (!k) {
      const aviso = `Não consegui falar com o motor de criativo agora (${res.erro ?? 'sem resposta'}).`;
      if (r.ia?.modo === 'refinar') return { mensagem: { ...r.mensagem, texto: `${aviso} A peça ficou como estava; peça de novo em instantes.` } };
      return { ...r, mensagem: { ...r.mensagem, texto: `${aviso} Deixei um rascunho com a paleta da marca na tela.` } };
    }
    const conteudo = criativoParaPost(k, base);
    const n = r.ia?.modo === 'refinar' && pecaAtual ? pecaAtual.versoes.length + 1 : 1;
    const lista = (xs?: string[]) => (xs ?? []).filter(Boolean).map((x) => `• ${x}`).join('\n');
    const texto = [
      `${vindoDe ? 'Assumi daqui: isso é com Design (criativos). ' : ''}Criativo completo na tela (v${n}).`,
      k.ideia ? `Ideia: ${k.ideia}` : '',
      k.porque?.length ? `Por que ficou assim:\n${lista(k.porque)}` : '',
      res.criticaIdeia?.nota != null ? `Crítico de ideia: ${res.criticaIdeia.nota}/10\n${lista(res.criticaIdeia.caminho)}` : '',
      k.pendencias?.length ? `Falta confirmar:\n${lista(k.pendencias)}` : '',
      k.legenda ? `Legenda:\n\n${k.legenda}` : '',
    ].filter(Boolean).join('\n\n');
    return {
      ...r,
      ia: undefined,
      versao: { conteudo, nota: r.ia?.modo === 'refinar' ? 'Criativo completo (IA)' : 'Primeira versão (IA)' },
      mensagem: { ...r.mensagem, texto, passos: registrarMotor(r.mensagem.passos, res), versao: r.ia?.modo === 'refinar' ? n : r.mensagem.versao, sugestoes: conteudo.fotoDesc ? ['Gerar a imagem', 'Prompt da foto', 'Variação B'] : ['Variação B', 'Aprovar'] },
    };
  };

  const criarMarca = (texto: string, anexos: Arquivo[]) => {
    const nome = texto.split('\n')[0].trim() || 'Marca nova';
    const sigla = nome.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    const cores = [...new Set(anexos.flatMap((a) => a.cores ?? []))].slice(0, 5);
    const neutras = ['#1C1C1C', '#1084FE', '#E9E9E9', '#FCFCFC', '#6B6B6B'];
    const paleta = [...cores, ...neutras].slice(0, 5).map((hex, i) => ({ hex, nome: i < cores.length ? `Extraída ${i + 1}` : ['Base', 'Destaque', 'Apoio', 'Fundo', 'Neutra'][i] }));
    const id = uid('mc');
    const tid = uid('t');
    const m: Marca = {
      id, nome, sigla, segmento: 'A definir', publico: 'A definir', paleta,
      fonteTitulo: 'Manrope Bold', fonteCorpo: 'Manrope Regular', tom: 'A definir no próximo papo.', regras: [],
      aprendizados: [], estudos: [], arquivos: anexos.filter((a) => a.tipo !== 'audio'),
    };
    const t: Thread = {
      id: tid, marcaId: id, botId: 'coordenacao', titulo: 'Cadastro da marca', atualizado: Date.now(),
      mensagens: [
        { id: uid('m'), autor: 'voce', texto, hora: hora(), anexos: anexos.length ? anexos : undefined },
        {
          id: uid('m'), autor: 'bot', botId: 'coordenacao', hora: hora(),
          texto: cores.length
            ? `${nome} criada. Tirei ${cores.length} cores dos arquivos e montei a paleta. Agora me conta em uma frase: o que a marca vende e para quem?`
            : `${nome} criada com uma paleta neutra provisória. Solte o logo ou fotos quando tiver, que eu troco. O que a marca vende e para quem?`,
          passos: [{ ferramenta: 'marca.criar', rotulo: `${nome} · ${anexos.length} arquivo(s)` }],
          sugestoes: ['Estudar uma referência', 'Ver o Brand Kit'],
        },
      ],
    };
    setEstado((s) => ({ ...s, marcas: [...s.marcas, m], threads: [t, ...s.threads], marcaId: id, threadId: tid }));
    setOnboarding(false);
    setAba('marca');
    setPainelAberto(true);
  };

  const salvarEstudo = (msgId: string) => {
    if (!thread) return;
    const msg = thread.mensagens.find((m) => m.id === msgId);
    if (!msg?.estudoProposto) return;
    const e = msg.estudoProposto;
    mudarThread(thread.id, (t) => ({ ...t, mensagens: t.mensagens.map((m) => (m.id === msgId ? { ...m, estudoSalvo: true } : m)) }));
    mudarMarca(marca.id, (m) => ({
      ...m,
      estudos: [...m.estudos, e],
      aprendizados: [...m.aprendizados, { id: uid('ap'), bot: thread.botId, regra: e.adotar[0], origem: 'estudo', ativo: true }],
    }));
    avisar('Guardado no repertório + 1 aprendizado');
  };

  const decidirAprendizado = (msgId: string, sim: boolean) => {
    if (!thread) return;
    const msg = thread.mensagens.find((m) => m.id === msgId);
    if (!msg?.aprendizadoProposto) return;
    mudarThread(thread.id, (t) => ({ ...t, mensagens: t.mensagens.map((m) => (m.id === msgId ? { ...m, aprendizadoProposto: { ...m.aprendizadoProposto!, decidido: sim ? 'sim' : 'nao' } } : m)) }));
    if (sim) {
      mudarMarca(marca.id, (m) => ({ ...m, aprendizados: [...m.aprendizados, { id: uid('ap'), bot: msg.aprendizadoProposto!.bot, regra: msg.aprendizadoProposto!.regra, origem: 'ajuste', ativo: true }] }));
      avisar('Aprendizado guardado. Vale para as próximas peças.');
    }
  };

  /* ---------- painel ---------- */

  const editarConteudo = (c: Conteudo) => {
    if (!peca) return;
    if (trabalhando && !ocupadoFora) return avisar('Aguarde o fim da geração antes de editar.');
    const atualizada = editarVersao(peca, versao, c, estado.portal ?? [], hora());
    mudarPeca(peca.id, () => atualizada);
    avisar('Salvo na v' + atualizada.ativa);
  };

  const usarEstudo = (id: string) => {
    const e = marca.estudos.find((x) => x.id === id);
    if (!e || trabalhando) return;
    if (postVisivel?.tipo === 'post' || e.layoutPost || !pecaVisivel || !thread) {
      setEstudoNoPedido({ escopo: escopoEstudo, id });
      setAba('tela');
      if (window.innerWidth <= 900) setPainelAberto(false);
      return;
    }
    if (!postVisivel) return;
    aplicarResposta(thread.id, {
      versao: aplicarEstudo(postVisivel, e),
      mensagem: msgBot(thread.botId, `Apliquei o estudo "${e.titulo}" na peça.`, { usouEstudos: [id], sugestoes: ['Comparar com a anterior', 'Aprovar'] }),
    }, pecaVisivel);
  };

  const aprovar = () => {
    if (!peca || !thread) return;
    if (trabalhando && !ocupadoFora) return avisar('Aguarde o fim da geração antes de aprovar.');
    mudarPeca(peca.id, (p) => ({ ...p, status: 'aprovada', ativa: versao }));
    addMsg(thread.id, { id: uid('m'), autor: 'bot', botId: thread.botId, hora: hora(), texto: `${peca.titulo} v${versao} aprovada pela equipe. Nada foi enviado ou publicado.`, sugestoes: ['Gerar arquivo final', 'Próxima peça'] });
    avisar(`v${versao} aprovada`);
  };

  const abrirPeca = (id: string, n?: number) => {
    const p = estado.pecas.find((x) => x.id === id);
    if (!p) return;
    if (p.threadId !== thread?.id) abrirThread(p.threadId);
    mudarThread(p.threadId, (t) => ({ ...t, pecaId: id }));
    // Da caixa de entrada (ou de outra vista) volta para o chat, onde a Tela da peça aparece.
    setVista('chat');
    if (n !== undefined) mudarPeca(p.id, (x) => ({ ...x, versaoVista: n }));
    setAba('tela');
    setPainelAberto(true);
  };

  const vAtual = peca?.versoes.find((v) => v.n === versao);

  /* ---------- Portal do cliente: aprovação e ajuste voltam para a conversa da peça ---------- */
  const retornoPortal = (pc: Peca, tipo: RetornoPortal['tipo'], texto?: string) => {
    if (pc.status !== 'aprovada' || !pc.versoes.some((v) => v.n === pc.ativa)) return;
    const r: RetornoPortal = { id: uid('r'), pecaId: pc.id, versao: pc.ativa, tipo, texto, hora: hora() };
    const nomeM = estado.marcas.find((m) => m.id === pc.marcaId)?.nome ?? 'O cliente';
    const msg: Mensagem = tipo === 'aprovou'
      ? { id: uid('m'), autor: 'bot', botId: 'coordenacao', hora: hora(), texto: `Prévia de ${nomeM}: aceite registrado para "${pc.titulo}" v${pc.ativa}. Este registro não autoriza publicação.`, pecaId: pc.id, versao: pc.ativa }
      : { id: uid('m'), autor: 'bot', botId: 'coordenacao', hora: hora(), texto: `Prévia de ${nomeM}: ajuste solicitado em "${pc.titulo}" v${pc.ativa}: "${texto}".`, pecaId: pc.id, versao: pc.ativa, sugestoes: [`Faz o ajuste: ${texto}`] };
    setEstado((s) => ({
      ...s,
      portal: [...(s.portal ?? []), r],
      pecas: tipo === 'ajuste' ? s.pecas.map((x) => (x.id === pc.id ? { ...x, status: 'esperando' } : x)) : s.pecas,
      threads: s.threads.map((t) => (t.id === pc.threadId ? { ...t, mensagens: [...t.mensagens, msg], atualizado: Date.now() } : t)),
    }));
    avisar(tipo === 'aprovou' ? 'Aprovação registrada' : 'Pedido de ajuste registrado');
  };

  if (portalPublico) {
    const m = estado.marcas.find((x) => x.id === portalPublico);
    return (
      <div className="app app-publico">
        {m ? <Portal estado={estado} marca={m} publico onAprovar={(pc) => retornoPortal(pc, 'aprovou')} onAjuste={(pc, t) => retornoPortal(pc, 'ajuste', t)} /> : <p className="pad">Link inválido.</p>}
        {toast && <div className="toast">{toast}</div>}
      </div>
    );
  }

  return (
    <div className={`app ${sideMobile ? 'side-aberta' : ''} ${painelAberto && vista === 'chat' ? 'com-painel' : ''}`}>
      {vista !== 'central' && <Sidebar
        estado={estado}
        marca={marca}
        vista={vista}
        trabalhando={ocupadoFora ? null : trabalhando}
        esperando={esperando}
        onMarca={(id) => {
          sairDoDossie();
          setOnboarding(false);
          const t = estado.threads.filter((x) => x.marcaId === id).sort((a, b) => b.atualizado - a.atualizado)[0];
          setEstado((s) => ({ ...s, marcaId: id, threadId: t?.id ?? null }));
          setVista('chat');
        }}
        onNovaMarca={() => {
          sairDoDossie();
          setOnboarding(true);
          setHomeBot('coordenacao');
          setEstado((s) => ({ ...s, threadId: null }));
          setVista('chat');
          setSideMobile(false);
        }}
        onApagarMarca={apagarMarca}
        onThread={abrirThread}
        onNovaThread={novaThread}
        onApagarThread={(id) => {
          const t = estado.threads.find((x) => x.id === id);
          const n = estado.pecas.filter((x) => x.threadId === id).length;
          if (!t || !window.confirm(`Apagar a conversa "${t.titulo}"${n ? ` e ${n} peça${n > 1 ? 's' : ''} dela` : ''}? Não dá para desfazer.`)) return;
          rascunhos.current.delete(JSON.stringify([t.marcaId, id, false]));
          setEstado((s) => ({ ...s, threads: s.threads.filter((x) => x.id !== id), pecas: s.pecas.filter((x) => x.threadId !== id), threadId: s.threadId === id ? null : s.threadId }));
          avisar('Conversa apagada');
        }}
        onResetarThread={(id) => {
          const t = estado.threads.find((x) => x.id === id);
          if (!t || !window.confirm(`Resetar "${t.titulo}"? As mensagens somem; as peças continuam na caixa de entrada.`)) return;
          mudarThread(id, (x) => ({ ...x, mensagens: [], pecaId: undefined }));
          avisar('Conversa resetada');
        }}
        onVista={(v) => { setVista(v); setSideMobile(false); }}
        onAba={(a) => { setAba(a); setPainelAberto(true); setVista('chat'); setSideMobile(false); }}
        totalBase={base.filter((a) => a.ativo).length}
        onSkin={() => setEstado((s) => ({ ...s, skin: s.skin === 'midnight' ? 'daylight' : 'midnight' }))}
        onConfig={() => setConfig(true)}
        nomeUsuario={perfil.nome}
      />}
      {config && (
        <Configuracoes
          estado={estadoComConexoes}
          onFechar={() => setConfig(false)}
          onSkin={() => setEstado((s) => ({ ...s, skin: s.skin === 'midnight' ? 'daylight' : 'midnight' }))}
          onConexoes={() => { setConfig(false); setVista('conexoes'); setSideMobile(false); }}
          onPerfil={setPerfil}
          onRefazerOnboarding={() => { setConfig(false); setMostrarOnboarding(true); }}
          onLarguraPadrao={() => setEstado((s) => ({ ...s, painel: SEED.painel }))}
          onReativarRegras={() => setEstado((s) => ({ ...s, pausadas: [] }))}
          onLimparVistas={() => { localStorage.removeItem('bot-design-tarefas-vistas'); setVistasOrg([]); }}
          onReset={() => { if (confirm('Apagar tudo e voltar aos dados de exemplo?')) { localStorage.removeItem(STORAGE_KEY); setEstado(SEED); setVista('chat'); setConfig(false); } }}
        />
      )}
      {sideMobile && <div className="veu-mobile" onClick={() => setSideMobile(false)} />}

      {vista === 'central' && <Central estado={estado} marca={marca}
        atividade={trabalho && { marcaId:trabalho.marcaId,tid:trabalho.tid,
          equipes:streamingMsg && streamingMsg.tid===trabalho.tid ? streamingMsg.equipes : undefined,
          etapa:streamingMsg && streamingMsg.tid===trabalho.tid ? streamingMsg.passos[streamingMsg.passos.length-1]?.rotulo : undefined }}
        onCliente={id=>{setEstado(s=>({...s, marcaId:id,threadId:null}));setOnboarding(false);}}
        onNova={()=>novaThread()} onContexto={()=>setVista('chat')}
        onCampanha={(tid,id,conversa)=>{abrirThread(tid);if(id)mudarThread(tid,t=>({...t,pecaId:id}));setAba('campanha');setPainelAberto(!conversa);}}/>}
      {vista === 'cronograma' && (
        <Cronograma estado={estado} marca={marca} externas={tarefasOrg.map((t) => ({ id: t.id, titulo: t.titulo, prazo: t.prazo, bot: agenteDaTarefa(t).bot, marcaId: marcaDaTarefa(t, estado.marcas)?.id ?? 'livre', abrir: () => abrirTarefa(t) }))} onSalvar={(itens: ItemCrono[]) => setEstado((s) => ({ ...s, cronograma: itens }))} onAbrirPeca={(id) => { setVista('chat'); abrirPeca(id); }} onMenuMobile={() => setSideMobile(true)} />
      )}
      {vista === 'portal' && (
        <Portal estado={estado} marca={marca} onAprovar={(pc) => retornoPortal(pc, 'aprovou')} onAjuste={(pc, t) => retornoPortal(pc, 'ajuste', t)} onMenuMobile={() => setSideMobile(true)} />
      )}
      {vista === 'inbox' && <Inbox estado={estado} esperando={esperando} onAbrir={(id) => abrirPeca(id)} onMenuMobile={() => setSideMobile(true)} />}
      {vista === 'equipe' && (
        <Equipe
          estado={estadoComConexoes}
          base={base}
          skills={skills}
          erroSkills={erroSkills}
          botId={equipeBot}
          onBot={setEquipeBot}
          onConexoes={() => setVista('conexoes')}
          onMenuMobile={() => setSideMobile(true)}
          onToggle={(a) =>
            setEstado((s) =>
              a.skill
                ? { ...s, pausadas: a.ativo ? [...(s.pausadas ?? []), a.id] : (s.pausadas ?? []).filter((x) => x !== a.id) }
                : { ...s, base: s.base.map((x) => (x.id === a.id ? { ...x, ativo: !x.ativo } : x)) },
            )
          }
          onRemover={(id) => setEstado((s) => ({ ...s, base: s.base.filter((x) => x.id !== id) }))}
          onNova={async (regra, b, skill) => {
            if (skill) {
              try {
                const cod = await gravarRegraNaSkill(skill, regra);
                recarregarSkills();
                avisar(`Gravada em ${skill}${cod.startsWith('L-') ? ` como ${cod}` : ''}`);
              } catch (e) {
                avisar(e instanceof Error ? e.message : 'Falha ao gravar na skill');
              }
              return;
            }
            setEstado((s) => ({ ...s, base: [...s.base, { id: uid('b'), bot: b, regra, fonte: 'adicionado à mão', ativo: true }] }));
          }}
        />
      )}
      {vista === 'conexoes' && (
        <Conexoes
          estado={estadoComConexoes}
          focoId={focoConexao}
          onMenuMobile={() => setSideMobile(true)}
          org={{ tarefas: tarefasOrg, fonte: fonteOrg, carregando: carregandoOrg, recarregar: puxarTarefas, abrir: abrirTarefa, nomeMarca: (t) => marcaDaTarefa(t, estado.marcas)?.nome }}
          atualizarConexoes={conexoes.atualizar}
          onReset={() => { if (confirm('Apagar tudo e voltar aos dados de exemplo?')) { rascunhos.current.clear(); localStorage.removeItem(STORAGE_KEY); setEstado(SEED); setVista('chat'); } }}
        />
      )}
      {vista === 'chat' && (
        <>
          <Chat
            key={`chat:${escopoConversa}`}
            ocupadoFora={ocupadoFora}
            memoria={onboarding ? undefined : { chave: escopoConversa, itens: rascunhos.current }}
            marca={marca}
            bots={estado.bots}
            bot={bot}
            thread={thread}
            pecas={estado.pecas.filter((p) => p.marcaId === marca.id)}
            trabalhando={!!trabalhando}
            passosVivos={ocupadoFora ? [] : passosVivos}
            streaming={streamingMsg && streamingMsg.tid === thread?.id ? streamingMsg : null}
            painelAberto={painelAberto}
            onboarding={onboarding}
            referencia={estudoSelecionado && { estudo: estudoSelecionado, destino: destinoReferencia(postVisivel?.tipo === 'post' ? pecaVisivel : undefined) }}
            onRemoverReferencia={() => setEstudoNoPedido(null)}
            onBot={setHomeBot}
            onEnviar={enviar}
            onSalvarEstudo={salvarEstudo}
            onAcaoMsg={acaoMsg}
            onAprendizado={decidirAprendizado}
            onAbrirPeca={abrirPeca}
            onTogglePainel={() => setPainelAberto((v) => !v)}
            onNovaThread={() => novaThread()}
            onMenuMobile={() => setSideMobile(true)}
            onThread={abrirThread}
            tarefas={tarefasOrg.filter((t) => !vistasOrg.includes(t.id) && (marca.id === 'livre' || marcaDaTarefa(t, estado.marcas)?.id === marca.id)).slice(0, 3).map((t) => ({ texto: `Fazer ${agenteDaTarefa(t).acao} da tarefa "${t.titulo.slice(0, 40)}" (${t.cliente})?`, abrir: () => abrirTarefa(t) }))}
            onAba={(a) => { setAba(a); setPainelAberto(true); }}
            onCentral={()=>{setVista('central');setSideMobile(false)}}
            onPortal={() => setVista('portal')}
            onCronograma={() => setVista('cronograma')}
          />
          {painelAberto && (
            <Panel
              key={`painel:${escopoConversa}`}
              aba={aba}
              thread={thread} retornos={estado.portal} onAbrirVersao={abrirPeca}
              marca={marca}
              bots={estado.bots}
              bot={bot}
              peca={peca}
              versao={versao}
              pecas={estado.pecas.filter((p) => p.marcaId === marca.id)}
              largura={estado.painel}
              onAba={setAba}
              onVersao={(n) => peca && mudarPeca(peca.id, (x) => ({ ...x, versaoVista: n }))}
              onEditar={editarConteudo}
              onAjuste={(t) => enviar(t, [])}
              onAprovar={aprovar}
              onUsarEstudo={usarEstudo}
              onEstudar={(a) => enviar('Estuda essa referência', a)}
              onAdaptar={adaptarPeloPainel}
              onImportar={(fs, pasta) => {
                if (trabalhando) return avisar('Espere o trabalho atual terminar');
                const b0 = thread?.botId ?? homeBot;
                const tid = garantirThread(pasta ? `Lê a marca nesta pasta: ${pasta}` : `Importar logo e manual (${fs?.length ?? 0} arquivo${fs?.length === 1 ? '' : 's'})`, b0);
                void rodarKit(tid, b0, fs ?? [], pasta);
              }}
              onLogo={async (f, papel) => {
                const res = await salvarLogo(f, marca, papel);
                if (res.url) {
                  mudarMarca(marca.id, (m) => comLogo(m, papel, res.url!));
                  avisar(`Logo para fundo ${papel} guardada${res.modelo ? ` (e no modelo ${res.modelo})` : ''}`);
                } else avisar(`Não salvei a logo: ${res.erro}`);
              }}
              onRemoverEstudo={(id) => mudarMarca(marca.id, (m) => ({ ...m, estudos: m.estudos.filter((e) => e.id !== id) }))}
              onAprendizado={(a) =>
                mudarMarca(marca.id, (m) => ({
                  ...m,
                  aprendizados:
                    a.tipo === 'novo'
                      ? [...m.aprendizados, { id: uid('ap'), bot: a.bot, regra: a.regra, origem: 'manual', ativo: true }]
                      : a.tipo === 'remover'
                        ? m.aprendizados.filter((x) => x.id !== a.id)
                        : m.aprendizados.map((x) => (x.id === a.id ? { ...x, ativo: !x.ativo } : x)),
                }))
              }
              onAbrirPeca={(id) => abrirPeca(id)}
              onFechar={() => setPainelAberto(false)}
              onResize={(e) => { drag.current = { x: e.clientX, w: estado.painel }; document.body.classList.add('arrastando'); }}
              onExpandir={() => setExpandido(true)}
            />
          )}
        </>
      )}

      <Rail estado={estado} vista={vista} esperando={esperando.length} nomeUsuario={perfil.nome} onVista={(v) => { setVista(v); setSideMobile(false); }} onConfig={() => setConfig(true)} />

      {expandido && vAtual && (
        <div className="modal" onClick={() => setExpandido(false)}>
          <div className="modal-caixa" onClick={(e) => e.stopPropagation()}>
            <header>
              <b>{peca?.titulo} · v{vAtual.n}</b>
              <button className="icone" onClick={() => setExpandido(false)} aria-label="Fechar"><X size={18} /></button>
            </header>
            <div className="modal-palco"><Preview c={vAtual.conteudo} marca={marca} onEditar={editarConteudo} /></div>
          </div>
        </div>
      )}
      {mostrarOnboarding && (
        <OnboardingInicial
          inicial={perfil}
          onConcluir={(p) => { setPerfil({ nome: p.nome, funcao: p.funcao }); setMostrarOnboarding(false); avisar(`Bem-vindo, ${p.nome}!`); }}
          onPular={() => setMostrarOnboarding(false)}
          onAbrirConexoes={() => { localStorage.setItem('pauta-bot:onboarded', '1'); setMostrarOnboarding(false); setVista('conexoes'); }}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
