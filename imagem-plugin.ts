/**
 * Gerador de imagem dos motores (LP, vídeo, criativo). Usa apenas a rota selecionada, sem reserva automática:
 *   1. Magnific por MCP   (servidor https://mcp.magnific.com/mcp adicionado ao Claude Code e logado uma vez)
 *   2. Magnific por API   (chave da API Freepik/Magnific salva em Conexões)
 *   3. Magnific no navegador do Bot Design (Chrome com perfil próprio; login feito uma vez; um agente opera o site)
 *   4. Gemini             (GEMINI_API_KEY, só se a conta tiver cota de imagem)
 * A ordem pode ser trocada em ~/.bot-design/imagem.json  { "ordem": ["navegador","mcp","api","gemini"] }.
 * Rotas: GET /api/magnific/status · POST /api/magnific/chave {chave} · POST /api/magnific/login
 */
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PASTA_LEGADO } from './runtime-config';
import tls from 'node:tls';
import type { Plugin } from 'vite';
import { confirmarConexao } from './verificacao-conexao';
import { extrairJSON, rodarClaude } from './criativo-plugin';
import { achar, ferramenta, logado, receberCodigo, urlDeLogin, verificarAcessoMagnific } from './magnific-login';

// O antivírus do Windows intercepta HTTPS com certificado próprio: o servidor confia também nos certificados do sistema.
try {
  const t: any = tls;
  if (t.setDefaultCACertificates && t.getCACertificates) t.setDefaultCACertificates([...t.getCACertificates('default'), ...t.getCACertificates('system')]);
} catch {
  /* Node antigo: segue com os certificados padrão */
}

const PASTA = PASTA_LEGADO;
const PERFIL = path.join(PASTA, 'navegador');
const CHAVES = path.join(PASTA, 'chaves.json');
const CONFIG = path.join(PASTA, 'imagem.json');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const SITE_MAGNIFIC = 'https://www.magnific.com/';

export type Pedido = { id: string; prompt: string; proporcao?: string };
export type Resultado = { buffers: Record<string, Buffer>; falhas: string[]; rota: string };

const lerJSON = (p: string) => {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return {};
  }
};

function ordem(): string[] {
  const o = lerJSON(CONFIG).ordem;
  return Array.isArray(o) && o.length ? o : ['login', 'mcp', 'api', 'navegador', 'gemini'];
}

/**
 * MCP do Magnific = conector "Magnific" da conta claude.ai do Vinicius (já logado; o servidor direto
 * mcp.magnific.com falha no OAuth do Claude Code neste PC). O motor sem janela enxerga ele como mcp__claude_ai_Magnific__*.
 * Guarda em ~/.bot-design/imagem.json o resultado do último teste para a tela de Conexões.
 */
const FERRAMENTA_MCP = 'mcp__claude_ai_Magnific__';
const modeloGeminiImagem = () => process.env.BOT_DESIGN_IMAGEM || 'gemini-3-pro-image';
const ultimosTestes = new Map<string, number>();
const usoRecente = (rota: string) => Date.now() - (ultimosTestes.get(rota) ?? 0) < 60_000;


const chaveAPI = () => process.env.MAGNIFIC_API_KEY || process.env.FREEPIK_API_KEY || lerJSON(CHAVES).magnific || '';
const perfilLogado = () => fs.existsSync(path.join(PERFIL, 'Default', 'Cookies')) || fs.existsSync(path.join(PERFIL, 'Default', 'Network', 'Cookies'));

