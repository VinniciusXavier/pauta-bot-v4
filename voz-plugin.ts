/**
 * Transcrição dos áudios gravados no chat.
 * - POST /api/transcrever (corpo = bytes do áudio, Content-Type audio/*) → { texto }
 * Usa o Gemini (GEMINI_API_KEY ou conta "Gemini API" em Conexões). ElevenLabs entra se houver ELEVENLABS_API_KEY.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { lerContas } from './contas-plugin';
import { PASTA_DADOS } from './runtime-config';
import { confirmarConexao } from './verificacao-conexao';

const ARQ_ELEVENLABS = path.join(PASTA_DADOS, 'elevenlabs.json');

function chaveElevenLabs(): string | undefined {
  try {
    const chave = JSON.parse(fs.readFileSync(ARQ_ELEVENLABS, 'utf8')).chave;
    if (typeof chave === 'string' && chave) return chave;
  } catch { /* Usa a chave do ambiente se não houver uma salva. */ }
  return process.env.ELEVENLABS_API_KEY;
}

function verificarElevenLabs(chave: string) {
  return confirmarConexao('elevenlabs', chave, async () => {
    // Um segundo de áudio sintético confirma o acesso usando a mesma rota de transcrição do chat.
    const tamanho = 32_000;
    const wav = Buffer.alloc(44 + tamanho);
    wav.write('RIFF', 0);
    wav.writeUInt32LE(36 + tamanho, 4);
    wav.write('WAVEfmt ', 8);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20);
    wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(16_000, 24);
    wav.writeUInt32LE(32_000, 28);
    wav.writeUInt16LE(2, 32);
    wav.writeUInt16LE(16, 34);
    wav.write('data', 36);
    wav.writeUInt32LE(tamanho, 40);
    await viaElevenLabs(wav, 'audio/wav', chave, AbortSignal.timeout(12_000));
    return true;
  }, 5 * 60_000);
}

const LIMITE = 18 * 1024 * 1024;
const MODELOS = [process.env.PAUTA_BOT_STT, 'gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.5-flash', 'gemini-flash-latest', 'gemini-3.5-flash-lite'].filter(Boolean) as string[];

function chaveGemini(): string | undefined {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  try {
    return lerContas().find((x) => x.provedor === 'gemini-api' && x.ativa && x.chave)?.chave;
  } catch { return undefined; }
}

async function viaElevenLabs(audio: Buffer, mime: string, chave = chaveElevenLabs(), signal?: AbortSignal): Promise<string> {
  if (!chave) throw new Error('sem chave ElevenLabs');
  const fd = new FormData();
  fd.append('model_id', 'scribe_v1');
  fd.append('language_code', 'por');
  fd.append('file', new Blob([new Uint8Array(audio)], { type: mime }), mime === 'audio/wav' ? 'audio.wav' : 'audio.webm');
  const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': chave }, body: fd, signal });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}`);
  const j = (await r.json()) as { text?: string };
  if (typeof j.text !== 'string') throw new Error('O ElevenLabs não retornou uma transcrição válida.');
  return j.text.trim();
}

async function viaGemini(audio: Buffer, mime: string): Promise<string> {
  const chave = chaveGemini();
  if (!chave) throw new Error('sem chave do Gemini');
  let ultimo = '';
  for (const modelo of MODELOS) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [
            { text: 'Transcreva este áudio em português do Brasil, palavra por palavra. Mantenha gírias e o jeito de falar, só corrija pontuação. Devolva SÓ o texto falado, sem comentários. Se não houver fala, devolva vazio.' },
            { inline_data: { mime_type: mime.split(';')[0] || 'audio/webm', data: audio.toString('base64') } },
          ],
        }],
        generationConfig: { temperature: 0 },
      }),
    });
    if (!r.ok) { ultimo += `${ultimo ? ', ' : 'Gemini '}${modelo} ${r.status}`; continue; }
    const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    return (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim();
  }
  throw new Error(ultimo || 'Gemini falhou');
}

export async function transcrever(audio: Buffer, mime = 'audio/webm'): Promise<string> {
  const erros: string[] = [];
  for (const f of [viaGemini, viaElevenLabs]) {
    try { return await f(audio, mime); } catch (e) { erros.push((e as Error).message); }
  }
  throw new Error(erros.join(' · '));
}

