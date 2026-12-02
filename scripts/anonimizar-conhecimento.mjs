// Conhecimento anônimo para a edição limpa: estilos, estudos e aprendizados dos clientes SEM nome, logo, imagem ou arquivo.
// Quem usa o app aprende com as peças reais da casa sem saber de qual cliente vieram.
//   node scripts/anonimizar-conhecimento.mjs <pastaDestino>   → grava biblioteca/ e runtime/skills/ anônimos em <pastaDestino>
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Palavras comuns de nome de empresa: não são marca sozinhas (não apagar "clínica", "spa", "motos"...). */
export const GENERICAS = new Set(`
a o e de da do das dos em para com por the and of & ltda me eireli sa s.a. grupo group cia companhia empresa empresas
clinica clínica clinicas odonto odontologia dental dentista estetica estética saude saúde medicina medico médico medica dra dr doutor doutora
hospital laboratorio laboratório instituto centro escola colegio colégio curso cursos educacao educação faculdade universidade academia
advogado advogados advocacia juridico jurídico contabil contábil contabilidade consultoria assessoria seguros seguro corretora imoveis imóveis imobiliaria imobiliária
construtora construcao construção engenharia arquitetura moveis móveis planejados decor decoracao decoração casa lar home design studio estudio estúdio
loja lojas store shop outlet boutique moda fashion roupas calcados calçados joias acessorios acessórios presentes brindes
auto autos pecas peças motos moto motors motor carros veiculos veículos pneus oficina scooters eletricas elétricas
cafe café restaurante pizzaria hamburgueria bar food foods alimentos gastronomia gastronomico gastronômico doces bolos
pet pets brinquedos petshop veterinaria veterinária agro agricola agrícola rural
tech tecnologia digital solucoes soluções sistemas software telecom internet fibra net energia solar
beleza spa salao salão barbearia cabelo cabelos day turismo viagens tour tours hotel pousada eventos festa festas
industria indústria industrial embalagens pack plasticos plásticos pvc metal metais aco aço ferro madeira
brasil brasileira brasileiro nacional sul norte nordeste minas rio paulo sao são santa santo vale serra ponta
mais novo nova bem vida life plus pro max top prime premium gold real super mega center club clube
quality inter global mundo world best express online virtual space
maquinas máquinas servicos serviços velas vela full foco medicos médicos equipamentos distribuidora esquadrias uniformes uniforme sports sport
valores psicologia controle harmonia fitness templates template prontos hubs hub webp comercial textil têxtil star medic medical
fabrica fábrica campo verde ponto barra cheia graca graça troca protecao proteção veicular feliz comunidade mercado sorte grao grão
`.split(/\s+/).filter(Boolean));

const sem = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Variantes de um nome de cliente que precisam sumir do texto. */
function variantes(nome) {
  const out = new Set();
  const limpo = String(nome || '').replace(/^\s*[\d,\s.]+\.\s*/, '').trim();
  if (!limpo) return out;
  const partes = [limpo, ...limpo.split(/\s*(?:\/|\||\(|\)|,|–|—| - )\s*/)].map((p) => p.trim()).filter((p) => p.length >= 3);
  for (const p of partes) {
    out.add(p);
    out.add(p.replace(/^@/, ''));
    const tokens = p.split(/[\s.@_-]+/).filter(Boolean);
    for (const t of tokens) if (t.length >= 4 && !GENERICAS.has(sem(t)) && !/^\d+$/.test(t)) out.add(t);
  }
  return out;
}

/**
 * corpus: texto (sem acento, minúsculo) de cada cliente. Palavra solta que aparece nos textos de 3+ clientes
 * é palavra comum ("verde", "campo", "mercado"), não marca: só o nome completo some.
 */