async function verificarApiMagnific(chave: string) {
  if (!chave) return false;
  const r = await fetch('https://api.freepik.com/v1/ai/mystic?page=1&page_size=1', {
    headers: { 'x-freepik-api-key': chave }, signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) return false;
  const resposta = await r.json();
  return Array.isArray(resposta?.data) || Array.isArray(resposta?.data?.items);
}

const rotasImagem = ['login', 'mcp', 'api', 'navegador', 'gemini'] as const;
const rotaValida = (r: unknown): r is typeof rotasImagem[number] => rotasImagem.includes(r as typeof rotasImagem[number]);
const rotaEscolhida = () => lerJSON(CONFIG).rotaSelecionada ?? ordem()[0];
const chaveEvidencia = (chave: string) => createHash('sha256').update(chave).digest('hex');
const apiVerificada = new Map<string, number>();
const conferirApi = (chave: string) => !!chave && Date.now() - (apiVerificada.get(chaveEvidencia(chave)) ?? 0) < 60_000;

/** Abrir o painel não consulta histórico nem testa serviços; sucesso antigo não prova acesso atual. */
export function statusMagnific() {
  const chave = chaveAPI();
  const chaveGemini = process.env.GEMINI_API_KEY;
  const loginOk = logado() && usoRecente('login');
  const apiOk = conferirApi(chave);
  const acessoGemini = !!chaveGemini && conferirApi('gemini:' + modeloGeminiImagem() + ':' + chaveGemini);
  return {
    ordem: ordem(), rotaSelecionada: rotaEscolhida(), opcoesRota: [...rotasImagem],
    login: { ok: loginOk, configurada: logado() },
    mcp: { ok: usoRecente('mcp'), nome: 'conector Magnific da conta claude.ai', comando: 'Conecte o Magnific em claude.ai > Configurações > Conectores' },
    api: { ok: apiOk, configurada: !!chave },
    navegador: { ok: !!CHROME && perfilLogado() && usoRecente('navegador'), configurada: perfilLogado(), chrome: !!CHROME },
    gemini: { ok: acessoGemini && usoRecente('gemini'), acessoModelo: acessoGemini, configurada: !!chaveGemini },
  };
}

const proporcaoAPI = (p = '16:9') =>
  ({ '16:9': 'widescreen_16_9', '9:16': 'social_story_9_16', '1:1': 'square_1_1', '4:3': 'classic_4_3', '3:4': 'traditional_3_4', '3:2': 'standard_3_2', '2:3': 'portrait_2_3' } as Record<string, string>)[p] ?? 'widescreen_16_9';

const baixar = async (url: string) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!r.ok) throw new Error(`download respondeu ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
};

/* ---------- 0. Login próprio (igual ao Pauta): o servidor chama o MCP do Magnific direto ---------- */
// webUrl é a PÁGINA da criação no site (baixar dá 403); a imagem vem em `url` (cheia) ou campos de download.
const ehLink = (k: string, v: any) => typeof v === 'string' && /^https?:\/\//.test(v) && /^(url|downloadUrl|download_url|imageUrl|image_url|fileUrl|file_url|src)$/i.test(k) && !/magnific\.com\/app\//.test(v);
const ehId = (k: string, v: any) => typeof v === 'string' && /^(identifier|creationIdentifier|creation_identifier|creationId)$/i.test(k);

async function porLogin(lista: Pedido[]): Promise<Resultado> {
  if (!logado()) throw new Error('o Bot Design ainda não entrou no Magnific (Conexões > Magnific > Entrar)');
  const buffers: Record<string, Buffer> = {};
  const falhas: string[] = [];
  await Promise.all(
    lista.map(async (im) => {
      try {
        const g = await ferramenta('images_generate', { prompt: im.prompt, aspectRatio: im.proporcao ?? '16:9', count: 1 });
        const id = achar(g, ehId)[0];
        let link = achar(g, ehLink)[0];
        for (let i = 0; !link && id && i < 12; i++) {
          const w = await ferramenta('creations_wait', { creationIdentifiers: [id], timeoutSeconds: 55 });
          if (/fail|error/i.test(JSON.stringify(achar(w, (k) => /status/i.test(k))))) throw new Error('a geração falhou no Magnific');
          link = achar(w, ehLink)[0];
        }
        // Pronta mas sem link no wait: o creations_get traz `url` (resolução cheia).
        if (!link && id) link = achar(await ferramenta('creations_get', { creationIdentifier: id }), ehLink)[0];
        if (!link) throw new Error(`não achei o link da imagem (resposta em ~/.bot-design/magnific-respostas.log)`);
        buffers[im.id] = await baixar(link);
      } catch (e) {
        falhas.push(`${im.id}: ${e instanceof Error ? e.message : e}`);
      }
    }),
  );
  return { buffers, falhas, rota: 'Magnific (login do Bot Design)' };
}

/* ---------- 1. MCP ---------- */
async function porMCP(lista: Pedido[]): Promise<Resultado> {
  const txt = await rodarClaude(
    `Gere estas imagens no Magnific usando as ferramentas ${FERRAMENTA_MCP}* (carregue-as com ToolSearch: images_generate, creations_wait, creations_get; veja os modelos com images_models_list se precisar).
Depois que a criação terminar, chame creations_get e devolva o campo "url" (arquivo da imagem em resolução cheia). NUNCA devolva o "webUrl": é a página do site, não a imagem.
Use o melhor modelo de FOTO realista disponível, com a proporção pedida. Uma geração por imagem; se uma falhar, siga com as outras.
Se a ferramenta não existir ou pedir login, responda {"imagens":[],"falhas":["mcp: conector indisponível"]}.
IMAGENS: ${JSON.stringify(lista)}
Responda só com JSON: {"imagens":[{"id":"…","url":"link direto da imagem pronta"}],"falhas":["id: motivo"],"creditos":"quanto gastou, se a ferramenta disser"}`,
    { sistema: 'Você opera o Magnific pelo conector. Responda só com o JSON pedido.', conectores: true, ferramentas: 'ToolSearch', permitir: `${FERRAMENTA_MCP}*,ToolSearch`, modelo: 'sonnet', limite: 900_000 },
  );
  const j = extrairJSON(txt);
  const buffers: Record<string, Buffer> = {};
  const falhas: string[] = [...(j.falhas ?? [])];
  for (const im of j.imagens ?? []) {
    try {
      buffers[im.id] = await baixar(im.url);
    } catch (e) {
      falhas.push(`${im.id}: ${e instanceof Error ? e.message : e}`);
    }
  }
  const indisponivel = falhas.some((f) => /^mcp:/.test(f));
  fs.mkdirSync(PASTA, { recursive: true });
  fs.writeFileSync(CONFIG, JSON.stringify({ ...lerJSON(CONFIG), mcpOk: !indisponivel }, null, 1));
  if (indisponivel) { ultimosTestes.delete('mcp'); throw new Error('o conector Magnific não respondeu'); }
  if (Object.keys(buffers).length) ultimosTestes.set('mcp', Date.now());
  else ultimosTestes.delete('mcp');
  return { buffers, falhas, rota: 'Magnific (conector)' };
}

/* ---------- 2. API ---------- */
async function porAPI(lista: Pedido[]): Promise<Resultado> {
  const chave = chaveAPI();
  if (!chave) throw new Error('falta a chave da API do Magnific');
  const buffers: Record<string, Buffer> = {};
  const falhas: string[] = [];
  await Promise.all(
    lista.map(async (im) => {
      try {
        const h = { 'Content-Type': 'application/json', 'x-freepik-api-key': chave };
        const r = await fetch('https://api.freepik.com/v1/ai/mystic', { method: 'POST', headers: h, body: JSON.stringify({ prompt: im.prompt, aspect_ratio: proporcaoAPI(im.proporcao), resolution: '2k', realism: true }) });
        const j: any = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.message ?? j.detail ?? `API respondeu ${r.status}`);
        const tarefa = j.data?.task_id;
        for (let i = 0; i < 60; i++) {
          await new Promise((ok) => setTimeout(ok, 4000));
          const s: any = await (await fetch(`https://api.freepik.com/v1/ai/mystic/${tarefa}`, { headers: h })).json();
          if (s.data?.status === 'COMPLETED') {
            buffers[im.id] = await baixar(s.data.generated[0]);
            return;
          }
          if (s.data?.status === 'FAILED') throw new Error('a geração falhou no Magnific');
        }
        throw new Error('demorou demais');
      } catch (e) {
        falhas.push(`${im.id}: ${e instanceof Error ? e.message : e}`);
      }
    }),
  );
  return { buffers, falhas, rota: 'Magnific (API)' };
}

