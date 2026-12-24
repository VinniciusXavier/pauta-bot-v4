import type { MausColor } from './lib/mausBody';

export type BotId = 'web' | 'design' | 'motion' | 'coordenacao' | 'estrategia' | 'trafego' | 'social';
export type Skin = 'midnight' | 'daylight';

export interface Bot {
  id: BotId;
  nome: string;
  papel: string;
  cor: MausColor;
  faz: string;
  atalhos: string[];
  /** Agente desligado: some das listas; pedidos dele vão para outro agente (conversas antigas continuam abrindo). */
  desligado?: boolean;
}

export interface CorMarca {
  hex: string;
  nome: string;
}

export interface Aprendizado {
  id: string;
  bot: BotId | '*';
  regra: string;
  origem: 'ajuste' | 'estudo' | 'manual';
  ativo: boolean;
}

/** Estudo de referência (vindo do Pauta): o que adotar, o que evitar, cores e tags. */
export interface Estudo {
  id: string;
  titulo: string;
  origem: string;
  imagem?: string;
  fundo: string;
  cores: string[];
  adotar: string[];
  evitar: string[];
  tags: string[];
  data: string;
  usos: number;
  layoutPost?: 'redacao';
  /** Estudo completo da peça (método do Pauta: ficha de camadas + leitura do Opus). */
  analise?: Record<string, unknown>;
}

export interface Arquivo {
  id: string;
  nome: string;
  tipo: 'imagem' | 'pdf' | 'psd' | 'doc' | 'planilha' | 'link' | 'audio' | 'outro';
  tamanho?: string;
  url?: string;
  previewUrl?: string;
  cores?: string[];
  duracao?: number;
  /** Texto lido do documento (PDF, planilha, Word, Google Docs/Sheets/Slides). */
  texto?: string;
  referencias?: { nome: string; url: string; pagina?: number }[];
  links?: string[];
}

export interface Marca {
  id: string;
  nome: string;
  sigla: string;
  /** Squad da V4 (Expert, Black Ops, Growth Hack). */
  squad?: string;
  /** Logos reais (PNG transparente): uma para fundo escuro, outra para fundo claro. */
  logo?: { fundoEscuro?: string; fundoClaro?: string };
  /** Ícone quadrado do cliente (símbolo com contraste), usado no lugar da sigla. */
  icone?: string;
  segmento: string;
  publico: string;
  paleta: CorMarca[];
  fonteTitulo: string;
  fonteCorpo: string;
  tom: string;
  regras: string[];
  aprendizados: Aprendizado[];
  estudos: Estudo[];
  arquivos: Arquivo[];
  fontesPesquisa?: { titulo: string; url: string; leitura: string }[];
}

export interface Passo {
  ferramenta: string;
  rotulo: string;
}

export interface Pergunta {
  texto: string;
  opcoes: string[];
}

/** Uma pergunta do formulário que o agente monta no chat (você vai clicando e ele segue). */
export interface PerguntaForm {
  pergunta: string;
  opcoes: string[];
  /** unica = um clique avança; multipla = marca várias e confirma; texto = campo livre. */
  tipo?: 'unica' | 'multipla' | 'texto';
  /** Mostra o campo "Outro" para escrever. */
  outro?: boolean;
}

export interface Formulario {
  titulo?: string;
  perguntas: PerguntaForm[];
  respondido?: boolean;
}

/** Agentes especialistas trabalhando em paralelo, coordenados pelo agente principal. */
export interface MembroEquipe {
  id: string;
  especialista: string;
  titulo: string;
  estado: 'fila' | 'trabalhando' | 'revisao' | 'bloqueado' | 'cancelado' | 'pronto' | 'falhou';
  passo?: string;
  passos: number;
  motor?: string;
  inicio?: number;
  fim?: number;
}
export interface Equipe {
  id: string;
  objetivo?: string;
  membros: MembroEquipe[];
}

export interface Galeria {
  titulo?: string;
  imagens: { url: string; nome: string; caminho?: string }[];
  pasta?: string;
}

export interface EscolhaPasta {
  motivo?: string;
  sugestoes: string[];
  escolhida?: string;
}

