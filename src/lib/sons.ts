/**
 * Sons curtos da interface, sintetizados na hora (sem arquivo de áudio).
 * Volume baixo, ataque rápido e queda suave (nada de corte seco). Liga/desliga em localStorage.
 */
export type Som = 'enviar' | 'resposta' | 'pergunta' | 'clique' | 'erro';

const CHAVE = 'pauta-bot:sons';
let ctx: AudioContext | null = null;

export const sonsLigados = () => localStorage.getItem(CHAVE) !== 'off';
export const ligarSons = (on: boolean) => localStorage.setItem(CHAVE, on ? 'on' : 'off');

/** Uma nota: frequência, início (s), duração (s), volume e forma da onda. */
type Nota = [freq: number, ini: number, dur: number, vol?: number, onda?: OscillatorType];

const RECEITAS: Record<Som, Nota[]> = {
  // "fup" curto subindo: mensagem saiu.
  enviar: [[520, 0, 0.09, 0.05, 'sine'], [780, 0.05, 0.12, 0.04, 'sine']],
  // Dois toques descendo, macios: resposta pronta.
  resposta: [[880, 0, 0.16, 0.045, 'sine'], [660, 0.09, 0.22, 0.04, 'sine']],
  // Três toques subindo: precisa de você.
  pergunta: [[660, 0, 0.12, 0.045, 'triangle'], [880, 0.08, 0.12, 0.04, 'triangle'], [1100, 0.16, 0.2, 0.035, 'triangle']],
  clique: [[1200, 0, 0.04, 0.025, 'sine']],
  erro: [[300, 0, 0.18, 0.05, 'triangle'], [220, 0.1, 0.26, 0.045, 'triangle']],
};

export function tocar(som: Som) {
  if (typeof window === 'undefined' || !sonsLigados()) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const agora = ctx.currentTime + 0.01;
    for (const [freq, ini, dur, vol = 0.04, onda = 'sine'] of RECEITAS[som]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = onda;
      osc.frequency.setValueAtTime(freq, agora + ini);
      g.gain.setValueAtTime(0.0001, agora + ini);
      g.gain.exponentialRampToValueAtTime(vol, agora + ini + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, agora + ini + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(agora + ini);
      osc.stop(agora + ini + dur + 0.02);
    }
  } catch { /* sem áudio no navegador: segue em silêncio */ }
}