/* ---------- 3. Navegador (agente operando o site, com o login salvo) ---------- */
function playwrightMCP() {
  const npx = path.join(os.homedir(), 'AppData', 'Local', 'npm-cache', '_npx');
  const cache = fs.existsSync(npx)
    ? fs.readdirSync(npx).map((d) => path.join(npx, d, 'node_modules', '@playwright', 'mcp', 'cli.js')).find((p) => fs.existsSync(p))
    : undefined;
  return cache ? { command: 'node', args: [cache] } : { command: 'npx', args: ['-y', '@playwright/mcp@0.0.85'] };
}

async function porNavegador(lista: Pedido[]): Promise<Resultado> {
  if (!CHROME) throw new Error('não achei o Google Chrome');
  if (!perfilLogado()) throw new Error('o navegador do Bot Design ainda não tem login no Magnific (Conexões > Magnific > Fazer login)');
  const saida = fs.mkdtempSync(path.join(os.tmpdir(), 'bot-design-magnific-'));
  const pw = playwrightMCP();
  const arq = path.join(os.tmpdir(), 'bot-design-navegador.json');
  fs.writeFileSync(arq, JSON.stringify({ mcpServers: { navegador: { command: pw.command, args: [...pw.args, '--browser', 'chrome', '--user-data-dir', PERFIL, '--output-dir', saida] } } }));
  const txt = await rodarClaude(
    `Use o navegador (ferramentas mcp__navegador__*) com a conta do usuário já logada no Magnific (${SITE_MAGNIFIC}) para gerar estas imagens no gerador de imagens do site, uma por prompt, com a proporção pedida e um modelo de foto realista.
Regras: não compre nada, não troque plano nem configuração da conta, não aceite termos novos. Se pedir login ou pagamento, pare e diga em "falhas".
Depure sozinho: tire screenshot/snapshot quando algo não sair como esperado e tente outro caminho na interface (até 3 tentativas por imagem).
Para cada imagem pronta, baixe o arquivo para a pasta ${saida} (pelo botão de download do site ou abrindo a imagem e salvando) com o nome <id>.png/.jpg.
IMAGENS: ${JSON.stringify(lista)}
Responda só com JSON: {"imagens":[{"id":"…","arquivo":"caminho completo do arquivo salvo"}],"falhas":["id: motivo"]}`,
    // Sonnet opera o navegador; sem subir de nível sozinho, para não gerar (e gastar crédito) duas vezes.
    { sistema: 'Você opera o site do Magnific num navegador, com cuidado. Responda só com o JSON pedido.', modelo: 'claude-sonnet-5-5', mcp: arq, permitir: 'mcp__navegador__*,Read', ferramentas: 'Read', pastas: [saida], limite: 1_500_000 },
  );
  const j = extrairJSON(txt);
  const buffers: Record<string, Buffer> = {};
  const falhas: string[] = [...(j.falhas ?? [])];
  const arquivos = fs.readdirSync(saida);
  for (const im of lista) {
    const dito = (j.imagens ?? []).find((x: any) => x.id === im.id)?.arquivo;
    const achado = dito && fs.existsSync(dito) ? dito : arquivos.map((f) => path.join(saida, f)).find((f) => path.basename(f).startsWith(im.id));
    if (achado) buffers[im.id] = fs.readFileSync(achado);
    else if (!falhas.some((f) => f.startsWith(im.id))) falhas.push(`${im.id}: o arquivo não foi baixado`);
  }
  if (Object.keys(buffers).length) ultimosTestes.set('navegador', Date.now());
  else ultimosTestes.delete('navegador');
  return { buffers, falhas, rota: 'Magnific (navegador)' };
}