export interface Mensagem {
  id: string;
  autor: 'voce' | 'bot';
  botId?: BotId;
  texto: string;
  hora: string;
  anexos?: Arquivo[];
  passos?: Passo[];
  pergunta?: Pergunta;
  estudoProposto?: Estudo;
  estudoSalvo?: boolean;
  pecaId?: string;
  versao?: number;
  usouEstudos?: string[];
  referencia?: { estudoId: string; destino: string };
  aprendizadoProposto?: { bot: BotId | '*'; regra: string; decidido?: 'sim' | 'nao' };
  sugestoes?: string[];
  /** Cartão interativo que o agente pediu para mostrar no chat (ex.: conectar Magnific). */
  cartao?: { tipo: 'conexao'; servico: 'magnific' | 'composio' | 'mcp' | 'ia'; motivo?: string; app?: string };
  formulario?: Formulario;
  galerias?: Galeria[];
  equipes?: Equipe[];
  escolhaPasta?: EscolhaPasta;
  /** Aviso de troca automática de IA (ex.: "Claude chegou no limite de uso. Segui com ChatGPT."). */
  aviso?: string;
}

export interface Thread {
  id: string;
  marcaId: string;
  botId: BotId;
  titulo: string;
  mensagens: Mensagem[];
  pecaId?: string;
  atualizado: number;
}

/* ---------- Peças (o que aparece na Tela) ---------- */

export type TipoSecao = 'hero' | 'prova' | 'beneficios' | 'galeria' | 'cta' | 'como' | 'oferta' | 'faq';

export interface SecaoLP {
  id: string;
  tipo: TipoSecao;
  titulo: string;
  texto: string;
  cta?: string;
  itens?: string[];
}

export type Formato = '4x5' | '1x1' | '9x16' | '16x9' | 'custom';

export interface ConteudoLP {
  tipo: 'lp';
  tema?: 'claro' | 'escuro';
  secoes: SecaoLP[];
  /** LP completa gerada pelo motor de Web (arquivo em public/lps). */
  html?: string;
  arquivo?: string;
  ideia?: string;
  figma?: string;
  /** Imagens planejadas pelo motor de Web (geradas sob pedido). */
  imagens?: { id: string; prompt: string; proporcao?: string }[];
  imagensGeradas?: boolean;
}

export interface ConteudoPost {
  tipo: 'post';
  formato: Formato;
  /** Tamanho final em px (obrigatório no formato 'custom'; nos outros vem do formato). */
  tamanho?: [number, number];
  /** Fontes escolhidas pelo motor quando não há marca (modo sem cliente). */
  fontes?: { titulo?: string; corpo?: string };
  /** Logo da peça ligado ou não (sem cliente começa sem). */
  semLogo?: boolean;
  selo: string;
  titulo: string;
  sub: string;
  cta: string;
  fundo: string;
  tinta: string;
  acento: string;
  alinhar: 'topo' | 'centro' | 'base';
  escala: number;
  foto: string;
  /** Composição do criativo completo. Sem layout = rascunho simples (versões antigas). */
  layout?: 'oferta' | 'editorial' | 'faixa' | 'arco' | 'redacao' | 'onda' | 'cartao';
  estudoId?: string;
  copyFixa?: boolean;
  acento2?: string;
  /** Selo de preço: destaque ("120") + tag ("MEGA") + valor ("R$99") + nota (quebra de objeção). */
  oferta?: { prefixo?: string; destaque?: string; tag?: string; valor: string; sufixo?: string; nota?: string } | null;
  /** Módulos específicos do briefing (cupons escalonados, escada de desconto por lote, cortesia). */
  modulos?: { tipo: 'cupons' | 'escada' | 'cortesia'; itens: { rotulo?: string; destaque: string; detalhe: string }[] } | null;
  /** Caixa alta no título quando a referência da marca usa (padrão). */
  estiloTitulo?: 'caixa-alta' | 'normal';
  itens?: string[];
  legal?: string;
  /** Foto a produzir (vira prompt de imagem depois). */
  fotoDesc?: string;
  ideia?: string;
  legenda?: string;
  /** Arte final renderizada pelo PhotoCraft CLI (PNG e PSD editável). */
  renderUrl?: string;
  psdUrl?: string;
  pastaSaida?: string;
}

export interface Cena {
  id: string;
  tempo: string;
  visual: string;
  tela: string;
  voz: string;
  foto: string;
  efeito?: string;
  curva?: string;
  sfx?: string;
}

