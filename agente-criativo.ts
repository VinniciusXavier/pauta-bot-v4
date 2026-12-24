/**
 * Agente de criativo: depois da 1ª montagem, o caminho não é fixo, mas segue uma lógica de diretor de arte.
 * - CRÍTICO separado (não fez a peça): olha o PNG, dá nota 0-10, classifica cada defeito por CAMADA
 *   (ideia → imagem → composição → execução) e compara com a versão anterior (o que resolveu, o que persiste).
 * - DIRETOR: ataca primeiro a camada mais profunda que tem defeito que pesa. Corrigir execução antes de
 *   resolver a composição é desperdício (a composição nova refaz a execução junto).
 *   Ações: aprovar · corrigir (execução) · nova_foto (imagem) · refazer (ideia/composição) · entregar_melhor.
 * - Se a ação não resolveu a camada e a nota não subiu, sobe um degrau (corrigir → refazer) ou para.
 * Cada tentativa fica em tentativas/vN; no fim a de maior nota vira arte.png/arte.psd.
 */
import fs from 'node:fs';
import path from 'node:path';
import { rodarClaude } from './motor-ia';

export type Camada = 'ideia' | 'imagem' | 'composicao' | 'execucao';
export type Problema = { onde: string; defeito: string; correcao: string; camada?: Camada; grave?: boolean; impacto?: 'alto' | 'baixo' };
export type Critica = { nota: number; problemas: Problema[]; acertos: string[]; resumo: string; resolvidos: string[]; persistem: string[] };
export type Acao = 'aprovar' | 'corrigir' | 'refazer' | 'nova_foto' | 'entregar_melhor';
export type Passo = { n: number; acao: string; nota?: number; motivo: string; camada?: Camada };

export type CtxAgente = {
  pasta: string;
  w: number;
  h: number;
  marca: string;
  formato: string;
  copy: unknown;
  pedido?: string;
  contratoCriativo?: string; // mesmo contrato compacto que orientou a montagem
  regras: string; // regras duras + lições + modelo da marca
  temFoto: boolean;
  dossie?: string; // histórico e decisões da conversa (fim do telefone sem fio)
  referenciaMarca?: string; // imagem de estudo aprovado da marca para comparação visual
  /** Montagem do zero (Opus). `extra` vai no prompt; `foto` troca a foto usada. */
  montar: (extra: string, foto?: string) => Promise<{ notas: string[]; pendencias: string[] }>;
  /** Ajuste pontual do montar.py (Sonnet). */
  corrigir: (problemas: Problema[]) => Promise<{ notas: string[]; pendencias: string[] }>;
  /** Checagem dura pelo código (logo real, seta, eyebrow). */
  checar: () => string[];
  progresso: (linha: string) => void;
};

const NOTA_OK = 8;
const MAX_PASSOS = 4;
const ORCAMENTO_MS = 30 * 60_000;
/** Ordem de profundidade: a de cima manda nas de baixo. */
const ORDEM: Camada[] = ['ideia', 'imagem', 'composicao', 'execucao'];
const ACAO_DA_CAMADA: Record<Camada, Acao> = { ideia: 'refazer', imagem: 'nova_foto', composicao: 'refazer', execucao: 'corrigir' };
const NOME: Record<Camada, string> = { ideia: 'ideia', imagem: 'imagem', composicao: 'composição', execucao: 'execução' };