export function vozIA(): Plugin {
  return {
    name: 'voz-ia',
    configureServer(server) {
      server.middlewares.use('/api/elevenlabs', async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'POST') return next();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        if (req.method === 'GET') {
          const chave = chaveElevenLabs();
          return res.end(JSON.stringify({ conectado: !!chave && await verificarElevenLabs(chave) }));
        }
        if (!req.headers['content-type']?.startsWith('application/json')) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ erro: 'Requisição inválida.' }));
        }
        try {
          let corpo = '';
          for await (const parte of req) corpo += parte;
          const chave = String(JSON.parse(corpo).chave ?? '').trim();
          if (!chave || !await verificarElevenLabs(chave)) {
            res.statusCode = 400;
            return res.end(JSON.stringify({ erro: 'O ElevenLabs não confirmou a chave. Confira se ela tem acesso à transcrição.' }));
          }
          fs.mkdirSync(PASTA_DADOS, { recursive: true });
          fs.writeFileSync(ARQ_ELEVENLABS, JSON.stringify({ chave }), { mode: 0o600 });
          return res.end(JSON.stringify({ conectado: true }));
        } catch {
          res.statusCode = 400;
          return res.end(JSON.stringify({ erro: 'Não consegui verificar ou salvar a chave do ElevenLabs.' }));
        }
      });
      // Abre no Explorer/Finder a pasta de uma galeria ou a pasta escolhida em "Salvar em".
      server.middlewares.use('/api/abrir-pasta', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let corpo = '';
        req.on('data', (c) => { corpo += c; });
        req.on('end', () => {
          res.setHeader('Content-Type', 'application/json');
          try {
            const alvo = path.resolve(String(JSON.parse(corpo || '{}').caminho ?? ''));
            if (!alvo || !fs.existsSync(alvo)) { res.statusCode = 404; return res.end(JSON.stringify({ erro: 'Pasta não encontrada.' })); }
            const pasta = fs.statSync(alvo).isDirectory() ? alvo : path.dirname(alvo);
            const cmd = process.platform === 'win32' ? 'explorer' : process.platform === 'darwin' ? 'open' : 'xdg-open';
            spawn(cmd, [pasta], { detached: true, stdio: 'ignore' }).unref();
            res.end(JSON.stringify({ ok: true }));
          } catch (e) {
            res.statusCode = 400;
            res.end(JSON.stringify({ erro: (e as Error).message }));
          }
        });
      });
      // Confere se a pasta digitada em "Salvar em" existe (para avisar antes de seguir).
      server.middlewares.use('/api/pasta-existe', (req, res, next) => {
        if (req.method !== 'GET') return next();
        const u = new URL(req.url ?? '', 'http://x');
        const alvo = path.resolve(u.searchParams.get('caminho') ?? '');
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ existe: fs.existsSync(alvo) && fs.statSync(alvo).isDirectory() }));
      });
      server.middlewares.use('/api/transcrever', (req, res, next) => {
        if (req.method !== 'POST') return next();
        const partes: Buffer[] = [];
        let tam = 0;
        req.on('data', (c: Buffer) => { tam += c.length; if (tam <= LIMITE) partes.push(c); });
        req.on('end', async () => {
          res.setHeader('Content-Type', 'application/json');
          if (tam > LIMITE) { res.statusCode = 413; return res.end(JSON.stringify({ erro: 'Áudio grande demais (máx. 18 MB).' })); }
          try {
            const audio = Buffer.concat(partes);
            const mime = String(req.headers['content-type'] || 'audio/webm');
            // Guarda o áudio em disco: o player da mensagem continua funcionando depois de reabrir o app.
            let url: string | undefined;
            try {
              const ext = /wav/.test(mime) ? 'wav' : /mp4|m4a|aac/.test(mime) ? 'm4a' : /mpeg|mp3/.test(mime) ? 'mp3' : /ogg/.test(mime) ? 'ogg' : 'webm';
              const nome = `audio-${Date.now().toString(36)}.${ext}`;
              const dir = path.join(process.cwd(), 'public', 'audios');
              fs.mkdirSync(dir, { recursive: true });
              fs.writeFileSync(path.join(dir, nome), audio);
              url = `/audios/${nome}`;
            } catch { /* sem disco: fica só o texto */ }
            const texto = await transcrever(audio, mime).catch((e) => { if (url) throw Object.assign(e, { url }); throw e; });
            res.end(JSON.stringify({ texto, url }));
          } catch (e) {
            res.statusCode = 502;
            res.end(JSON.stringify({ erro: `Não consegui transcrever (${(e as Error).message}).`, url: (e as { url?: string }).url }));
          }
        });
      });
    },
  };
}
