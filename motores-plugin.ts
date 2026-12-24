import { blocoCerebro, gravarNota, guardarDoAgente } from './cerebro-plugin';
/**
 * Motores de Motion e Web do Bot Design (mesmo esquema do motor de criativo):
 * - POST /api/motion  { marca, pedido, atual? }      → { video }   (skill motion: gancho, roteiro em cenas, loop)
 * - POST /api/web     { marca, pedido, atual? }      → { lp, html } (LP completa em HTML, regras Greatpages)
 * - POST /api/figma   { marca, lp, html }            → { ok, motivo?, arquivo? } (desenha a LP no Figma pelo PluginOS)
 * Identidade do cliente vem do modelo criativos-<cliente> (logo, fontes, paleta, regras) e "no modelo X" vale aqui também.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Plugin } from 'vite';
import { gerarImagens, type Pedido } from './imagem-plugin';
import { SKILLS_DIR, extrairJSON, ler, modeloCitado, modeloDaMarca, rodarClaude, skillDoModelo } from './criativo-plugin';
import { executarComEscolha } from './politica-conta';
import { contasParaAgente, rodarClaudeEscada, rodarComPlanoOpus, rodarTexto } from './motor-ia';
import { blocoHumanizerUnslop, blocoSkillsAgente } from './regras-skills';
import { rotuloAgencia } from './runtime-config';

const MOTION = path.join(SKILLS_DIR, 'motion');
const REFS = path.join(SKILLS_DIR, 'design', 'references');
const secao = (txt: string, n: string) => txt.match(new RegExp(`## ${n}\\.[\\s\\S]*?(?=\\n## )`))?.[0] ?? '';

function blocoMarca(m: any, bot: string) {
  const aprend = (m.aprendizados ?? [])
    .filter((a: any) => a.ativo !== false && (a.bot === bot || a.bot === '*'))
    .map((a: any) => `- ${a.regra}`)
    .join('\n');
  if (m.id === 'livre')
    return `SEM CLIENTE: peça avulsa, sem marca, sem logo e sem regra de cliente. Escolha estilo, paleta (hex) e fontes do Google Fonts
pelo pedido e pelo segmento citado nele (use a skill biblioteca-estilos como repertório). Sem logo: se o pedido citar um nome, use em texto.`;
  return `MARCA: ${m.nome}
Segmento: ${m.segmento ?? ''} · Público: ${m.publico ?? ''}
Tom de voz (não é copy, é como falar): ${m.tom ?? ''}
Paleta: ${(m.paleta ?? []).map((p: any) => (typeof p === 'string' ? p : `${p.hex} ${p.nome ?? ''}`)).join(', ')}
Fontes: título ${m.fonteTitulo ?? ''} · corpo ${m.fonteCorpo ?? ''}
Logo: ${m.logo?.fundoEscuro ? `fundo escuro ${m.logo.fundoEscuro}` : 'sem arquivo (use o nome em texto)'}${m.logo?.fundoClaro ? ` · fundo claro ${m.logo.fundoClaro}` : ''}
${aprend ? `Aprendizados desta marca (${bot}):\n${aprend}` : ''}
${estudosDaMarca(m)}`;
}

/** Estudos de peças reais da marca: a mesma linguagem visual vale em criativo, vídeo e LP (consistência). */
function estudosDaMarca(m: any) {
  const es = (m.estudos ?? []).filter((e: any) => e.analise).slice(0, 3);
  if (!es.length) return '';
  return `ESTUDOS DE PEÇAS REAIS DA MARCA (use a mesma linguagem: paleta, tipografia, fotografia, tom; LP e vídeo precisam conversar com os criativos):\n${es
    .map((e: any) => {
      const a = e.analise;
      return `- ${e.titulo}: conceito ${a.conceito ?? ''} · tipografia ${JSON.stringify(a.tipografia ?? []).slice(0, 500)} · paleta ${JSON.stringify(a.paleta ?? []).slice(0, 300)} · fotografia ${a.fotografia ?? ''} · adotar ${(a.adotar ?? []).join('; ')} · evitar ${(a.evitar ?? []).join('; ')} · oferta real ${a.oferta ?? ''}`;
    })
    .join('\n')}`;
}

function blocoModelos(m: any, pedido: string) {
  const proprio = modeloDaMarca(m);
  const citado = modeloCitado(pedido);
  return [
    proprio ? `MODELO DO CLIENTE (identidade e regras da marca; vencem o Brand Kit):\n${skillDoModelo(proprio.slug).slice(0, 5000)}` : '',
    citado && citado.slug !== proprio?.slug
      ? `MODELO DE REFERÊNCIA pedido (criativos-${citado.slug}): use SÓ a estrutura e o ritmo; identidade, oferta e textos são de ${m.nome}.\n${skillDoModelo(citado.slug).slice(0, 4000)}`
      : '',
  ].filter(Boolean).join('\n\n');
}

/* ---------------- Motion ---------------- */

function categoriasDeGancho() {
  try {
    const d = JSON.parse(ler(path.join(MOTION, 'hooks', 'data', 'hooks.json')));
    return (d.categorias ?? [])
      .map((c: any) => `${c.id} · ${c.nome}: ${c.gatilho} Usar: ${c.quando_usar} Ex.: ${(c.hooks ?? []).slice(0, 2).map((h: any) => h.e).join(' / ')}`)
      .join('\n');
  } catch {
    return '';
  }
}

