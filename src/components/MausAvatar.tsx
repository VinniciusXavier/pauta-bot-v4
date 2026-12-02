import { useId, type ReactNode } from 'react';
import type { BotId } from '../types';
import { cor2Padrao, useEstilosBots, useModoGlobal } from '../lib/coresBots';

/**
 * Time de agentes · família "Ferramentas" no estilo Pigmento (aprovado em 29/11/2026).
 * Referência visual e estados: exploracao-agentes/galeria-v4.html
 */
const EYE = '#fff6e8';

type Shape = {
  cor: string; // cor principal do agente
  luz: string; // luz quente do gradiente
  eye: [number, number];
  body: (fill: string) => ReactNode;
  parts: ReactNode;
  cut?: ReactNode; // peça de cima que recorta o corpo (sem sobreposição)
  sombra?: boolean;
};

export const BOT_SHAPES: Record<BotId, Shape> = {
  web: {
    cor: '#0072B2', luz: '#9CCBF0', eye: [60, 70], sombra: true,
    body: (f) => <rect x="18" y="26" width="84" height="72" rx="16" fill={f} />,
    parts: (
      <>
        <path className="bot-fx bot-ink" d="M18 42 C18 33 25 26 34 26 H86 C95 26 102 33 102 42 V45 H18 Z" />
        <circle className="bot-dot" cx="31" cy="36" r="3" />
        <circle className="bot-dot" cx="41" cy="36" r="3" />
        <circle className="bot-dot" cx="51" cy="36" r="3" />
      </>
    ),
  },
  design: {
    cor: '#D55E00', luz: '#FFC79A', eye: [60, 84], sombra: true,
    body: (f) => <path d="M52 6 H68 Q74 40 98 54 V88 Q98 108 78 108 H42 Q22 108 22 88 V54 Q46 40 52 6 Z" fill={f} />,
    parts: (
      <g className="bot-fx bot-ink">
        <rect x="58.75" y="6" width="2.5" height="38" />
        <circle cx="60" cy="49" r="5.5" />
      </g>
    ),
  },
  motion: {
    cor: '#009E73', luz: '#A8F0D6', eye: [70, 62], sombra: true,
    body: (f) => <rect x="43" y="35" width="54" height="54" rx="14" transform="rotate(45 70 62)" fill={f} />,
    parts: (
      <g className="bot-fx bot-ink-s" strokeWidth="5.5" strokeLinecap="round">
        <path className="bot-line" d="M10 48 H28" />
        <path className="bot-line" d="M4 62 H26" />
        <path className="bot-line" d="M12 76 H28" />
      </g>
    ),
  },
  coordenacao: {
    cor: '#7B3FBF', luz: '#E3C8FF', eye: [60, 58],
    body: (f) => <rect x="24" y="22" width="72" height="88" rx="16" fill={f} />,
    cut: <rect x="38" y="8" width="44" height="26" rx="10" fill="#000" />,
    parts: <rect className="bot-fx bot-clip bot-ink" x="42" y="12" width="36" height="18" rx="7" />,
  },
  // Estratégia: lâmpada de ideia (cabeça redonda + rosca embaixo).
  estrategia: {
    cor: '#E8C300', luz: '#FFF4B0', eye: [60, 52], sombra: true,
    body: (f) => <path d="M60 10 C85 10 102 28 102 52 C102 68 93 79 82 87 L80 96 H40 L38 87 C27 79 18 68 18 52 C18 28 35 10 60 10 Z" fill={f} />,
    parts: (
      <g className="bot-fx">
        <rect className="bot-ink" x="42" y="100" width="36" height="6.5" rx="3.25" />
        <rect className="bot-ink" x="47" y="110" width="26" height="6.5" rx="3.25" />
      </g>
    ),
  },
  // Tráfego: foguete com bico, aletas laterais e chama (decola o anúncio).
  trafego: {
    cor: '#E69F00', luz: '#FFE3A3', eye: [60, 56], sombra: true,
    body: (f) => (
      <path
        d="M60 6 C77 17 86 38 86 60 V90 Q86 96 80 96 H40 Q34 96 34 90 V60 C34 38 43 17 60 6 Z M34 64 L18 84 Q15 89 18 94 L34 92 Z M86 64 L102 84 Q105 89 102 94 L86 92 Z"
        fill={f}
      />
    ),
    parts: (
      <g className="bot-fx">
        <path className="bot-ink" d="M47 100 Q60 124 73 100 Q66 106 60 104 Q54 106 47 100 Z" />
        <rect className="bot-ink" x="52" y="78" width="16" height="5" rx="2.5" opacity=".55" />
      </g>
    ),
  },
  social: {
    cor: '#CC79A7', luz: '#FFDDF0', eye: [60, 58], sombra: true,
    body: (f) => <path d="M30 14 H90 Q106 14 106 30 V74 Q106 90 90 90 H52 L32 108 V90 H30 Q14 90 14 74 V30 Q14 14 30 14 Z" fill={f} />,
    parts: <circle className="bot-fx bot-ink" cx="92" cy="26" r="5" />,
  },
};

