import type { BotId } from '../types';

/** Cliente do /api/intencao: cérebro conversacional que entende o pedido pelo contexto completo. */
export type AcaoIntencao =
  | 'responder'
  | 'perguntar'
  | 'criar'
  | 'ajustar'
  | 'aplicar_estudo'
  | 'briefing'
  | 'referencia'
  | 'estudar'
  | 'produzir_psd'
  | 'planejar'
  | 'especialista'
  | 'documento'
  | 'finalizar_modelo'
  | 'cadastrar_clientes';

export interface Intencao {
  acao: AcaoIntencao;
  botDestino?: BotId;
  tipoDoc?: 'checkin' | 'briefing_criativos' | 'briefing_lp' | 'briefing_video';
  pedido: string;
  mote?: string;
  estudoId?: string;
  pergunta?: string;
  opcoes?: string[];
  resposta?: string;
  sugestoes?: string[];
  motor?: string;
  modelo?: string;
  clientes?: ClienteNovo[];
}

export interface ClienteNovo { nome: string; segmento?: string; publico?: string; tom?: string; oferta?: string; links?: string[]; pastas?: string[]; estudar?: boolean }

export async function entenderPedido(contexto: Record<string, unknown>): Promise<Intencao | null> {
  try {
    const r = await fetch('/api/intencao', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contexto),
    });
    const d = await r.json();
    return d?.acao ? (d as Intencao) : null;
  } catch {
    return null;
  }
}
