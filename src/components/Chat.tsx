import {
  ArrowUp,
  PanelLeft,
  AudioLines,
  CalendarDays,
  ChevronRight,
  Eye,
  Globe,
  MoreHorizontal,
  Package,
  Palette,
  BookOpen,
  BookmarkPlus,
  Check,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Link2,
  Menu,
  Mic,
  Monitor,
  Paperclip,
  Plus,
  Sparkles,
  Square,
  X,
  Pencil,
  RotateCcw,
  GitBranch,
  Copy,
  ImageOff,
} from 'lucide-react';
import { imagemDireto, mudarImagemDireto } from '../lib/motores';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { arquivoDeLink, lerArquivo } from '../lib/arquivos';
import { uid } from '../lib/engine';
import type { Arquivo, Bot, BotId, Conteudo, Estudo, Marca, Mensagem, Passo, Peca, Thread } from '../types';
import { CartaoConexao } from './CartaoConexao';
import { EquipeCard, FormularioCard, GaleriaCard, PastaCard } from './CamposChat';
import { MausAvatar } from './MausAvatar';
import { Miniatura } from './Previews';

/* ---------------- Composer ---------------- */

type ReferenciaVisual = { estudo: Estudo; destino: string };

function ReferenciaCard({ referencia, onRemover }: { referencia: ReferenciaVisual; onRemover?: () => void }) {
  const { estudo, destino } = referencia;
  return (
    <span className="referencia-pedido">
      {estudo.imagem
        ? <img src={estudo.imagem} alt="" />
        : <span className="referencia-sem-imagem" style={{ background: estudo.fundo }}><ImageIcon size={16} /></span>}
      <span className="referencia-info">
        <strong>{estudo.titulo}</strong>
        <small>Destino · {destino}</small>
      </span>
      {onRemover && <button className="icone" onClick={onRemover} aria-label="Remover referência"><X size={15} /></button>}
    </span>
  );
}

export type Rascunho = { texto: string; anexos: Arquivo[]; modoEstudo: boolean };
type MemoriaRascunhos = { chave: string; itens: Map<string, Rascunho> };

interface ComposerProps {
  memoria?: MemoriaRascunhos;
  placeholder: string;
  grande?: boolean;
  desativado?: boolean;
  rotulo?: React.ReactNode;
  anexosExternos?: Arquivo[];
  onLimparExternos?: () => void;
  referencia?: ReferenciaVisual;
  onEscolherReferencia?: () => void;
  onRemoverReferencia?: () => void;
  onEnviar: (texto: string, anexos: Arquivo[], estudoId?: string) => void;
}

