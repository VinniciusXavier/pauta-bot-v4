import { Check, Copy, ExternalLink, Globe, Menu, MessageSquareText } from 'lucide-react';
import { useState } from 'react';
import type { Estado, Marca, Peca } from '../types';
import { ThumbPeca } from './Chat';
import { retornoDaVersao, visivelNaPrevia } from '../lib/revisaoPeca';

interface Props {
  estado: Estado;
  marca: Marca;
  /** Modo cliente: aberto pelo link (sem menus do time). */
  publico?: boolean;
  onAprovar: (peca: Peca) => void;
  onAjuste: (peca: Peca, texto: string) => void;
  onMenuMobile?: () => void;
}

/**
 * Portal do cliente: o cliente vê só o que a equipe já aprovou e responde por link, sem conta.
 * Aprovar ou pedir ajuste volta para a conversa da peça.
 */
export function Portal({ estado, marca, publico, onAprovar, onAjuste, onMenuMobile }: Props) {
  const [ajuste, setAjuste] = useState<{ id: string; versao: number; texto: string } | null>(null);
  const [copiado, setCopiado] = useState(false);
  const retornos = estado.portal ?? [];
  const pecas = estado.pecas.filter((p) => visivelNaPrevia(p, marca.id, retornos));
  const esperando = pecas.filter((p) => p.status === 'aprovada' && retornoDaVersao(p, retornos)?.tipo !== 'aprovou');
  const link = `${location.origin}${location.pathname}#portal/${marca.id}`;

  return (
    <main className={`vista portal ${publico ? 'portal-publico' : ''}`}>
      {!publico && (
        <header className="topo topo-doug">
          {onMenuMobile && <button className="icone so-mobile" onClick={onMenuMobile} aria-label="Menu"><Menu size={18} /></button>}
          <Globe size={18} />
          <b className="topo-marca">Portal do cliente</b>
          <span className="muted some-mobile">Prévia local para revisão. Não compartilhe este endereço com clientes.</span>
          <span className="flex1" />
          <button className="btn" onClick={async () => { await navigator.clipboard.writeText(link); setCopiado(true); setTimeout(() => setCopiado(false), 1800); }}>
            {copiado ? <Check size={15} /> : <Copy size={15} />} {copiado ? 'Link copiado' : 'Copiar link local'}
          </button>
          <a className="btn btn-forte" href={link} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Ver como cliente</a>
        </header>
      )}

      <div className="portal-corpo">
        <div className="portal-cab">
          <i className="sigla enorme">{marca.icone ? <img src={marca.icone} alt="" /> : marca.sigla}</i>
          <div>
            <small>Prévia local · nada enviado</small>
            <h1>{marca.nome}</h1>
            <p className="muted">{esperando.length > 0 ? `${esperando.length} peça${esperando.length > 1 ? 's' : ''} esperando você` : 'Nada esperando por agora.'}</p>
          </div>
        </div>

        {pecas.length === 0 && (
          <div className="portal-vazio">
            <b>Nenhuma peça liberada ainda.</b>
            <p className="muted">Quando a equipe aprovar uma peça no chat, ela aparece aqui para o cliente.</p>
          </div>
        )}

        <div className="portal-grade">
          {pecas.map((p) => {
            const v = p.versoes.find((x) => x.n === p.ativa) ?? p.versoes[p.versoes.length - 1];
            const r = retornoDaVersao(p, retornos);
            const estado = r?.tipo === 'aprovou' ? 'aprovado' : r?.tipo === 'ajuste' && p.status !== 'aprovada' ? 'ajustando' : 'esperando';
            return (
              <article key={p.id} className="portal-peca">
                <div className="portal-thumb"><ThumbPeca c={v.conteudo} marca={marca} /></div>
                <div className="portal-info">
                  <span className={`status-pill s-${estado}`}>
                    {estado === 'aprovado' ? 'Aprovado por você' : estado === 'ajustando' ? 'Ajuste em andamento' : 'Esperando você'}
                  </span>
                  <b>{p.titulo}</b>
                  <small className="muted">V{v.n} · {p.destino}</small>
                  {r?.tipo === 'ajuste' && r.texto && <p className="portal-pedido"><MessageSquareText size={13} /> {r.texto}</p>}
                  {estado === 'esperando' && (
                    ajuste?.id === p.id && ajuste.versao === v.n ? (
                      <form className="portal-ajuste" onSubmit={(e) => { e.preventDefault(); if (ajuste.texto.trim()) { onAjuste(p, ajuste.texto.trim()); setAjuste(null); } }}>
                        <textarea autoFocus rows={3} placeholder="O que mudar? Ex.: legenda um pouco maior" value={ajuste.texto} onChange={(e) => setAjuste({ id: p.id, versao: v.n, texto: e.target.value })} />
                        <div className="portal-acoes">
                          <button type="button" className="btn" onClick={() => setAjuste(null)}>Cancelar</button>
                          <button type="submit" className="btn btn-forte">Enviar pedido</button>
                        </div>
                      </form>
                    ) : (
                      <div className="portal-acoes">
                        <button className="btn" onClick={() => setAjuste({ id: p.id, versao: v.n, texto: '' })}>Pedir ajuste</button>
                        <button className="btn btn-forte" onClick={() => onAprovar(p)}><Check size={15} /> Aprovar</button>
                      </div>
                    )
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {publico && <p className="portal-rodape muted">Feito com Pauta Bot</p>}
      </div>
    </main>
  );
}
