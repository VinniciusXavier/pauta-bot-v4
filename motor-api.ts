/**
 * Motor de API direta com Streaming (SSE) e Tool Calling nativo.
 * Permite que o Pauta Bot rode sem depender de CLI local (claude.exe / codex.exe / agy.exe),
 * suportando Anthropic (claude-api), OpenAI-compatível (openai-api, openrouter, grok, kimi)
 * e Google Gemini (gemini-api).
 */
import { CATALOGO, type Conta } from './contas-plugin';

export interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

export interface ImagemChat {
  /** Ex.: image/jpeg */
  mime: string;
  /** Conteúdo em base64, sem o prefixo data: */
  base64: string;
}

export interface MsgChat {
  role: 'user' | 'assistant' | 'tool';
  content: string;
  /** Imagens anexadas a uma mensagem do usuário (o modelo enxerga). */
  imagens?: ImagemChat[];
  toolCallId?: string;
  toolName?: string;
  toolCalls?: ToolCall[];
}

export interface ToolDef {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface RequisicaoAPI {
  sistema: string;
  mensagens: MsgChat[];
  tools?: ToolDef[];
  modelo?: string;
  maxTokens?: number;
}

export interface ResultadoTurnoAPI {
  texto: string;
  toolCalls: ToolCall[];
  stopReason?: string;
}

export interface CallbacksStream {
  onDelta?: (texto: string) => void;
  signal?: AbortSignal;
}

const PROVEDORES_API = new Set(['claude-api', 'openai-api', 'gemini-api', 'openrouter', 'grok', 'kimi']);

export function ehContaAPI(conta?: Partial<Conta> | null): boolean {
  return !!conta && PROVEDORES_API.has(String(conta.provedor)) && !!conta.chave?.trim();
}

function erroHttp(provedor: string, status: number, corpo: string): Error {
  // Respostas externas podem ecoar chave, URL privada e conteúdo do briefing.
  if (status === 401 || status === 403) return new Error(`${provedor} (${status}): autorização recusada. Reconecte a conta escolhida.`);
  if (status === 429 || /rate.?limit|quota|resource_exhausted|insufficient.?credits/i.test(corpo)) return new Error(`${provedor} (429): limite de uso / quota atingida.`);
  if (status === 404) return new Error(`${provedor} (404): modelo indisponível para esta conta.`);
  return new Error(`${provedor} (${status}): não foi possível concluir o pedido com esta conta.`);
}

async function lerSSE(
  res: Response,
  onEvento: (evento: string, data: string) => void,
): Promise<void> {
  if (!res.body) return;
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let eventoAtual = '';
  let dataLinhas: string[] = [];

  const despachar = () => {
    if (!dataLinhas.length) return;
    const data = dataLinhas.join('\n');
    const ev = eventoAtual || 'message';
    eventoAtual = '';
    dataLinhas = [];
    onEvento(ev, data);
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let idx: number;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const linha = buf.slice(0, idx).replace(/\r$/, '');
      buf = buf.slice(idx + 1);
      if (linha === '') {
        despachar();
      } else if (linha.startsWith('event:')) {
        eventoAtual = linha.slice(6).trim();
      } else if (linha.startsWith('data:')) {
        dataLinhas.push(linha.slice(5).trimStart());
      }
    }
  }
  if (buf.trim()) {
    for (const l of buf.split(/\r?\n/)) {
      if (l.startsWith('data:')) dataLinhas.push(l.slice(5).trimStart());
    }
  }
  despachar();
}

function parseJsonSeguro(raw: string): Record<string, unknown> {
  if (!raw.trim()) return {};
  try {
    const v = JSON.parse(raw);
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  } catch {
    return { _raw: raw };
  }
}

/* ---------------- Anthropic Messages API ---------------- */