function promptMotion(b: any) {
  const m = b.marca;
  const skill = ler(path.join(MOTION, 'SKILL.md'));
  const h = (f: string, n: number) => ler(path.join(MOTION, 'hooks', f)).slice(0, n);
  return `Você é o Dante, diretor criativo de motion da ${rotuloAgencia()}. Monte o vídeo curto completo, pronto para aprovação do roteiro.

${blocoMarca(m, 'motion')}

${blocoModelos(m, b.pedido)}

REGRAS DE MOTION:
${secao(skill, '2')}
${secao(skill, '3')}
${secao(skill, '6')}

CATEGORIAS DE GANCHO (escolha 3 diferentes):
${categoriasDeGancho()}

AUDITORIA DO GANCHO:
${h('07-checklist-e-auditoria.md', 4800)}

ANTI-IA (roteiro humanizado):
${h('09-roteiro-humanizado-anti-ai-slop.md', 5000)}

FAMILIARIDADE:
${h('10-familiaridade.md', 3000)}

${b.atual ? `VERSÃO ATUAL (refine, não comece do zero):\n${JSON.stringify(b.atual).slice(0, 4000)}\n` : ''}PEDIDO DO VINICIUS: "${b.pedido}"

TAREFA:
- 3 ganchos de categorias diferentes, cada um com fala (até 14 palavras), texto na tela (3 a 7 palavras), primeiro quadro, áudio e nota 0-100 da auditoria. Escolha 1.
- Roteiro em 4 a 7 cenas, até ~130 palavras faladas no total, voz BR falada, sem travessão, emoji ou hashtag na fala.
- Cada cena: tempo, o que se vê, texto na tela, fala, efeito (do repertório: parallax 3D, texto cinético, zoom, tracking, câmera 3D na troca etc., sem repetir seguido), curva (ex.: mola ζ0,7 entrada 450ms, saída ease-in 260ms) e SFX quando há impacto.
- Loop: a última fala emenda na primeira; diga como o último quadro volta para a abertura.
- Nunca invente fato, número, preço ou prazo: use [CONFIRMAR: ...].

Responda SÓ com JSON:
{"ideia":"1 frase","formato":{"tamanho":"1080x1920","fps":60,"duracao":"ex.: 30s"},
 "ganchos":[{"categoria":"VE","fala":"…","tela":"…","primeiroQuadro":"…","audio":"…","nota":0}],"escolhido":0,"porqueGancho":"1 frase",
 "cenas":[{"tempo":"0–3s","visual":"…","tela":"…","voz":"…","efeito":"…","curva":"…","sfx":"…"}],
 "loop":{"narrado":"como a última fala emenda na primeira","visual":"como o último quadro volta"},
 "trilha":"estilo e BPM","legenda":"legenda do post","notas":{"hook":0,"legibilidade":0,"variedade":0,"marca":0,"loop":0},
 "pendencias":["o que o usuário precisa confirmar"]}`;
}

/* ---------------- Web ---------------- */

