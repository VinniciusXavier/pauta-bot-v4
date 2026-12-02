import { CalendarDays, ChevronLeft, ChevronRight, LayoutGrid, Menu, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BotId, ColunaCrono, Estado, ItemCrono, Marca } from '../types';
import { MausAvatar } from './MausAvatar';

const COLUNAS: [ColunaCrono, string][] = [['fazer', 'A fazer'], ['fazendo', 'Fazendo'], ['feito', 'Feito']];
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const hojeISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const somarDias = (iso: string, n: number) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return hojeISO(d); };
const diaCurto = (iso: string) => { const d = new Date(iso + 'T12:00:00'); return `${DIAS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`; };

/** Cartões do cronograma: os que você criou + as peças do chat (rascunho → fazendo, em revisão → fazendo, aprovada → feito). */
export function itensDoCronograma(estado: Estado, marcaId: string | 'todas'): ItemCrono[] {
  const manuais = (estado.cronograma ?? []).filter((i) => marcaId === 'todas' || i.marcaId === marcaId);
  const ligadas = new Set(manuais.map((i) => i.pecaId).filter(Boolean));
  const dasPecas: ItemCrono[] = estado.pecas
    .filter((p) => (marcaId === 'todas' || p.marcaId === marcaId) && !ligadas.has(p.id))
    .map((p) => {
      const t = estado.threads.find((x) => x.id === p.threadId);
      return {
        id: `peca-${p.id}`, marcaId: p.marcaId, titulo: p.titulo, bot: p.botId, pecaId: p.id,
        coluna: p.status === 'aprovada' ? 'feito' : 'fazendo',
        data: hojeISO(new Date(t?.atualizado ?? Date.now())),
      };
    });
  return [...manuais, ...dasPecas];
}

/** Tarefa vinda do organizador (eKyte): entra no "A fazer" até virar conversa. */
export interface TarefaExterna { id: string; titulo: string; marcaId: string; bot: BotId; prazo?: string; abrir: () => void }

/** Converte prazo do organizador (ISO ou dd/mm/aaaa) para AAAA-MM-DD. */
function prazoISO(p?: string) {
  if (!p) return hojeISO();
  const iso = p.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return iso[0];
  const br = p.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  return br ? `${br[3]}-${br[2]}-${br[1]}` : hojeISO();
}

interface Props {
  estado: Estado;
  externas?: TarefaExterna[];
  marca: Marca;
  onSalvar: (itens: ItemCrono[]) => void;
  onAbrirPeca: (id: string) => void;
  onMenuMobile: () => void;
}