function mix(a: string, b: string, t: number) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const c = (k: number) => Math.round(((x >> k) & 255) + (((y >> k) & 255) - ((x >> k) & 255)) * t);
  return '#' + [16, 8, 0].map((k) => c(k).toString(16).padStart(2, '0')).join('');
}

export function MausAvatar({ bot, size = 32, working = false }: { bot: BotId; size?: number; working?: boolean }) {
  const id = useId().replace(/:/g, '');
  const base = BOT_SHAPES[bot] ?? BOT_SHAPES.web;
  const est = useEstilosBots()[bot] ?? {};
  const s = est.cor ? { ...base, cor: est.cor, luz: mix(est.cor, '#ffffff', 0.55) } : base;
  const modo = useModoGlobal();
  // Sombra marcada: a Cor 2 padrão é um tom mais escuro (a sombra); no degradê, um tom mais claro.
  const cor2 = est.cor2 ?? (modo === 'duas-solidas' ? mix(s.cor, '#000000', 0.38) : cor2Padrao(s.cor));
  const [ex, ey] = s.eye;
  // Corpo claro (amarelo, cores pastel): olhos escuros para manter contraste.
  const lum = (() => { const n = parseInt(s.cor.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; })();
  const olho = lum > 0.62 ? '#231F1C' : EYE;
  const grao = size >= 24 && modo !== 'solida' && modo !== 'duas-solidas';
  const mask = s.cut ? `url(#m${id})` : undefined;
  return (
    <span className={`maus bot-${bot} ${working ? 'is-working' : ''}`} style={{ width: size, height: size, ['--bot-fundo-escuro' as string]: mix(s.cor, '#000000', 0.35) }} aria-hidden>
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <defs>
          {modo === 'tons' && (
            <radialGradient id={`g${id}`} cx=".3" cy=".15" r="1">
              <stop offset="0" stopColor={s.luz} />
              <stop offset=".55" stopColor={s.cor} />
              <stop offset="1" style={{ stopColor: 'var(--bot-fundo)' }} />
            </radialGradient>
          )}
          {modo === 'solida' && (
            <linearGradient id={`g${id}`}><stop offset="0" stopColor={s.cor} /><stop offset="1" stopColor={s.cor} /></linearGradient>
          )}
          {modo === 'duas-degrade' && (
            <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset=".1" stopColor={s.cor} /><stop offset=".9" stopColor={cor2} /></linearGradient>
          )}
          {modo === 'duas-solidas' && (
            <linearGradient id={`g${id}`}><stop offset="0" stopColor={cor2} /><stop offset="1" stopColor={cor2} /></linearGradient>
          )}
          {grao && (
            <filter id={`n${id}`}>
              <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves={2} seed={3} />
              <feColorMatrix values="0 0 0 0 .1  0 0 0 0 .06  0 0 0 0 .03  0 0 0 .8 0" />
            </filter>
          )}
          <clipPath id={`c${id}`}>{s.body('#000')}</clipPath>
          {s.cut && (
            <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160">
              <rect x="-20" y="-20" width="160" height="160" fill="#fff" />
              {s.cut}
            </mask>
          )}
        </defs>
        <g className="bot-all">
          {s.sombra && <g transform="translate(3 6)" opacity={0.16}>{s.body('#3a2a1c')}</g>}
          <g mask={mask}>
            {s.body(`url(#g${id})`)}
            {modo === 'duas-solidas' && (
              // Estilo desenho: corpo na Cor 1 deslocado para cima/esquerda; sobra uma sombra dura na Cor 2 embaixo e à direita.
              <g clipPath={`url(#c${id})`}>
                <g transform="translate(-9 -10)">{s.body(s.cor)}</g>
              </g>
            )}
            {grao && (
              <g clipPath={`url(#c${id})`}>
                <rect width="120" height="120" filter={`url(#n${id})`} opacity={0.45} />
              </g>
            )}
          </g>
          {s.parts}
          <g className="bot-eyes">
            <rect className="maus-eye" x={ex - 14.5} y={ey - 7.5} width="8" height="15" rx="4" fill={olho} />
            <rect className="maus-eye" x={ex + 6.5} y={ey - 7.5} width="8" height="15" rx="4" fill={olho} />
          </g>
        </g>
      </svg>
    </span>
  );
}
