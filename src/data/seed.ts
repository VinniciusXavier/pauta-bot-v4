import type { Bot, Estado } from '../types';
import { BASE, INTEGRACOES } from './base';
import type { Marca } from '../types';
import { CLIENTES } from './clientes';
import { CLIENTES_BLACKOPS } from './clientes-blackops';
import { CLIENTES_EXPERT } from './clientes-expert';
import { CLIENTES_GROWTH } from './clientes-growth';
import { CLIENTES_GROWTH_MASTERS } from './clientes-growth-masters';
import LOGOS_DRIVE from './logos-drive.json';

/** Logos e ícones tirados das pastas de Identidade Visual no Drive da V4 (só preenchem o que falta). */
const comLogoDrive = (m: Marca): Marca => {
  const d = (LOGOS_DRIVE as Record<string, { fundoClaro?: string; fundoEscuro?: string; icone?: string }>)[m.id];
  if (!d) return m;
  return { ...m, icone: m.icone ?? d.icone, logo: { ...(d.fundoClaro || d.fundoEscuro ? { fundoClaro: d.fundoClaro, fundoEscuro: d.fundoEscuro } : {}), ...m.logo } };
};

const comSquad = (lista: Marca[], squad: string) => lista.map((m) => comLogoDrive({ ...m, squad }));
// Função (e não constante no topo): no build "limpo" ela nunca é chamada e o compilador
// descarta todos os dados de clientes da V4 do pacote.
const montarSquads = () => [
  ...comSquad(CLIENTES_EXPERT, 'Expert'),
  ...comSquad(CLIENTES_BLACKOPS, 'Black Ops'),
  ...comSquad(CLIENTES_GROWTH, 'Growth Hack'),
  ...comSquad(CLIENTES_GROWTH_MASTERS, 'Growth Masters'),
];
/** Squad conferido na pasta do Drive da V4 (cliente cadastrado em clientes.ts). */
const SQUAD_DRIVE: Record<string, string> = {
  'gaya-spa': 'Growth Masters', 'atlas-coberturas': 'Growth Masters', 'barateiro-acessorios': 'Growth Masters',
  'gold-grill': 'Growth Masters', 'guilherme-gabriel': 'Growth Masters', getzip: 'Growth Masters',
  // Só têm pasta em "3. Pontual › Saber" (projeto pontual de diagnóstico).
  natlaser: 'Pontual', 'mercado-fotografico': 'Pontual', 'dv-turbo': 'Pontual', 'holam-tour': 'Pontual',
};
/** Todos os clientes: os dos squads da V4 (versão mais completa vence) + os outros projetos. */
/** Sem cliente: peça avulsa (criativo, vídeo, LP) com estilo escolhido pelo pedido, sem logo nem regra de marca. */
export const LIVRE: Marca = {
  id: 'livre', nome: 'Sem cliente', sigla: '—', squad: 'Sem cliente',
  segmento: 'Livre (definido pelo pedido)', publico: 'Definido pelo pedido',
  paleta: [], fonteTitulo: 'A definir pelo pedido', fonteCorpo: 'A definir pelo pedido',
  tom: 'Definido pelo pedido', regras: [], aprendizados: [], estudos: [], arquivos: [],
};

const MODO_LIMPO = import.meta.env.VITE_MODO_BASE === 'limpo';
export const MODO_BASE_LIMPO = MODO_LIMPO;

const montarClientesV4 = (): Marca[] => {
  const squads = montarSquads();
  const noSquad = new Set(squads.map((m) => m.id));
  return [
    ...CLIENTES.filter((m) => !noSquad.has(m.id)).map((m) => comLogoDrive({ ...m, squad: SQUAD_DRIVE[m.id] ?? 'Outros projetos' })),
    ...squads,
  ];
};

export const MARCAS: Marca[] = MODO_LIMPO ? [LIVRE] : [LIVRE, ...montarClientesV4()];

export const FOTOS = {
  pergolado: 'linear-gradient(160deg, #9fb4c2 0%, #6f8797 38%, #3c4a52 62%, #20272c 100%)',
  fachada: 'linear-gradient(200deg, #d9d2c4 0%, #b7a990 40%, #6b5c48 75%, #2e261d 100%)',
  noite: 'linear-gradient(170deg, #26313a 0%, #1a2128 45%, #3b2a1d 80%, #c8742c 140%)',
  chuva: 'linear-gradient(180deg, #7d8a93 0%, #4b565e 55%, #262d33 100%)',
  pele: 'linear-gradient(150deg, #f6e3da 0%, #e9c9c1 45%, #b5838d 100%)',
  clinica: 'linear-gradient(200deg, #fff8f4 0%, #e9d7d2 50%, #9d7c84 100%)',
};

export const PAUTA: Bot = {
  id: 'coordenacao',
  nome: 'Pauta',
  papel: 'Seu braço direito',
  cor: 'purple',
  faz: 'Toca a operação: divide o trabalho entre o time, cobra prazos e só te chama para decidir.',
  atalhos: ['Plano da semana', 'O que falta aprovar?', 'Resumo para o cliente', 'Dividir tarefas do time'],
};

export const BOTS: Bot[] = [
  PAUTA,
  {
    id: 'web',
    nome: 'Web',
    papel: 'Landing pages',
    cor: 'blue',
    faz: 'Estrutura LPs no Figma, escreve as dobras e gera HTML/Elementor.',
    atalhos: ['LP de campanha', 'Revisar dobra hero', 'Versão mobile', 'Gerar HTML'],
  },
  {
    id: 'design',
    nome: 'Design',
    papel: 'Criativos',
    cor: 'pink',
    faz: 'Cria posts, carrosséis e anúncios em camadas no PhotoCraft.',
    atalhos: ['Post 4:5 para Meta Ads', 'Carrossel', 'Story 9:16', 'Variação A/B'],
  },
  {
    id: 'motion',
    nome: 'Motion',
    papel: 'Vídeo e animação',
    cor: 'teal',
    faz: 'Roteiro cena a cena, ganchos e direção de animação.',
    atalhos: ['Reel 30s', 'Gancho de 3s', 'Animar o post', 'Narração PT-BR'],
  },
  {
    id: 'estrategia',
    nome: 'Estratégia',
    papel: 'Pesquisa e copy',
    cor: 'cyan',
    faz: 'Pesquisa o nicho e a concorrência, define o ângulo e escreve a copy.',
    atalhos: ['Análise da concorrência', 'Persona e dor', '5 ganchos', 'Copy do anúncio'],
  },
  {
    id: 'trafego',
    desligado: true, // fora da área do Vinicius por enquanto: pedidos de mídia paga vão para Estratégia
    nome: 'Tráfego',
    papel: 'Anúncios pagos',
    cor: 'blue',
    faz: 'Monta campanhas com teto de gasto e só publica com a sua autorização.',
    atalhos: ['Plano de campanha', 'Públicos', 'Teste A/B', 'Relatório de custo'],
  },
  {
    id: 'social',
    nome: 'Social Media',
    papel: 'Calendário e legendas',
    cor: 'pink',
    faz: 'Monta o calendário editorial, escreve legendas e organiza o que vai ao ar.',
    atalhos: ['Calendário da semana', 'Legendas', 'Melhores horários', 'Linha editorial'],
  },
];

export const SEED: Estado = {
  skin: 'midnight',
  painel: 460,
  marcaId: MARCAS[0]?.id ?? '',
  threadId: null,
  bots: BOTS,
  marcas: MARCAS,
  threads: [],
  pecas: [],
  integracoes: INTEGRACOES,
  base: BASE,
};
