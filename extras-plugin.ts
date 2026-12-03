/**
 * Marca e vetor a partir de arquivos do sistema.
 * - POST /api/entrada?lote=&nome=        arquivo cru → ~/.bot-design/entrada/<lote>/<nome> (pasta enviada pelo app)
 * - POST /api/marca/importar             { marca, lote? | pasta?, nota? } → { kit } (logo, paleta, fontes, tom, regras do manual)
 * - POST /api/vetorizar                  { marca, lote? | caminho?, pedido } → { svg, png, notas } (VectorCraft, skill vectorcraft-ilustracao)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Plugin } from 'vite';
import { SKILLS_DIR, extrairJSON, ler, rodarClaude } from './criativo-plugin';
import { rodarClaudeEscada } from './motor-ia';
import { rotuloAgencia, PASTA_LEGADO } from './runtime-config';

const ENTRADA = path.join(PASTA_LEGADO, 'entrada');
const PUBLICO = path.join(process.cwd(), 'public');
const slug = (x: string) => String(x || 'marca').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'marca';
const limpar = (n: string) => n.split(/[\\/]+/).filter((p) => p && p !== '..').map((p) => p.replace(/[<>:"|?*]/g, '_')).join(path.sep);

function json(res: any, code: number, body: unknown) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}
function corpoJSON(req: any): Promise<any> {
  return new Promise((ok, erro) => {
    let c = '';
    req.on('data', (x: unknown) => (c += String(x)));
    req.on('end', () => {
      try {
        ok(JSON.parse(c || '{}'));
      } catch (e) {
        erro(e);
      }
    });
  });
}

/** Pasta de origem: lote enviado pelo app ou caminho que o Vinicius colou. */
function origem(b: any): string {
  if (b.lote) {
    const d = path.join(ENTRADA, String(b.lote).replace(/[^\w-]/g, ''));
    if (fs.existsSync(d)) return d;
    throw new Error('os arquivos enviados não chegaram; mande de novo');
  }
  const p = String(b.pasta ?? b.caminho ?? '').trim().replace(/^["']|["']$/g, '');
  if (!p) throw new Error('faltou a pasta ou o arquivo');
  if (!fs.existsSync(p)) throw new Error(`não achei ${p}`);
  return p;
}

function listar(dir: string, max = 400) {
  const out: string[] = [];
  const andar = (d: string) => {
    if (out.length >= max) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (out.length >= max) return;
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (!/^(node_modules|\.git)$/.test(e.name)) andar(p);
      } else out.push(`${path.relative(dir, p)} (${Math.max(1, Math.round(fs.statSync(p).size / 1024))} KB)`);
    }
  };
  if (fs.statSync(dir).isDirectory()) andar(dir);
  else out.push(path.basename(dir));
  return out;
}

/* ---------- Importar marca ---------- */

