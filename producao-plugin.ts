/**
 * Produção de vídeo do bot Motion (depois do roteiro aprovado), do jeito que é feito nas conversas do Claude Code:
 * um agente (Claude local) com a skill `motion`, EffectCraft/PhotoCraft/FilmCraft, ElevenLabs v4 PT-BR, Magnific e FFmpeg.
 *   POST /api/motion/produzir { marca, video }  → { job }
 *   GET  /api/motion/job?id=…                  → { status, progresso[], resultado?, erro? }
 * O vídeo sai em public/videos/<marca>-<data>/ (video.mp4, capa.jpg, legenda.txt, ficha.md) e aparece na Tela.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Plugin } from 'vite';
import { SKILLS_DIR, extrairJSON, rodarClaude } from './criativo-plugin';
import { rotuloAgencia, resolverCraftCli } from './runtime-config';

const MOTION = path.join(SKILLS_DIR, 'motion');
const ASSETS = path.join(os.homedir(), 'Developer', 'artcraft', 'assets_box');

type Job = { id: string; status: 'rodando' | 'pronto' | 'erro'; pasta: string; url: string; inicio: number; resultado?: any; erro?: string };
const jobs = new Map<string, Job>();

const slug = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Hora do arquivo mais novo da pasta (o agente grava algo a cada etapa e o render escreve sem parar). */
function ultimaMudanca(pasta: string): number {
  let maior = 0;
  const andar = (d: string, nivel: number) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) {
        if (nivel < 3) andar(p, nivel + 1);
      } else maior = Math.max(maior, fs.statSync(p).mtimeMs);
    }
  };
  try {
    andar(pasta, 0);
  } catch {
    /* pasta sumiu */
  }
  return maior;
}

function lerJob(id: string): Job | undefined {
  const j = jobs.get(id);
  if (j) return j;
  // Depois de reiniciar o servidor: procura o status gravado na pasta.
  const base = path.join(process.cwd(), 'public', 'videos');
  const pasta = fs.existsSync(base) ? fs.readdirSync(base).map((d) => path.join(base, d)).find((d) => fs.existsSync(path.join(d, `job-${id}.json`))) : undefined;
  if (!pasta) return undefined;
  try {
    const job: Job = JSON.parse(fs.readFileSync(path.join(pasta, `job-${id}.json`), 'utf8'));
    // Este servidor não está rodando esta produção (ele reiniciou ou caiu no meio).
    // Se o vídeo saiu, marca como pronta; se não, como parada, para o "Continuar a produção" retomar.
    if (job.status === 'rodando') {
      const mp4 = path.join(pasta, 'video.mp4');
      if (fs.existsSync(mp4) && fs.statSync(mp4).size > 100_000 && /entrega/i.test(fs.readFileSync(path.join(pasta, 'progresso.txt'), 'utf8').split(/\r?\n/).filter(Boolean).pop() ?? '')) {
        job.status = 'pronto';
        job.resultado = { video: mp4, videoUrl: `${job.url}/video.mp4`, capaUrl: fs.existsSync(path.join(pasta, 'capa.jpg')) ? `${job.url}/capa.jpg` : undefined };
      } else if (Date.now() - ultimaMudanca(pasta) > 20 * 60_000) {
        job.status = 'erro';
        job.erro = 'a produção foi interrompida (o servidor do app reiniciou ou fechou no meio)';
      }
    }
    return job;
  } catch {
    return undefined;
  }
}

function salvar(j: Job) {
  jobs.set(j.id, j);
  fs.writeFileSync(path.join(j.pasta, `job-${j.id}.json`), JSON.stringify(j, null, 1));
}