export interface Gancho {
  categoria: string;
  fala: string;
  tela: string;
  primeiroQuadro?: string;
  audio?: string;
  nota?: number;
}

export interface ConteudoVideo {
  tipo: 'video';
  cenas: Cena[];
  /** Preenchido pelo motor de Motion (skill motion). */
  ideia?: string;
  formato?: string;
  ganchos?: Gancho[];
  escolhido?: number;
  loop?: { narrado?: string; visual?: string };
  trilha?: string;
  legenda?: string;
  /** Vídeo produzido (EffectCraft/FilmCraft) depois do roteiro aprovado. */
  videoUrl?: string;
  capaUrl?: string;
  producao?: string;
  /** Parciais da produção: voz pronta (ElevenLabs) e último quadro gerado. */
  vozUrl?: string;
  quadroUrl?: string;
}

export interface ItemPlano {
  id: string;
  texto: string;
  bot: BotId;
  feito: boolean;
  /** Tema, objetivo e por que agora. */
  detalhe?: string;
}

export interface ConteudoPlano {
  tipo: 'plano';
  resumo?: string;
  secoes?: { titulo: string; conteudo: string }[];
  itens: ItemPlano[];
  /** Documento oficial V4 Borges&Co. (Check-in ou Briefing em HTML imprimível em PDF). */
  htmlDocUrl?: string;
  tipoDoc?: 'checkin' | 'briefing_criativos' | 'briefing_lp' | 'briefing_video';
  dadosDoc?: Record<string, unknown>;
}

export type Conteudo = ConteudoLP | ConteudoPost | ConteudoVideo | ConteudoPlano;

export interface Versao {
  n: number;
  nota: string;
  hora: string;
  conteudo: Conteudo;
}

export interface Peca {
  id: string;
  marcaId: string;
  threadId: string;
  botId: BotId;
  titulo: string;
  destino: string;
  versoes: Versao[];
  ativa: number;
  versaoVista?: number;
  status: 'rascunho' | 'esperando' | 'aprovada';
}

export interface Integracao {
  id: string;
  nome: string;
  grupo: 'Estúdio local' | 'Oficiais' | 'IA com crédito' | 'Publicação' | 'Composio';
  categoria?: string;
  papel: string;
  status: 'conectada' | 'local' | 'falta';
  custo?: 'grátis' | 'crédito';
  dominio?: string;
  bots: BotId[];
  chave?: string;
}

/** Aprendizado do Vinicius que vale para todas as marcas (base de cada bot). */
export interface AprendizadoBase {
  id: string;
  bot: BotId | '*';
  regra: string;
  fonte: string;
  ativo: boolean;
  /** Preenchido quando a regra é lida ao vivo de uma skill. */
  skill?: string;
}

export interface Estado {
  skin: Skin;
  painel: number;
  marcaId: string;
  threadId: string | null;
  bots: Bot[];
  marcas: Marca[];
  threads: Thread[];
  pecas: Peca[];
  integracoes: Integracao[];
  base: AprendizadoBase[];
  /** Clientes apagados pelo Vinicius (inclusive os de exemplo do código, que não voltam ao recarregar). */
  marcasApagadas?: string[];
  /** Regras de skill pausadas só no Pauta Bot (a skill não muda). */
  pausadas?: string[];
  /** Cronograma: cartões por cliente (A fazer → Fazendo → Feito), com data. */
  cronograma?: ItemCrono[];
  /** Pedidos de ajuste e aprovações vindos do Portal do cliente. */
  portal?: RetornoPortal[];
}

export type ColunaCrono = 'fazer' | 'fazendo' | 'feito';
export interface ItemCrono {
  id: string;
  marcaId: string;
  titulo: string;
  bot: BotId;
  coluna: ColunaCrono;
  /** Data no formato AAAA-MM-DD. */
  data: string;
  pecaId?: string;
  /** De onde veio (ex.: eKyte). */
  origem?: string;
}
export interface RetornoPortal {
  /** Retornos anteriores sem versão não aprovam conteúdo novo. */
  versao?: number;
  id: string;
  pecaId: string;
  tipo: 'aprovou' | 'ajuste';
  texto?: string;
  hora: string;
}