function promptMarca(b: any, dir: string, saida: string) {
  const m = b.marca ?? {};
  return `Você é o designer de identidade da ${rotuloAgencia()}. Monte o BRAND KIT do cliente "${m.nome}" a partir dos arquivos que ele mandou.

ARQUIVOS (${dir}):
${listar(dir).join('\n')}
${b.nota ? `\nRECADO DO VINICIUS: "${b.nota}"` : ''}
${m.regras?.length ? `\nREGRAS JÁ APROVADAS DESTA MARCA (vencem o manual; não gere versão de logo que elas proíbem, deixe de fora e explique):\n${m.regras.map((r: string) => `- ${r}`).join('\n')}` : ''}

O QUE FAZER:
1. Leia o manual de marca, se houver (PDF: use Read; se for grande, extraia texto e renderize as páginas-chave com Python + pymupdf
   (import pymupdf) para olhar paleta, tipografia, usos do logo e o que é proibido). Leia também .txt/.md/.docx de briefing.
2. Ache o logo. Pode estar em PNG, JPG, SVG, PDF, AI ou EPS, ou dentro de um ZIP (extraia com Python zipfile).
   Gere em ${saida} DOIS PNG transparentes, recortados no limite do desenho, com pelo menos 1200 px de largura:
   - logo-fundo-escuro.png: versão clara/colorida que funciona em fundo escuro;
   - logo-fundo-claro.png: versão escura/colorida que funciona em fundo claro.
   Use os arquivos do cliente: prefira a versão oficial de cada fundo (manual > arquivo nomeado > deduzido). Se só existir UMA versão
   e o logo for de uma cor só, crie a outra trocando a cor por #FFFFFF ou #111111 (Python + PIL). Se o logo tiver fundo chapado,
   remova o fundo. SVG: renderize com pymupdf (pymupdf.open(svg)) ou PIL; PDF/AI: pymupdf renderiza a página e você recorta.
   Se não der para fazer uma das versões com qualidade, não invente: deixe de fora e explique em "pendencias".
   Abra (Read) cada PNG gerado para conferir se ficou limpo, sem borda, sem fundo e sem corte.
3. Paleta oficial com hex (do manual; sem manual, das peças e do logo), na ordem de importância, com o nome/papel de cada cor.
4. Fontes de título e corpo (nome da família; diga se é Google Fonts ou se precisa do arquivo).
5. Tom de voz, público e segmento, só se estiverem nos arquivos ou forem claros pelas peças.
6. Regras de uso que um designer precisa seguir (área de respiro, tamanho mínimo, o que não fazer com o logo, fundos permitidos).

PRIVACIDADE: não copie telefone, e-mail, CNPJ, CPF, endereço, senha nem dados pessoais para o kit.
Não invente o que não está nos arquivos: use "" ou [] e liste em "pendencias".

Responda SÓ com um JSON válido, sem markdown:
{"segmento":"","publico":"","tom":"","paleta":[{"hex":"#000000","nome":"papel da cor"}],"fonteTitulo":"","fonteCorpo":"",
"regras":["regra de uso 1"],"logos":{"fundoEscuro":"logo-fundo-escuro.png ou vazio","fundoClaro":"logo-fundo-claro.png ou vazio"},
"origemLogo":"de qual arquivo saiu cada versão","lidos":["arquivos que você usou"],"resumo":"1 frase sobre a identidade","pendencias":["o que faltou"]}`;
}