function prompt(b: any, pasta: string) {
  const m = b.marca;
  const v = b.video;
  return `Você é o motion designer da ${rotuloAgencia()}. PRODUZA O VÍDEO deste roteiro já aprovado, do começo ao fim, sozinho (ele está dormindo: decida e siga; não pergunte).

PASTA DO PROJETO (tudo que você criar fica aqui): ${pasta}
PROGRESSO: a cada etapa, acrescente UMA linha curta em português em ${path.join(pasta, 'progresso.txt')} (ex.: "Voz pronta: 18,4 s"). É o que o usuário vê no app.

LEIA PRIMEIRO (com Read): ${path.join(MOTION, 'SKILL.md')} e, dentro de ${path.join(MOTION, 'effectcraft')}: EFFECTCRAFT.md, GUIA.md, referencias/pegadinhas-effectcraft.md, referencias/receitas.md e um exemplo completo (exemplos/diverno ou exemplos/guarana-jesus). Siga a skill: ela vence o que eu disser de diferente aqui.

MARCA: ${m.nome} · segmento ${m.segmento ?? ''} · paleta ${(m.paleta ?? []).map((p: any) => p.hex ?? p).join(', ')} · fontes ${m.fonteTitulo ?? ''} / ${m.fonteCorpo ?? ''}
LOGO: ${m.id === 'livre' ? 'sem cliente: sem logo; estilo, paleta e fontes saem do roteiro e do pedido' : m.logo?.fundoEscuro ? path.join(process.cwd(), 'public', m.logo.fundoEscuro.split('?')[0]) : 'sem arquivo: use o nome da marca em texto e anote em pendências'}

ROTEIRO APROVADO (JSON): ${JSON.stringify(v).slice(0, 9000)}

ETAPAS (Formato · Tempo · Curva · Loop):
1. VOZ: ElevenLabs modelo v4 com voz que fala português do Brasil. Liste as vozes (mcp__claude_ai_ElevenLabs__creative_list_voices), filtre PT-BR e escolha a que combina com o tom; nunca use voice_id de memória. Se o v4 não existir, use o melhor modelo ElevenLabs disponível e anote. Gere a fala inteira do roteiro (gancho escolhido + cenas) e salve em ${pasta}/audio/voz.mp3. Tempo por palavra: use o que o ElevenLabs devolver ou transcreva (faster-whisper/VoiceStudio) para audio/palavras.json.
2. IMAGENS: foto real por cena quando a cena pede (9:16, sem texto, sem cara de IA) pelo Magnific (mcp__claude_ai_Magnific__images_generate; espere com creations_wait e baixe). No máximo 6 imagens. Recorte/tratamento no PhotoCraft quando precisar (sujeito recortado para parallax).
3. MOTION no EffectCraft (CLI ${resolverCraftCli('effectcraft') ?? 'effectcraft-cli'} ou o MCP effectcraft): 1080x1920, texto cinético entrando no tempo da fala, mola ζ≈0,7, cascata 50-100 ms, câmera 3D só na troca de cena, um efeito diferente por cena (não repetir seguido), primeiro quadro cheio com o gancho escrito, últimos ~0,5 s desmontando para o layout do quadro 0 (loop). Fonte Inter/Manrope ou a da marca.
4. SOM: voz + trilha discreta (−22 a −24 dB, ducking) + SFX só nos impactos, da biblioteca ${ASSETS}/SFX. loudnorm −14 LUFS com FFmpeg.
REGRAS QUE O VINICIUS JÁ REPROVOU (valem em todo vídeo; detalhe na seção 2 da skill, itens 13-15):
- LINHAS ALINHADAS: todas as linhas de um bloco começam no mesmo x (±2 px) e seguem a mesma entrelinha; a palavra em destaque muda só cor e brilho (mesmo tamanho, peso, baseline e posição). Nada de palavra em camada solta posicionada à mão.
- MOCKUP DE CELULAR/TELA SÓ NO PHOTOCRAFT: foto real de mão com celular + tela aplicada com perspectiva pelos 4 cantos, máscara arredondada, reflexo e sombra; UI legível e coerente com a cena. Nunca celular desenhado com formas ou tela com borrão de cor.
- TRANSIÇÃO É CENA: câmera que atravessa algo (zoom-through, whip-pan com borrão no meio, match cut pelo objeto condutor, máscara que revela a próxima). Nunca corte seco nem fade simples; whoosh no pico; conferir cada transição a 15 fps.

5. CONFERIR: folha de contato (ferramentas/folha.py ou FFmpeg) e nota 1-10 em gancho, legibilidade, motion, variedade, marca, sincronia e loop. Corrija os 3 piores e repita até 8+ (no máximo 3 rodadas). Antes do render final, cheque com render_frame o quadro em repouso de CADA bloco de texto (borda esquerda e baselines) e um quadro no meio de CADA transição.
6. ENTREGA em ${pasta}: video.mp4 (H.264 yuv420p, 1080x1920; 30 fps se o tempo apertar), capa.jpg (quadro 0), legenda.txt (a legenda do roteiro), ficha.md (voz usada, créditos gastos, notas, o que ficou de fora). Use FilmCraft para montar/exportar se for mais simples; FFmpeg é o plano B.

Regras: nada de publicar, comprar ou mudar conta. Créditos estão aprovados, mas sem desperdício (uma geração por imagem; refaça só o que reprovar na conferência). Não invente fato, preço ou prazo além do roteiro.

No fim, responda SÓ com JSON: {"video":"caminho do mp4","capa":"caminho do jpg","duracao":"Xs","voz":"nome da voz e modelo","notas":{"gancho":0,"legibilidade":0,"motion":0,"variedade":0,"marca":0,"sincronia":0,"loop":0},"creditos":"Magnific e ElevenLabs gastos","pendencias":["…"]}`;
}