/* ---------- 4. Gemini ---------- */
async function porGemini(lista: Pedido[]): Promise<Resultado> {
  const chave = process.env.GEMINI_API_KEY;
  if (!chave) throw new Error('falta GEMINI_API_KEY');
  const modelo = modeloGeminiImagem();
  const buffers: Record<string, Buffer> = {};
  const falhas: string[] = [];
  await Promise.all(
    lista.map(async (im) => {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
          method: 'POST',
          signal: AbortSignal.timeout(180_000),
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${im.prompt}\n\nFotografia real, natural, sem texto, sem marca d'água, sem aparência de IA.` }] }],
            generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: im.proporcao ?? '16:9' } },
          }),
        });
        const j: any = await r.json().catch(() => ({}));
        if (!r.ok) {
          const msg = String(j.error?.message ?? r.status);
          throw new Error(r.status === 429 || /quota/i.test(msg) ? 'Gemini sinalizou limite de uso.' : 'A rota Gemini não respondeu.');
        }
        const parte = j.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData?.data);
        if (!parte) throw new Error('o Gemini não devolveu imagem');
        buffers[im.id] = Buffer.from(parte.inlineData.data, 'base64');
      } catch (e) {
        falhas.push(`${im.id}: ${e instanceof Error ? e.message : e}`);
      }
    }),
  );
  if (Object.keys(buffers).length) ultimosTestes.set('gemini', Date.now());
  else ultimosTestes.delete('gemini');
  return { buffers, falhas, rota: `Gemini (${modelo})` };
}

