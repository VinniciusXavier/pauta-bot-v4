import { estadosEquipe } from '../lib/central';
/**
 * Campos interativos que o agente põe no meio da conversa:
 * - Formulário: perguntas em sequência, você vai clicando e ele segue.
 * - Galeria: as imagens/slides entregues, com visualização grande.
 * - Salvar em: pastas sugeridas + campo para colar outra.
 */
import { AlertTriangle, Check, ChevronLeft, ChevronRight, Folder, FolderOpen, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Equipe, EscolhaPasta, Formulario, Galeria, MembroEquipe } from '../types';
import { tocar } from '../lib/sons';

const abrirPasta = (caminho: string) =>
  fetch('/api/abrir-pasta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ caminho }) }).catch(() => null);

/* ---------------- Formulário ---------------- */

export function FormularioCard({ f, ativo, onEnviar }: { f: Formulario; ativo: boolean; onEnviar: (texto: string) => void }) {
  const [passo, setPasso] = useState(0);
  const [respostas, setRespostas] = useState<string[]>(() => f.perguntas.map(() => ''));
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [livre, setLivre] = useState('');
  const [enviado, setEnviado] = useState(false);
  const total = f.perguntas.length;
  const q = f.perguntas[Math.min(passo, total - 1)];
  const tipo = q.tipo ?? (q.opcoes.length >= 2 ? 'unica' : 'texto');

  const responder = (valor: string) => {
    const v = valor.trim();
    if (!v) return;
    const novas = respostas.map((r, i) => (i === passo ? v : r));
    setRespostas(novas);
    setMarcadas([]);
    setLivre('');
    tocar('clique');
    if (passo + 1 < total) { setPasso(passo + 1); return; }
    setEnviado(true);
    onEnviar(total === 1 ? v : f.perguntas.map((x, i) => `${x.pergunta} → ${novas[i]}`).join('\n'));
  };

  if (enviado || !ativo) {
    const feitas = respostas.filter(Boolean).length;
    return (
      <div className="form-chat feito">
        <small>{enviado || feitas ? 'Respondido' : 'Formulário'}{f.titulo ? ` · ${f.titulo}` : ''}</small>
        {feitas > 0 && <ul>{f.perguntas.map((x, i) => respostas[i] && <li key={i}><span>{x.pergunta}</span><b>{respostas[i]}</b></li>)}</ul>}
      </div>
    );
  }

  return (
    <div className="form-chat" role="group" aria-label={f.titulo ?? 'Perguntas'}>
      <div className="form-topo">
        {f.titulo && <small>{f.titulo}</small>}
        {total > 1 && (
          <span className="form-passos" aria-label={`Pergunta ${passo + 1} de ${total}`}>
            {f.perguntas.map((_, i) => <i key={i} className={i < passo ? 'ok' : i === passo ? 'atual' : ''} />)}
            <em>{passo + 1}/{total}</em>
          </span>
        )}
      </div>
      <b className="form-pergunta">{q.pergunta}</b>
      {tipo !== 'texto' && (
        <div className="form-opcoes">
          {q.opcoes.map((o) => {
            const on = marcadas.includes(o);
            return (
              <button
                key={o}
                className={`chip ${on ? 'chip-on' : ''}`}
                aria-pressed={tipo === 'multipla' ? on : undefined}
                onClick={() => (tipo === 'multipla' ? setMarcadas((m) => (on ? m.filter((x) => x !== o) : [...m, o])) : responder(o))}
              >
                {tipo === 'multipla' && <span className="caixa">{on && <Check size={11} />}</span>}
                {o}
              </button>
            );
          })}
        </div>
      )}
      {(tipo === 'texto' || q.outro) && (
        <form className="form-livre" onSubmit={(e) => { e.preventDefault(); responder(livre); }}>
          <input value={livre} onChange={(e) => setLivre(e.target.value)} placeholder={tipo === 'texto' ? 'Escreva aqui' : 'Outro…'} autoFocus={tipo === 'texto'} />
          <button className="btn btn-p" type="submit" disabled={!livre.trim()}>OK</button>
        </form>
      )}
      <div className="form-pe">
        {passo > 0 && <button className="link-forte" onClick={() => setPasso(passo - 1)}><ChevronLeft size={14} /> Voltar</button>}
        <span className="flex1" />
        {tipo === 'multipla' && <button className="btn btn-p btn-forte" disabled={!marcadas.length} onClick={() => responder(marcadas.join(', '))}>Confirmar</button>}
        {tipo !== 'multipla' && total > 1 && <button className="link-forte" onClick={() => responder('Você decide')}>Você decide</button>}
      </div>
    </div>
  );
}

/* ---------------- Galeria ---------------- */

export function GaleriaCard({ g }: { g: Galeria }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const n = g.imagens.length;

  useEffect(() => {
    if (aberta === null) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberta(null);
      if (e.key === 'ArrowRight') setAberta((i) => (i === null ? i : (i + 1) % n));
      if (e.key === 'ArrowLeft') setAberta((i) => (i === null ? i : (i - 1 + n) % n));
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aberta, n]);

  return (
    <div className="galeria-chat">
      <div className="galeria-topo">
        <b>{g.titulo ?? `${n} ${n === 1 ? 'imagem' : 'imagens'}`}</b>
        {g.pasta && <button className="link-forte" onClick={() => abrirPasta(g.pasta!)} title={g.pasta}><FolderOpen size={14} /> Abrir pasta</button>}
      </div>
      <div className={`galeria-grade ${n <= 2 ? 'poucas' : ''}`}>
        {g.imagens.map((im, i) => (
          <button key={im.url} onClick={() => setAberta(i)} aria-label={`Ver ${im.nome} em tamanho grande`} style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
            <img src={im.url} alt={im.nome} loading="lazy" />
            {n > 1 && <span>{i + 1}</span>}
          </button>
        ))}
      </div>
      {aberta !== null && createPortal(
        <div className="galeria-lupa" role="dialog" aria-label="Imagem em tamanho grande" onClick={() => setAberta(null)}>
          <img src={g.imagens[aberta].url} alt={g.imagens[aberta].nome} onClick={(e) => e.stopPropagation()} />
          <button className="lupa-fechar" onClick={() => setAberta(null)} aria-label="Fechar"><X size={18} /></button>
          {n > 1 && (
            <>
              <button className="lupa-ant" onClick={(e) => { e.stopPropagation(); setAberta((aberta - 1 + n) % n); }} aria-label="Anterior"><ChevronLeft size={22} /></button>
              <button className="lupa-prox" onClick={(e) => { e.stopPropagation(); setAberta((aberta + 1) % n); }} aria-label="Próxima"><ChevronRight size={22} /></button>
              <small>{aberta + 1} / {n} · {g.imagens[aberta].nome}</small>
            </>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}

/* ---------------- Salvar em ---------------- */

const nomeCurto = (c: string) => {
  const partes = c.replace(/[\\/]+$/, '').split(/[\\/]/);
  return partes.slice(-2).join(' / ');
};

export function PastaCard({ e, ativo, onEnviar }: { e: EscolhaPasta; ativo: boolean; onEnviar: (texto: string) => void }) {
  const [outra, setOutra] = useState('');
  const [escolhida, setEscolhida] = useState<string | null>(e.escolhida ?? null);
  const [aviso, setAviso] = useState<string | null>(null);

  const escolher = async (c: string) => {
    const v = c.trim().replace(/^"|"$/g, '');
    if (!v) return;
    const r = await fetch(`/api/pasta-existe?caminho=${encodeURIComponent(v)}`).then((x) => x.json()).catch(() => ({ existe: true }));
    if (!r.existe && !aviso) { setAviso('Essa pasta ainda não existe. Clique de novo para criar nela.'); return; }
    tocar('clique');
    setEscolhida(v);
    onEnviar(`Salvar em: ${v}`);
  };

  if (escolhida || !ativo) {
    return (
      <div className="pasta-chat feito">
        <Folder size={15} />
        <span>{escolhida ? <>Salvar em <b title={escolhida}>{nomeCurto(escolhida)}</b></> : e.motivo ?? 'Onde salvar'}</span>
      </div>
    );
  }

  return (
    <div className="pasta-chat">
      <small>Onde eu salvo{e.motivo ? ` ${e.motivo}` : ''}?</small>
      <div className="pasta-lista">
        {e.sugestoes.map((c, i) => (
          <button key={c} onClick={() => escolher(c)} title={c}>
            <Folder size={16} />
            <span><b>{nomeCurto(c)}</b><small>{c}</small></span>
            {i === 0 && <em>sugerida</em>}
          </button>
        ))}
      </div>
      <form className="form-livre" onSubmit={(ev) => { ev.preventDefault(); void escolher(outra); }}>
        <input value={outra} onChange={(ev) => { setOutra(ev.target.value); setAviso(null); }} placeholder="Ou cole outro caminho de pasta" />
        <button className="btn btn-p" type="submit" disabled={!outra.trim()}>Usar</button>
      </form>
      {aviso && <small className="pasta-aviso" role="status">{aviso}</small>}
    </div>
  );
}

/* ---------------- Equipe ---------------- */

const tempo = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}min${s % 60 ? ` ${String(s % 60).padStart(2, '0')}s` : ''}`;
};

/** Agentes especialistas trabalhando em paralelo; o coordenador revisa e entrega. */
export function EquipeCard({ eq, vivo = false }: { eq: Equipe; vivo?: boolean }) {
  const [agora, setAgora] = useState(Date.now());
  const ativos = eq.membros.filter((m) => m.estado === 'trabalhando').length;
  useEffect(() => {
    if (!vivo || !ativos) return;
    const t = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [vivo, ativos]);
  const recebidos = eq.membros.filter((m) => ['revisao', 'pronto'].includes(m.estado)).length;
  const total = eq.membros.length;

  const estado = (m: MembroEquipe) => {
    // Mensagem salva com alguém "trabalhando" = a conversa foi interrompida no meio.
    if (!vivo && (m.estado === 'trabalhando' || m.estado === 'fila')) return 'parou';
    return m.estado;
  };
  const legenda: Record<string, string> = { ...estadosEquipe, parou: 'Interrompido' };

  return (
    <div className="equipe-chat" role="group" aria-label="Equipe de agentes">
      <div className="equipe-topo">
        <Users size={15} />
        <b>{eq.objetivo ?? `Equipe de ${total}`}</b>
        <span className="equipe-conta">{recebidos}/{total} retornos</span>
      </div>
      <div className="equipe-barra" aria-hidden><i style={{ width: `${(recebidos / Math.max(1, total)) * 100}%` }} /></div>
      <ul>
        {eq.membros.map((m) => {
          const e = estado(m);
          const dur = m.inicio ? (m.fim || (vivo ? agora : m.inicio)) - m.inicio : 0;
          return (
            <li key={m.id} className={`membro m-${e}`}>
              <span className="membro-ponto" aria-hidden>{e === 'pronto' ? <Check size={11} /> : ['falhou', 'bloqueado', 'cancelado'].includes(e) ? <AlertTriangle size={11} /> : null}</span>
              <div className="membro-txt">
                <div><em>{m.especialista}</em><b>{m.titulo}</b></div>
                <small>
                  {legenda[e]}
                  {m.passo && e !== 'pronto' ? ` · ${m.passo}` : ''}
                  {m.passos ? ` · ${m.passos} passos` : ''}
                  {dur > 0 ? ` · ${tempo(dur)}` : ''}
                  {m.motor ? ` · ${m.motor}` : ''}
                </small>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