const FERRAMENTAS = [
  'Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep', 'ToolSearch',
  'mcp__effectcraft__*', 'mcp__photocraft__*', 'mcp__filmcraft__*', 'mcp__voicestudio__*',
  'mcp__claude_ai_ElevenLabs__*', 'mcp__claude_ai_Magnific__*',
].join(',');

async function produzir(b: any): Promise<Job> {
  // Retomar: mesma pasta e mesmo job, reaproveitando o que já foi feito (sem gastar crédito de novo).
  const anterior = b.continuar ? lerJob(String(b.continuar)) : undefined;
  if (b.continuar && !anterior) throw new Error('não achei a produção para continuar');
  const ajuste = anterior && b.ajuste ? String(b.ajuste) : '';
  const id = anterior?.id ?? Date.now().toString(36);
  const nome = anterior ? path.basename(anterior.pasta) : `${slug(b.marca?.id || b.marca?.nome || 'video')}-${new Date().toISOString().slice(0, 10)}-${id}`;
  const pasta = path.join(process.cwd(), 'public', 'videos', nome);
  fs.mkdirSync(path.join(pasta, 'audio'), { recursive: true });
  if (anterior) {
    if (!b.video) b.video = JSON.parse(fs.readFileSync(path.join(pasta, 'roteiro.json'), 'utf8'));
    if (ajuste && fs.existsSync(path.join(pasta, 'video.mp4'))) {
      // Guarda a versão anterior para comparar.
      let n = 1;
      while (fs.existsSync(path.join(pasta, `video-v${n}.mp4`))) n++;
      fs.renameSync(path.join(pasta, 'video.mp4'), path.join(pasta, `video-v${n}.mp4`));
    }
    fs.appendFileSync(path.join(pasta, 'progresso.txt'), ajuste ? `Ajustando: ${ajuste.slice(0, 120)}\n` : 'Retomando de onde parou\n');
  } else {
    fs.writeFileSync(path.join(pasta, 'roteiro.json'), JSON.stringify(b.video, null, 1));
    fs.writeFileSync(path.join(pasta, 'progresso.txt'), 'Começando a produção\n');
  }
  const job: Job = { id, status: 'rodando', pasta, url: `/videos/${nome}`, inicio: anterior?.inicio ?? Date.now() };
  salvar(job);
  const retomada = ajuste
    ? `\n\nAJUSTE PEDIDO PELO VINICIUS NO VÍDEO PRONTO: "${ajuste}"\nO vídeo anterior está em ${pasta} (video-v*.mp4) e o projeto em build/. Reaproveite voz, palavras, fotos, trilha e mix: NÃO gere voz de novo e só gere imagem nova se o ajuste exigir (ex.: mockup). Corrija o que foi pedido, confira com render_frame e renderize de novo como video.mp4. Liste em "pendencias" o que mudou.`
    : anterior
    ? `\n\nRETOMADA: esta produção já foi começada e parou no meio (limite de uso). Leia ${path.join(pasta, 'progresso.txt')} e veja os arquivos em ${pasta} (audio/, img/, build/: voz, palavras, fotos, trilha, mix, projeto .jsx/.ecproj, folhas de contato). REAPROVEITE tudo que existe: NÃO gere voz nem imagens de novo. Continue da etapa seguinte à última linha do progresso.`
    : '';
  rodarClaude(prompt(b, pasta) + retomada, {
    sistema: 'Você é motion designer sênior operando EffectCraft, PhotoCraft, FilmCraft, ElevenLabs, Magnific e FFmpeg neste PC. Trabalhe até entregar e responda só com o JSON pedido no fim.',
    conectores: true,
    ferramentas: 'Read,Write,Edit,Bash,Glob,Grep,ToolSearch',
    permitir: FERRAMENTAS,
    pastas: [pasta, MOTION, ASSETS],
    limite: 90 * 60_000,
  })
    .then((txt) => {
      let r: any = {};
      try {
        r = extrairJSON(txt);
      } catch {
        r = { texto: txt.slice(0, 2000) };
      }
      const mp4 = r.video && fs.existsSync(r.video) ? r.video : path.join(pasta, 'video.mp4');
      if (!fs.existsSync(mp4)) throw new Error(`o agente terminou sem gerar o vídeo. ${r.texto ?? JSON.stringify(r).slice(0, 400)}`);
      const rel = (p: string) => `${job.url}/${path.relative(pasta, p).replace(/\\/g, '/')}`;
      job.resultado = { ...r, videoUrl: rel(mp4), capaUrl: r.capa && fs.existsSync(r.capa) ? rel(r.capa) : fs.existsSync(path.join(pasta, 'capa.jpg')) ? `${job.url}/capa.jpg` : undefined };
      job.status = 'pronto';
      salvar(job);
    })
    .catch((e) => {
      job.status = 'erro';
      job.erro = e instanceof Error ? e.message : String(e);
      salvar(job);
    });
  return job;
}