function mensagensParaAnthropic(mensagens: MsgChat[]) {
  const out: Array<{ role: 'user' | 'assistant'; content: unknown }> = [];
  for (let i = 0; i < mensagens.length; i++) {
    const m = mensagens[i];
    if (m.role === 'user') {
      out.push({
        role: 'user',
        content: m.imagens?.length
          ? [
              ...m.imagens.map((im) => ({ type: 'image', source: { type: 'base64', media_type: im.mime, data: im.base64 } })),
              { type: 'text', text: m.content },
            ]
          : m.content,
      });
    } else if (m.role === 'assistant') {
      const blocks: unknown[] = [];
      if (m.content) blocks.push({ type: 'text', text: m.content });
      for (const tc of m.toolCalls ?? []) {
        blocks.push({ type: 'tool_use', id: tc.id, name: tc.name, input: tc.args ?? {} });
      }
      if (blocks.length) out.push({ role: 'assistant', content: blocks });
    } else if (m.role === 'tool') {
      const results: unknown[] = [];
      while (i < mensagens.length && mensagens[i].role === 'tool') {
        const tm = mensagens[i];
        results.push({ type: 'tool_result', tool_use_id: tm.toolCallId || `tool_${i}`, content: tm.content });
        i++;
      }
      i--;
      out.push({ role: 'user', content: results });
    }
  }
  return out;
}

export function modeloDaContaAPI(conta: Conta) {
  return conta.modelo || conta.modeloChat || CATALOGO[conta.provedor].padrao[0];
}

export async function chamarAnthropicAPI(
  conta: Conta,
  req: RequisicaoAPI,
  cb: CallbacksStream = {},
): Promise<ResultadoTurnoAPI> {
  const modelo = modeloDaContaAPI(conta);
  const body: Record<string, unknown> = {
    model: modelo,
    max_tokens: req.maxTokens ?? 4096,
    system: req.sistema,
    messages: mensagensParaAnthropic(req.mensagens),
    stream: true,
  };
  if (req.tools?.length) {
    body.tools = req.tools.map((t) => ({
      name: t.name,
      description: t.description,
      input_schema: t.parameters,
    }));
  }

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', redirect: 'error',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': conta.chave!,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
    signal: cb.signal,
  });

  if (!res.ok) throw erroHttp('Claude API', res.status, await res.text());

  let texto = '';
  let stopReason: string | undefined;
  const blocos = new Map<number, { type: 'text' | 'tool_use'; id?: string; name?: string; json?: string }>();

  await lerSSE(res, (ev, data) => {
    if (data === '[DONE]') return;
    let j: any;
    try { j = JSON.parse(data); } catch { return; }
    if (ev === 'error' || j?.type === 'error') {
      throw erroHttp('Claude API', 502, JSON.stringify(j?.error ?? {}));
    }
    if (j?.type === 'content_block_start') {
      const idx = Number(j.index ?? 0);
      const b = j.content_block;
      if (b?.type === 'tool_use') blocos.set(idx, { type: 'tool_use', id: b.id, name: b.name, json: '' });
      else blocos.set(idx, { type: 'text' });
    } else if (j?.type === 'content_block_delta') {
      const idx = Number(j.index ?? 0);
      const d = j.delta;
      if (d?.type === 'text_delta' && typeof d.text === 'string') {
        texto += d.text;
        cb.onDelta?.(d.text);
      } else if (d?.type === 'input_json_delta' && typeof d.partial_json === 'string') {
        const ref = blocos.get(idx);
        if (ref) ref.json = (ref.json ?? '') + d.partial_json;
      }
    } else if (j?.type === 'message_delta' && j.delta?.stop_reason) {
      stopReason = String(j.delta.stop_reason);
    }
  });

  const toolCalls: ToolCall[] = [];
  for (const [, b] of [...blocos.entries()].sort((a, b) => a[0] - b[0])) {
    if (b.type === 'tool_use' && b.name) {
      toolCalls.push({
        id: b.id || `tc_${toolCalls.length + 1}`,
        name: b.name,
        args: parseJsonSeguro(b.json ?? ''),
      });
    }
  }
  return { texto, toolCalls, stopReason };
}

/* ---------------- OpenAI-Compatível (OpenAI, OpenRouter, Grok, Kimi) ---------------- */