function montarApagador(nomes, corpus = []) {
  const emQuantos = (v) => {
    const re = new RegExp(`(?<![\p{L}\p{N}])${esc(sem(v))}(?![\p{L}\p{N}])`, 'u');
    let n = 0;
    for (const t of corpus) if (re.test(t) && ++n >= 3) break;
    return n;
  };
  const todas = [...new Set(nomes.flatMap((n) => [...variantes(n)]))]
    .filter((v) => v.length >= 3 && !GENERICAS.has(sem(v)))
    .filter((v) => /[s.@]/.test(v.trim()) || emQuantos(v) < 3)
    .sort((a, b) => b.length - a.length);
  // Sem acento e sem caixa: "Gaya", "GAYA" e "gáya" caem iguais. Limite de palavra para não comer pedaço de outra palavra.
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${todas.map((v) => esc(v)).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  const contagem = new Map();
  const apagar = (txt) =>
    String(txt ?? '')
      .replace(re, (m) => {
        contagem.set(m, (contagem.get(m) ?? 0) + 1);
        return 'a marca';
      })
      .replace(/(?:[A-Za-z]:)?[\\/]?(?:[\w.\- ]+[\\/])+[\w.\- ]+\.(?:psd|psb|tiff?|ai|pdf|png|jpe?g|webp|gif|mp4|mov|svg)\b/gi, 'arquivo da peça')
      .replace(/\b[\w.\-]+\.(?:psd|psb|tiff?|ai|pdf|png|jpe?g|webp|gif|mp4|mov|svg)\b/gi, 'arquivo da peça')
      .replace(/\bV4(?: Company| Borges ?(?:&|&amp;) ?Co)?\b/g, 'agência')
      .replace(/\bvin[ií]cius\b/gi, 'o designer')
      .replace(/\b(a marca)(?:\s+a marca)+\b/gi, '$1')
      .replace(/\b(?:de|do) a marca\b/g, 'da marca')
      .replace(/\b(?:em|no) a marca\b/g, 'na marca')
      .replace(/\bao a marca\b/g, 'à marca')
      .replace(/\bpelo a marca\b/g, 'pela marca');
  return { apagar, contagem, total: todas.length };
}

async function carregarClientes() {
  const saida = path.join(os.tmpdir(), `pb-dados-clientes-${process.pid}.mjs`);
  execSync(`npx esbuild scripts/dados-clientes.ts --bundle --platform=node --format=esm --outfile="${saida}" --log-level=warning --loader:.png=empty`, { cwd: RAIZ, stdio: 'inherit' });
  const m = await import(pathToFileURL(saida).href);
  fs.rmSync(saida, { force: true });
  return m.TODOS;
}

const limparTexto = (apagar, v) => (typeof v === 'string' ? apagar(v) : Array.isArray(v) ? v.map((x) => limparTexto(apagar, x)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, limparTexto(apagar, x)])) : v);

/** Modelos de cliente viram modelos por segmento (sem logo, foto ou arquivo). */
const MODELOS = [
  { de: 'criativos-gaya-spa', para: 'criativos-modelo-day-spa', titulo: 'Modelo day spa', resumo: 'day spa premium (vale-presente e agendamento)' },
  { de: 'criativos-virtual-space', para: 'criativos-modelo-provedor-internet', titulo: 'Modelo provedor de internet', resumo: 'provedor de fibra regional (oferta de plano + sorteio)' },
  { de: 'criativos-xavier-webp', para: 'criativos-modelo-carrossel-ia', titulo: 'Modelo carrossel de IA e design', resumo: 'perfil de autoridade sobre IA e design (carrossel escuro em camadas)' },
];