export function producaoIA(): Plugin {
  return {
    name: 'bot-design-producao',
    configureServer(server) {
      const json = (res: any, code: number, body: unknown) => {
        res.statusCode = code;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(body));
      };
      server.middlewares.use('/api/motion/produzir', (req, res) => {
        if (req.method !== 'POST') return json(res, 405, { erro: 'use POST' });
        let corpo = '';
        req.on('data', (c: unknown) => (corpo += String(c)));
        req.on('end', async () => {
          try {
            const b = JSON.parse(corpo || '{}');
            if (!b.continuar && !b.video?.cenas?.length) return json(res, 400, { erro: 'falta o roteiro' });
            const j = await produzir(b);
            json(res, 200, { job: j.id, pasta: j.pasta });
          } catch (e) {
            json(res, 500, { erro: e instanceof Error ? e.message : String(e) });
          }
        });
      });
      server.middlewares.use('/api/motion/job', (req, res) => {
        const id = new URL(req.url ?? '/', 'http://x').searchParams.get('id') ?? '';
        const j = lerJob(id);
        if (!j) return json(res, 404, { erro: 'produção não encontrada' });
        const prog = fs.existsSync(path.join(j.pasta, 'progresso.txt')) ? fs.readFileSync(path.join(j.pasta, 'progresso.txt'), 'utf8').split(/\r?\n/).filter(Boolean) : [];
        // Parciais para o card da peça: a voz aparece assim que fica pronta, depois o último quadro gerado.
        const parciais: { voz?: string; quadro?: string } = {};
        if (fs.existsSync(path.join(j.pasta, 'audio', 'voz.mp3'))) parciais.voz = `${j.url}/audio/voz.mp3`;
        for (const sub of ['build', 'img']) {
          const d = path.join(j.pasta, sub);
          if (!fs.existsSync(d)) continue;
          const imgs = fs.readdirSync(d).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => ({ f, t: fs.statSync(path.join(d, f)).mtimeMs })).sort((a, b) => b.t - a.t);
          if (imgs[0]) { parciais.quadro = `${j.url}/${sub}/${imgs[0].f}?t=${Math.round(imgs[0].t)}`; break; }
        }
        json(res, 200, { ...j, progresso: prog, parciais, minutos: Math.round((Date.now() - j.inicio) / 60000) });
      });
    },
  };
}