function promptWeb(b: any) {
  const m = b.marca;
  const imp = path.join(SKILLS_DIR, 'impeccable', 'reference');
  const wireframes = ler(path.join(SKILLS_DIR, 'design', 'references', 'wireframes-lp-studio.md'));
  const escuro = m.logo?.fundoEscuro ?? m.logo?.fundoClaro;
  const claro = m.logo?.fundoClaro ?? m.logo?.fundoEscuro;
  const logo = escuro
    ? `LOGO REAL (obrigatória no topo e no rodapé, nunca troque por texto): em fundo escuro <img src="${escuro}">; em fundo claro <img src="${claro}">. Altura 40-56px no desktop, 32px no mobile.`
    : `A marca AINDA NÃO TEM arquivo de logo. Use <img class="logo" src="" data-logo="${m.nome}" alt="${m.nome}"> com o nome da marca como wordmark tipográfico ao lado (nunca um ícone inventado) e ponha "Mandar a logo (PNG para fundo escuro e claro)" como primeira pendência.`;
  return `Você é o designer e dev front-end sênior da V4, trabalhando como no Claude Code: pode ler arquivos, pesquisar e decidir a melhor solução.

PRIMEIRO, DECIDA O TIPO DE PEÇA pelo pedido:
- LANDING PAGE / site de conversão → siga TODO o roteiro abaixo (wireframes, Greatpages, regras de LP).
- QUALQUER OUTRA PEÇA EM HTML (e-mail marketing, newsletter, assinatura de e-mail, proposta comercial, apresentação/slides, one-page, relatório, dashboard, cardápio, catálogo, calculadora, quiz, página de obrigado, link na bio, protótipo de tela de app, mockup, infográfico, currículo…) → faça a peça certa para aquele formato, com o mesmo nível de acabamento, identidade da marca, anti-slop e animação adequada. Aí IGNORE o catálogo de wireframes e as regras de Greatpages que não se aplicarem. Padrões do formato valem: e-mail = tabelas, CSS inline, 600px, sem JS, fontes seguras com fallback; apresentação = slides 16:9 navegáveis por teclado; dashboard/calculadora/quiz = funcionam de verdade com JS; impressão = @media print.
Em qualquer peça: um arquivo HTML completo e funcional, responsivo, sem dependência externa além de Google Fonts (e CDN só se for indispensável).

ROTEIRO DE LANDING PAGE (só quando for LP): ALTA FIDELIDADE a partir dos wireframes aprovados do LP Studio Pro.

${blocoMarca(m, 'web')}

${blocoModelos(m, b.pedido)}

${logo}

PASSO 1 · ESTRUTURA: escolha de 6 a 9 wireframes do catálogo abaixo (1 por dobra, pelo id), na ordem do funil, e siga a estrutura de cada um (posição dos elementos, hierarquia e QUANTIDADE de conteúdo; o exemplo é o teto de texto). Não invente estrutura fora do catálogo.
${wireframes}

PASSO 2 · ALTA FIDELIDADE: leve cada wireframe para o mundo visual da marca (estudos, paleta, fontes, fotografia). Uma direção comprometida, não um template.

TEXTO (o usuário reprovou LP com texto demais e headline gigante):
- Headline do hero: até 8 palavras, no máximo 2 linhas no desktop. Tamanho máximo 64px a 1920 (calc(64*var(--u))) e 34px no mobile. H2 no máximo 44px desktop e 28px mobile.
- Parágrafo: até 22 palavras. Item de lista ou card: até 8 palavras. Nenhuma dobra passa de ~45 palavras (FAQ é exceção: 5 perguntas, resposta de até 30 palavras).
- Hero inteiro com até ~40 palavras. Sem eyebrow/kicker acima de título, sem numeração 01/02/03 decorativa.
- Copy específica do segmento, sem frase vazia. Não invente número, depoimento, preço ou prazo: [CONFIRMAR: ...] curto.

ANTI-SLOP (skill impeccable; vale como regra dura):
${ler(path.join(imp, 'craft-floor.md'))}

SINAIS DE SLOP (skill unslop, de Damir Sokolovsky, CC BY 4.0): antes de entregar, passe a peça por esta lista e corrija cada sinal. Onde a lista brigar com a marca (fonte, peso, cor oficial), a marca vence.
Regra de ouro: chrome quieto (fundo, botões, bordas e rótulos neutros, um acento só) e a riqueza num ou dois momentos de conteúdo.
${ler(path.join(SKILLS_DIR, 'unslop', 'references', 'signs.md')).slice(0, 9000)}

PERSUASÃO (LP é página de conversão):
${ler(path.join(imp, 'mode-persuade.md')).slice(0, 3600)}

ANIMAÇÃO (impeccable + regras de motion: Formato · Tempo · Curva · Loop; nunca linear; entrada ease-out, saída ease-in; antecipação e overshoot leve 1,03-1,06; cascata ~80ms):
${ler(path.join(imp, 'animate.md')).slice(0, 4000)}
Obrigatório na LP:
- Hero com entrada orquestrada (logo, headline em cascata por linha com blur 8px para 0, apoio, CTA com overshoot) em até 1,2 s.
- Revelação ao rolar com IntersectionObserver VARIANDO por dobra (clip-path de baixo, máscara lateral, escala 0.96 para 1, número que conta, cards em cascata). Nunca o mesmo fade em todas.
- Um momento assinatura na página (faixa de prova em marquee contínuo, imagem com parallax leve, número que conta ou cards que empilham no sticky). Só um.
- Hover e foco com estado real em botões, cards e links (translate ou escala sutil, sombra com offset, seta que anda).
- Curvas cubic-bezier (entrada cubic-bezier(.16,1,.3,1) 600-900ms), só transform, opacity, filter e clip-path. @media (prefers-reduced-motion: reduce) desliga o movimento. Conteúdo visível sem JS e failsafe de 1,5 s se o observer não disparar.

REFERÊNCIAS (faça antes de escrever o HTML):
- Leia com a ferramenta Read o índice ${path.join(REFS, 'lp-refs', 'INDICE.md')} e abra de 3 a 6 imagens das dobras que você vai usar (hero sempre). Absorva hierarquia, proporção, ritmo e quanto texto cabe; nunca copie marca, cor ou texto.
- Leia ${path.join(REFS, 'padroes-animacao-cta.md')} e escolha dele as animações (texto do hero, revelações, momento assinatura, CTA).
- INTERNET: se a LP ganhar com algo atual ou específico (concorrentes do segmento, linguagem do público, um dado com fonte), use WebSearch/WebFetch, no máximo 3 buscas. Dado sem fonte não entra.

IMAGENS: a LP pode e deve ter imagens geradas quando elas fazem diferença (hero, benefícios, prova de uso, fundo de CTA). Para cada uma, use <img src="" data-img="id-curto" data-foto="descrição" alt="…"> dentro de uma moldura com fundo de cor ou gradiente da marca (fica bonito antes de a imagem existir; nunca caixa branca vazia) e descreva a imagem em "imagens" no JSON, com prompt de FOTO REAL (pessoas e lugares do público brasileiro do cliente, luz natural, sem texto na imagem, sem cara de IA). Entre 3 e 6 imagens.

TÉCNICO (Greatpages):
- Formulário é nativo do Greatpages: card com <div class="form-slot">Formulário Greatpages</div>. Botões de chamada com data-ir="form".
- Fontes do Google Fonts com pesos que existem. Desktop pensado em 1920 com conteúdo 1720 (margem 100), unidade --u = largura/1920 medida por JS; mobile 390 com @media (max-width:767px).
- Cada dobra é um <section data-secao="tipo" data-wireframe="id-do-wireframe"> independente.

${b.atual ? `VERSÃO ATUAL (refine; mantenha o que não foi pedido para mudar):\n${JSON.stringify(b.atual.secoes ?? []).slice(0, 3000)}\n` : ''}PEDIDO DO VINICIUS: "${b.pedido}"

Responda em DUAS partes, nesta ordem:
1) Um JSON: {"peca":"lp | email | apresentacao | proposta | dashboard | outro (nome curto)","ideia":"1 frase","tema":"claro|escuro","wireframes":["ids na ordem"],"secoes":[{"tipo":"hero|prova|beneficios|como|oferta|faq|galeria|cta","wireframe":"id","titulo":"…","texto":"…","cta":"…","itens":["…"]}],"animacoes":["o que anima e como, 3-5 itens"],"porque":["2-4 decisões"],"referencias":["arquivos de lp-refs que guiaram"],"imagens":[{"id":"id-curto igual ao data-img","prompt":"prompt detalhado em português de foto real","proporcao":"16:9|4:3|1:1|3:4|9:16"}],"pendencias":["o que confirmar"]}
2) Logo depois, um bloco \`\`\`html com o documento HTML completo (<!doctype html> … </html>), CSS e JS embutidos.`;
}

