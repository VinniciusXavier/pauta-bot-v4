import { ArrowDown, ArrowRight, ArrowUp, Camera, Check, Copy, Download, ExternalLink, Pause, Play, Quote, Trash2, UserRound } from 'lucide-react';
import { SUFIXO_V4 } from '../lib/edicao';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Conteudo, ConteudoLP, ConteudoPlano, ConteudoPost, ConteudoVideo, Marca } from '../types';
import { BOTS } from '../data/seed';
import { MausAvatar } from './MausAvatar';
import { coresDaMarca } from '../lib/marca';

/** Renderiza o filho numa largura fixa (como no Figma) e escala para caber no painel. */
export function Escala({ largura, children }: { largura: number; children: ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null);
  const dentro = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0.3);
  const [h, setH] = useState(0);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => {
      const w = caixa.current?.clientWidth ?? largura;
      const esc = Math.min(1, w / largura);
      setS(esc);
      setH((dentro.current?.offsetHeight ?? 0) * esc);
    });
    if (caixa.current) ro.observe(caixa.current);
    if (dentro.current) ro.observe(dentro.current);
    return () => ro.disconnect();
  }, [largura]);
  return (
    <div ref={caixa} className="escala" style={{ height: h || undefined }}>
      <div ref={dentro} style={{ width: largura, transform: `scale(${s})`, transformOrigin: 'top left' }}>
        {children}
      </div>
    </div>
  );
}

/** Texto editável direto na prévia. Salva ao sair do campo. */
function Ed({ v, on, tag = 'span', className, style }: { v: string; on?: (t: string) => void; tag?: 'span' | 'h1' | 'h2' | 'p'; className?: string; style?: React.CSSProperties }) {
  const Tag = tag;
  if (!on) return <Tag className={className} style={style}>{v}</Tag>;
  return (
    <Tag
      className={`${className ?? ''} editavel`}
      style={style}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      onBlur={(e) => {
        const t = e.currentTarget.textContent?.trim() ?? '';
        if (t && t !== v) on(t);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          (e.currentTarget as HTMLElement).blur();
        }
      }}
    >
      {v}
    </Tag>
  );
}

/* ---------------- LP ---------------- */

/** HTML real da LP, com a altura do próprio conteúdo (mesma origem). */
function LPReal({ src, largura }: { src: string; largura: number }) {
  const [h, setH] = useState(4000);
  const ref = useRef<HTMLIFrameElement>(null);
  const medir = () => {
    const d = ref.current?.contentDocument;
    if (d?.body) setH(Math.max(d.documentElement.scrollHeight, d.body.scrollHeight));
  };
  return <iframe ref={ref} className="lp-real" src={src} title="LP gerada" onLoad={() => { medir(); window.setTimeout(medir, 800); window.setTimeout(medir, 2500); }} style={{ width: largura, height: h, border: 0, display: 'block', background: '#fff' }} />;
}