export function Composer(p: ComposerProps) {
  const { memoria } = p;
  const inicial = memoria?.itens.get(memoria.chave);
  const [texto, setTexto] = useState(inicial?.texto ?? '');
  const [anexos, setAnexos] = useState<Arquivo[]>(inicial?.anexos ?? []);
  const [menu, setMenu] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [gravando, setGravando] = useState(false);
  const [modoEstudo, setModoEstudo] = useState(inicial?.modoEstudo ?? false);
  const fileRef = useRef<HTMLInputElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const recRef = useRef<{ rec: MediaRecorder; ini: number } | null>(null);
  const [ouvindo, setOuvindo] = useState(false);

  const [transcrevendo, setTranscrevendo] = useState(false);
  const [erroVoz, setErroVoz] = useState<string | null>(null);
  const ciclo = useRef<AbortController | null>(null);
  const pedindoVoz = useRef(false);

  // A chave do Chat muda com a conversa. Não envie áudio ao sair nem mantenha o microfone ligado.
  useLayoutEffect(() => {
    const vida = new AbortController();
    ciclo.current = vida;
    return () => {
      vida.abort();
      const rec = recRef.current?.rec;
      recRef.current = null;
      if (rec) {
        rec.onstop = null;
        rec.ondataavailable = null;
        rec.stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Rascunhos existem só na memória desta sessão e nunca entram no histórico da IA.
  useLayoutEffect(() => {
    if (!memoria) return;
    if (texto || anexos.length || modoEstudo) memoria.itens.set(memoria.chave, { texto, anexos, modoEstudo });
    else memoria.itens.delete(memoria.chave);
  }, [memoria, texto, anexos, modoEstudo]);

  /** Manda o áudio ao servidor e põe o texto falado na caixa (dá para revisar antes de enviar). */
  const transcreverBlob = async (blob: Blob, anexoId?: string) => {
    setTranscrevendo(true);
    setErroVoz(null);
    try {
      const r = await fetch('/api/transcrever', { method: 'POST', headers: { 'Content-Type': blob.type || 'audio/webm' }, body: blob, signal: ciclo.current?.signal });
      const j = (await r.json()) as { texto?: string; erro?: string; url?: string };
      // Troca o endereço temporário do áudio pelo arquivo salvo (o player volta a tocar depois de reabrir).
      if (j.url && anexoId) setAnexos((a) => a.map((x) => (x.id === anexoId ? { ...x, url: j.url } : x)));
      if (!r.ok || j.erro) throw new Error(j.erro || 'falhou');
      const t = (j.texto ?? '').trim();
      if (t) setTexto((x) => (x ? x.trimEnd() + ' ' : '') + t);
      else setErroVoz('Não ouvi fala nesse áudio.');
    } catch (e) {
      setErroVoz((e as Error).message || 'Não consegui transcrever o áudio.');
    } finally {
      setTranscrevendo(false);
      taRef.current?.focus();
    }
  };

  /** Ditado: grava, transcreve e deixa só o texto na caixa (sem anexar o áudio). */
  const falar = () => { void gravar(true); };

  useEffect(() => {
    if (p.anexosExternos?.length) {
      setAnexos((a) => [...a, ...p.anexosExternos!]);
      p.onLimparExternos?.();
    }
  }, [p.anexosExternos]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (p.referencia) taRef.current?.focus();
  }, [p.referencia?.estudo.id]);

  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    const ajustar = () => {
      ta.style.height = 'auto';
      if (!ta.value || ta.clientWidth < 40) return; // vazio ou ainda sem largura: fica na altura das linhas
      ta.style.height = `${Math.min(200, ta.scrollHeight)}px`;
    };
    ajustar();
    const ro = new ResizeObserver(ajustar);
    ro.observe(ta);
    return () => ro.disconnect();
  }, [texto]);

  const adicionar = async (files: FileList | null) => {
    if (!files) return;
    const lista = [...files];
    const lidos = await Promise.all(lista.map(lerArquivo));
    if (ciclo.current?.signal.aborted) return;
    setAnexos((a) => [...a, ...lidos]);
    // Arquivo de áudio enviado também vira texto.
    lista.forEach((f, i) => { if (f.type.startsWith('audio/')) void transcreverBlob(f, lidos[i]?.id); });
  };

  const enviar = () => {
    const t = texto.trim();
    if ((!t && !anexos.length && !p.referencia) || p.desativado || transcrevendo || gravando) return;
    const final = p.referencia
      ? t || 'Use este estudo como referência visual'
      : modoEstudo && !/estud/i.test(t) ? `Estuda essa referência${t ? `: ${t}` : ''}` : t || (anexos.some((a) => a.tipo === 'audio') ? 'Áudio enviado' : 'Arquivos enviados');
    p.onEnviar(final, anexos, p.referencia?.estudo.id);
    memoria?.itens.delete(memoria.chave);
    setTexto('');
    setAnexos([]);
    setModoEstudo(false);
  };

  const gravar = async (ditado = false) => {
    if (gravando && recRef.current) {
      if (recRef.current.rec.state !== 'inactive') recRef.current.rec.stop();
      return;
    }
    if (pedindoVoz.current) return;
    pedindoVoz.current = true;
    const sinal = ciclo.current?.signal;
    let recebido: MediaStream | undefined;
    try {
      setErroVoz(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recebido = stream;
      if (sinal?.aborted) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const rec = new MediaRecorder(stream);
      const partes: Blob[] = [];
      rec.ondataavailable = (e) => partes.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (sinal?.aborted) return;
        const dur = Math.round((Date.now() - (recRef.current?.ini ?? Date.now())) / 1000);
        const blob = new Blob(partes, { type: rec.mimeType || 'audio/webm' });
        const idAudio = uid('f');
        if (!ditado) setAnexos((a) => [...a, { id: idAudio, nome: `Áudio ${dur}s`, tipo: 'audio', url: URL.createObjectURL(blob), duracao: dur }]);
        setGravando(false);
        setOuvindo(false);
        recRef.current = null;
        void transcreverBlob(blob, ditado ? undefined : idAudio);
      };
      recRef.current = { rec, ini: Date.now() };
      rec.start();
      setGravando(true);
      setOuvindo(ditado);
    } catch {
      recebido?.getTracks().forEach((t) => t.stop());
      recRef.current = null;
      setGravando(false);
      setOuvindo(false);
      setErroVoz('Não consegui acessar o microfone.');
    } finally {
      pedindoVoz.current = false;
    }
  };

  return (
    <div className={`composer ${p.grande ? 'grande' : ''} ${modoEstudo ? 'estudo' : ''}`}>
      {(anexos.length > 0 || modoEstudo || p.referencia) && (
        <div className="anexos">
          {p.referencia && <ReferenciaCard referencia={p.referencia} onRemover={p.onRemoverReferencia} />}
          {modoEstudo && (
            <span className="chip chip-acento">
              <Sparkles size={13} /> Estudar referência
              <button onClick={() => setModoEstudo(false)} aria-label="Cancelar estudo"><X size={12} /></button>
            </span>
          )}
          {anexos.map((a) => (
            <span key={a.id} className="anexo">
              {a.previewUrl ? <img src={a.previewUrl} alt="" /> : a.tipo === 'link' ? <Link2 size={14} /> : a.tipo === 'audio' ? <Mic size={14} /> : <FileText size={14} />}
              <span>{a.nome}</span>
              <button onClick={() => setAnexos((x) => x.filter((y) => y.id !== a.id))} aria-label="Remover anexo"><X size={12} /></button>
            </span>
          ))}
        </div>
      )}
      <textarea
        ref={taRef}
        rows={p.grande ? 2 : 1}
        value={texto}
        placeholder={transcrevendo ? 'Transcrevendo o áudio…' : erroVoz ? erroVoz : ouvindo ? 'Ouvindo… fale e clique de novo para parar' : gravando ? 'Gravando áudio… clique no quadrado para parar' : p.placeholder}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            enviar();
          }
        }}
        onPaste={(e) => {
          if (e.clipboardData.files.length) {
            e.preventDefault();
            adicionar(e.clipboardData.files);
          }
        }}
      />
      <div className="composer-pe">
        <ChaveImagem />
        <div className="mais">
          <button className="icone" onClick={() => setMenu((v) => !v)} aria-label="Anexar">
            <Plus size={18} />
          </button>
          {menu && (
            <div className="menu" style={{ bottom: 40, left: 0, width: 250 }} onMouseLeave={() => setMenu(false)}>
              <button className="menu-item" onClick={() => { setModoEstudo(true); fileRef.current?.click(); setMenu(false); }}>
                <Sparkles size={15} /> <span>Estudar referência</span>
              </button>
              {p.onEscolherReferencia && <button className="menu-item" onClick={() => { setModoEstudo(false); p.onEscolherReferencia?.(); setMenu(false); }}>
                <BookOpen size={15} /> <span>Usar estudo salvo</span>
              </button>}
              <button className="menu-item" onClick={() => { fileRef.current?.click(); setMenu(false); }}>
                <Paperclip size={15} /> <span>Arquivo, PDF, PSD ou imagem</span>
              </button>
              <button className="menu-item" onClick={() => { setLink(''); setMenu(false); }}>
                <Link2 size={15} /> <span>Link (site, Instagram, Drive)</span>
              </button>
            </div>
          )}
        </div>
        {link !== null && (
          <form
            className="link-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (link.trim()) setAnexos((a) => [...a, arquivoDeLink(link.trim())]);
              setLink(null);
            }}
          >
            <input autoFocus placeholder="Cole o link e Enter" value={link} onChange={(e) => setLink(e.target.value)} onBlur={() => !link && setLink(null)} />
          </form>
        )}
        {link === null && p.rotulo}
        <span className="flex1" />
        <button className={`icone ${gravando && !ouvindo ? 'gravando' : ''}`} onClick={() => { if (gravando) void gravar(); else void gravar(false); }} disabled={transcrevendo || (gravando && ouvindo)} aria-label={gravando ? 'Parar gravação' : 'Gravar áudio'}>
          {gravando && !ouvindo ? <Square size={14} /> : <Mic size={18} />}
        </button>
        {!texto.trim() && !anexos.length && !p.referencia || ouvindo ? (
          <button className={`enviar voz ${ouvindo ? 'ouvindo' : ''}`} onClick={() => (ouvindo ? void gravar() : falar())} disabled={p.desativado || transcrevendo} aria-label={ouvindo ? 'Parar de ouvir' : 'Falar por voz'} title="Falar por voz">
            <AudioLines size={18} />
          </button>
        ) : (
          <button className="enviar" onClick={enviar} disabled={p.desativado || transcrevendo || gravando} aria-label="Enviar">
            <ArrowUp size={18} />
          </button>
        )}
      </div>
      <input ref={fileRef} type="file" multiple hidden onChange={(e) => { adicionar(e.target.files); e.target.value = ''; }} />
    </div>
  );
}