/**
 * Trava de segurança em toda LP gerada: se a animação de entrada não disparar, nada fica escondido.
 * Elemento que está na tela há ~1 s e continua invisível (opacity 0 ou clip-path fechado) é mostrado com transição.
 */
const TRAVA_REVELAR = `<script data-bd-trava>(function(){
var vistos=new WeakMap();
function escondido(c){return parseFloat(c.opacity)<0.05||/inset\\((9\\d|100)(\\.\\d+)?%|circle\\(0|polygon\\(0/.test(c.clipPath||'');}
function checar(){var agora=Date.now(),h=innerHeight;
document.querySelectorAll('section *').forEach(function(e){var r=e.getBoundingClientRect();
if(r.bottom<0||r.top>h||!r.height){vistos.delete(e);return;}
var c=getComputedStyle(e);if(!escondido(c))return;
if(!vistos.has(e)){vistos.set(e,agora);return;}
if(agora-vistos.get(e)>1000){e.style.transition='opacity .6s cubic-bezier(.16,1,.3,1),clip-path .7s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1)';e.style.opacity='1';e.style.clipPath='none';e.style.transform='none';}});}
setInterval(checar,400);addEventListener('scroll',checar,{passive:true});})();</script>`;

function comTrava(html: string) {
  // Só em peça com animação de entrada (e-mail não roda JS).
  if (html.includes('data-bd-trava') || !/IntersectionObserver/.test(html)) return html;
  return /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `${TRAVA_REVELAR}\n</body>`) : html + TRAVA_REVELAR;
}