function endpointOpenAICompat(provedor: string): string {
  if (provedor === 'openrouter') return 'https://openrouter.ai/api/v1/chat/completions';
  if (provedor === 'grok') return 'https://api.x.ai/v1/chat/completions';
  if (provedor === 'kimi') return 'https://api.moonshot.cn/v1/chat/completions';
  return 'https://api.openai.com/v1/chat/completions';
}

function mensagensParaOpenAI(sistema: string, mensagens: MsgChat[]) {
  const out: Array<Record<string, unknown>> = [{ role: 'system', content: sistema }];
  for (const m of mensagens) {
    if (m.role === 'user') {
      out.push({
        role: 'user',
        content: m.imagens?.length
          ? [
              ...m.imagens.map((im) => ({ type: 'image_url', image_url: { url: `data:${im.mime};base64,${im.base64}` } })),
              { type: 'text', text: m.content },
            ]
          : m.content,
      });
    } else if (m.role === 'assistant') {
      const msg: Record<string, unknown> = { role: 'assistant', content: m.content || null };
      if (m.toolCalls?.length) {
        msg.tool_calls = m.toolCalls.map((tc) => ({
          id: tc.id,
          type: 'function',
          function: { name: tc.name, arguments: JSON.stringify(tc.args ?? {}) },
        }));
      }
      out.push(msg);
    } else if (m.role === 'tool') {
      out.push({ role: 'tool', tool_call_id: m.toolCallId || 'tool', content: m.content });
    }
  }
  return out;
}