/* ---------------- Miniatura real da peça ---------------- */

/** Mostra o que está sendo feito de verdade: capa/vídeo, LP gerada, checklist com os itens, post com texto e cores. */
export function ThumbPeca({ c, marca }: { c: Conteudo; marca: Marca }) {
  if (c.tipo === 'video') {
    if (c.videoUrl) return <video className="thumb-midia" src={c.videoUrl} poster={c.capaUrl} muted loop autoPlay playsInline />;
    if (c.capaUrl || c.quadroUrl || c.vozUrl)
      return (
        <div className="thumb-prod">
          {c.capaUrl || c.quadroUrl ? <img className="thumb-midia" src={c.capaUrl ?? c.quadroUrl} alt="" /> : <div className="thumb-onda">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ height: `${25 + ((i * 37) % 60)}%`, animationDelay: `${i * 60}ms` }} />)}</div>}
          <span className="thumb-etapa">{c.capaUrl ? 'Capa pronta' : c.quadroUrl ? 'Animando…' : 'Voz pronta'}</span>
          {c.vozUrl && <audio className="thumb-audio" src={c.vozUrl} controls onClick={(e) => e.stopPropagation()} />}
        </div>
      );
    return (
      <div className="thumb-cenas">
        {c.cenas.slice(0, 3).map((x) => (
          <div key={x.id} style={{ background: x.foto }}><small>{x.tempo}</small><b>{x.tela}</b></div>
        ))}
      </div>
    );
  }
  if (c.tipo === 'plano') {
    return (
      <div className="thumb-plano">
        {c.itens.slice(0, 5).map((x) => (
          <p key={x.id} className={x.feito ? 'ok' : ''}><i />{x.texto}</p>
        ))}
      </div>
    );
  }
  if (c.tipo === 'lp' && c.html) return <iframe className="thumb-lp" src={c.html} title="LP" tabIndex={-1} />;
  return <Miniatura c={c} marca={marca} />;
}

/* ---------------- Mensagem ---------------- */

interface MsgProps {
  m: Mensagem;
  bot?: Bot;
  marca: Marca;
  peca?: Peca;
  estudos: Estudo[];
  ultima: boolean;
  onResponder: (t: string) => void;
  onSalvarEstudo: (msgId: string) => void;
  onAprendizado: (msgId: string, sim: boolean) => void;
  onAbrirPeca: (pecaId: string, versao?: number) => void;
  onAcao?: (acao: AcaoMsg, msgId: string, texto?: string) => void;
}
export type AcaoMsg = 'editar' | 'retroceder' | 'bifurcar';

/** Barra embaixo da mensagem: editar o pedido, retroceder até aqui, bifurcar e copiar. */
/** Liga/desliga gerar a imagem junto. Desligado: só estrutura, imagem sob pedido (economia de crédito). */
function ChaveImagem() {
  const [on, setOn] = useState(imagemDireto);
  return (
    <button type="button" className={`chave-imagem${on ? ' on' : ''}`} aria-pressed={on}
      title={on ? 'Imagem direto: gera a imagem junto com a estrutura (usa crédito do Magnific)' : 'Só estrutura: a imagem sai quando você pedir "gera a imagem"'}
      onClick={() => { mudarImagemDireto(!on); setOn(!on); }}>
      {on ? <ImageIcon size={14} /> : <ImageOff size={14} />} <span>{on ? 'Imagem direto' : 'Só estrutura'}</span>
    </button>
  );
}

function AcoesMsg({ m, onAcao }: { m: Mensagem; onAcao?: MsgProps['onAcao'] }) {
  const [copiado, setCopiado] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);
  if (editando !== null)
    return (
      <form className="msg-editar" onSubmit={(e) => { e.preventDefault(); if (editando.trim()) onAcao?.('editar', m.id, editando.trim()); setEditando(null); }}>
        <textarea autoFocus value={editando} onChange={(e) => setEditando(e.target.value)} rows={3} />
        <div><button type="button" className="btn" onClick={() => setEditando(null)}>Cancelar</button><button className="btn btn-forte">Enviar de novo</button></div>
      </form>
    );
  return (
    <div className="msg-acoes">
      {m.autor === 'voce' && <button title="Editar pedido" aria-label="Editar pedido" onClick={() => setEditando(m.texto)}><Pencil size={14} /></button>}
      <button title="Retroceder até aqui" aria-label="Retroceder até aqui" onClick={() => { if (confirm('Apagar as mensagens depois desta?')) onAcao?.('retroceder', m.id); }}><RotateCcw size={14} /></button>
      <button title="Bifurcar: nova conversa a partir daqui" aria-label="Bifurcar" onClick={() => onAcao?.('bifurcar', m.id)}><GitBranch size={14} /></button>
      <button title={copiado ? 'Copiado' : 'Copiar'} aria-label="Copiar" onClick={() => { void navigator.clipboard.writeText(m.texto); setCopiado(true); setTimeout(() => setCopiado(false), 1500); }}>{copiado ? <Check size={14} /> : <Copy size={14} />}</button>
    </div>
  );
}