const ROTAS: Record<string, (l: Pedido[]) => Promise<Resultado>> = { login: porLogin, mcp: porMCP, api: porAPI, navegador: porNavegador, gemini: porGemini };

/** Um pedido, uma rota. Não repassa briefing ou peças faltantes a outra integração. */
export async function gerarImagens(lista: Pedido[]): Promise<Resultado & { tentativas: string[] }> {
  if (!lista.length) return { buffers: {}, falhas: [], rota: 'nenhuma', tentativas: [] };
  const r = rotaEscolhida();
  const aviso = 'Escolha outra rota em Conexões para um novo pedido. Nada foi reenviado.';
  if (!rotaValida(r)) return { buffers: {}, falhas: lista.map(x => x.id), rota: 'nenhuma', tentativas: ['Rota de imagem inválida. ' + aviso] };
  try {
    const res = await ROTAS[r](lista);
    const faltam = lista.filter(x => !res.buffers[x.id]).map(x => x.id);
    if (Object.keys(res.buffers).length) {
      ultimosTestes.set(r, Date.now());
      if (r === 'api') apiVerificada.set(chaveEvidencia(chaveAPI()), Date.now());
      if (r === 'gemini' && process.env.GEMINI_API_KEY) apiVerificada.set(chaveEvidencia('gemini:' + modeloGeminiImagem() + ':' + process.env.GEMINI_API_KEY), Date.now());
    }
    const quota = res.falhas.some(m => /quota|rate.?limit|limite|429/i.test(m));
    return { buffers: res.buffers, falhas: faltam, rota: res.rota,
      tentativas: faltam.length ? [`${r}: ${quota ? 'limite sinalizado' : 'não concluiu todos os itens'}. ${aviso}`] : [] };
  } catch (e) {
    const motivo = /quota|rate.?limit|limite|429/i.test(String(e)) ? 'limite sinalizado' : 'rota indisponível';
    return { buffers: {}, falhas: lista.map(x => x.id), rota: r, tentativas: [`${r}: ${motivo}. ${aviso}`] };
  }
}

