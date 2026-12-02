import { BarChart3, Brain, CalendarDays, Globe, Home, Inbox, Plug, Settings } from 'lucide-react';
import { useState } from 'react';
import type { Estado } from '../types';
import { PROVEDORES, situacao, useContasIA } from './ContasIA';
import type { Vista } from './Sidebar';

interface Props {
  estado: Estado;
  vista: Vista;
  esperando: number;
  nomeUsuario: string;
  onVista: (v: Vista) => void;
  onConfig: () => void;
}

/** Barra de ícones à direita (estilo Doug): atalhos das áreas do app + uso das IAs. */
export function Rail(p: Props) {
  const [uso, setUso] = useState(false);
  const contas = useContasIA();
  const item = (v: Vista, Ic: typeof Home, rotulo: string, badge?: number) => (
    <button className={`rail-bt ${p.vista === v ? 'on' : ''}`} onClick={() => p.onVista(v)} aria-label={rotulo} title={rotulo}>
      <Ic size={19} />
      {!!badge && <em className="rail-badge">{badge > 99 ? '99+' : badge}</em>}
    </button>
  );
  return (
    <nav className="rail" aria-label="Áreas">
      <div className="rail-grupo">
        {item('chat', Home, 'Conversas')}
        {item('inbox', Inbox, 'Caixa de entrada', p.esperando)}
        {item('cronograma', CalendarDays, 'Cronograma')}
        {item('portal', Globe, 'Portal do cliente')}
        {item('equipe', Brain, 'Time e aprendizados')}
        {item('conexoes', Plug, 'Conexões')}
      </div>
      <span className="flex1" />
      <div className="rail-grupo">
        <div className="rail-uso">
          <button className={`rail-bt ${uso ? 'on' : ''}`} onClick={() => { if (!uso) contas.carregar(); setUso((v) => !v); }} aria-label="Uso das IAs" title="Uso das IAs">
            <BarChart3 size={19} />
          </button>
          {uso && (
            <div className="menu uso-ias" onMouseLeave={() => setUso(false)}>
              <p className="uso-tit"><BarChart3 size={15} /> Uso das IAs</p>
              {(contas.dados?.contas ?? []).sort((a, b) => a.ordem - b.ordem).map((c) => {
                const st = situacao(c);
                return (
                  <div key={c.id} className="uso-linha">
                    <b><img className="uso-logo" src={PROVEDORES[c.provedor].logo} alt="" />{c.apelido}</b>
                    <small>{PROVEDORES[c.provedor].nome} · {c.modelo ?? 'modelo padrão'}</small>
                    <span className={`uso-status ${st.cls}`}>{st.txt}</span>
                  </div>
                );
              })}
              {contas.erro && <p className="muted uso-nota">{contas.erro}</p>}
              <button className="btn btn-p uso-gerir" onClick={() => { setUso(false); p.onConfig(); }}>Gerenciar contas</button>
            </div>
          )}
        </div>
        <button className="rail-bt" onClick={p.onConfig} aria-label="Configurações" title="Configurações"><Settings size={19} /></button>
        <span className="rail-av" title={p.nomeUsuario || 'Você'}>{(p.nomeUsuario || 'V').slice(0, 1).toUpperCase()}<i className="ponto-on" /></span>
      </div>
    </nav>
  );
}
