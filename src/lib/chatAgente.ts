import type { BotId, Passo } from '../types';

export interface StreamCallbacks {
  onStatus?: (texto: string) => void;
  onTool?: (ev: { fase: 'inicio' | 'fim'; ferramenta: string; rotulo: string; ok?: boolean }) => void;
  onDelta?: (texto: string) => void;
  onAcao?: (ev: { tipo: string; payload: any }) => void;
  onDone?: (ev: { texto: string; passos: Passo[]; acoes: Array<{ tipo: string; payload: any }>; motor?: string; modelo?: string; threadId?: string }) => void;
  onErro?: (erro: string) => void;
}

export interface StreamRequest {
  contaId?: string;
  apiAprovada?: boolean;
  cotacaoId?: string;
  threadId: string;
  bot: BotId;
  marca: Record<string, unknown>;
  texto: string;
  historico: Array<{ autor: string; botId?: string; texto: string; hora?: string }>;
  pecaAtual?: unknown;
  documentos?: Array<{ nome: string; texto?: string }>;
  /** Imagens anexadas nesta mensagem, em data URL, para o agente enxergar. */
  imagens?: Array<{ nome: string; dataUrl: string }>;
}

/** Conecta ao /api/chat/stream (SSE) para conversa livre com streaming e ferramentas. */
export async function conversarStream(
  req: StreamRequest,
  cb: StreamCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch('/api/chat/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
    signal,
  });
  if (!res.ok || !res.body) {
    cb.onErro?.(`Servidor respondeu ${res.status}`);
    return;
  }

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let evento = 'message';
  let dataLinhas: string[] = [];
  let terminal = false;

  const despachar = () => {
    if (!dataLinhas.length || terminal) return;
    const raw = dataLinhas.join('\n');
    const ev = evento;
    evento = 'message';
    dataLinhas = [];
    let j: any;
    try { j = JSON.parse(raw); } catch { j = { texto: raw }; }

    if (ev === 'status') cb.onStatus?.(String(j.texto ?? ''));
    else if (ev === 'tool') cb.onTool?.(j);
    else if (ev === 'delta') cb.onDelta?.(String(j.texto ?? ''));
    else if (ev === 'acao') cb.onAcao?.(j);
    else if (ev === 'done' || ev === 'erro') {
      terminal = true;
      if (ev === 'done' && typeof j?.texto === 'string' && Array.isArray(j.passos) && Array.isArray(j.acoes)) cb.onDone?.(j);
      else cb.onErro?.(String(j?.erro ?? 'O agente não confirmou a conclusão.'));
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let idx: number;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const linha = buf.slice(0, idx).replace(/\r$/, '');
      buf = buf.slice(idx + 1);
      if (linha === '') despachar();
      else if (linha.startsWith('event:')) evento = linha.slice(6).trim();
      else if (linha.startsWith('data:')) dataLinhas.push(linha.slice(5).trimStart());
    }
  }
  if (!terminal && !signal?.aborted) cb.onErro?.('A conexão terminou sem confirmação do agente.');
}