function separarWeb(txt: string) {
  const html = txt.match(/```html\s*([\s\S]*?)```/i)?.[1]?.trim() ?? (txt.includes('<!doctype') ? txt.slice(txt.toLowerCase().indexOf('<!doctype')) : '');
  const antes = html ? txt.slice(0, txt.indexOf(html)) : txt;
  return { lp: extrairJSON(antes.replace(/```html[\s\S]*$/i, '')), html };
}

/* ---------------- Figma (PluginOS) ---------------- */

function promptFigma(b: any) {
  const m = b.marca ?? {};
  const peca = b.peca;
  const guia = ler(path.join(os.homedir(), '.claude', 'skills', 'pluginos-figma', 'SKILL.md')).replace(/^---[\s\S]*?---/, '').slice(0, 5000);
  const tarefa =
    peca?.tipo === 'lp'
      ? `DESENHAR A LP: crie uma página "LP ${m.nome ?? ''}" (ou use a atual se já for dela) com um frame "Desktop 1920" em auto layout vertical,
um frame filho por seção (nome = tipo da seção), e ao lado um frame "Mobile 390" com as mesmas seções empilhadas. Use cores, fontes, textos e
hierarquia do HTML abaixo. Fotos viram retângulos com a cor dominante e o nome "Foto: <descrição>".
SEÇÕES: ${JSON.stringify(peca.secoes ?? []).slice(0, 6000)}
HTML de referência:
${String(b.htmlTexto ?? '').slice(0, 30000)}`
      : '';
  return `Você trabalha no Figma DESKTOP aberto do usuário, pela ponte PluginOS (ferramentas mcp__pluginos__*), igual o Claude Code faz. O Figma é só para LP, site e interface (telas, componentes, protótipo): não desenhe criativo de rede social nem anúncio aqui.

PEDIDO DO VINICIUS: "${b.pedido ?? 'manda para o Figma'}"
MARCA: ${m.nome ?? ''} · paleta ${(m.paleta ?? []).map((c: any) => c.hex).join(', ')} · fontes ${m.fonteTitulo ?? ''} / ${m.fonteCorpo ?? ''}
${m.regras?.length ? `Regras da marca: ${m.regras.slice(0, 12).join(' | ')}` : ''}

${tarefa ? `${tarefa}\n\nSe o pedido for uma EDIÇÃO de algo que já existe no arquivo (e não "mandar/desenhar"), faça só a edição.` : `EDITAR: faça o que o pedido diz no arquivo aberto. Se ele falar de "isso", "este frame" ou "a seleção", use a seleção atual (figma.currentPage.selection). Se não houver seleção e o alvo for ambíguo, não invente: responda ok:false explicando o que selecionar.`}

COMO TRABALHAR:
1. Chame mcp__pluginos__get_status primeiro. Se "connected" for false, NÃO tente mais nada e responda só:
   {"ok":false,"motivo":"Figma desconectado: abra o Figma desktop e rode o plugin PluginOS Bridge."}
2. Prefira mcp__pluginos__run_operation quando houver operação pronta (veja mcp__pluginos__list_operations uma vez);
   senão mcp__pluginos__execute_figma em chamadas pequenas (cada uma até 30 s): uma seção ou um grupo de camadas por chamada.
3. Antes de criar texto: await figma.loadFontAsync({family, style}); se a fonte da marca não existir no Figma, use Inter e avise em "obs".
4. Não apague nada que você não criou nesta tarefa, a menos que o pedido mande. Nomeie todas as camadas.
5. No fim, leia de volta o que criou/editou (nomes, tamanhos) e confira se bate com o pedido. Selecione e dê zoom no resultado
   (figma.currentPage.selection = [...]; figma.viewport.scrollAndZoomIntoView([...])) para o usuário ver.

GUIA DO PLUGINOS:
${guia}

Responda SÓ com JSON: {"ok":true,"arquivo":"nome do arquivo Figma","frames":["nomes dos frames criados ou editados"],"obs":"1-2 frases do que fez e o que conferir"}`;
}

function configPluginOS() {
  const arq = path.join(os.tmpdir(), 'bot-design-pluginos.json');
  fs.writeFileSync(arq, JSON.stringify({ mcpServers: { pluginos: { command: 'npx', args: ['-y', 'pluginos'] } } }));
  return arq;
}

/* ---------------- Rotas ---------------- */

function rota(handler: (b: any) => Promise<unknown>, agente?: string | ((b: any) => string)) {
  return (req: any, res: any) => {
    const json = (code: number, body: unknown) => {
      res.statusCode = code;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(body));
    };
    if (req.method !== 'POST') return json(405, { erro: 'use POST' });
    let corpo = '';
    req.on('data', (c: unknown) => (corpo += String(c)));
    req.on('end', async () => {
      try {
        const b = JSON.parse(corpo || '{}');
        if (!b.marca?.nome) return json(400, { erro: 'faltou a marca' });
        const inicio = Date.now();
        const bot = typeof agente === 'function' ? agente(b) : agente;
        // Perfil escolhido é imutável durante a tarefa (inclui subtarefas no mesmo processo).
        const r = bot ? await executarComEscolha(contasParaAgente(bot), b, bot, String(b.threadId ?? ''), () => handler(b)) : await handler(b);
        json(200, { ...(r as object), ms: Date.now() - inicio });
      } catch (e) {
        json(500, { erro: e instanceof Error ? e.message : String(e) });
      }
    });
  };
}

/* ---------------- Imagens geradas ---------------- */

/** Gera as imagens planejadas e coloca no HTML da LP (src das <img data-img="id">). */
/** Foto do post: só quando o Vinicius pede (ou com "imagem direto" ligado). Economiza crédito do Magnific. */
async function fotoDoPost(b: any) {
  const prompt = String(b.prompt ?? '').trim();
  if (!prompt) throw new Error('a peça não tem foto planejada');
  const prop = ({ '4x5': '3:4', '1x1': '1:1', '9x16': '9:16', '16x9': '16:9' } as Record<string, string>)[String(b.formato)] ?? '3:4';
  const res = await gerarImagens([{ id: 'foto', prompt, proporcao: prop }]);
  const buf = res.buffers.foto;
  if (!buf) return { erro: res.tentativas.join('; ') || 'nenhuma rota de imagem respondeu' };
  const dir = path.join(process.cwd(), 'public', 'posts', 'img');
  fs.mkdirSync(dir, { recursive: true });
  const ext = buf[0] === 0xff ? 'jpg' : buf[0] === 0x52 ? 'webp' : 'png';
  const nome = `${slug(String(b.marca?.nome ?? 'post'))}-${Date.now()}.${ext}`;
  fs.writeFileSync(path.join(dir, nome), buf);
  return { url: `/posts/img/${nome}`, modelo: res.rota };
}

async function imagensDaLP(b: any) {
  const htmlPub = String(b.html ?? '').split('?')[0];
  const arq = path.join(process.cwd(), 'public', htmlPub);
  let html = ler(arq);
  if (!html) throw new Error('não achei o HTML da LP');
  const dir = path.join(process.cwd(), 'public', 'lps', 'img');
  fs.mkdirSync(dir, { recursive: true });
  const base = path.basename(arq, '.html');
  const feitas: string[] = [];
  // Magnific (MCP, API ou navegador) e Gemini de reserva: ver imagem-plugin.ts.
  const res = await gerarImagens((b.imagens ?? []) as Pedido[]);
  for (const [id, buf] of Object.entries(res.buffers)) {
    const ext = buf[0] === 0xff ? 'jpg' : buf[0] === 0x52 ? 'webp' : 'png';
    const nome = `${base}-${slug(id)}.${ext}`;
    fs.writeFileSync(path.join(dir, nome), buf);
    const url = `/lps/img/${nome}`;
    const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Troca o src dentro da própria tag <img ... data-img="id" ...>, em qualquer ordem de atributos.
    html = html.replace(new RegExp(`<img\\b[^>]*data-img="${esc}"[^>]*>`, 'i'), (tag) =>
      /\ssrc="[^"]*"/.test(tag) ? tag.replace(/\ssrc="[^"]*"/, ` src="${url}"`) : tag.replace(/^<img/i, `<img src="${url}"`),
    );
    feitas.push(id);
  }
  fs.writeFileSync(arq, html);
  return { feitas, falhas: res.falhas.length ? res.tentativas : [], modelo: res.rota, html: `${htmlPub}?v=${Date.now()}` };
}

/** Separa a LP em um HTML por dobra (cada um colado num elemento HTML do Greatpages), mais um LEIA-ME. */
function separarGreatpages(htmlPub: string) {
  const arq = path.join(process.cwd(), 'public', htmlPub.split('?')[0]);
  const html = ler(arq);
  if (!html) throw new Error('não achei o HTML da LP');
  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? '';
  const links = (head.match(/<link[^>]*>/gi) ?? []).filter((l) => /fonts|stylesheet|preconnect/i.test(l)).join('\n');
  const estilos = (html.match(/<style[\s\S]*?<\/style>/gi) ?? []).join('\n');
  const corpo = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
  const scripts = (corpo.match(/<script[\s\S]*?<\/script>/gi) ?? []).join('\n');
  const semScript = corpo.replace(/<script[\s\S]*?<\/script>/gi, '');
  const secoes = [...semScript.matchAll(/<section[\s\S]*?<\/section>/gi)];
  if (!secoes.length) throw new Error('a LP não tem <section> para separar');
  const antes = semScript.slice(0, secoes[0].index).trim();
  const ultima = secoes[secoes.length - 1];
  const depois = semScript.slice((ultima.index ?? 0) + ultima[0].length).trim();
  const dir = arq.replace(/\.html$/, '-greatpages');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const nomes: string[] = [];
  secoes.forEach((s, i) => {
    const tipo = s[0].match(/data-secao="([^"]+)"/)?.[1] ?? 'secao';
    const nome = `${String(i + 1).padStart(2, '0')}-${tipo}.html`;
    const miolo = `${i === 0 && antes ? antes + '\n' : ''}${s[0]}${i === secoes.length - 1 && depois ? '\n' + depois : ''}`;
    // CSS e JS repetidos em todo bloco: cada elemento do Greatpages funciona sozinho.
    fs.writeFileSync(path.join(dir, nome), `${links}\n${estilos}\n${miolo}\n${scripts}\n`);
    nomes.push(nome);
  });
  const leia = `# LEIA-ME · blocos do Greatpages
Gerado pelo Bot Design a partir de ${path.basename(arq)}.

Cole cada arquivo, na ordem, num elemento HTML do Greatpages (largura total da página):
${nomes.map((n) => `- ${n}`).join('\n')}

Antes de publicar:
- Formulário: é nativo do Greatpages. Ponha o form no lugar do card ".form-slot" e preencha window.nlForm com os IDs do desktop e do mobile; os botões com data-ir="form" levam até ele.
- Fotos: cada <img data-foto="..."> está sem imagem. Produza a foto, suba no imgbb e cole o link no src.
- Confira no preview real: desktop e mobile, sem faixa branca no fim e certo com o zoom do body (regra Greatpages).
- Para escala exata do Figma (1920/390), imgbb automático e tabela de tamanhos, use a skill figma-para-greatpages.
`;
  fs.writeFileSync(path.join(dir, 'LEIA-ME.md'), leia);
  return { pasta: dir, arquivos: nomes };
}

const slug = (x: string) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---------------- Especialistas (Estratégia, Tráfego, Social) ---------------- */

const SISTEMA_ESPECIALISTA: Record<string, string> = {
  estrategia: 'Você é o estrategista e copywriter sênior da agência V4 Borges & Co. Trabalhe com dados reais do cérebro/briefing/pesquisa, sem frase genérica. Responda só com o JSON válido pedido.',
  trafego: 'Você é o gestor de tráfego pago sênior (Meta Ads e Google Ads) da agência V4 Borges & Co. Monte estrutura acionável (frio, morno, remarketing, teste A/B, métricas, teto de verba). Nunca sugira gastar sem aprovação. Responda só com o JSON válido pedido.',
  social: 'Você é o social media sênior da agência V4 Borges & Co. Monte calendário editorial concreto, mix de funil (educar, provar, engajar, vender), ganchos e legendas prontas para copiar. Responda só com o JSON válido pedido.',
};

function promptEspecialista(b: any) {
  const bot = ['estrategia', 'trafego', 'social'].includes(b.bot) ? b.bot : 'estrategia';
  const m = b.marca ?? {};
  const docs = Array.isArray(b.documentos) ? b.documentos.slice(0, 4) : [];
  const hist = Array.isArray(b.historico) ? b.historico.slice(-8) : [];
  const regrasArea: Record<string, string> = {
    estrategia: `- Posicionamento em 1 frase clara (para quem, qual dor resolve, por que esta marca).
- Mapeie até 3 concorrentes reais (use WebSearch se faltar no cérebro) com promessa, oferta e prova.
- Defina a dor principal (nunca genérica) e escreva 5 ganchos de categorias diferentes (pergunta, número, erro comum, antes/depois, contraintuitivo).
- Entregue copy pronta para Design e Motion: Headline, Subheadline, CTA específico e Legenda, sem jargão e sem "descubra/revolucione".`,
    trafego: `- Um objetivo claro por campanha (venda, lead, WhatsApp/mensagem).
- Arquitetura completa: público frio, morno (engajou/visitou) e remarketing quente, com ângulo de mensagem para cada etapa.
- Teste A/B: mínimo de 3 criativos por conjunto variando gancho antes de cor, com formatos certos (4:5 feed, 9:16 stories/reels).
- Regras de otimização (esperar ~7 dias ou 50 resultados; métricas: CPA/CPL/ROAS) e teto de verba sugerido como [APROVAR ANTES].`,
    social: `- Calendário da semana dia a dia com mix de funil (educar, provar, engajar, vender), nunca só oferta.
- Para cada post: objetivo, formato (carrossel, Reel, estático, story), gancho dos primeiros 3 segundos/capa, legenda pronta (gancho + parágrafos curtos + CTA + 3 a 5 hashtags do nicho) e melhor horário.
- Aproveite o que já está no cérebro (campanhas ativas, check-ins) e o que falta produzir no Design/Motion.`,
  };

  return `Você está atuando na cadeira de ${bot.toUpperCase()} para o cliente "${m.nome}".

${blocoMarca(m, bot)}
${blocoModelos(m, b.pedido ?? '')}
${m.regras?.length ? `REGRAS DA MARCA:\n- ${m.regras.slice(0, 12).join('\n- ')}\n` : ''}${docs.length ? `DOCUMENTOS / BRIEFINGS NA CONVERSA:\n${docs.map((d: any) => `--- ${d.nome} ---\n${String(d.texto ?? '').slice(0, 6000)}`).join('\n')}\n` : ''}${b.pecas?.length ? `PEÇAS EXISTENTES:\n- ${b.pecas.slice(0, 10).join('\n- ')}\n` : ''}${b.crono?.length ? `CRONOGRAMA:\n- ${b.crono.slice(0, 10).join('\n- ')}\n` : ''}${hist.length ? `HISTÓRICO RECENTE DA CONVERSA:\n${hist.map((h: any) => `- ${h.autor}: ${String(h.texto ?? '').slice(0, 350)}`).join('\n')}\n` : ''}${b.atual ? `ENTREGA ANTERIOR (refine sem perder o que já estava bom):\n${JSON.stringify(b.atual).slice(0, 3500)}\n` : ''}
PEDIDO DO VINICIUS: "${b.pedido ?? ''}"

DIRETRIZES DA CADEIRA (${bot}):
${regrasArea[bot]}
- Nunca invente preço, prazo, desconto ou métrica não confirmada: use [CONFIRMAR: ...] e liste em "pendencias".
- Em "itens", liste de 3 a 6 próximos passos concretos (começando por verbo) indicando qual bot executa (design, motion, web, social, trafego, estrategia, coordenacao).

${blocoSkillsAgente(bot)}

${blocoHumanizerUnslop()}

Responda SOMENTE com um JSON válido, sem markdown:
{"titulo":"título curto da entrega","resumo":"síntese executiva direta em 2-3 frases","secoes":[{"titulo":"nome da seção","conteudo":"conteúdo completo e pronto para usar em português do Brasil"}],"itens":[{"texto":"próximo passo concreto (até 90 chars)","detalhe":"tema, objetivo e por que agora (até 160 chars)","bot":"design|motion|web|social|trafego|estrategia|coordenacao"}],"pesquisa":["dado encontrado e fonte"],"pendencias":["o que o usuário precisa confirmar"],"paraOCerebro":[{"pasta":"pesquisas|concorrentes","titulo":"...","texto":"...","fonte":"url"}]}`;
}

export function motoresIA(): Plugin {
  return {
    name: 'bot-design-motores',
    configureServer(server) {
      server.middlewares.use(
        '/api/especialista',
        rota(async (b) => {
          const bot = ['estrategia', 'trafego', 'social'].includes(b.bot) ? b.bot : 'estrategia';
          const cerebro = blocoCerebro(b.marca, bot);
          // Estratégia: Opus do começo ao fim. Tráfego e Social (plano de mídia, calendário): Opus planeja, Sonnet escreve.
          const opcEsp = { pesquisa: true, pastas: [cerebro.pasta], sistema: SISTEMA_ESPECIALISTA[bot], limite: 360_000 };
          const promptEsp = `${promptEspecialista(b)}\n\n${cerebro.texto}`;
          const r = bot === 'estrategia'
            ? await rodarTexto(promptEsp, bot, [], { ...opcEsp, papel: 'execucao', modelo: 'claude-opus-5-5' })
            : await rodarComPlanoOpus(promptEsp, bot, opcEsp);
          const entrega = extrairJSON(r.texto);
          guardarDoAgente(b.marca?.id, entrega);
          if (entrega?.titulo && (entrega?.resumo || entrega?.secoes?.length)) {
            const corpoNota = [
              entrega.resumo ?? '',
              ...(entrega.secoes ?? []).map((s: any) => `## ${s.titulo}\n${s.conteudo}`),
              ...(entrega.itens ?? []).map((i: any) => `- ${i.texto} (${i.bot})${i.detalhe ? ` — ${i.detalhe}` : ''}`),
              ...(entrega.pesquisa?.length ? ['', '## Pesquisa', ...entrega.pesquisa.map((x: string) => `- ${x}`)] : []),
            ].filter(Boolean).join('\n\n');
            gravarNota(b.marca.id, bot === 'social' ? 'pautas' : 'pesquisas', `${bot.toUpperCase()} · ${entrega.titulo}`, corpoNota);
          }
          return { entrega, motor: r.motor, modelo: r.modelo, trocou: r.trocou };
        }, (b) => ['estrategia', 'trafego', 'social'].includes(b.bot) ? b.bot : 'estrategia'),
      );
      server.middlewares.use(
        '/api/motion',
        rota(async (b) => ({
          video: extrairJSON(await rodarClaude(`${promptMotion(b)}

${blocoSkillsAgente('motion')}

${blocoHumanizerUnslop()}

${blocoCerebro(b.marca, 'motion').texto}`, {
            sistema: 'Você é diretor criativo de motion e roteirista de vídeo curto. Se um fato do gancho precisar de fonte, pesquise (no máximo 2 buscas). Responda só com o JSON pedido.',
            ferramentas: 'Read,Glob,WebSearch,WebFetch',
            permitir: 'Read,Glob,WebSearch,WebFetch',
            pastas: [blocoCerebro(b.marca, 'motion').pasta],
            limite: 360_000,
          })),
        }), 'motion'),
      );
      server.middlewares.use(
        '/api/web',
        rota(async (b) => {
          // Sem logo na marca: usa a do modelo criativos-<cliente>, se existir.
          if (!b.marca.logo?.fundoEscuro && !b.marca.logo?.fundoClaro) {
            const mod = modeloDaMarca(b.marca);
            const assets = mod ? path.join(SKILLS_DIR, `criativos-${mod.slug}`, 'assets') : '';
            const achou = (papel: string) => (assets && fs.existsSync(assets) ? fs.readdirSync(assets).find((f) => f.startsWith(`logo-fundo-${papel}`)) : undefined);
            const logo: Record<string, string> = {};
            for (const papel of ['escuro', 'claro']) {
              const f = achou(papel);
              if (!f) continue;
              const dir = path.join(process.cwd(), 'public', 'logos');
              fs.mkdirSync(dir, { recursive: true });
              const nome = `${slug(b.marca.id || b.marca.nome)}-fundo-${papel}${path.extname(f)}`;
              fs.copyFileSync(path.join(assets, f), path.join(dir, nome));
              logo[papel === 'escuro' ? 'fundoEscuro' : 'fundoClaro'] = `/logos/${nome}`;
            }
            if (Object.keys(logo).length) b.marca.logo = logo;
          }
          const cerebroWeb = blocoCerebro(b.marca, 'web');
          const txt = await rodarClaude(`${promptWeb(b)}

${blocoSkillsAgente('web')}

${blocoHumanizerUnslop()}

${cerebroWeb.texto}`, {
            sistema: 'Você é designer web sênior e desenvolvedor front-end. Use as ferramentas quando ajudarem e responda no formato pedido.',
            ferramentas: 'Read,Glob,Grep,WebSearch,WebFetch',
            permitir: 'Read,Glob,Grep,WebSearch,WebFetch',
            pastas: [REFS, cerebroWeb.pasta],
            limite: 720_000,
          });
          const { lp, html } = separarWeb(txt);
          if (!html) throw new Error('O motor não devolveu o HTML da LP.');
          // Salva no public/ do app (vira preview e arquivo de entrega).
          const dir = path.join(process.cwd(), 'public', 'lps');
          fs.mkdirSync(dir, { recursive: true });
          const nome = `${slug(b.marca.id || b.marca.nome)}-${Date.now().toString(36)}.html`;
          fs.writeFileSync(path.join(dir, nome), comTrava(html));
          return { lp, html: `/lps/${nome}`, arquivo: path.join(dir, nome) };
        }, 'web'),
      );
      server.middlewares.use('/api/imagens', rota(imagensDaLP));
      server.middlewares.use('/api/foto-post', rota(fotoDoPost));
      server.middlewares.use(
        '/api/greatpages',
        rota(async (b) => separarGreatpages(String(b.html ?? ''))),
      );
      server.middlewares.use(
        '/api/figma',
        rota(async (b) => {
          const htmlTexto = b.html?.startsWith('/lps/') ? ler(path.join(process.cwd(), 'public', b.html.split('?')[0])) : '';
          // Levar o HTML pronto ao Figma é operação: Sonnet, sobe para Opus se falhar.
          const txt = await rodarClaudeEscada(promptFigma({ ...b, htmlTexto }), 'medio', {
            sistema: 'Você opera o Figma pelo PluginOS. Responda só com o JSON pedido.',
            mcp: configPluginOS(),
            limite: 900_000,
          });
          return extrairJSON(txt);
        }, 'web'),
      );
    },
  };
}