export function Cronograma({ estado, marca, externas = [], onSalvar, onAbrirPeca, onMenuMobile }: Props) {
  const [modo, setModo] = useState<'quadro' | 'semana'>('quadro');
  const [escopo, setEscopo] = useState<'marca' | 'todas'>(marca.id === 'livre' ? 'todas' : 'marca');
  const [inicio, setInicio] = useState(() => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return hojeISO(d); });
  const [novo, setNovo] = useState<{ titulo: string; bot: BotId; data: string } | null>(null);
  const [arrastando, setArrastando] = useState<string | null>(null);

  const doEkyte = useMemo(() => {
    const movidos = new Set((estado.cronograma ?? []).map((i) => i.id));
    return externas
      .filter((t) => escopo === 'todas' || t.marcaId === marca.id)
      .map((t): ItemCrono => ({ id: `ek-${t.id}`, marcaId: t.marcaId, titulo: t.titulo, bot: t.bot, coluna: 'fazer', data: prazoISO(t.prazo), origem: 'eKyte' }))
      .filter((i) => !movidos.has(`c-${i.id}`));
  }, [externas, escopo, marca.id, estado.cronograma]);
  const itens = useMemo(() => [...itensDoCronograma(estado, escopo === 'marca' ? marca.id : 'todas'), ...doEkyte], [estado, marca.id, escopo, doEkyte]);
  const nomeMarca = (id: string) => estado.marcas.find((m) => m.id === id)?.nome ?? '';
  const manuais = estado.cronograma ?? [];

  /** Mover um cartão vindo de peça cria a cópia manual (a peça continua igual). */
  const mover = (id: string, mudar: Partial<ItemCrono>) => {
    const it = itens.find((i) => i.id === id);
    if (!it) return;
    const existe = manuais.some((i) => i.id === id);
    onSalvar(existe ? manuais.map((i) => (i.id === id ? { ...i, ...mudar } : i)) : [...manuais, { ...it, id: `c-${it.pecaId ?? id}`, ...mudar }]);
  };
  const remover = (id: string) => onSalvar(manuais.filter((i) => i.id !== id));
  const adicionar = () => {
    if (!novo?.titulo.trim()) return setNovo(null);
    onSalvar([...manuais, { id: `c-${Date.now().toString(36)}`, marcaId: marca.id, titulo: novo.titulo.trim(), bot: novo.bot, coluna: 'fazer', data: novo.data }]);
    setNovo(null);
  };

  const cartao = (i: ItemCrono) => (
    <div
      key={i.id}
      className={`crono-card ${arrastando === i.id ? 'arrastando' : ''}`}
      draggable
      onDragStart={(e) => { setArrastando(i.id); e.dataTransfer.setData('text/plain', i.id); }}
      onDragEnd={() => setArrastando(null)}
      onClick={() => (i.pecaId ? onAbrirPeca(i.pecaId) : externas.find((t) => `ek-${t.id}` === i.id || `c-ek-${t.id}` === i.id)?.abrir())}
    >
      <div className="crono-card-topo">
        <MausAvatar bot={i.bot} size={20} />
        <b>{i.titulo}</b>
        {manuais.some((x) => x.id === i.id) && !i.pecaId && (
          <button className="icone mini" onClick={(e) => { e.stopPropagation(); remover(i.id); }} aria-label="Remover cartão"><Trash2 size={13} /></button>
        )}
      </div>
      <small>{escopo === 'todas' ? `${nomeMarca(i.marcaId)} · ` : ''}{diaCurto(i.data)}{i.pecaId ? ' · peça' : ''}{i.origem ? ` · ${i.origem}` : ''}</small>
    </div>
  );

  const semana = Array.from({ length: 7 }, (_, k) => somarDias(inicio, k));
  const hoje = hojeISO();

  return (
    <main className="vista crono">
      <header className="topo topo-doug">
        <button className="icone so-mobile" onClick={onMenuMobile} aria-label="Menu"><Menu size={18} /></button>
        <CalendarDays size={18} />
        <b className="topo-marca">Cronograma</b>
        <span className="muted some-mobile">{escopo === 'marca' ? marca.nome : 'Todos os clientes'} · {itens.length} tarefa{itens.length === 1 ? '' : 's'}</span>
        <span className="flex1" />
        <div className="segmento">
          <button className={escopo === 'marca' ? 'on' : ''} onClick={() => setEscopo('marca')}>Este cliente</button>
          <button className={escopo === 'todas' ? 'on' : ''} onClick={() => setEscopo('todas')}>Todos</button>
        </div>
        <div className="segmento">
          <button className={modo === 'quadro' ? 'on' : ''} onClick={() => setModo('quadro')}><LayoutGrid size={14} /> Quadro</button>
          <button className={modo === 'semana' ? 'on' : ''} onClick={() => setModo('semana')}><CalendarDays size={14} /> Semana</button>
        </div>
        <button className="btn btn-forte" onClick={() => setNovo({ titulo: '', bot: 'design', data: hoje })}><Plus size={15} /> Tarefa</button>
      </header>

      {novo && (
        <form className="crono-novo" onSubmit={(e) => { e.preventDefault(); adicionar(); }}>
          <input autoFocus placeholder={`Nova tarefa para ${marca.nome}`} value={novo.titulo} onChange={(e) => setNovo({ ...novo, titulo: e.target.value })} />
          <select value={novo.bot} onChange={(e) => setNovo({ ...novo, bot: e.target.value as BotId })}>
            {estado.bots.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}
          </select>
          <input type="date" value={novo.data} onChange={(e) => setNovo({ ...novo, data: e.target.value })} />
          <button className="btn btn-forte" type="submit">Adicionar</button>
          <button className="btn" type="button" onClick={() => setNovo(null)}>Cancelar</button>
        </form>
      )}

      {modo === 'quadro' ? (
        <div className="crono-quadro">
          {COLUNAS.map(([col, nome]) => {
            const lista = itens.filter((i) => i.coluna === col).sort((a, b) => a.data.localeCompare(b.data));
            return (
              <section
                key={col}
                className={`crono-col c-${col}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); mover(e.dataTransfer.getData('text/plain'), { coluna: col }); }}
              >
                <header><span className="crono-ponto" /> {nome} <em>{lista.length}</em></header>
                {lista.map(cartao)}
                {lista.length === 0 && <p className="crono-vazio">Arraste um cartão para cá</p>}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="crono-semana-wrap">
          <div className="crono-nav">
            <button className="icone" onClick={() => setInicio(somarDias(inicio, -7))} aria-label="Semana anterior"><ChevronLeft size={18} /></button>
            <b>{diaCurto(semana[0])} — {diaCurto(semana[6])}</b>
            <button className="icone" onClick={() => setInicio(somarDias(inicio, 7))} aria-label="Próxima semana"><ChevronRight size={18} /></button>
          </div>
          <div className="crono-semana">
            {semana.map((d) => (
              <section
                key={d}
                className={`crono-dia ${d === hoje ? 'hoje' : ''}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); mover(e.dataTransfer.getData('text/plain'), { data: d }); }}
              >
                <header>{diaCurto(d)}</header>
                {itens.filter((i) => i.data === d).map(cartao)}
              </section>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