export function PreviewLP({ c, marca, mobile, onEditar }: { c: ConteudoLP; marca: Marca; mobile: boolean; onEditar?: (c: ConteudoLP) => void }) {
  const { escura, acento, apoio: areia, clara: off } = coresDaMarca(marca);
  const dark = c.tema === 'escuro';
  const bg = dark ? escura : off;
  const ink = dark ? off : escura;
  const sub = dark ? `${off}b3` : `${escura}a6`;
  const set = (id: string, campo: 'titulo' | 'texto' | 'cta', t: string) =>
    onEditar?.({ ...c, secoes: c.secoes.map((s) => (s.id === id ? { ...s, [campo]: t } : s)) });
  const mover = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= c.secoes.length) return;
    const sec = [...c.secoes];
    [sec[i], sec[j]] = [sec[j], sec[i]];
    onEditar?.({ ...c, secoes: sec });
  };
  const remover = (id: string) => onEditar?.({ ...c, secoes: c.secoes.filter((s) => s.id !== id) });
  const ed = onEditar ? set : undefined;
  const W = mobile ? 390 : 1200;
  const pad = mobile ? 24 : 72;
  if (c.html) {
    // LP real do motor de Web: o HTML gerado, na largura do Figma (1920 desktop, 390 mobile).
    const L = mobile ? 390 : 1920;
    return (
      <Escala largura={L}>
        <LPReal src={c.html} largura={L} />
      </Escala>
    );
  }

  return (
    <Escala largura={W}>
      <div className="lp" style={{ background: bg, color: ink, fontFamily: 'var(--fonte)' }}>
        {c.secoes.map((s, i) => (
          <section key={s.id} className="lp-sec">
            {onEditar && (
              <div className="lp-ferr">
                <span>{i + 1}. {s.tipo}</span>
                <button onClick={() => mover(i, -1)} aria-label="Subir dobra"><ArrowUp size={22} /></button>
                <button onClick={() => mover(i, 1)} aria-label="Descer dobra"><ArrowDown size={22} /></button>
                <button onClick={() => remover(s.id)} aria-label="Remover dobra"><Trash2 size={22} /></button>
              </div>
            )}
            {s.tipo === 'hero' && (
              <div className="lp-hero" style={{ backgroundImage: `linear-gradient(90deg, ${escura}f2 0%, ${escura}b3 ${mobile ? 100 : 48}%, ${escura}10 100%), linear-gradient(160deg,#9fb4c2,#6f8797 38%,#3c4a52 62%,#20272c)`, padding: `28px ${pad}px ${mobile ? 64 : 120}px`, color: off }}>
                <nav className="lp-nav">
                  <b><i style={{ background: acento }}>{marca.sigla}</i>{marca.nome}</b>
                  {!mobile && <span>Soluções · Obras · Contato</span>}
                </nav>
                <div style={{ maxWidth: mobile ? '100%' : 600, marginTop: mobile ? 72 : 120 }}>
                  <Ed tag="h1" v={s.titulo} on={ed && ((t) => set(s.id, 'titulo', t))} style={{ fontSize: mobile ? 36 : 64 }} />
                  <Ed tag="p" v={s.texto} on={ed && ((t) => set(s.id, 'texto', t))} style={{ fontSize: mobile ? 17 : 21, opacity: 0.8 }} />
                  {s.cta && <Ed className="lp-btn" v={s.cta} on={ed && ((t) => set(s.id, 'cta', t))} style={{ background: acento, color: '#fff' }} />}
                  {s.itens && (
                    <div className="lp-provas">
                      {s.itens.map((x) => <span key={x}><Check size={18} /> {x}</span>)}
                    </div>
                  )}
                </div>
              </div>
            )}
            {s.tipo === 'galeria' && (
              <div style={{ padding: `${mobile ? 56 : 96}px ${pad}px` }}>
                <Ed tag="h2" v={s.titulo} on={ed && ((t) => set(s.id, 'titulo', t))} />
                <Ed tag="p" v={s.texto} on={ed && ((t) => set(s.id, 'texto', t))} style={{ color: sub }} />
                <div className="lp-grid" style={{ gridTemplateColumns: mobile ? '1fr' : 'repeat(3,1fr)' }}>
                  {['linear-gradient(160deg,#9fb4c2,#3c4a52)', 'linear-gradient(200deg,#d9d2c4,#6b5c48)', 'linear-gradient(170deg,#26313a,#3b2a1d 80%,#c8742c)'].map((g, k) => (
                    <div key={k} className="lp-foto" style={{ background: g }}><small>Obra {k + 1}</small></div>
                  ))}
                </div>
              </div>
            )}
            {s.tipo === 'beneficios' && (
              <div style={{ padding: `${mobile ? 56 : 96}px ${pad}px`, background: dark ? `${off}0a` : areia }}>
                <Ed tag="h2" v={s.titulo} on={ed && ((t) => set(s.id, 'titulo', t))} />
                <Ed tag="p" v={s.texto} on={ed && ((t) => set(s.id, 'texto', t))} style={{ color: sub }} />
                <div className="lp-grid" style={{ gridTemplateColumns: mobile ? '1fr' : 'repeat(3,1fr)' }}>
                  {(s.itens ?? []).map((x, k) => (
                    <div key={x} className="lp-card" style={{ background: bg, borderColor: `${ink}1f` }}>
                      <b style={{ color: acento }}>0{k + 1}</b>
                      <h3>{x}</h3>
                      <p style={{ color: sub }}>Medida, material e prazo combinados antes de começar.</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {s.tipo === 'prova' && (
              <div className="lp-prova" style={{ padding: `${mobile ? 56 : 104}px ${pad}px` }}>
                <Quote size={40} color={acento} />
                <Ed tag="h2" v={s.texto} on={ed && ((t) => set(s.id, 'texto', t))} style={{ fontWeight: 500 }} />
                <Ed tag="p" v={s.titulo} on={ed && ((t) => set(s.id, 'titulo', t))} style={{ color: sub }} />
              </div>
            )}
            {s.tipo === 'cta' && (
              <div className="lp-cta" style={{ background: escura, color: off, padding: `${mobile ? 56 : 96}px ${pad}px`, flexDirection: mobile ? 'column' : 'row' }}>
                <div style={{ flex: 1 }}>
                  <Ed tag="h2" v={s.titulo} on={ed && ((t) => set(s.id, 'titulo', t))} />
                  <Ed tag="p" v={s.texto} on={ed && ((t) => set(s.id, 'texto', t))} style={{ opacity: 0.75 }} />
                </div>
                <div className="lp-form" style={{ width: mobile ? '100%' : 420 }}>
                  {['Nome', 'WhatsApp', 'Medidas aproximadas'].map((f) => <div key={f}>{f}</div>)}
                  {s.cta && <Ed className="lp-btn" v={s.cta} on={ed && ((t) => set(s.id, 'cta', t))} style={{ background: acento, color: '#fff', textAlign: 'center' }} />}
                </div>
              </div>
            )}
          </section>
        ))}
      </div>
    </Escala>
  );
}

/* ---------------- Post / criativo ---------------- */

const PROP: Record<Exclude<ConteudoPost['formato'], 'custom'>, [number, number]> = { '4x5': [1080, 1350], '1x1': [1080, 1080], '9x16': [1080, 1920], '16x9': [1920, 1080] };

/** Tamanho final da peça em px (o que vai para a exportação). */
export function tamanhoFinal(c: ConteudoPost): [number, number] {
  if (c.formato === 'custom' && c.tamanho?.[0] && c.tamanho?.[1]) return c.tamanho;
  return PROP[c.formato === 'custom' ? '4x5' : c.formato];
}
/** Palco de desenho: o lado menor vira 1080, para os tamanhos de texto e margem valerem em qualquer proporção. */
function palco(c: ConteudoPost): [number, number] {
  const [w, h] = tamanhoFinal(c);
  return w >= h ? [Math.round((1080 * w) / h), 1080] : [1080, Math.round((1080 * h) / w)];
}
const largo = (c: ConteudoPost) => { const [w, h] = palco(c); return w / h > 1.25; };
const alto = (c: ConteudoPost) => { const [w, h] = palco(c); return h / w > 1.5; };

/** Fonte da marca (Google Fonts), lida do Brand Kit: "Poppins Bold (provável)" → Poppins. */
function familia(f: string) {
  const n = f.replace(/\([^)]*\)/g, '').split(/[,/+]| e /)[0].replace(/\b(Bold|Black|Regular|Medium|Light|SemiBold|ExtraBold|Italic|\d{3})\b/gi, '').trim();
  return /^a definir/i.test(n) || !n ? '' : n;
}
const carregadas = new Set<string>();
function useFontes(marca: Marca, proprias?: { titulo?: string; corpo?: string }) {
  const t = familia(proprias?.titulo || marca.fonteTitulo);
  const c = familia(proprias?.corpo || marca.fonteCorpo) || t;
  useEffect(() => {
    for (const f of [t, c]) {
      if (!f || carregadas.has(f)) continue;
      carregadas.add(f);
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f)}:wght@400;500;700&display=swap`;
      document.head.appendChild(l);
    }
  }, [t, c]);
  const pilha = (f: string) => (f ? `'${f}', Manrope, system-ui, sans-serif` : undefined);
  return { titulo: pilha(t), corpo: pilha(c) };
}

/** Texto legível sobre uma cor (preto ou branco, pelo contraste). */
function sobre(hex: string) {
  const n = Number.parseInt((hex || '#000').replace('#', '').slice(0, 6), 16);
  const lin = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.4 ? '#0B0B0B' : '#FFFFFF';
}

function luminancia(hex: string) {
  const n = Number.parseInt((hex || '#000').replace('#', '').slice(0, 6), 16);
  const lin = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}
function contraste(a: string, b: string) {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Texto com *destaques*: as partes marcadas saem na cor de destaque; clique para editar o texto cru. */
function Rico({ v, cor, on, tag = 'h1', className, style, peso }: { v: string; cor: string; on?: (t: string) => void; tag?: 'h1' | 'p'; className?: string; style?: React.CSSProperties; peso?: number }) {
  const [editando, setEditando] = useState(false);
  if (editando && on) return <Ed tag={tag} v={v} on={(t) => { on(t); setEditando(false); }} className={className} style={style} />;
  const Tag = tag;
  const partes = v.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <Tag className={`${className ?? ''}${on ? ' editavel' : ''}`} style={style} onClick={() => on && setEditando(true)} title={on ? 'Clique para editar (use *palavra* para destacar)' : undefined}>
      {partes.map((p, i) => (p.startsWith('*') ? <em key={i} style={{ color: cor, fontStyle: 'normal', fontWeight: peso }}>{p.slice(1, -1)}</em> : <span key={i}>{p}</span>))}
    </Tag>
  );
}

/** Logo real da marca (versão certa para o fundo); sem arquivo, cai no selo com a sigla. */
function LogoMarca({ marca, fundo, acento, fonte }: { marca: Marca; fundo: string; acento: string; fonte?: string }) {
  const escuro = luminancia(fundo) < 0.3;
  const certa = escuro ? marca.logo?.fundoEscuro : marca.logo?.fundoClaro;
  const src = certa ?? marca.logo?.fundoClaro ?? marca.logo?.fundoEscuro;
  // Sem a versão certa para o fundo: força a logo clara (fundo escuro) ou escura (fundo claro) para manter contraste.
  const filtro = certa ? undefined : escuro ? 'brightness(0) invert(0.94)' : 'brightness(0)';
  if (src) return <img className="pc-logo-img" src={src} alt={marca.nome} style={filtro ? { filter: filtro } : undefined} />;
  return (
    <div className="pc-logo">
      <i style={{ background: acento, color: sobre(acento) }}>{marca.sigla}</i>
      <span style={{ fontFamily: fonte }}>{marca.nome}</span>
    </div>
  );
}

function PostRedacao({ c, marca, editar }: { c: ConteudoPost; marca: Marca; editar?: (campo: keyof ConteudoPost) => (valor: string) => void }) {
  const [w, h] = palco(c);
  const f = useFontes(marca, { titulo: 'Inter', corpo: 'Inter' });
  const u = Math.min(w / 1080, h / 850);
  const story = h / w > 1.7;
  const nome = marca.nome.replace(/\s+\(@[^)]+\)$/, '');
  const perfil = marca.nome.match(/\((@[^)]+)\)$/)?.[1];
  const avatar = marca.icone ?? marca.logo?.fundoClaro ?? marca.logo?.fundoEscuro;
  const imagemPronta = /url\(/i.test(c.foto);
  const acento = contraste(c.acento, c.fundo) >= 4.5 ? c.acento : c.tinta;
  const tamanhoTitulo = (c.titulo.length > 82 ? 54 : c.titulo.length > 50 ? 65 : 76) * u * c.escala;
  return (
    <div className="post post-redacao" style={{ width: w, height: h, background: c.fundo, color: c.tinta, fontFamily: f.corpo, '--redacao-u': u, ...(story ? { paddingTop: 280 * u, paddingBottom: 370 * u } : {}) } as React.CSSProperties}>
      {!c.semLogo && marca.id !== 'livre' && (
        <header className="redacao-perfil">
          <span className="redacao-avatar" style={{ background: avatar ? c.fundo : acento, color: sobre(acento) }}>
            {avatar ? <img src={avatar} alt="" /> : marca.sigla}
          </span>
          <div><strong>{nome}</strong>{perfil && <small>{perfil}</small>}</div>
        </header>
      )}
      <div className="redacao-copy">
        <Rico v={c.titulo} cor={c.tinta} peso={400} on={editar?.('titulo')} className="redacao-titulo" style={{ fontSize: tamanhoTitulo }} />
        {c.sub && <Rico tag="p" v={c.sub} cor={c.tinta} peso={400} on={editar?.('sub')} className="redacao-apoio" />}
      </div>
      <div className="redacao-imagem" style={{ background: c.foto || `color-mix(in srgb, ${c.tinta} 9%, ${c.fundo})` }}>
        {editar && !imagemPronta && <span title={c.fotoDesc}><Camera size={30 * u} /> {c.fotoDesc ? 'Foto a produzir' : 'Imagem da peça'}</span>}
      </div>
      {(c.legal || c.cta) && <footer className="redacao-rodape">
        {c.legal && <Ed tag="p" v={c.legal} on={editar?.('legal')} className="redacao-credito" />}
        {c.cta && <div className="redacao-cta" style={{ color: acento }}><Ed v={c.cta} on={editar?.('cta')} /><ArrowRight size={32 * u} /></div>}
      </footer>}
    </div>
  );
}

/** Criativo completo: foto, logo real, título, apoio, CTA, legal e card de preço, na receita da marca. */
function PostCompleto({ c, marca, ed, set, onEditar }: { c: ConteudoPost; marca: Marca; ed: boolean; set: (k: keyof ConteudoPost) => (t: string) => void; onEditar?: (c: ConteudoPost) => void }) {
  const [w, h] = palco(c);
  const f = useFontes(marca, c.fontes);
  const lay = c.layout ?? 'editorial';
  const caixaAlta = c.estiloTitulo !== 'normal';
  // Título se ajusta ao comprimento: frase longa diminui em vez de virar 6 linhas.
  const letras = c.titulo.replace(/\*/g, '').length;
  const ajuste = letras > 44 ? 0.66 : letras > 34 ? 0.78 : letras > 26 ? 0.9 : 1;
  const tamTitulo = (largo(c) ? 92 : w === h ? 100 : 112) * ajuste * c.escala;
  const ctaTinta = sobre(c.acento);
  // Destaque: a cor de marca que aparece sobre o fundo (laranja em amarelo some).
  const destaque = [c.acento, c.acento2, c.tinta].find((x) => x && contraste(x, c.fundo) >= 3) ?? c.tinta;
  const fotoReal = /url\(/.test(c.foto);
  const foto = (estilo: React.CSSProperties, fade?: string) => (
    <div className="pc-foto" style={{ ...estilo, background: c.foto }}>
      {!fotoReal && <UserRound className="pc-silhueta" size={Math.round(h * 0.42)} strokeWidth={0.6} />}
      {fade && <div className="pc-fade" style={{ background: fade }} />}
      {ed && c.fotoDesc && !fotoReal && <span className="pc-foto-desc" title={c.fotoDesc}><Camera size={22} /> Foto a produzir</span>}
    </div>
  );
  // Story: nada importante nos 250 px do topo (perfil) nem nos 340 px da base (legenda e botões do Instagram).
  const seguro: React.CSSProperties | undefined = h / w > 1.7 ? { paddingTop: 270, paddingBottom: 360 } : undefined;
  const of = c.oferta;
  const setOf = (k: 'valor' | 'destaque' | 'tag' | 'nota') => (ed ? (t: string) => onEditar?.({ ...c, oferta: { ...of!, [k]: t } }) : undefined);
  // Selo de preço como nas peças aprovadas: número grande + etiqueta, preço na cor de destaque, objeção embaixo.
  const card = of?.valor ? (
    <div className="pc-card-preco" style={{ borderColor: `${c.tinta}40` }}>
      {(of.destaque || of.prefixo) && (
        <div className="pc-cp-topo">
          <Ed v={of.destaque || of.prefixo || ''} on={setOf('destaque')} className="pc-cp-num" style={{ fontFamily: f.titulo }} />
          {of.tag && <Ed v={of.tag} on={setOf('tag')} className="pc-cp-tag" style={{ background: c.acento, color: ctaTinta, fontFamily: f.titulo }} />}
        </div>
      )}
      <div className="pc-cp-linha">
        <Ed v={of.valor} on={setOf('valor')} className="pc-cp-valor" style={{ color: destaque, fontFamily: f.titulo }} />
        {of.sufixo && <span className="pc-cp-suf">{of.sufixo}</span>}
      </div>
      {of.nota && <Ed v={of.nota} on={setOf('nota')} className="pc-cp-nota" />}
    </div>
  ) : null;
  // Oferta em tarjas dentro do bloco (não flutua por cima do título): número + etiqueta, cupom/valor e condição.
  const tarjas = of?.valor || of?.destaque ? (
    <div className="pc-tarjas">
      {(of.destaque || of.prefixo) && (
        <div className="pc-tj-num" style={{ background: c.acento, color: ctaTinta }}>
          <Ed v={of.destaque || of.prefixo || ''} on={setOf('destaque')} style={{ fontFamily: f.titulo }} />
          {of.tag && <Ed v={of.tag} on={setOf('tag')} className="pc-tj-tag" />}
        </div>
      )}
      {(of.valor || of.nota) && (
        <div className="pc-tj-info" style={{ background: `${c.tinta}1f`, borderColor: `${c.tinta}55` }}>
          {of.valor && <Ed v={of.valor} on={setOf('valor')} className="pc-tj-valor" style={{ color: c.tinta }} />}
          {of.nota && <Ed v={of.nota} on={setOf('nota')} className="pc-tj-nota" />}
        </div>
      )}
    </div>
  ) : null;
  const itens = c.itens?.length ? (
    <ul className="pc-itens">
      {c.itens.slice(0, 3).map((x, i) => (
        <li key={i} style={{ borderColor: `${c.acento}88` }}><i style={{ background: c.acento }} />{x}</li>
      ))}
    </ul>
  ) : null;
  const modulos = c.modulos?.itens?.length ? (
    <div className={`pc-modulos pc-mod-${c.modulos.tipo}`}>
      {c.modulos.itens.slice(0, 3).map((it, i) => (
        <div key={i} className="pc-mod-item" style={{ borderColor: `${c.acento}66` }}>
          {it.rotulo && <small style={{ color: destaque }}>{it.rotulo}</small>}
          <strong>{it.destaque}</strong>
          <span>{it.detalhe}</span>
        </div>
      ))}
    </div>
  ) : null;
  const bloco = (
    <div className="pc-bloco">
      {!c.semLogo && (marca.id !== 'livre' || marca.logo?.fundoEscuro || marca.logo?.fundoClaro) && <LogoMarca marca={marca} fundo={c.fundo} acento={c.acento} fonte={f.titulo} />}
      {c.selo && <Ed v={c.selo} on={ed ? set('selo') : undefined} className="pc-selo" style={{ background: c.acento, color: ctaTinta }} />}
      <Rico v={c.titulo} cor={destaque} on={ed ? set('titulo') : undefined} className={caixaAlta ? 'pc-tit pc-caixa' : 'pc-tit'} style={{ fontSize: tamTitulo, fontFamily: f.titulo }} />
      {c.sub && <Rico tag="p" v={c.sub} cor={destaque} peso={700} on={ed ? set('sub') : undefined} className="pc-sub" />}
      {lay !== 'oferta' && !modulos && tarjas}
      {modulos}
      {itens}
      <Ed v={c.cta} on={ed ? set('cta') : undefined} className="pc-cta" style={{ background: c.acento, color: ctaTinta }} />
      {c.legal && <Rico tag="p" v={c.legal} cor={destaque} peso={700} on={ed ? set('legal') : undefined} className="pc-legal" />}
    </div>
  );

  return (
    <div className="post pc" style={{ width: w, height: h, background: c.fundo, color: c.tinta, fontFamily: f.corpo }}>
      <div className="pc-grao" aria-hidden />
      {lay === 'oferta' && (
        <>
          {foto({ inset: 0 }, `linear-gradient(90deg, ${c.fundo} 0%, ${c.fundo}e6 30%, ${c.fundo}00 62%), linear-gradient(0deg, ${c.fundo}cc 0%, ${c.fundo}00 30%)`)}
          {card}
          <div className="pc-col pc-meio" style={{ width: largo(c) ? '50%' : '58%' }}>{bloco}</div>
        </>
      )}
      {lay === 'editorial' && (
        <>
          {foto({ inset: 0 }, `linear-gradient(0deg, ${c.fundo} 0%, ${c.fundo}f0 34%, ${c.fundo}00 72%)`)}
          <div className="pc-col pc-full" style={seguro}>{bloco}</div>
        </>
      )}
      {lay === 'onda' && (
        <>
          {foto({ left: 0, right: 0, top: 0, height: '56%' }, `linear-gradient(180deg, ${c.fundo}99 0%, ${c.fundo}00 28%, ${c.fundo}00 72%, ${c.fundo}66 100%)`)}
          {!c.semLogo && (marca.id !== 'livre' || marca.logo?.fundoEscuro || marca.logo?.fundoClaro) && (
            <div className="pc-arco-logo"><LogoMarca marca={marca} fundo={c.fundo} acento={c.acento} fonte={f.titulo} /></div>
          )}
          <svg className="pc-onda-svg" viewBox="0 0 1080 120" preserveAspectRatio="none" aria-hidden>
            <path d="M0,78 C290,145 760,-10 1080,68 L1080,120 L0,120 Z" fill={c.fundo} />
            <path d="M0,78 C290,145 760,-10 1080,68" fill="none" stroke={destaque} strokeWidth="3" strokeOpacity="0.85" />
          </svg>
          <div className="pc-onda-corpo" style={{ background: c.fundo, ...(seguro ? { paddingBottom: 370 } : {}) }}>
            {c.selo && <Ed v={c.selo} on={ed ? set('selo') : undefined} className="pc-arco-selo" style={{ background: `${destaque}1a`, color: destaque, border: `1.5px solid ${destaque}` }} />}
            <Rico v={c.titulo} cor={destaque} peso={500} on={ed ? set('titulo') : undefined} className="pc-arco-tit" style={{ fontSize: tamTitulo * 0.78, fontFamily: f.titulo }} />
            {c.sub && <Rico tag="p" v={c.sub} cor={destaque} peso={600} on={ed ? set('sub') : undefined} className="pc-sub pc-onda-sub" />}
            {modulos || tarjas}
            <Ed v={c.cta} on={ed ? set('cta') : undefined} className="pc-arco-cta" style={{ background: c.acento, color: ctaTinta }} />
            {c.legal && <Rico tag="p" v={c.legal} cor={destaque} peso={500} on={ed ? set('legal') : undefined} className="pc-arco-legal" />}
          </div>
        </>
      )}
      {lay === 'cartao' && (
        <>
          {foto({ inset: 0 }, `linear-gradient(180deg, ${c.fundo}b3 0%, ${c.fundo}1a 32%, ${c.fundo}55 100%)`)}
          {!c.semLogo && (marca.id !== 'livre' || marca.logo?.fundoEscuro || marca.logo?.fundoClaro) && (
            <div className="pc-cartao-logo"><LogoMarca marca={marca} fundo={c.fundo} acento={c.acento} fonte={f.titulo} /></div>
          )}
          <div className="pc-cartao" style={{ background: c.tinta === '#FFFFFF' || luminancia(c.tinta) > 0.7 ? '#FFFFFF' : c.fundo, color: c.tinta === '#FFFFFF' || luminancia(c.tinta) > 0.7 ? c.fundo : c.tinta }}>
            {c.selo && <Ed v={c.selo} on={ed ? set('selo') : undefined} className="pc-selo" style={{ background: c.acento, color: ctaTinta }} />}
            <Rico v={c.titulo} cor={c.acento} on={ed ? set('titulo') : undefined} className={caixaAlta ? 'pc-tit pc-caixa' : 'pc-tit'} style={{ fontSize: tamTitulo * 0.74, fontFamily: f.titulo }} />
            {c.sub && <Rico tag="p" v={c.sub} cor={c.acento} peso={700} on={ed ? set('sub') : undefined} className="pc-sub" />}
            {itens}
            <Ed v={c.cta} on={ed ? set('cta') : undefined} className="pc-cta" style={{ background: c.acento, color: ctaTinta }} />
          </div>
        </>
      )}
      {lay === 'arco' && (() => {
        // Assinatura de spa/marca orgânica: foto inteira com véu quente, painel em arco embaixo, texto centralizado em tarjas.
        const painel = c.acento2 && c.acento2 !== c.acento ? c.acento2 : c.fundo;
        const tintaPainel = contraste(c.tinta, painel) >= 4.5 ? c.tinta : sobre(painel);
        const corTit = [destaque, c.acento, c.acento2].find((x) => x && x !== painel && contraste(x, painel) >= 3) ?? tintaPainel;
        const ctaCor = contraste(c.acento, tintaPainel) >= 4.5 ? c.acento : sobre(tintaPainel);
        return (
          <>
            {foto({ inset: 0 }, `linear-gradient(180deg, ${c.fundo}8c 0%, ${c.fundo}00 26%, ${c.fundo}00 46%, ${c.fundo}b3 100%)`)}
            {!c.semLogo && (marca.id !== 'livre' || marca.logo?.fundoEscuro || marca.logo?.fundoClaro) && (
              <div className="pc-arco-logo"><LogoMarca marca={marca} fundo={c.fundo} acento={c.acento} fonte={f.titulo} /></div>
            )}
            <div className="pc-arco" style={{ background: painel, color: tintaPainel, ...(seguro ? { paddingBottom: 380 } : {}) }}>
              {c.selo && <Ed v={c.selo} on={ed ? set('selo') : undefined} className="pc-arco-selo" style={{ background: c.acento, color: ctaTinta }} />}
              <Rico v={c.titulo} cor={corTit} peso={400} on={ed ? set('titulo') : undefined} className="pc-arco-tit" style={{ fontSize: tamTitulo * 0.8, fontFamily: f.titulo, color: tintaPainel }} />
              {c.sub && <Rico tag="p" v={c.sub} cor={tintaPainel} peso={600} on={ed ? set('sub') : undefined} className="pc-arco-sub" style={{ background: `${tintaPainel}1a`, borderColor: `${tintaPainel}40` }} />}
              {tarjas}
              <Ed v={c.cta} on={ed ? set('cta') : undefined} className="pc-arco-cta" style={{ background: tintaPainel, color: ctaCor }} />
              {c.legal && <Rico tag="p" v={c.legal} cor={tintaPainel} peso={600} on={ed ? set('legal') : undefined} className="pc-arco-legal" />}
            </div>
          </>
        );
      })()}
      {lay === 'faixa' && (
        <>
          {foto({ left: 0, right: 0, top: 0, height: '54%' }, `linear-gradient(0deg, ${c.fundo} 0%, ${c.fundo}00 35%)`)}
          <div className="pc-col pc-full" style={seguro}>{bloco}</div>
        </>
      )}
    </div>
  );
}

export function PreviewPost({ c, marca, zona, onEditar }: { c: ConteudoPost; marca: Marca; zona?: boolean; onEditar?: (c: ConteudoPost) => void }) {
  const [w, h] = palco(c);
  const maxW = alto(c) ? 300 : largo(c) ? '100%' : 420;
  const story = alto(c) && h / w > 1.7;
  const [modoRender, setModoRender] = useState<'render' | 'estrutura'>('render');
  const lado = c.alinhar === 'topo' ? 'to bottom' : c.alinhar === 'centro' ? 'to bottom' : 'to top';
  const veu =
    c.alinhar === 'centro'
      ? `linear-gradient(${lado}, ${c.fundo}40, ${c.fundo}d9 50%, ${c.fundo}40)`
      : `linear-gradient(${lado}, ${c.fundo} 0%, ${c.fundo}e6 30%, ${c.fundo}00 70%)`;
  const set = (k: keyof ConteudoPost) => (t: string) => onEditar?.({ ...c, [k]: t });
  const ed = !!onEditar;
  if (c.renderUrl && ed) {
    return (
      <div className="post-wrap" style={{ maxWidth: maxW }}>
        <div className="render-barra">
          <div className="seg-mini">
            <button type="button" className={modoRender === 'render' ? 'on' : ''} onClick={() => setModoRender('render')}>Arte final (PhotoCraft)</button>
            <button type="button" className={modoRender === 'estrutura' ? 'on' : ''} onClick={() => setModoRender('estrutura')}>Estrutura editável</button>
          </div>
          <span className="flex1" />
          <a className="btn btn-p" href={c.renderUrl} download target="_blank" rel="noreferrer"><Download size={12} /> PNG</a>
          {c.psdUrl && <a className="btn btn-p btn-forte" href={c.psdUrl} download target="_blank" rel="noreferrer"><Download size={12} /> PSD</a>}
        </div>
        {modoRender === 'render' ? (
          <img className="render-img" src={c.renderUrl} alt={c.titulo} style={{ width: '100%', borderRadius: 12, display: 'block' }} />
        ) : (
          <Escala largura={w}>
            <div style={{ position: 'relative' }}>
              {c.layout === 'redacao' ? <PostRedacao c={c} marca={marca} editar={ed ? set : undefined} /> : <PostCompleto c={c} marca={marca} ed={ed} set={set} onEditar={onEditar} />}
              {zona && story && (
                <>
                  <div className="zona" style={{ top: 0, height: 250 }}>Zona do perfil</div>
                  <div className="zona" style={{ bottom: 0, height: 340 }}>Zona da legenda e botões</div>
                </>
              )}
              {zona && !story && <div className="zona-borda" />}
            </div>
          </Escala>
        )}
      </div>
    );
  }
  if (c.layout)
    return (
      <div className="post-wrap" style={{ maxWidth: maxW }}>
        <Escala largura={w}>
          <div style={{ position: 'relative' }}>
            {c.layout === 'redacao' ? <PostRedacao c={c} marca={marca} editar={ed ? set : undefined} /> : <PostCompleto c={c} marca={marca} ed={ed} set={set} onEditar={onEditar} />}
            {zona && story && (
              <>
                <div className="zona" style={{ top: 0, height: 250 }}>Zona do perfil</div>
                <div className="zona" style={{ bottom: 0, height: 340 }}>Zona da legenda e botões</div>
              </>
            )}
            {zona && !story && <div className="zona-borda" />}
          </div>
        </Escala>
      </div>
    );
  return (
    <div className="post-wrap" style={{ maxWidth: maxW }}>
      <Escala largura={w}>
        <div className="post" style={{ width: w, height: h, background: c.foto, color: c.tinta }}>
          <div className="post-veu" style={{ background: veu }} />
          <div className="post-conteudo" style={{ justifyContent: c.alinhar === 'topo' ? 'flex-start' : c.alinhar === 'centro' ? 'center' : 'flex-end', textAlign: c.alinhar === 'centro' ? 'center' : 'left', alignItems: c.alinhar === 'centro' ? 'center' : 'flex-start' }}>
            <Ed v={c.selo} on={ed ? set('selo') : undefined} className="post-selo" style={{ borderColor: c.acento, color: c.tinta }} />
            <Ed tag="h1" v={c.titulo} on={ed ? set('titulo') : undefined} style={{ fontSize: 104 * c.escala, maxWidth: 880 }} />
            <Ed tag="p" v={c.sub} on={ed ? set('sub') : undefined} style={{ maxWidth: 760 }} />
            <Ed v={c.cta} on={ed ? set('cta') : undefined} className="post-cta" style={{ background: c.acento, color: '#fff' }} />
          </div>
          <div className="post-logo"><i style={{ background: c.acento }}>{marca.sigla}</i>{marca.nome}</div>
          {zona && story && (
            <>
              <div className="zona" style={{ top: 0, height: 250 }}>Zona do perfil</div>
              <div className="zona" style={{ bottom: 0, height: 340 }}>Zona da legenda e botões</div>
            </>
          )}
          {zona && !story && <div className="zona-borda" />}
        </div>
      </Escala>
    </div>
  );
}

/* ---------------- Vídeo ---------------- */

export function PreviewVideo({ c, onEditar }: { c: ConteudoVideo; onEditar?: (c: ConteudoVideo) => void }) {
  const [tocando, setTocando] = useState(false);
  const [ativa, setAtiva] = useState(0);
  useEffect(() => {
    if (!tocando) return;
    const t = window.setInterval(() => setAtiva((a) => (a + 1) % c.cenas.length), 1400);
    return () => window.clearInterval(t);
  }, [tocando, c.cenas.length]);
  const set = (id: string, k: 'tela' | 'voz' | 'visual') => (t: string) =>
    onEditar?.({ ...c, cenas: c.cenas.map((x) => (x.id === id ? { ...x, [k]: t } : x)) });
  const ed = !!onEditar;
  return (
    <div className="video">
      {c.videoUrl && (
        <div className="video-final">
          <video src={c.videoUrl} poster={c.capaUrl} controls playsInline loop />
        </div>
      )}
      <div className="video-topo">
        <button className="btn btn-p" onClick={() => setTocando((v) => !v)}>
          {tocando ? <Pause size={14} /> : <Play size={14} />} {tocando ? 'Pausar' : 'Tocar storyboard'}
        </button>
        <div className="video-linha">
          {c.cenas.map((x, i) => (
            <button key={x.id} className={i === ativa ? 'on' : ''} onClick={() => setAtiva(i)} aria-label={`Cena ${i + 1}`} />
          ))}
        </div>
      </div>
      {(c.ganchos?.length || c.loop || c.formato) && (
        <div className="video-info">
          {c.formato && <p className="muted">{c.formato}{c.trilha ? ` · trilha: ${c.trilha}` : ''}</p>}
          {c.ganchos?.map((g, i) => (
            <div key={i} className={`gancho ${i === (c.escolhido ?? 0) ? 'on' : ''}`}>
              <b>{g.categoria}{g.nota != null ? ` · ${g.nota}` : ''}</b>
              <span>“{g.fala}”</span>
              <small>Tela: {g.tela}{g.primeiroQuadro ? ` · 1º quadro: ${g.primeiroQuadro}` : ''}</small>
            </div>
          ))}
          {c.loop?.narrado && <p className="muted">Loop: {c.loop.narrado}{c.loop.visual ? ` · ${c.loop.visual}` : ''}</p>}
        </div>
      )}
      <div className="video-cenas">
        {c.cenas.map((x, i) => (
          <div key={x.id} className={`cena ${i === ativa ? 'ativa' : ''}`} onClick={() => setAtiva(i)}>
            <div className="cena-quadro" style={{ background: x.foto }}>
              <span className="cena-tempo">{x.tempo}</span>
              <Ed v={x.tela} on={ed ? set(x.id, 'tela') : undefined} className="cena-tela" />
            </div>
            <Ed tag="p" v={x.visual} on={ed ? set(x.id, 'visual') : undefined} className="cena-visual" />
            <Ed tag="p" v={`“${x.voz}”`} on={ed ? (t) => set(x.id, 'voz')(t.replace(/[“”]/g, '')) : undefined} className="cena-voz" />
            {(x.efeito || x.sfx) && <p className="cena-efeito">{x.efeito}{x.curva ? ` · ${x.curva}` : ''}{x.sfx ? ` · SFX: ${x.sfx}` : ''}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Plano ---------------- */

export function PreviewPlano({ c, onEditar }: { c: ConteudoPlano; onEditar?: (c: ConteudoPlano) => void }) {
  const [copiado, setCopiado] = useState<number | null>(null);
  const [abaDoc, setAbaDoc] = useState<'visual' | 'texto'>('visual');
  const feitos = c.itens.filter((i) => i.feito).length;
  return (
    <div className="plano">
      {c.htmlDocUrl && (
        <div className="render-barra">
          <div className="seg-mini">
            <button type="button" className={abaDoc === 'visual' ? 'on' : ''} onClick={() => setAbaDoc('visual')}>Documento{SUFIXO_V4}</button>
            <button type="button" className={abaDoc === 'texto' ? 'on' : ''} onClick={() => setAbaDoc('texto')}>Texto & Checklist</button>
          </div>
          <span className="flex1" />
          <a className="btn btn-p btn-forte" href={c.htmlDocUrl} target="_blank" rel="noreferrer"><ExternalLink size={12} /> Abrir / Salvar PDF</a>
          <a className="btn btn-p" href={c.htmlDocUrl} download target="_blank" rel="noreferrer"><Download size={12} /> HTML</a>
        </div>
      )}
      {c.htmlDocUrl && abaDoc === 'visual' ? (
        <iframe title={`Documento${SUFIXO_V4}`} src={c.htmlDocUrl} style={{ width: '100%', height: 600, border: '1px solid var(--borda)', borderRadius: 12, background: '#fff' }} />
      ) : (
        <>
          {c.resumo && <p className="plano-resumo">{c.resumo}</p>}
          {c.secoes?.map((s, idx) => (
            <div key={idx} className="plano-secao">
              <div className="plano-secao-topo">
                <b>{s.titulo}</b>
                <button type="button" className="icone mini" title="Copiar seção" onClick={() => { void navigator.clipboard?.writeText(s.conteudo); setCopiado(idx); setTimeout(() => setCopiado(null), 1400); }}>
                  {copiado === idx ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
              <p className="plano-secao-txt">{s.conteudo}</p>
            </div>
          ))}
          <div className="plano-barra"><i style={{ width: `${(feitos / Math.max(1, c.itens.length)) * 100}%` }} /></div>
          <p className="muted">{feitos} de {c.itens.length} feitos</p>
          {c.itens.map((i) => {
            const bot = BOTS.find((b) => b.id === i.bot)!;
            return (
              <label key={i.id} className={`plano-item ${i.feito ? 'feito' : ''}`}>
                <span className="plano-lado">
                  <input type="checkbox" className="check" checked={i.feito} onChange={() => onEditar?.({ ...c, itens: c.itens.map((x) => (x.id === i.id ? { ...x, feito: !x.feito } : x)) })} />
                  <MausAvatar bot={bot.id} size={18} />
                </span>
                <span className="plano-txt">{i.texto}{i.detalhe && <small className="plano-det">{i.detalhe}</small>}</span>
              </label>
            );
          })}
        </>
      )}
    </div>
  );
}

export function Preview(p: { c: Conteudo; marca: Marca; mobile?: boolean; zona?: boolean; onEditar?: (c: Conteudo) => void }) {
  const { c, marca, onEditar } = p;
  if (c.tipo === 'lp') return <PreviewLP c={c} marca={marca} mobile={!!p.mobile} onEditar={onEditar} />;
  if (c.tipo === 'post') return <PreviewPost c={c} marca={marca} zona={p.zona} onEditar={onEditar} />;
  if (c.tipo === 'video') return <PreviewVideo c={c} onEditar={onEditar} />;
  return <PreviewPlano c={c} onEditar={onEditar} />;
}

/** Miniatura sem edição, usada no chat e na lista de entregas. */
export function Miniatura({ c, marca }: { c: Conteudo; marca: Marca }) {
  if (c.tipo === 'video') return <div className="mini mini-video">{c.cenas.slice(0, 3).map((x) => <i key={x.id} style={{ background: x.foto }} />)}</div>;
  if (c.tipo === 'plano') return <div className="mini mini-plano">{c.itens.slice(0, 3).map((x) => <i key={x.id} className={x.feito ? 'ok' : ''} />)}</div>;
  // Miniatura = a própria peça renderizada e reduzida (mesmo visual da Tela).
  if (c.tipo === 'post') return <div className="mini mini-real" aria-hidden><div className="mini-real-palco"><PreviewPost c={c} marca={marca} /></div></div>;
  const { escura, acento, clara } = coresDaMarca(marca);
  return (
    <div className="mini mini-lp" style={{ background: c.tema === 'escuro' ? escura : clara }}>
      <i style={{ background: `linear-gradient(90deg, ${escura}, #3c4a52)` }} />
      <i style={{ background: acento, width: '30%', height: 5 }} />
      <i style={{ opacity: 0.25, background: escura }} />
    </div>
  );
}