function anonimizarModelo(apagar, origem, destino, mod) {
  fs.rmSync(destino, { recursive: true, force: true });
  fs.mkdirSync(destino, { recursive: true });
  const md = fs.readFileSync(path.join(origem, 'SKILL.md'), 'utf8');
  const corpo = md
    .replace(/^---[\s\S]*?---\s*/, '')
    .split(/\r?\n/)
    // Linhas que apontam para arquivo do cliente (logo, pasta de posts) ou pessoa saem inteiras.
    .filter((l) => !/assets\/|C:[\\/]|\.png|\.psd|\.jpe?g|^\s*-\s*(?:Logo|Para fundo (?:claro|escuro))\s*:|rosto dele|Pasta dos posts/i.test(l))
    .join('\n');
  const cabeca = `---\nname: ${mod.para}\ndescription: "${mod.titulo}: estrutura, receita, tipografia por papel e regras aprendidas em peças aprovadas de um cliente real de ${mod.resumo}. Cliente anônimo: use a ESTRUTURA como ponto de partida e aplique a identidade da marca do pedido (logo, cores e fontes dela). O processo é o da skill criativos."\nuser-invocable: true\nargument-hint: "[pedido do criativo] para usar este modelo numa marca"\n---\n\n`;
  const texto = apagar(corpo)
    .replace(/^#\s.*$/m, `# ${mod.para} · ${mod.titulo}`)
    .replace(/Oferta e textos legais daqui são reais \(podem ir na peça\)\./g, 'Ofertas e textos daqui são exemplos do cliente original: troque pelos da marca do pedido.');
  fs.writeFileSync(path.join(destino, 'SKILL.md'), cabeca + texto);
  const dirEst = path.join(origem, 'estudos');
  if (fs.existsSync(dirEst)) {
    fs.mkdirSync(path.join(destino, 'estudos'), { recursive: true });
    fs.readdirSync(dirEst).filter((f) => f.endsWith('.json')).forEach((f, i) => {
      const j = JSON.parse(fs.readFileSync(path.join(dirEst, f), 'utf8'));
      delete j.imagem;
      const limpo = limparTexto(apagar, { ...j, id: `${mod.para}-${i + 1}`, origem: 'peça aprovada de cliente (anônimo)' });
      fs.writeFileSync(path.join(destino, 'estudos', `estudo-${i + 1}.json`), JSON.stringify(limpo, null, 2));
    });
  }
}

export async function gerarConhecimentoAnonimo(destino, { log = console.log } = {}) {
  const clientes = await carregarClientes();
  const estilos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'biblioteca', 'estilos.json'), 'utf8'));
  const listaV4 = JSON.parse(fs.readFileSync(path.join(RAIZ, 'scripts', 'clientes-v4.json'), 'utf8'));
  const nomes = [
    ...clientes.map((c) => c.nome),
    ...clientes.map((c) => c.id.replace(/-/g, ' ')),
    ...estilos.estilos.map((e) => e.cliente),
    ...listaV4.map((x) => x[1]),
    'Xavier', '@xavier.webp', 'xavier.webp', 'Borges', 'Gaya', 'Virtual Space Telecom', 'Virtual Space',
  ];
  const porGrupo = new Map();
  const juntar = (k, t) => porGrupo.set(sem(k), (porGrupo.get(sem(k)) ?? '') + ' ' + sem(t));
  for (const e of estilos.estilos) juntar(e.cliente, `${e.segmento} ${e.estilo}`);
  for (const c of clientes) juntar(c.nome, JSON.stringify({ s: c.segmento, e: c.estudos, a: c.aprendizados }));
  const { apagar, contagem, total } = montarApagador(nomes, [...porGrupo.values()]);

  // 1. Estilos da casa: grupo anônimo por cliente, sem pasta nem arquivo.
  const grupoDe = new Map();
  const grupo = (chave) => {
    const k = sem(String(chave ?? ''));
    if (!grupoDe.has(k)) grupoDe.set(k, `g${String(grupoDe.size + 1).padStart(3, '0')}`);
    return grupoDe.get(k);
  };
  const nomesSem = new Set(nomes.flatMap((n) => [...variantes(n)]).map(sem));
  const estilosAnon = {
    schema: estilos.schema,
    origem: `Estudo de ${estilos.estilos.length} criativos reais de clientes de agência (anônimos: sem nome, logo, foto ou arquivo)`,
    familias: limparTexto(apagar, estilos.familias),
    estilos: estilos.estilos.map((e, i) => ({
      id: `estilo-${String(i + 1).padStart(3, '0')}`,
      grupo: grupo(e.cliente),
      segmento: apagar(e.segmento),
      familia: apagar(e.familia),
      palavras: (e.palavras ?? []).filter((w) => !nomesSem.has(sem(w)) && apagar(w) === w),
      paleta: e.paleta,
      estilo: apagar(e.estilo),
    })),
  };

  // 2. Repertório: estudos de peça (adotar/evitar/análise) e aprendizados, por segmento.
  const estudos = [];
  const grupos = [];
  for (const c of clientes) {
    const g = grupo(c.nome);
    const segmento = apagar(c.segmento ?? '');
    const aprendizados = (c.aprendizados ?? []).filter((a) => a.ativo !== false).map((a) => apagar(a.regra));
    if (aprendizados.length) grupos.push({ grupo: g, segmento, aprendizados });
    for (const e of c.estudos ?? []) {
      estudos.push(limparTexto(apagar, {
        id: `rep-${String(estudos.length + 1).padStart(4, '0')}`,
        grupo: g,
        segmento,
        titulo: apagar(e.titulo).replace(/^\s*a marca\s*[–—:|-]\s*/i, '').replace(/^\w/, (c) => c.toUpperCase()),
        fundo: e.fundo,
        cores: e.cores,
        adotar: e.adotar,
        evitar: e.evitar,
        tags: (e.tags ?? []).filter((t) => !/^estudo V4$/i.test(t)),
        ...(e.layoutPost ? { layoutPost: e.layoutPost } : {}),
        ...(e.analise ? { analise: e.analise } : {}),
      }));
    }
  }
  const repertorio = {
    origem: `Estudos de ${estudos.length} peças reais de ${clientes.length} clientes de agência (anônimos: sem nome, logo, foto ou arquivo)`,
    grupos,
    estudos,
  };

  fs.mkdirSync(path.join(destino, 'biblioteca'), { recursive: true });
  fs.writeFileSync(path.join(destino, 'biblioteca', 'estilos.json'), JSON.stringify(estilosAnon));
  fs.writeFileSync(path.join(destino, 'biblioteca', 'repertorio.json'), JSON.stringify(repertorio));

  // 3. Modelos de cliente → modelos por segmento.
  for (const mod of MODELOS) {
    const origem = path.join(RAIZ, 'runtime', 'skills', mod.de);
    if (fs.existsSync(origem)) anonimizarModelo(apagar, origem, path.join(destino, 'runtime', 'skills', mod.para), mod);
  }

  const top = [...contagem.entries()].sort((a, b) => b[1] - a[1]);
  log(`  • conhecimento anônimo: ${estilosAnon.estilos.length} estilos, ${estudos.length} estudos, ${grupos.length} grupos com aprendizados, ${MODELOS.length} modelos (${total} variantes de nome apagadas; ${top.reduce((a, x) => a + x[1], 0)} trocas)`);
  return { top, nomes, modelos: MODELOS };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const destino = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'pauta-bot-conhecimento'));
  const r = await gerarConhecimentoAnonimo(destino);
  console.log('destino:', destino);
  console.log('mais trocados:', r.top.slice(0, 60).map(([k, n]) => `${k}×${n}`).join(', '));
}