export function extrairJson(txt: string): any {
  const t = txt.replace(/```(?:json)?/g, '');
  return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
}

const camadaValida = (c: unknown): Camada => (ORDEM.includes(c as Camada) ? (c as Camada) : 'execucao');

/** Camada mais profunda entre os defeitos que pesam (graves ou de impacto alto). */
export function camadaAlvo(problemas: Problema[]): Camada | undefined {
  const pesam = problemas.filter((p) => p.grave || p.impacto !== 'baixo');
  for (const c of ORDEM) if (pesam.some((p) => p.camada === c)) return c;
  return undefined;
}

async function criticar(ctx: CtxAgente, rodada: number, anterior?: Critica): Promise<Critica> {
  const png = path.join(ctx.pasta, 'arte.png');
  const duras = ctx.checar();
  const temRef = !!(ctx.referenciaMarca && fs.existsSync(ctx.referenciaMarca));
  const prompt = `Você é o CRÍTICO de arte da agência. Você NÃO fez esta peça e não tem apego a ela. Seu trabalho é achar o que um diretor de criação exigente reprovaria.

Abra a peça com a ferramenta Read: ${png}
${temRef ? `Abra também esta referência aprovada da marca para comparar fidelidade visual (paleta, tipografia, clima, acabamento): ${ctx.referenciaMarca}` : ''}
Formato: ${ctx.w}x${ctx.h} px (${ctx.formato}) · Marca: ${ctx.marca}
Copy aprovada (o texto da peça tem que ser este, literal): ${JSON.stringify(ctx.copy)}
${ctx.pedido ? `Pedido do usuário: "${ctx.pedido}"` : ''}
${ctx.dossie ? `\n${ctx.dossie}\n` : ''}

REGRAS DA CASA E DA MARCA (violação = defeito grave):
${ctx.regras.slice(0, 9000)}

${duras.length ? `A checagem automática do código já achou (são graves, inclua): ${duras.join('; ')}` : ''}
${anterior ? `VERSÃO ANTERIOR tinha estes defeitos: ${JSON.stringify(anterior.problemas.map((p) => p.defeito))}
Diga quais foram RESOLVIDOS e quais PERSISTEM nesta versão. Julgue a peça como está, sem ponto por esforço.` : ''}

COMO DAR A NOTA (0 a 10, seja duro; 7 é "ok genérico", não é bom):
- Leitura em 1 segundo no celular: hierarquia clara, título lido primeiro, CTA achável. (peso alto)
- Fidelidade à marca: logo real visível, paleta, fontes e receita do modelo. (peso alto)
- Execução: contraste de texto ≥ 4,5:1, nada cortado, alinhamento, respiro, safe zone do formato.
- Ideia e força visual: tem um conceito ou é layout de template? Foto/composição com profundidade ou chapado?
- Anti-slop: eyebrow, setas, emoji, barrinha decorativa, caixa com borda de enfeite, cara de IA genérica = desconto forte.
Qualquer defeito grave limita a nota a no máximo 6. Texto encostado na borda ou cortado é grave.

CLASSIFIQUE CADA DEFEITO PELA CAMADA (a causa, não o sintoma):
- "ideia": não tem conceito, não conversa com a oferta/público, peça genérica que serviria para qualquer marca.
- "imagem": foto ausente, genérica, com cara de IA, que não mostra o que se vende, ou com qualidade ruim.
- "composicao": hierarquia, distribuição do espaço, peso visual, layout de template, elementos que disputam atenção.
- "execucao": contraste, tamanho, cor, alinhamento, corte, espaçamento, detalhe de camada. Resolve mexendo em valores.
"impacto": "alto" se sozinho derruba a peça; "baixo" se é acabamento.

Responda SÓ com JSON:
{"nota":0,"resumo":"1 frase","acertos":["máx 3"],"resolvidos":["defeito da versão anterior que sumiu"],"persistem":["defeito da versão anterior que continua"],
"problemas":[{"camada":"ideia|imagem|composicao|execucao","onde":"camada ou região","defeito":"o que está errado","correcao":"o que fazer, concreto (valores, posição, cor)","grave":true,"impacto":"alto|baixo"}]}`;
  const pastasCritico = temRef ? [ctx.pasta, path.dirname(ctx.referenciaMarca!)] : [ctx.pasta];
  const chamar = () => rodarClaude(prompt, {
    pasta: ctx.pasta,
    papel: 'execucao',
    modelo: 'claude-opus-5-5',
    ferramentas: 'Read',
    permitir: 'Read',
    pastas: pastasCritico,
    limite: 240_000,
    sistema: 'Você é crítico sênior de direção de arte. Não elogia por educação. Responda só com o JSON pedido.',
  });
  let r: any;
  try { r = extrairJson(await chamar()); } catch { r = extrairJson(await chamar()); }
  const problemas: Problema[] = (Array.isArray(r.problemas) ? r.problemas.slice(0, 8) : []).map((p: any) => ({
    onde: String(p.onde ?? ''), defeito: String(p.defeito ?? ''), correcao: String(p.correcao ?? ''),
    camada: camadaValida(p.camada), grave: !!p.grave, impacto: p.impacto === 'baixo' ? 'baixo' : 'alto',
  }));
  for (const d of duras) if (!problemas.some((p) => p.defeito.includes(d.slice(0, 20)))) problemas.unshift({ onde: 'checagem do código', defeito: d, correcao: d, camada: 'execucao', grave: true, impacto: 'alto' });
  let nota = Math.max(0, Math.min(10, Number(r.nota) || 0));
  if (problemas.some((p) => p.grave)) nota = Math.min(nota, 6);
  const lista = (x: unknown) => (Array.isArray(x) ? x.map(String).slice(0, 8) : []);
  return { nota, problemas, acertos: lista(r.acertos), resumo: String(r.resumo ?? ''), resolvidos: lista(r.resolvidos), persistem: lista(r.persistem) };
}

/**
 * Regra do diretor (determinística, explicável): camada mais profunda que pesa → ação daquela camada.
 * Escada quando a ação já falhou: execução que não sobe vira refazer; imagem sem foto disponível vira refazer
 * usando melhor a foto que existe; refazer que não subiu 2x seguidas → entregar a melhor.
 */
export function recomendar(critica: Critica, passos: Passo[], fotosGeradas: number, semFoto = false) {
  const graves = critica.problemas.some((p) => p.grave);
  if (critica.nota >= NOTA_OK && !graves) return { acao: 'aprovar' as Acao, camada: undefined, porque: `nota ${critica.nota} sem defeito grave` };
  const camada = camadaAlvo(critica.problemas) ?? 'execucao';
  let acao = ACAO_DA_CAMADA[camada];
  let porque = `o defeito mais profundo que pesa é de ${NOME[camada]}`;
  // Ideia/imagem que pedem foto nova, com o gerador de imagem fora: 1 tentativa de refazer com o que existe; depois vira pendência.
  if (semFoto && (camada === 'imagem' || camada === 'ideia')) {
    const jaRefez = passos.some((p) => p.acao === 'refazer' && (p.camada === 'imagem' || p.camada === 'ideia'));
    if (acao === 'nova_foto' || jaRefez) {
      return { acao: 'entregar_melhor' as Acao, camada, porque: `o que segura a peça é ${NOME[camada]} e ela pede foto nova, mas o gerador de imagem está fora (chave/cota). Insistir sem foto não sobe a nota` };
    }
  }
  const tentadas = passos.filter((p) => p.camada === camada);
  const ultima = passos[passos.length - 1];
  const penultima = passos[passos.length - 2];
  const naoSubiu = ultima && penultima && (ultima.nota ?? 0) <= (penultima.nota ?? 0);
  if (acao === 'nova_foto' && fotosGeradas >= 1) {
    acao = 'refazer';
    porque += '; já gerei uma foto, então refaço a composição usando melhor a imagem que existe';
  }
  if (acao === 'corrigir' && tentadas.length >= 1 && naoSubiu) {
    acao = 'refazer';
    porque += '; a correção anterior não subiu a nota, o problema é mais fundo que valores';
  }
  const refazeres = passos.slice(-2).filter((p) => p.acao === 'refazer');
  if (acao === 'refazer' && refazeres.length === 2 && naoSubiu) {
    return { acao: 'entregar_melhor' as Acao, camada, porque: 'duas composições novas seguidas sem ganho; insistir não tem sinal de melhora' };
  }
  return { acao, camada, porque };
}

/** O diretor (Opus) escreve a DIREÇÃO concreta da ação recomendada; só desvia com motivo forte e dentro das regras. */
async function dirigir(ctx: CtxAgente, critica: Critica, passos: Passo[], rec: ReturnType<typeof recomendar>, fotosGeradas: number) {
  const prompt = `Você é o DIRETOR de criação. Uma peça foi montada e criticada.
${ctx.contratoCriativo ?? ''}
A correção pontual deve nomear a camada-alvo e preservar as outras; se uma mudança de composição for necessária, não a apresente como ajuste pontual.
${ctx.dossie ? `\n${ctx.dossie}\n` : ''}
Crítica: nota ${critica.nota}/10 — ${critica.resumo}
Defeitos por camada: ${JSON.stringify(critica.problemas)}
Acertos (preserve): ${JSON.stringify(critica.acertos)}
${critica.resolvidos.length ? `Resolvidos desde a versão anterior: ${JSON.stringify(critica.resolvidos)}` : ''}
${critica.persistem.length ? `Persistem: ${JSON.stringify(critica.persistem)}` : ''}
Histórico: ${passos.map((p) => `#${p.n} ${p.acao}${p.nota != null ? ` → ${p.nota}` : ''}`).join(' | ')}
Foto real na peça: ${ctx.temFoto || fotosGeradas ? 'sim' : 'não'} · fotos geradas: ${fotosGeradas}/1

A LÓGICA DA CASA recomenda: "${rec.acao}" porque ${rec.porque}.
Ordem de ataque: ideia → imagem → composição → execução. Mexer numa camada de baixo com a de cima quebrada é desperdício.
Siga a recomendação. Só troque se houver um motivo concreto que a lógica não viu (ex.: o defeito de imagem na verdade é de recorte/posição, então "corrigir" resolve). Nunca troque para uma camada mais rasa que a recomendada sem esse motivo.

Escreva a DIREÇÃO da ação, específica para esta peça:
- refazer: a nova composição/ideia em 2-3 frases (receita, onde fica o sujeito, o texto, o que sai), e o que manter dos acertos.
- nova_foto: o que a foto precisa mostrar e onde deixar espaço para o texto.
- corrigir: a ordem das correções.

Responda SÓ com JSON:
{"acao":"${rec.acao}","motivo":"1 frase, ligando a ação à camada","direcao":"...","promptFoto":"só para nova_foto: prompt de imagem em inglês, fotográfico, sem texto na imagem, com espaço livre para o texto"}`;
  const r = extrairJson(await rodarClaude(prompt, {
    papel: 'execucao', modelo: 'claude-opus-5-5', ferramentas: '', limite: 120_000,
    sistema: 'Você é diretor de criação de agência. Decide com lógica de camada e motivo. Responda só com o JSON pedido.',
  }));
  const validas: Acao[] = ['corrigir', 'refazer', 'nova_foto'];
  let acao: Acao = validas.includes(r.acao) ? r.acao : rec.acao;
  // Travas: nada de aprovar por conta própria, nada de 2ª foto, nada de descer de camada sem motivo escrito.
  if (acao === 'nova_foto' && fotosGeradas >= 1) acao = rec.acao;
  const profundidade = (a: Acao) => (a === 'refazer' ? 0 : a === 'nova_foto' ? 1 : 2);
  const motivo = String(r.motivo ?? '');
  if (profundidade(acao) > profundidade(rec.acao) && motivo.length < 25) acao = rec.acao;
  return { acao, motivo: motivo || rec.porque, direcao: String(r.direcao ?? ''), promptFoto: String(r.promptFoto ?? ''), desviou: acao !== rec.acao };
}

function guardar(pasta: string, n: number) {
  const dest = path.join(pasta, 'tentativas', `v${n}`);
  fs.mkdirSync(dest, { recursive: true });
  for (const f of ['arte.png', 'arte.psd', 'montar.py']) {
    const o = path.join(pasta, f);
    if (fs.existsSync(o)) fs.copyFileSync(o, path.join(dest, f));
  }
}

function proporcao(w: number, h: number) {
  const r = w / h;
  return r > 1.5 ? '16:9' : r > 1.05 ? '4:3' : r > 0.95 ? '1:1' : r > 0.7 ? '4:5' : '9:16';
}

const correcoes = (c: Critica) => c.problemas.map((p) => `[${NOME[p.camada ?? 'execucao']}] ${p.defeito} → ${p.correcao}`).join('; ');

/** Laço crítico → lógica de camada → diretor → ação, até aprovar, estagnar ou acabar o orçamento. */
export async function lacoAgente(ctx: CtxAgente) {
  const inicio = Date.now();
  const passos: Passo[] = [];
  const notas: string[] = [];
  const pendencias: string[] = [];
  let fotosGeradas = 0;
  let semFoto = false;
  const FORA = /\b(401|403|429)\b|sem cota|cota de imagem|chave (inválida|sem autoriza)|n[aã]o consegui gerar a foto/i;
  let n = 1;

  ctx.progresso('Crítico separado avaliando a 1ª versão');
  let critica = await criticar(ctx, 1);
  guardar(ctx.pasta, n);
  let melhor = { n, nota: critica.nota, critica };
  passos.push({ n, acao: 'montagem inicial', nota: critica.nota, motivo: critica.resumo });
  ctx.progresso(`v1: nota ${critica.nota}/10 · alvo: ${NOME[camadaAlvo(critica.problemas) ?? 'execucao']}`);

  for (let i = 0; i < MAX_PASSOS; i++) {
    if (Date.now() - inicio > ORCAMENTO_MS) { passos.push({ n, acao: 'entregar_melhor', motivo: 'tempo do orçamento acabou' }); break; }
    const rec = recomendar(critica, passos, fotosGeradas, semFoto);
    if (rec.acao === 'aprovar' || rec.acao === 'entregar_melhor') { passos.push({ n, acao: rec.acao, motivo: rec.porque }); break; }
    ctx.progresso('Diretor escrevendo a direção do próximo passo');
    const d = await dirigir(ctx, critica, passos, rec, fotosGeradas);
    const camada = d.desviou ? (d.acao === 'corrigir' ? 'execucao' : d.acao === 'nova_foto' ? 'imagem' : rec.camada) : rec.camada;
    ctx.progresso(`${d.acao.replace('_', ' ')} (${NOME[camada ?? 'execucao']}) — ${d.motivo}`);
    try {
      let r: { notas: string[]; pendencias: string[] };
      if (d.acao === 'corrigir') {
        r = await ctx.corrigir(critica.problemas);
      } else if (d.acao === 'refazer') {
        r = await ctx.montar(`REFAÇA DO ZERO a ${NOME[camada ?? 'composicao']}. Direção: ${d.direcao}
Preserve o que funcionou: ${critica.acertos.join('; ') || 'logo e copy'}.
Resolva junto todos os defeitos da versão anterior (nota ${critica.nota}): ${correcoes(critica)}.
Copy literal e regras da marca continuam valendo.`);
      } else {
        ctx.progresso('Gerando foto nova');
        const { gerarImagens } = await import('./imagem-plugin');
        const g = await gerarImagens([{ id: 'foto', prompt: d.promptFoto || d.direcao, proporcao: proporcao(ctx.w, ctx.h) }]);
        fotosGeradas++;
        if (!g.buffers.foto) {
          semFoto = true;
          passos.push({ n, acao: 'nova_foto', camada, motivo: `falhou (${g.tentativas.join(' | ').slice(0, 160)})` });
          continue;
        }
        const foto = path.join(ctx.pasta, `foto-agente-${n + 1}.png`);
        fs.writeFileSync(foto, g.buffers.foto);
        r = await ctx.montar(`Use a FOTO NOVA ${foto} (gerada para: ${d.direcao}). Componha em volta dela: integre com máscara, degradê de leitura e luz coerente.
Resolva junto os defeitos da versão anterior: ${correcoes(critica)}.`, foto);
      }
      if (FORA.test([...r.notas, ...r.pendencias].join(' '))) semFoto = true;
      notas.push(...r.notas);
      pendencias.push(...r.pendencias);
    } catch (e) {
      passos.push({ n, acao: d.acao, camada, motivo: `erro: ${(e instanceof Error ? e.message : String(e)).slice(0, 160)}` });
      continue;
    }
    n++;
    ctx.progresso(`Crítico comparando a v${n} com a anterior`);
    const anterior = critica;
    critica = await criticar(ctx, n, anterior);
    guardar(ctx.pasta, n);
    passos.push({ n, acao: d.acao, camada, nota: critica.nota, motivo: `${d.motivo}${critica.resolvidos.length ? ` · resolveu: ${critica.resolvidos.slice(0, 2).join(', ')}` : ''}` });
    ctx.progresso(`v${n}: nota ${critica.nota}/10${critica.resolvidos.length ? ` · resolveu ${critica.resolvidos.length}` : ''}${critica.persistem.length ? ` · persistem ${critica.persistem.length}` : ''}`);
    const graves = (c: Critica) => c.problemas.filter((p) => p.grave).length;
    if (critica.nota > melhor.nota || (critica.nota === melhor.nota && graves(critica) <= graves(melhor.critica))) melhor = { n, nota: critica.nota, critica };
  }

  // A melhor tentativa vira o arquivo final.
  const dir = path.join(ctx.pasta, 'tentativas', `v${melhor.n}`);
  for (const f of ['arte.png', 'arte.psd', 'montar.py']) {
    const o = path.join(dir, f);
    if (fs.existsSync(o)) fs.copyFileSync(o, path.join(ctx.pasta, f));
  }
  fs.writeFileSync(path.join(ctx.pasta, 'agente.json'), JSON.stringify({ passos, melhor: { v: melhor.n, nota: melhor.nota, critica: melhor.critica } }, null, 2));
  return {
    nota: melhor.nota,
    versaoEscolhida: melhor.n,
    aprovada: melhor.nota >= NOTA_OK && !melhor.critica.problemas.some((p) => p.grave),
    trilha: passos.map((p) => `v${p.n} · ${p.acao}${p.camada ? ` [${NOME[p.camada]}]` : ''}${p.nota != null ? ` → ${p.nota}/10` : ''}${p.motivo ? ` (${p.motivo})` : ''}`),
    restam: melhor.critica.problemas.map((p) => `${p.grave ? '[grave] ' : ''}[${NOME[p.camada ?? 'execucao']}] ${p.onde}: ${p.defeito}`),
    notas,
    pendencias,
  };
}