export async function chamarOpenAICompatAPI(
  conta: Conta,
  req: RequisicaoAPI,
  cb: CallbacksStream = {},
): Promise<ResultadoTurnoAPI> {
  const modelo = modeloDaContaAPI(conta);
  const body: Record<string, unknown> = {
    model: modelo,
    messages: mensagensParaOpenAI(req.sistema, req.mensagens),
    stream: true,
  };
  if (req.maxTokens) body.max_tokens = req.maxTokens;
  if (req.tools?.length) {
    body.tools = req.tools.map((t) => ({
      type: 'function',
      function: { name: t.name, description: t.description, parameters: t.parameters },
    }));
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${conta.chave!}`,
  };
  if (conta.provedor === 'openrouter') {
    headers['HTTP-Referer'] = 'http://localhost:5178';
    headers['X-Title'] = 'Pauta Bot';
  }

  const res = await fetch(endpointOpenAICompat(conta.provedor), {
    method: 'POST', redirect: 'error',
    headers,
    body: JSON.stringify(body),
    signal: cb.signal,
  });

  if (!res.ok) throw erroHttp(conta.provedor, res.status, await res.text());

  let texto = '';
  let stopReason: string | undefined;
  const tcs = new Map<number, { id: string; name: string; argsRaw: string }>();

  await lerSSE(res, (_ev, data) => {
    if (data === '[DONE]') return;
    let j: any;
    try { j = JSON.parse(data); } catch { return; }
    if (j?.error) throw erroHttp(conta.provedor, 502, JSON.stringify(j.error));
    const ch = j?.choices?.[0];
    if (!ch) return;
    if (ch.finish_reason) stopReason = String(ch.finish_reason);
    const delta = ch.delta;
    if (typeof delta?.content === 'string' && delta.content) {
      texto += delta.content;
      cb.onDelta?.(delta.content);
    }
    if (Array.isArray(delta?.tool_calls)) {
      for (const d of delta.tool_calls) {
        const idx = Number(d.index ?? 0);
        const cur = tcs.get(idx) ?? { id: d.id || `tc_${idx + 1}`, name: '', argsRaw: '' };
        if (d.id) cur.id = d.id;
        if (d.function?.name) cur.name += d.function.name;
        if (d.function?.arguments) cur.argsRaw += d.function.arguments;
        tcs.set(idx, cur);
      }
    }
  });

  const toolCalls: ToolCall[] = [];
  for (const [, tc] of [...tcs.entries()].sort((a, b) => a[0] - b[0])) {
    if (tc.name) toolCalls.push({ id: tc.id, name: tc.name, args: parseJsonSeguro(tc.argsRaw) });
  }
  return { texto, toolCalls, stopReason };
}

/* ---------------- Google Gemini API ---------------- */

function mensagensParaGemini(mensagens: MsgChat[]) {
  const contents: Array<{ role: 'user' | 'model'; parts: unknown[] }> = [];
  for (let i = 0; i < mensagens.length; i++) {
    const m = mensagens[i];
    if (m.role === 'user') {
      contents.push({
        role: 'user',
        parts: [...(m.imagens ?? []).map((im) => ({ inline_data: { mime_type: im.mime, data: im.base64 } })), { text: m.content }],
      });
    } else if (m.role === 'assistant') {
      const parts: unknown[] = [];
      if (m.content) parts.push({ text: m.content });
      for (const tc of m.toolCalls ?? []) {
        parts.push({ functionCall: { name: tc.name, args: tc.args ?? {} } });
      }
      if (parts.length) contents.push({ role: 'model', parts });
    } else if (m.role === 'tool') {
      const parts: unknown[] = [];
      while (i < mensagens.length && mensagens[i].role === 'tool') {
        const tm = mensagens[i];
        parts.push({
          functionResponse: {
            name: tm.toolName || tm.toolCallId || 'tool',
            response: { result: tm.content },
          },
        });
        i++;
      }
      i--;
      contents.push({ role: 'user', parts });
    }
  }
  return contents;
}

export async function chamarGeminiAPI(
  conta: Conta,
  req: RequisicaoAPI,
  cb: CallbacksStream = {},
): Promise<ResultadoTurnoAPI> {
  const modelo = modeloDaContaAPI(conta);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:streamGenerateContent?alt=sse`;
  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: req.sistema }] },
    contents: mensagensParaGemini(req.mensagens),
  };
  if (req.maxTokens) body.generationConfig = { maxOutputTokens: req.maxTokens };
  if (req.tools?.length) {
    body.tools = [{
      functionDeclarations: req.tools.map((t) => ({
        name: t.name,
        description: t.description,
        parameters: t.parameters,
      })),
    }];
  }

  const res = await fetch(url, {
    method: 'POST', redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': conta.chave! },
    body: JSON.stringify(body),
    signal: cb.signal,
  });

  if (!res.ok) throw erroHttp('Gemini API', res.status, await res.text());

  let texto = '';
  let stopReason: string | undefined;
  const toolCalls: ToolCall[] = [];

  await lerSSE(res, (_ev, data) => {
    if (data === '[DONE]') return;
    let j: any;
    try { j = JSON.parse(data); } catch { return; }
    if (j?.error) throw erroHttp('Gemini API', 502, JSON.stringify(j.error));
    const cand = j?.candidates?.[0];
    if (cand?.finishReason) stopReason = String(cand.finishReason);
    for (const part of cand?.content?.parts ?? []) {
      if (typeof part?.text === 'string' && part.text) {
        texto += part.text;
        cb.onDelta?.(part.text);
      }
      if (part?.functionCall?.name) {
        toolCalls.push({
          id: `gem_${toolCalls.length + 1}`,
          name: String(part.functionCall.name),
          args: (part.functionCall.args && typeof part.functionCall.args === 'object') ? part.functionCall.args : {},
        });
      }
    }
  });

  return { texto, toolCalls, stopReason };
}

export async function chamarModeloAPI(
  conta: Conta,
  req: RequisicaoAPI,
  cb: CallbacksStream = {},
): Promise<ResultadoTurnoAPI> {
  if (!ehContaAPI(conta)) throw new Error(`Conta "${conta.apelido}" não é de API direta com chave.`);
  if (conta.provedor === 'claude-api') return chamarAnthropicAPI(conta, req, cb);
  if (conta.provedor === 'gemini-api') return chamarGeminiAPI(conta, req, cb);
  return chamarOpenAICompatAPI(conta, req, cb);
}