function Passos({ passos }: { passos: { ferramenta: string; rotulo: string }[] }) {
  const [aberto, setAberto] = useState(false);
  return (
    <div className="passos">
      <button onClick={() => setAberto((v) => !v)}>
        <Check size={14} className="ok" /> {passos.length} passo{passos.length > 1 ? 's' : ''} concluído{passos.length > 1 ? 's' : ''}
        <ChevronDown size={14} className={aberto ? 'girado' : ''} />
      </button>
      {aberto && (
        <ul>
          {passos.map((x, i) => (
            <li key={i}><code>{x.ferramenta}</code> {x.rotulo}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function EstudoCard({ e, salvo, onSalvar }: { e: Estudo; salvo?: boolean; onSalvar?: () => void }) {
  return (
    <div className="estudo">
      <div className="estudo-img" style={{ background: e.imagem ? `center/cover url(${e.imagem})` : e.fundo }}>
        <div className="paleta-faixa">{e.cores.map((c) => <i key={c} style={{ background: c }} title={c} />)}</div>
      </div>
      <div className="estudo-corpo">
        <b>{e.titulo}</b>
        <small>{e.origem} · {e.data}</small>
        <div className="estudo-cols">
          <div>
            <h4 className="sim">Adotar</h4>
            {e.adotar.map((x) => <p key={x}>{x}</p>)}
          </div>
          <div>
            <h4 className="nao">Evitar</h4>
            {e.evitar.map((x) => <p key={x}>{x}</p>)}
          </div>
        </div>
        {onSalvar && (
          <button className={`btn ${salvo ? '' : 'btn-forte'}`} onClick={onSalvar} disabled={salvo}>
            {salvo ? <><Check size={14} /> No repertório</> : <><BookmarkPlus size={14} /> Guardar no repertório</>}
          </button>
        )}
      </div>
    </div>
  );
}

const RE_LINK_MD = /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/;
const RE_INLINE = /(\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*\n]+\*\*|`[^`\n]+`|https?:\/\/[^\s)]+)/g;

/** Nome curto do site para links soltos (figma.com/release-notes → figma.com). */
const dominio = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

function InlineTexto({ texto }: { texto: string }) {
  const partes = texto.split(RE_INLINE);
  return (
    <>
      {partes.map((part, idx) => {
        const md = part.match(RE_LINK_MD);
        if (md && md[0] === part) return <a key={idx} className="link-curto" href={md[2]} target="_blank" rel="noreferrer" title={md[2]}>{md[1]}</a>;
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={idx}>{part.slice(2, -2)}</strong>;
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return <code key={idx}>{part.slice(1, -1)}</code>;
        if (/^https?:\/\//.test(part)) return <a key={idx} className="link-curto" href={part} target="_blank" rel="noreferrer" title={part}>{dominio(part)}</a>;
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}

/** Rótulos curtos no começo da linha viram etiqueta ("Gatilho:", "CTA:"). */
const RE_ROTULO = /^(Gatilho|Gatilhos|CTA|Gancho|Formato|Objetivo|Tom|Legenda|Onde|Quando|Prazo|Custo|Status)\s*:\s*/i;

function Linha({ texto }: { texto: string }) {
  const r = texto.match(RE_ROTULO);
  if (!r) return <InlineTexto texto={texto} />;
  return <><span className="rotulo-fmt">{r[1]}</span><InlineTexto texto={texto.slice(r[0].length)} /></>;
}

/** Linha de fontes ("Fontes: [a](..) · [b](..)") vira um botão pequeno que abre a lista. */
function Fontes({ linhas }: { linhas: string[] }) {
  const links: { nome: string; url: string }[] = [];
  const re = new RegExp(RE_LINK_MD.source + '|(https?:\/\/[^\s)]+)', 'g');
  for (const l of linhas) for (const m of l.matchAll(re)) {
    const url = m[2] ?? m[3];
    if (url && !links.some((x) => x.url === url)) links.push({ nome: m[1] ?? dominio(url), url });
  }
  if (!links.length) return <p className="muted"><InlineTexto texto={linhas.join(' ')} /></p>;
  return (
    <details className="fontes-fmt">
      <summary>Fontes ({links.length})</summary>
      <div>{links.map((x) => <a key={x.url} href={x.url} target="_blank" rel="noreferrer" title={x.url}>{x.nome}<small>{dominio(x.url)}</small></a>)}</div>
    </details>
  );
}

type Bloco =
  | { tipo: 'h'; nivel: number; texto: string }
  | { tipo: 'p' | 'ul' | 'ol' | 'aviso' | 'citacao' | 'fontes'; linhas: string[] }
  | { tipo: 'cartao'; titulo: string; linhas: string[] }
  | { tipo: 'hr' };

function blocosDe(texto: string): Bloco[] {
  const blocos: Bloco[] = [];
  const ult = () => blocos[blocos.length - 1];
  const linhas = texto.replace(/([a-záéíóúâêôãõç][.!?])(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç])/g, '$1\n\n').split(/\r?\n/);
  for (const bruta of linhas) {
    const l = bruta.trimEnd();
    if (!l.trim()) { const u0 = ult(); if (!(u0?.tipo === 'p' && !u0.linhas.length)) blocos.push({ tipo: 'p', linhas: [] }); continue; }
    const h = l.match(/^\s*(#{1,4})\s+(.*)$/);
    if (h) { blocos.push({ tipo: 'h', nivel: h[1].length, texto: h[2].replace(/\*\*/g, '') }); continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { blocos.push({ tipo: 'hr' }); continue; }
    if (/^\s*fontes?\s*:/i.test(l)) {
      blocos.push({ tipo: 'fontes', linhas: [l] });
      // Frase que veio grudada depois do último link ("...](url)Clica em qual...") não pode sumir.
      const resto = l.replace(/^\s*fontes?\s*:/i, '').replace(new RegExp(RE_LINK_MD.source, 'g'), '').replace(/https?:\/\/[^\s)]+/g, '').replace(/[·•|,;]/g, ' ').trim();
      if (resto.length > 3) blocos.push({ tipo: 'p', linhas: [resto] });
      continue;
    }
    if (/^\s*(⚠️|⚠|❗)/.test(l)) { blocos.push({ tipo: 'aviso', linhas: [l.replace(/^\s*(⚠️|⚠|❗)\s*/, '')] }); continue; }
    if (/^\s*>\s?/.test(l)) {
      const u = ult();
      if (u?.tipo === 'citacao') u.linhas.push(l.replace(/^\s*>\s?/, ''));
      else blocos.push({ tipo: 'citacao', linhas: [l.replace(/^\s*>\s?/, '')] });
      continue;
    }
    // Item cujo título inteiro está em negrito ("**1. Título**") vira cartão; as linhas seguintes são o corpo.
    const tit = l.match(/^\s*(?:[-•*]\s+)?\*\*([^*]+)\*\*\s*:?\s*$/);
    if (tit) {
      // "**1. Título**" / "**A. "Título"**" é uma ideia (cartão); "**Mantidos**" sozinho é subtítulo.
      if (/^\s*(\d+|[A-Z])[.)]\s|^\s*["“]/.test(tit[1])) blocos.push({ tipo: 'cartao', titulo: tit[1], linhas: [] });
      else blocos.push({ tipo: 'h', nivel: 3, texto: tit[1] });
      continue;
    }
    const num = l.match(/^\s*\d+[.)]\s+(.*)$/);
    const item = l.match(/^\s*[-•*]\s+(.*)$/);
    const u = ult();
    if (num || item) {
      const tipo = num ? 'ol' : 'ul';
      const conteudo = (num ?? item)![1];
      if (u?.tipo === 'cartao' && !u.linhas.length) { u.linhas.push(l.trim()); continue; }
      if (u && u.tipo === tipo) u.linhas.push(conteudo);
      else blocos.push({ tipo, linhas: [conteudo] });
      continue;
    }
    if (u?.tipo === 'cartao') { u.linhas.push(l); continue; }
    if (u?.tipo === 'p') u.linhas.push(l);
    else blocos.push({ tipo: 'p', linhas: [l] });
  }
  return blocos.filter((b) => !('linhas' in b) || b.tipo === 'cartao' || b.linhas.length);
}

function TextoFormatado({ texto }: { texto: string }) {
  const blocos = blocosDe(texto);
  const fontes = blocos.filter((b) => b.tipo === 'fontes').flatMap((b) => ('linhas' in b ? b.linhas : []));
  return (
    <div className="bolha-fmt">
      {blocos.map((b, i) => {
        switch (b.tipo) {
          case 'h': return b.nivel <= 2 ? <h3 key={i} className="titulo-fmt">{b.texto}</h3> : <h4 key={i} className="subtitulo-fmt">{b.texto}</h4>;
          case 'hr': return <hr key={i} />;
          case 'fontes': return null;
          case 'ul': return <ul key={i}>{b.linhas.map((x, j) => <li key={j}><Linha texto={x} /></li>)}</ul>;
          case 'ol': return <ol key={i}>{b.linhas.map((x, j) => <li key={j}><Linha texto={x} /></li>)}</ol>;
          case 'aviso': return <div key={i} className="aviso-fmt">{b.linhas.map((x, j) => <span key={j}><InlineTexto texto={x} /></span>)}</div>;
          case 'citacao': return <blockquote key={i}>{b.linhas.map((x, j) => <span key={j}>{j > 0 && <br />}<InlineTexto texto={x} /></span>)}</blockquote>;
          case 'cartao': return (
            <div key={i} className="cartao-fmt">
              <b><InlineTexto texto={b.titulo} /></b>
              {b.linhas.map((x, j) => {
                const it = x.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)$/);
                return /^\s*(⚠️|⚠)/.test(x)
                  ? <span key={j} className="aviso-fmt"><InlineTexto texto={x.replace(/^\s*(⚠️|⚠)\s*/, '')} /></span>
                  : <span key={j}>{it ? '• ' : ''}<Linha texto={it ? it[1] : x} /></span>;
              })}
            </div>
          );
          default: return <p key={i}>{b.linhas.map((x, j) => <span key={j}>{j > 0 && <br />}<Linha texto={x} /></span>)}</p>;
        }
      })}
      {fontes.length > 0 && <Fontes linhas={fontes} />}
    </div>
  );
}

function Msg(p: MsgProps) {
  const { m } = p;
  if (m.autor === 'voce') {
    const estudo = m.referencia && p.estudos.find((e) => e.id === m.referencia?.estudoId);
    return (
      <div className="msg voce">
        {estudo && m.referencia && <ReferenciaCard referencia={{ estudo, destino: m.referencia.destino }} />}
        {m.anexos && m.anexos.length > 0 && (
          <div className="msg-anexos">
            {m.anexos.map((a) =>
              a.tipo === 'audio' && a.url ? (
                <audio key={a.id} controls src={a.url} />
              ) : (
                <span key={a.id} className="anexo">
                  {a.previewUrl ? <img src={a.previewUrl} alt="" /> : a.tipo === 'link' ? <Link2 size={14} /> : <FileText size={14} />}
                  <span>{a.nome}</span>
                </span>
              ),
            )}
          </div>
        )}
        <div className="bolha">{m.texto}</div>
        <div className="msg-pe"><small className="hora">{m.hora}</small><AcoesMsg m={m} onAcao={p.onAcao} /></div>
      </div>
    );
  }
  const versao = p.peca?.versoes.find((v) => v.n === m.versao);
  const usados = (m.usouEstudos ?? []).map((id) => p.estudos.find((e) => e.id === id)).filter(Boolean) as Estudo[];
  return (
    <div className="msg bot">
      <div className="msg-autor">
        {p.bot && <MausAvatar bot={p.bot.id} size={22} />}
        <b>{p.bot?.nome}</b>
        <small>{m.hora}</small>
      </div>
      <div className="msg-corpo">
        {m.aviso && <div className="aviso-motor" role="status">{m.aviso}</div>}
        {m.passos && <Passos passos={m.passos} />}
        {m.texto && <div className="bolha"><TextoFormatado texto={m.texto} /></div>}
        {m.anexos && m.anexos.length > 0 && (
          <div className="msg-entregas">
            {m.anexos.map((a) => (
              <a key={a.id} href={a.url ?? a.previewUrl} target="_blank" rel="noreferrer" title={`Abrir ${a.nome}`}>
                {a.previewUrl ? <img src={a.previewUrl} alt={a.nome} /> : <FileText size={18} />}
                <span>{a.nome}</span>
              </a>
            ))}
          </div>
        )}

        {m.estudoProposto && <EstudoCard e={m.estudoProposto} salvo={m.estudoSalvo} onSalvar={() => p.onSalvarEstudo(m.id)} />}

        {p.peca && versao && (
          <div className="revisao-card">
            <button className="revisao-thumb" onClick={() => p.onAbrirPeca(p.peca!.id, versao.n)} aria-label="Abrir a peça">
              <ThumbPeca c={versao.conteudo} marca={p.marca} />
            </button>
            <div className="revisao-info">
              <small>Peça para revisão</small>
              <b>{p.marca.nome} · {p.peca.titulo}</b>
              <span className="muted">{p.marca.nome} · V{versao.n}{versao.nota ? ` · ${versao.nota}` : ''}</span>
              <div className="revisao-pe">
                <span className={`status-pill s-${p.peca.status}`}>
                  {p.peca.status === 'aprovada' ? <Check size={13} /> : <Eye size={13} />}
                  {p.peca.status === 'aprovada' ? 'Aprovada' : p.peca.status === 'esperando' ? 'Para revisar' : 'Rascunho'}
                </span>
                <button className="link-forte" onClick={() => p.onAbrirPeca(p.peca!.id, versao.n)}>Abrir a peça <ChevronRight size={15} /></button>
              </div>
            </div>
          </div>
        )}

        {usados.length > 0 && (
          <div className="usou">
            <span>Usou do repertório:</span>
            {usados.map((e) => <i key={e.id}><span style={{ background: e.imagem ? `center/cover url(${e.imagem})` : e.fundo }} />{e.titulo}</i>)}
          </div>
        )}

        {m.aprendizadoProposto && (
          <div className="aprender">
            <Sparkles size={15} />
            <div>
              <small>Guardar como aprendizado da marca?</small>
              <b>{m.aprendizadoProposto.regra}</b>
            </div>
            {m.aprendizadoProposto.decidido ? (
              <em>{m.aprendizadoProposto.decidido === 'sim' ? 'Guardado' : 'Ignorado'}</em>
            ) : (
              <>
                <button className="btn btn-p btn-forte" onClick={() => p.onAprendizado(m.id, true)}>Guardar</button>
                <button className="btn btn-p" onClick={() => p.onAprendizado(m.id, false)}>Agora não</button>
              </>
            )}
          </div>
        )}

        {m.equipes?.map((eq) => <EquipeCard key={eq.id} eq={eq} />)}
        {m.galerias?.map((g, gi) => <GaleriaCard key={gi} g={g} />)}
        {m.formulario && <FormularioCard f={m.formulario} ativo={p.ultima} onEnviar={p.onResponder} />}
        {m.escolhaPasta && <PastaCard e={m.escolhaPasta} ativo={p.ultima} onEnviar={p.onResponder} />}
        {m.pergunta && p.ultima && (
          <div className="pergunta">
            {m.pergunta.opcoes.map((o) => <button key={o} className="chip" onClick={() => p.onResponder(o)}>{o}</button>)}
          </div>
        )}
        {m.sugestoes && p.ultima && (
          <div className="pergunta">
            {m.sugestoes.map((o) => <button key={o} className="chip chip-sug" onClick={() => p.onResponder(o)}>{o}</button>)}
          </div>
        )}
        {m.cartao?.tipo === 'conexao' && p.ultima && (
          <CartaoConexao servico={m.cartao.servico} motivo={m.cartao.motivo} app={m.cartao.app} onConectado={(resumo) => p.onResponder(resumo)} />
        )}
        <AcoesMsg m={m} onAcao={p.onAcao} />
      </div>
    </div>
  );
}

/* ---------------- Área de chat ---------------- */

interface ChatProps {
  memoria?: MemoriaRascunhos;
  ocupadoFora?: boolean;
  marca: Marca;
  bots: Bot[];
  bot: Bot;
  thread: Thread | null;
  pecas: Peca[];
  trabalhando: boolean;
  passosVivos: string[];
  streaming?: { botId: BotId; texto: string; passos: Passo[]; galerias?: Mensagem['galerias']; equipes?: Mensagem['equipes'] } | null;
  painelAberto: boolean;
  onboarding: boolean;
  onBot: (b: BotId) => void;
  referencia?: ReferenciaVisual;
  onRemoverReferencia: () => void;
  onEnviar: (texto: string, anexos: Arquivo[], estudoId?: string) => void;
  onSalvarEstudo: (msgId: string) => void;
  onAprendizado: (msgId: string, sim: boolean) => void;
  onAbrirPeca: (pecaId: string, versao?: number) => void;
  onAcaoMsg?: MsgProps['onAcao'];
  onTogglePainel: () => void;
  onNovaThread: () => void;
  onMenuMobile: () => void;
  onCentral: () => void;
  onThread: (id: string) => void;
  /** Sugestões vindas das tarefas do Kite: "Fazer o criativo X da tarefa Y?". */
  tarefas?: { texto: string; abrir: () => void }[];
  onAba: (a: 'campanha' | 'estudos' | 'marca' | 'entregas') => void;
  onPortal: () => void;
  onCronograma: () => void;
}

export function Chat(p: ChatProps) {
  const fimRef = useRef<HTMLDivElement>(null);
  const [atividade, setAtividade] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const [soltos, setSoltos] = useState<Arquivo[]>([]);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [p.thread?.mensagens.length, p.trabalhando, p.passosVivos.length, p.streaming?.texto]);

  const todosPassos = (p.thread?.mensagens ?? []).flatMap((m) => (m.passos ?? []).map((x) => ({ ...x, hora: m.hora })));

  const soltar = async (e: React.DragEvent) => {
    e.preventDefault();
    setArrastando(false);
    const lidos = await Promise.all([...e.dataTransfer.files].map(lerArquivo));
    setSoltos(lidos);
  };

  const ids = [...new Set([p.bot.id, ...((p.thread?.mensagens ?? []).map((m) => m.botId).filter(Boolean) as BotId[]), 'coordenacao' as BotId])];
  const participantes = ids.map((id) => p.bots.find((b) => b.id === id)).filter(Boolean) as Bot[];

  const rotuloComposer = (
    <span className="chip-bot">
      <MausAvatar bot={p.bot.id} size={16} /> {p.bot.nome} · {p.marca.nome}
    </span>
  );

  return (
    <main
      className="chat"
      onDragOver={(e) => { e.preventDefault(); setArrastando(true); }}
      onDragLeave={(e) => { if (e.currentTarget === e.target) setArrastando(false); }}
      onDrop={soltar}
    >
      <header className="topo topo-doug">
        <button className="icone so-mobile" onClick={p.onMenuMobile} aria-label="Menu"><Menu size={18} /></button>
        <i className="sigla grande">{p.marca.icone ? <img src={p.marca.icone} alt="" /> : p.marca.sigla}</i>
        <b className="topo-marca">{p.marca.nome}</b>
        <ChevronRight size={16} className="muted" />
        <span className="topo-pessoas some-mobile">
          <span className="ponto-on" />
          {participantes.slice(0, 4).map((b) => b.nome).join(', ')}
          {participantes.length > 4 && ` e +${participantes.length - 4}`}
        </span>
        <span className="flex1" />
        <button className="btn btn-pilula some-mobile" onClick={p.onPortal}><Globe size={16} /> Portal do cliente</button>
        <button className="btn btn-pilula some-mobile" onClick={p.onCronograma}><CalendarDays size={16} /> Cronograma</button>
        <button className={`icone redondo ${p.painelAberto ? 'on' : ''}`} onClick={p.onTogglePainel} aria-label="Mostrar tela" title="Tela ao vivo">
          <Monitor size={17} />
        </button>
        <div className="pilula-wrap">
          <button className="icone redondo borda" onClick={() => setAtividade((v) => !v)} aria-label="Mais opções"><MoreHorizontal size={18} /></button>
          {atividade && (
            <div className="menu atividade" style={{ right: 0, left: 'auto' }} onMouseLeave={() => setAtividade(false)}>
              <button className="menu-item" onClick={() => { p.onNovaThread(); setAtividade(false); }}><Plus size={15} /> <span>Nova conversa</span></button>
              <button className="menu-item" onClick={() => { p.onAba('estudos'); setAtividade(false); }}><BookOpen size={15} /> <span>Estudos e referências</span></button>
              <button className="menu-item" onClick={() => { p.onAba('marca'); setAtividade(false); }}><Palette size={15} /> <span>Brand Kit e aprendizados</span></button>
              <button className="menu-item" onClick={() => { p.onAba('entregas'); setAtividade(false); }}><Package size={15} /> <span>Entregas</span></button>
              {p.thread && <button className="menu-item" onClick={() => { p.onAba('campanha'); setAtividade(false); }}><BookOpen size={15} /> <span>Dossiê da conversa</span></button>}
              <button className="menu-item" onClick={() => { setAtividade(false); p.onCentral(); }}><PanelLeft size={15} /> <span>Central de produção</span></button>
              <div className="menu-sep" />
              <p className="menu-tit">Atividade {p.thread ? `· ${p.thread.titulo}` : ''}</p>
              {todosPassos.length === 0 && <p className="muted pad">Nada executado ainda.</p>}
              {todosPassos.slice(-12).map((x, i) => (
                <div key={i} className="ativ-item"><code>{x.ferramenta}</code><span>{x.rotulo}</span><small>{x.hora}</small></div>
              ))}
            </div>
          )}
        </div>
      </header>

      {!p.thread ? (
        <Inicio {...p} soltos={soltos} limparSoltos={() => setSoltos([])} />
      ) : (
        <>
          <div className="mensagens">
            <div className="col">
              <p className="data">{p.marca.nome} · {p.thread.titulo}</p>
              {p.thread.mensagens.map((m, i) => (
                <Msg
                  key={m.id}
                  m={m}
                  bot={p.bots.find((b) => b.id === m.botId)}
                  marca={p.marca}
                  peca={m.versao ? p.pecas.find((x) => x.id === (m.pecaId ?? p.thread!.pecaId)) : undefined}
                  estudos={p.marca.estudos}
                  ultima={i === p.thread!.mensagens.length - 1 && !p.trabalhando}
                  onResponder={(t) => p.onEnviar(t, [])}
                  onSalvarEstudo={p.onSalvarEstudo}
                  onAprendizado={p.onAprendizado}
                  onAbrirPeca={p.onAbrirPeca}
                  onAcao={p.onAcaoMsg}
                />
              ))}
              {p.ocupadoFora && <p className="data" role="status">Outra conversa está em andamento. Você pode preparar um rascunho aqui.</p>}
              {!p.ocupadoFora && (p.trabalhando || p.streaming) && (
                <div className="msg bot">
                  <div className="msg-autor">
                    <MausAvatar bot={p.streaming?.botId ?? p.bot.id} size={22} working />
                    <b>{p.bots.find((x) => x.id === (p.streaming?.botId ?? p.bot.id))?.nome ?? p.bot.nome}</b>
                    <small>{p.streaming?.texto ? 'escrevendo…' : 'trabalhando…'}</small>
                  </div>
                  <div className="msg-corpo">
                    {(p.passosVivos.length > 0 || (p.streaming?.passos.length ?? 0) > 0) && (
                      <div className="vivos">
                        {(p.passosVivos.length ? p.passosVivos : p.streaming?.passos.map((x) => x.rotulo) ?? []).map((x, i, arr) => (
                          <p key={i} className={i === arr.length - 1 ? 'agora' : ''}>
                            {i === arr.length - 1 ? <span className="pulso" /> : <Check size={13} />} {x}
                          </p>
                        ))}
                      </div>
                    )}
                    {p.streaming?.texto && <div className="bolha"><TextoFormatado texto={p.streaming.texto} /></div>}
                    {p.streaming?.equipes?.map((eq) => <EquipeCard key={eq.id} eq={eq} vivo />)}
                    {p.streaming?.galerias?.map((g, gi) => <GaleriaCard key={gi} g={g} />)}
                  </div>
                </div>
              )}
              <div ref={fimRef} style={{ height: 8 }} />
            </div>
          </div>
          <div className="composer-dock">
            <Composer
              memoria={p.memoria}
              placeholder={`Conversa interna · ${p.marca.nome}`}
              desativado={p.trabalhando}
              rotulo={rotuloComposer}
              anexosExternos={soltos}
              onLimparExternos={() => setSoltos([])}
              referencia={p.referencia}
              onEscolherReferencia={() => p.onAba('estudos')}
              onRemoverReferencia={p.onRemoverReferencia}
              onEnviar={p.onEnviar}
            />
          </div>
        </>
      )}
      {arrastando && <div className="soltar"><ImageIcon size={28} /> Solte para anexar. Imagens viram estudo de referência.</div>}
    </main>
  );
}

/* ---------------- Tela inicial (criar) ---------------- */

function Inicio(p: ChatProps & { soltos: Arquivo[]; limparSoltos: () => void }) {
  const recentes = p.marca.estudos.slice(-4).reverse();
  return (
    <div className="inicio">
      <div className="inicio-col">
        <span className="pilula pequena">
          <i className="sigla">{p.onboarding ? '+' : p.marca.icone ? <img src={p.marca.icone} alt="" /> : p.marca.sigla}</i>
          {p.onboarding ? 'Marca nova' : p.marca.nome} · <MausAvatar bot={p.bot.id} size={16} /> {p.bot.nome}
        </span>
        <h1>{p.onboarding ? 'Qual marca vamos cadastrar?' : 'O que vamos criar hoje?'}</h1>
        {p.onboarding && <p className="muted centro-txt">Mande o nome e, se tiver, solte o manual, PDF, PSD, logo ou fotos. Eu tiro a paleta e monto o Brand Kit.</p>}

        {p.ocupadoFora && <p className="muted" role="status">Outra conversa está em andamento. Você pode preparar um rascunho aqui.</p>}
        <Composer
          memoria={p.memoria}
          grande
          desativado={p.trabalhando}
          placeholder={p.onboarding ? 'Ex.: Padaria Grão Fino' : `Descreva o que você quer para ${p.marca.nome}`}
          anexosExternos={p.soltos}
          onLimparExternos={p.limparSoltos}
          referencia={p.onboarding ? undefined : p.referencia}
          onEscolherReferencia={p.onboarding ? undefined : () => p.onAba('estudos')}
          onRemoverReferencia={p.onRemoverReferencia}
          onEnviar={p.onEnviar}
        />

        {!p.onboarding && (
          <>
            <div className="bots-escolha">
              {p.bots.filter((b) => !b.desligado).map((b) => (
                <button key={b.id} className={`bot-escolha ${b.id === p.bot.id ? 'on' : ''}`} onClick={() => p.onBot(b.id)}>
                  <MausAvatar bot={b.id} size={26} />
                  <span><b>{b.nome}</b><small>{b.papel}</small></span>
                </button>
              ))}
            </div>
            <div className="atalhos">
              {(p.marca.id === 'livre'
                ? ['Conectar Magnific', 'Conectar Composio / MCPs', 'Ver status das conexões', 'Criar peça avulsa']
                : p.bot.atalhos
              ).map((a) => (
                <button
                  key={a}
                  className="chip"
                  onClick={() => p.onEnviar(p.marca.id === 'livre' ? a : `Cria ${a.charAt(0).toLowerCase() + a.slice(1)}`, [])}
                >
                  {a}
                </button>
              ))}
            </div>
            {!!p.tarefas?.length && (
              <div className="atalhos">
                {p.tarefas.map((t) => <button key={t.texto} className="chip" title="Tarefa do Kite" onClick={t.abrir}>{t.texto}</button>)}
              </div>
            )}
            <ol className="etapas">
              <li><span>1</span> Converse</li>
              <li><span>2</span> Veja na tela</li>
              <li><span>3</span> Você aprova</li>
            </ol>

            {recentes.length > 0 && (
              <section className="inicio-bloco">
                <header>
                  <h3>Repertório de {p.marca.nome}</h3>
                  <button className="link" onClick={() => p.onAba('estudos')}>Ver estudos</button>
                </header>
                <div className="repert-strip">
                  {recentes.map((e) => (
                    <div key={e.id} className="repert" style={{ background: e.imagem ? `center/cover url(${e.imagem})` : e.fundo }}>
                      <span>{e.titulo}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