async function importarMarca(b: any) {
  const dir = origem(b);
  const s = slug(b.marca?.id || b.marca?.nome);
  const carimbo = Date.now().toString(36);
  const saida = path.join(PUBLICO, 'logos', `${s}-kit-${carimbo}`);
  fs.mkdirSync(saida, { recursive: true });
  const base = fs.statSync(dir).isDirectory() ? dir : path.dirname(dir);
  // Achar logo e paleta numa pasta é trabalho moderado: Sonnet, e sobe para Opus se não devolver o kit.
  const txt = await rodarClaudeEscada(promptMarca(b, dir, saida), 'medio', {
    sistema: 'Você é designer de identidade sênior. Trabalhe com os arquivos e responda só com o JSON pedido no fim.',
    ferramentas: 'Read,Write,Bash,Glob,Grep',
    permitir: 'Read,Write,Bash,Glob,Grep',
    pastas: [base, saida],
    limite: 15 * 60_000,
  });
  const kit = extrairJSON(txt);
  const url = (n?: string) => {
    const nome = path.basename(String(n || ''));
    return nome && fs.existsSync(path.join(saida, nome)) ? `/logos/${path.basename(saida)}/${nome}?v=${carimbo}` : undefined;
  };
  kit.logos = { fundoEscuro: url(kit.logos?.fundoEscuro), fundoClaro: url(kit.logos?.fundoClaro) };
  kit.paleta = (kit.paleta ?? []).filter((c: any) => /^#[0-9a-f]{6}$/i.test(String(c?.hex ?? '').trim())).slice(0, 8);
  kit.pasta = dir;
  // Guarda o kit junto dos logos: se a página ou o servidor cair no meio, dá para reaproveitar.
  fs.writeFileSync(path.join(saida, 'kit.json'), JSON.stringify(kit, null, 1));
  return kit;
}

/* ---------- Site do cliente ---------- */

/** Abre o site, baixa o logo e anota cores/fontes/tom; depois o leitor de Brand Kit faz as versões do logo. */
async function importarSite(b: any) {
  const urls = (Array.isArray(b.urls) ? b.urls : []).map(String).filter((u: string) => /\./.test(u) && !/instagram\.com|facebook\.com|tiktok\.com|wa\.me|whatsapp/i.test(u)).slice(0, 2);
  if (!urls.length) throw new Error('nenhum site para ler (Instagram e Facebook pedem login)');
  const m = b.marca ?? {};
  const dir = path.join(ENTRADA, `site-${slug(m.id || m.nome)}-${Date.now().toString(36)}`);
  fs.mkdirSync(dir, { recursive: true });
  const txt = await rodarClaudeEscada(`Leia o site do cliente "${m.nome}" e junte o material de marca na pasta ${dir}.
SITES: ${urls.map((u: string) => (/^https?:/.test(u) ? u : `https://${u}`)).join(' , ')}

1. Abra com WebFetch a página inicial (e no máximo mais 1 página, como "sobre" ou a de produtos).
2. Ache o LOGO real: <img>/<svg> do cabeçalho, og:image, apple-touch-icon. Baixe os candidatos com curl -L para ${dir}
   (nomes: logo-1.png, logo-2.svg...). Se o logo for SVG inline, salve o SVG num arquivo. Não baixe fotos de banco nem banners.
3. Escreva ${path.join(dir, 'site.md')} com: o que vende, para quem, tom de voz (com 2 frases reais do site), ofertas e preços
   que aparecem LITERALMENTE no site, cores hex principais (do CSS ou dos botões) e fontes (font-family do CSS / Google Fonts).
4. Não invente nada que não está no site. Não preencha formulário, não faça login, não compre.

Responda só com JSON: {"segmento":"","publico":"","tom":"","oferta":"literal do site ou vazio","cores":["#hex"],"fontes":["..."],"logos":["arquivos baixados"]}`, 'medio', {
    sistema: 'Você lê sites de clientes para montar o Brand Kit. Responda só com o JSON pedido no fim.',
    ferramentas: 'WebFetch,Bash,Write,Read',
    permitir: 'WebFetch,Bash,Write,Read',
    pastas: [dir],
    limite: 8 * 60_000,
  });
  const site = extrairJSON(txt);
  const resumo = ler(path.join(dir, 'site.md')).slice(0, 2500);
  // Com logo baixado, o leitor de Brand Kit recorta e faz as versões para fundo escuro/claro.
  const temArquivo = fs.readdirSync(dir).some((n) => /\.(png|jpe?g|svg|webp|gif|ico)$/i.test(n));
  const kit = temArquivo ? await importarMarca({ marca: m, pasta: dir, nota: `Material tirado do site ${urls[0]}.\n${resumo}` }) : { logos: {}, paleta: [] };
  kit.segmento = kit.segmento || site.segmento;
  kit.publico = kit.publico || site.publico;
  kit.tom = kit.tom || site.tom;
  if (!kit.paleta?.length) kit.paleta = (site.cores ?? []).filter((h: string) => /^#[0-9a-f]{6}$/i.test(h)).slice(0, 6).map((hex: string, i: number) => ({ hex, nome: `Do site ${i + 1}` }));
  if (!kit.fonteTitulo && site.fontes?.[0]) kit.fonteTitulo = site.fontes[0];
  if (!kit.fonteCorpo && site.fontes?.[1]) kit.fonteCorpo = site.fontes[1];
  return { kit, oferta: site.oferta || undefined };
}

/* ---------- Vetorizar ---------- */

function promptVetor(b: any, fonte: string, saida: string) {
  const skill = ler(path.join(SKILLS_DIR, 'vectorcraft-ilustracao', 'SKILL.md')).replace(/^---[\s\S]*?---/, '').slice(0, 9000);
  const m = b.marca ?? {};
  const livre = m.id === 'livre';
  return `Você é ilustrador vetorial operando o VectorCraft (MCP vectorcraft, o "Illustrator" open source) neste PC.

PEDIDO DO VINICIUS: "${b.pedido}"
${fonte ? `ARQUIVO DE ORIGEM: ${fonte}\n(${listar(fonte, 40).join('; ')})` : 'Sem arquivo: desenhe do zero pelo pedido.'}
${livre ? 'Sem cliente: escolha cores pelo pedido.' : `MARCA: ${m.nome} · paleta ${(m.paleta ?? []).map((p: any) => p.hex).join(', ')}`}
PASTA DE SAÍDA: ${saida}

SKILL vectorcraft-ilustracao (siga o método):
${skill}

REGRAS:
- Vetorizar imagem: abra no VectorCraft e use o Image Trace com o número de cores certo para a peça (logo: poucas cores e curvas
  limpas; ilustração: mais cores). Limpe ruído e pontos soltos, una formas da mesma cor e feche os caminhos.
- Camadas com nome. Confira com render_preview a cada etapa e compare com o original até ficar fiel.
- Exporte ${path.join(saida, 'vetor.svg')} e ${path.join(saida, 'vetor.png')} (PNG transparente, 2000 px no lado maior).
  Se der, salve também ${path.join(saida, 'vetor.ai')} editável.
- Se o VectorCraft não responder, diga em "erro" e não entregue imagem raster fingindo ser vetor.

Responda SÓ com um JSON válido, sem markdown:
{"svg":"vetor.svg","png":"vetor.png","ai":"vetor.ai ou vazio","cores":["#hex"],"camadas":0,"notas":["o que fez e decidiu"],"nota":0,"pendencias":["o que conferir"],"erro":""}`;
}

async function vetorizar(b: any) {
  let fonte = '';
  if (b.lote || b.caminho) fonte = origem(b);
  if (fonte && fs.statSync(fonte).isDirectory()) {
    const img = fs.readdirSync(fonte).find((n) => /\.(png|jpe?g|webp|bmp|gif|tiff?)$/i.test(n));
    if (img) fonte = path.join(fonte, img);
  }
  const carimbo = Date.now().toString(36);
  const saida = path.join(PUBLICO, 'vetores', `${slug(b.marca?.id)}-${carimbo}`);
  fs.mkdirSync(saida, { recursive: true });
  const txt = await rodarClaude(promptVetor(b, fonte, saida), {
    sistema: 'Você é ilustrador vetorial sênior. Use o VectorCraft e responda só com o JSON pedido no fim.',
    conectores: true,
    ferramentas: 'Read,Write,Bash,Glob,ToolSearch',
    permitir: 'Read,Write,Bash,Glob,ToolSearch,mcp__vectorcraft__*',
    pastas: [saida, ...(fonte ? [path.dirname(fonte)] : [])],
    limite: 15 * 60_000,
  });
  const r = extrairJSON(txt);
  const url = (n?: string) => {
    const nome = path.basename(String(n || ''));
    return nome && fs.existsSync(path.join(saida, nome)) ? `/vetores/${path.basename(saida)}/${nome}` : undefined;
  };
  return { ...r, svg: url(r.svg), png: url(r.png), ai: url(r.ai), pasta: saida };
}

/* ---------- Figma desktop (PluginOS, a mesma ponte do Claude Code) ---------- */

/** Pergunta ao PluginOS se o plugin "PluginOS Bridge" está aberto num arquivo do Figma desktop. */
type StatusFigma = { connected: boolean; fileName?: string; currentPage?: string; connectedFiles?: number; erro?: string };
let verificacaoFigma: Promise<StatusFigma> | undefined;

export function statusFigma() {
  verificacaoFigma ??= verificarPonteFigma().finally(() => { verificacaoFigma = undefined; });
  return verificacaoFigma;
}

function verificarPonteFigma(): Promise<StatusFigma> {
  return new Promise((ok) => {
    const filho = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['-y', 'pluginos'], { shell: process.platform === 'win32', windowsHide: true });
    let buf = '';
    let feito = false;
    const fim = (r: any) => {
      if (feito) return;
      feito = true;
      clearTimeout(t);
      try { filho.kill(); } catch { /* já saiu */ }
      ok(r);
    };
    const t = setTimeout(() => fim({ connected: false, erro: 'o PluginOS não respondeu' }), 45_000);
    const enviar = (m: unknown) => filho.stdin.write(JSON.stringify(m) + '\n');
    filho.stdout.on('data', (c: Buffer) => {
      buf += c.toString('utf8');
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const linha = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!linha.startsWith('{')) continue;
        let m: any;
        try { m = JSON.parse(linha); } catch { continue; }
        if (m.id === 1) {
          enviar({ jsonrpc: '2.0', method: 'notifications/initialized' });
          enviar({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'get_status', arguments: {} } });
        } else if (m.id === 2) {
          const txt = m.result?.content?.[0]?.text ?? '{}';
          try {
            const status = JSON.parse(txt);
            fim({ ...status, connected: !m.error && !m.result?.isError && status.connected === true });
          } catch { fim({ connected: false, erro: txt.slice(0, 200) }); }
        }
      }
    });
    filho.stderr.resume();
    filho.stdin.on('error', (e) => fim({ connected: false, erro: e.message }));
    filho.on('error', (e) => fim({ connected: false, erro: e.message }));
    filho.on('exit', () => fim({ connected: false, erro: 'o PluginOS fechou' }));
    enviar({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'bot-design', version: '1' } } });
  });
}

/** manifest.json do plugin PluginOS Bridge (para importar no Figma na primeira vez). */
function manifestPluginOS() {
  const fixo = path.join(PASTA_LEGADO, 'pluginos-bridge', 'manifest.json');
  if (fs.existsSync(fixo)) return fixo;
  const npx = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  try {
    for (const d of fs.readdirSync(npx)) {
      const m = path.join(npx, d, 'node_modules', 'pluginos', 'dist', 'bridge', 'manifest.json');
      if (fs.existsSync(m)) return m;
    }
  } catch { /* sem cache */ }
  return undefined;
}

function abrirFigma() {
  if (process.platform === 'darwin') {
    if (!fs.existsSync('/Applications/Figma.app')) throw new Error('não achei o Figma desktop instalado');
    spawn('open', ['-a', 'Figma'], { detached: true, stdio: 'ignore' }).unref();
    return;
  }
  const exe = path.join(process.env.LOCALAPPDATA ?? '', 'Figma', 'Figma.exe');
  if (!fs.existsSync(exe)) throw new Error('não achei o Figma desktop instalado');
  spawn(exe, [], { detached: true, stdio: 'ignore', windowsHide: false }).unref();
}

/* ---------- Figma → HTML / Greatpages (conector oficial do Figma para LER, PluginOS de reserva) ---------- */

interface JobFigma { id: string; status: 'rodando' | 'pronto' | 'erro'; pasta: string; inicio: number; resultado?: any; erro?: string }
const JOBS_FIGMA = new Map<string, JobFigma>();
const FERRAMENTAS_FIGMA = ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep', 'ToolSearch', 'mcp__claude_ai_Figma__*', 'mcp__plugin_pluginos_pluginos__*', 'mcp__pluginos__*'].join(',');

function promptFigmaLer(b: any, pasta: string) {
  const skillDir = path.join(SKILLS_DIR, 'figma-para-greatpages');
  const skill = ler(path.join(skillDir, 'SKILL.md')).replace(/^---[\s\S]*?---/, '');
  const gp = b.destino !== 'html';
  return `Você é o desenvolvedor de LPs da ${rotuloAgencia()}. Transforme o design do Figma abaixo em ${gp ? 'blocos HTML para o Greatpages' : 'uma página HTML única, fiel ao Figma'}.

LINK DO FIGMA: ${b.link}
PEDIDO: "${b.pedido}"
MARCA: ${b.marca?.nome ?? ''}
${b.ids ? `IDs do formulário (desktop/mobile): ${b.ids}` : 'IDs do formulário: não informados. Use os marcadores do template e liste em "pendencias".'}
PASTA DE TRABALHO: ${pasta} (escreva tudo aqui; a skill fica em ${skillDir})

COMO LER O FIGMA:
- Use o conector OFICIAL do Figma (ferramentas mcp__claude_ai_Figma__*; ache com ToolSearch "figma design context"):
  get_metadata do frame, get_design_context de cada seção (inclua variantes), get_screenshot para conferir, download_assets para SVGs e imagens.
  Tire fileKey e node-id do link (node-id na URL usa "-"; na ferramenta use ":").
- Se o conector oficial falhar ou estourar limite, use o PluginOS (mcp__plugin_pluginos_pluginos__* ou mcp__pluginos__*) com o arquivo aberto no Figma desktop:
  execute_figma para ler estrutura, textos, cores e exportar imagens (exportAsync). Se nenhum dos dois funcionar, pare e explique em "erro".

PROGRESSO: a cada etapa, acrescente UMA linha curta em ${path.join(pasta, 'progresso.txt')} (o usuário acompanha no app).

${gp ? `SIGA A SKILL figma-para-greatpages À RISCA (ela é a fonte da verdade):
${skill}

ENTREGA: ${path.join(pasta, 'greatpages')}/NN-secao.html (um por seção), _previa.html (todas as seções juntas, para ver no app) e LEIA-ME.md
(ordem, tamanhos, posição do form, IDs). Imagens no imgbb pelo script da skill (a chave já está em IMGBB_API_KEY; nunca escreva a chave).
Teste como a skill manda (simulação com zoom e larguras) antes de entregar.` : `ENTREGA: ${path.join(pasta, 'index.html')}: HTML+CSS+JS num arquivo, desktop 1920 e mobile 390 fiéis ao Figma, imagens em ${path.join(pasta, 'img')}
com caminhos relativos, SVGs no código, animações leves de entrada (ease-out, cascata ~80ms, prefers-reduced-motion).`}

Não publique nada no Greatpages: a entrega é o arquivo; publicar é com o usuário.

No fim, responda SÓ com JSON:
{"previa":"caminho do _previa.html ou index.html","arquivos":["nomes dos arquivos entregues"],"secoes":0,"leiame":"caminho do LEIA-ME ou vazio","notas":["o que fez"],"pendencias":["o que falta confirmar"],"erro":""}`;
}

function comecarFigmaLer(b: any) {
  const id = Date.now().toString(36);
  const pasta = path.join(PUBLICO, 'lps', `${slug(b.marca?.id || b.marca?.nome)}-figma-${id}`);
  fs.mkdirSync(pasta, { recursive: true });
  const job: JobFigma = { id, status: 'rodando', pasta, inicio: Date.now() };
  JOBS_FIGMA.set(id, job);
  rodarClaude(promptFigmaLer(b, pasta), {
    sistema: 'Você converte designs do Figma em HTML de produção. Trabalhe até entregar e responda só com o JSON pedido no fim.',
    conectores: true,
    ferramentas: 'Read,Write,Edit,Bash,Glob,Grep,ToolSearch',
    permitir: FERRAMENTAS_FIGMA,
    pastas: [pasta, path.join(SKILLS_DIR, 'figma-para-greatpages')],
    limite: 60 * 60_000,
  })
    .then((txt) => {
      const r = extrairJSON(txt);
      const url = (p?: string) => {
        if (!p) return undefined;
        const abs = path.isAbsolute(p) ? p : path.join(pasta, p);
        return fs.existsSync(abs) ? `/${path.relative(PUBLICO, abs).split(path.sep).join('/')}` : undefined;
      };
      job.resultado = { ...r, previaUrl: url(r.previa), leiameUrl: url(r.leiame), pasta };
      job.status = r.erro && !job.resultado.previaUrl ? 'erro' : 'pronto';
      if (job.status === 'erro') job.erro = r.erro;
    })
    .catch((e) => {
      job.status = 'erro';
      job.erro = e instanceof Error ? e.message : String(e);
    });
  return { job: id, pasta };
}

export function extrasIA(): Plugin {
  return {
    name: 'bot-design-extras',
    configureServer(server) {
      // Arquivos gerados depois de o servidor ligar (vetor, logo, vídeo, LP, foto, criativo): o Vite só conhece os que já existiam.
      const TIPOS: Record<string, string> = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.ai': 'application/postscript', '.psd': 'application/octet-stream', '.pdf': 'application/pdf', '.gif': 'image/gif', '.avif': 'image/avif', '.webm': 'audio/webm', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg' };
      for (const pasta of ['vetores', 'logos', 'videos', 'lps', 'fotos', 'posts', 'criativos', 'documentos', 'v4', 'audios']) {
        server.middlewares.use(`/${pasta}`, (req, res, next) => {
          try {
            const rel = decodeURIComponent((req.url ?? '/').split('?')[0]);
            const base = path.join(PUBLICO, pasta);
            const arq = path.normalize(path.join(base, rel));
            if (!arq.startsWith(base) || !fs.existsSync(arq) || !fs.statSync(arq).isFile()) return next();
            const tam = fs.statSync(arq).size;
            res.setHeader('Content-Type', TIPOS[path.extname(arq).toLowerCase()] ?? 'application/octet-stream');
            res.setHeader('Cache-Control', 'no-cache');
            const faixa = /bytes=(\d*)-(\d*)/.exec(String(req.headers.range ?? ''));
            if (faixa) {
              // Vídeo: o navegador pede por pedaços.
              const ini = faixa[1] ? Number(faixa[1]) : 0;
              const fim = faixa[2] ? Number(faixa[2]) : tam - 1;
              res.statusCode = 206;
              res.setHeader('Content-Range', `bytes ${ini}-${fim}/${tam}`);
              res.setHeader('Accept-Ranges', 'bytes');
              res.setHeader('Content-Length', String(fim - ini + 1));
              return fs.createReadStream(arq, { start: ini, end: fim }).pipe(res);
            }
            res.setHeader('Content-Length', String(tam));
            fs.createReadStream(arq).pipe(res);
          } catch {
            next();
          }
        });
      }

      server.middlewares.use('/api/figma-ler/job', (req, res) => {
        const id = new URL(req.url ?? '/', 'http://x').searchParams.get('id') ?? '';
        const j = JOBS_FIGMA.get(id);
        if (!j) return json(res, 404, { erro: 'tarefa não encontrada' });
        const prog = ler(path.join(j.pasta, 'progresso.txt')).split(/\r?\n/).filter(Boolean);
        json(res, 200, { status: j.status, progresso: prog, minutos: Math.round((Date.now() - j.inicio) / 60000), resultado: j.resultado, erro: j.erro });
      });
      server.middlewares.use('/api/figma-ler', async (req, res) => {
        if (req.method !== 'POST') return json(res, 405, { erro: 'use POST' });
        try {
          const b = await corpoJSON(req);
          if (!/figma\.com\//.test(String(b.link ?? ''))) return json(res, 400, { erro: 'faltou o link do Figma' });
          json(res, 200, comecarFigmaLer(b));
        } catch (e) {
          json(res, 500, { erro: e instanceof Error ? e.message : String(e) });
        }
      });

      server.middlewares.use('/api/figma-desktop/status', async (_req, res) => json(res, 200, { ...(await statusFigma()), manifest: manifestPluginOS() }));
      server.middlewares.use('/api/figma-desktop/abrir', (req, res) => {
        if (req.method !== 'POST') return json(res, 405, { erro: 'use POST' });
        try {
          abrirFigma();
          json(res, 200, { ok: true });
        } catch (e) {
          json(res, 500, { erro: e instanceof Error ? e.message : String(e) });
        }
      });

      server.middlewares.use('/api/entrada', (req, res) => {
        if (req.method !== 'POST') return json(res, 405, { erro: 'use POST' });
        const partes: Uint8Array[] = [];
        req.on('data', (c: Uint8Array) => partes.push(c));
        req.on('end', () => {
          try {
            const q = new URL(req.url ?? '/', 'http://x').searchParams;
            const lote = (q.get('lote') ?? '').replace(/[^\w-]/g, '');
            const nome = limpar(q.get('nome') ?? '');
            if (!lote || !nome) return json(res, 400, { erro: 'faltou lote ou nome' });
            const alvo = path.join(ENTRADA, lote, nome);
            fs.mkdirSync(path.dirname(alvo), { recursive: true });
            fs.writeFileSync(alvo, Buffer.concat(partes));
            json(res, 200, { ok: true, pasta: path.join(ENTRADA, lote) });
          } catch (e) {
            json(res, 500, { erro: e instanceof Error ? e.message : String(e) });
          }
        });
      });

      server.middlewares.use('/api/marca/importar', async (req, res) => {
        if (req.method !== 'POST') return json(res, 405, { erro: 'use POST' });
        try {
          const inicio = Date.now();
          json(res, 200, { kit: await importarMarca(await corpoJSON(req)), ms: Date.now() - inicio });
        } catch (e) {
          json(res, 500, { erro: e instanceof Error ? e.message : String(e) });
        }
      });

      server.middlewares.use('/api/marca/site', async (req, res) => {
        if (req.method !== 'POST') return json(res, 405, { erro: 'use POST' });
        try {
          json(res, 200, await importarSite(await corpoJSON(req)));
        } catch (e) {
          json(res, 500, { erro: e instanceof Error ? e.message : String(e) });
        }
      });

      server.middlewares.use('/api/vetorizar', async (req, res) => {
        if (req.method !== 'POST') return json(res, 405, { erro: 'use POST' });
        try {
          const inicio = Date.now();
          json(res, 200, { ...(await vetorizar(await corpoJSON(req))), ms: Date.now() - inicio });
        } catch (e) {
          json(res, 500, { erro: e instanceof Error ? e.message : String(e) });
        }
      });
    },
  };
}