export function imagemIA(): Plugin {
  return {
    name: 'bot-design-imagem',
    configureServer(server) {
      const json = (res: any, code: number, body: unknown) => {
        res.statusCode = code;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(body));
      };
      server.middlewares.use('/api/magnific/status', async (_req, res) => json(res, 200, await statusMagnific()));
      server.middlewares.use('/api/magnific/rota', (req, res) => {
        if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return json(res, 400, { erro: 'Use POST JSON.' });
        let corpo = '';
        req.on('data', c => { if (corpo.length <= 1024) corpo += String(c); });
        req.on('end', () => {
          try {
            const r = JSON.parse(corpo).rota;
            if (!rotaValida(r)) return json(res, 400, { erro: 'Rota desconhecida.' });
            fs.mkdirSync(PASTA, { recursive: true });
            fs.writeFileSync(CONFIG, JSON.stringify({ ...lerJSON(CONFIG), rotaSelecionada: r }, null, 2), { mode: 0o600 });
            json(res, 200, statusMagnific());
          } catch { json(res, 400, { erro: 'Não foi possível salvar a rota.' }); }
        });
      });
      // Login próprio no Magnific (abre no navegador do Vinicius e volta para o callback).
      const callback = (req: any) => `http://${req.headers.host ?? '127.0.0.1:5178'}/api/magnific/callback`;
      server.middlewares.use('/api/magnific/entrar', async (req, res) => {
        try {
          res.statusCode = 302;
          res.setHeader('Location', await urlDeLogin(callback(req)));
          res.end();
        } catch (e) {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(`<p style="font:16px system-ui">Não consegui abrir o login do Magnific: ${e instanceof Error ? e.message : e}</p>`);
        }
      });
      server.middlewares.use('/api/magnific/callback', async (req, res) => {
        const q = new URL(req.url ?? '/', 'http://x').searchParams;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        try {
          if (q.get('error')) throw new Error(q.get('error_description') ?? q.get('error') ?? 'login cancelado');
          await receberCodigo(q.get('code') ?? '', q.get('state') ?? '');
          if (!await verificarAcessoMagnific()) throw new Error('O Magnific não confirmou o acesso à geração de imagens.');
          ultimosTestes.set('login', Date.now());
          res.end('<p style="font:16px system-ui;padding:40px">Pronto: o Bot Design entrou no Magnific. Pode fechar esta aba.</p>');
        } catch (e) {
          res.end(`<p style="font:16px system-ui;padding:40px">O login não deu certo: ${e instanceof Error ? e.message : e}</p>`);
        }
      });
      server.middlewares.use('/api/magnific/chave', (req, res) => {
        let corpo = '';
        req.on('data', (c: unknown) => (corpo += String(c)));
        req.on('end', async () => {
          try {
            const { chave } = JSON.parse(corpo || '{}');
            const valor = String(chave ?? '').trim();
            if (!await confirmarConexao('magnific:api', valor, () => verificarApiMagnific(valor), 60_000)) {
              return json(res, 400, { erro: 'A API do Magnific não confirmou o acesso. Confira a chave e as permissões.' });
            }
            fs.mkdirSync(PASTA, { recursive: true });
            const atual = lerJSON(CHAVES);
            fs.writeFileSync(CHAVES, JSON.stringify({ ...atual, magnific: valor }, null, 1), { mode: 0o600 });
            apiVerificada.set(chaveEvidencia(valor), Date.now());
            json(res, 200, statusMagnific());
          } catch (e) {
            json(res, 500, { erro: e instanceof Error ? e.message : String(e) });
          }
        });
      });
      // Abre o Chrome do Bot Design (perfil próprio) no Magnific para o login de uma vez.
      server.middlewares.use('/api/magnific/login', (_req, res) => {
        if (!CHROME) return json(res, 500, { erro: 'não achei o Google Chrome' });
        fs.mkdirSync(PERFIL, { recursive: true });
        const p = spawn(CHROME, [`--user-data-dir=${PERFIL}`, '--no-first-run', '--no-default-browser-check', SITE_MAGNIFIC], { detached: true, stdio: 'ignore' });
        p.unref();
        json(res, 200, { ok: true });
      });
    },
  };
}
