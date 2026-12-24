import { useEffect, useRef, useState } from 'react';
import type { ConteudoPost, Marca } from '../types';
import { CAMPOS, exportarPng, lerImagemPiloto, medidorBrowser, prepararPiloto, renderPiloto, type Campo, type FormatoPiloto, type ProjetoPiloto } from '../lib/piloto-criativo';
import './piloto-criativo.css';

const ordem = ['feed', 'story'] as const;
const leg = { feed: 'Feed 4:5', story: 'Story 9:16' };
function baixar(blob: Blob, nome: string) {
  const link = document.createElement('a'), url = URL.createObjectURL(blob);
  link.href = url; link.download = nome; document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
type Saida = { preview: Record<FormatoPiloto, string>; zip: Blob; n: number; ficha: object };

export function PilotoCriativo({ post, marca, peca, versao }: { post: ConteudoPost; marca: Marca; peca: string; versao: number }) {
  const [aberto, abrir] = useState(false);
  const [p, setP] = useState(() => prepararPiloto(post, marca, peca, versao));
  const [lista, setLista] = useState('');
  const [saida, setSaida] = useState<Saida | null>(null);
  const [erro, setErro] = useState(''), [ocupado, setOcupado] = useState(false);
  const [mudou, setMudou] = useState(false);
  const ativo = useRef(true);
  useEffect(() => { ativo.current = true; return () => { ativo.current = false; }; }, []);
  useEffect(() => () => { if (saida) Object.values(saida.preview).forEach(url => URL.revokeObjectURL(url)); }, [saida]);
  const alterar = (op: (antes: ProjetoPiloto) => ProjetoPiloto) => { setP(op); setMudou(true); setErro(''); };
  const falha = (e: unknown) => setErro(e instanceof Error ? e.message : 'Não foi possível preparar os arquivos.');
  async function anexar(k: 'logo' | 'foto', f?: File) {
    if (!f) return;
    setOcupado(true); setErro('');
    try { const data = await lerImagemPiloto(f); if (ativo.current) alterar(x => ({ ...x, [k]: data })); }
    catch (e) { if (ativo.current) falha(e); }
    finally { if (ativo.current) setOcupado(false); }
  }
  async function montar() {
    setOcupado(true); setErro('');
    const proj = { ...p, obrigatorios: lista.split(/\r?\n/).map(x => x.trim()).filter(Boolean) };
    const urls: string[] = [];
    try {
      await document.fonts.ready;
      const medir = medidorBrowser(), fonte = { feed: renderPiloto(proj, 'feed', medir), story: renderPiloto(proj, 'story', medir) };
      const { default: JSZip } = await import('jszip'); const zip = new JSZip();
      const previews: Record<FormatoPiloto, string> = { feed: '', story: '' };
      for (const f of ordem) {
        const png = await exportarPng(fonte[f], f);
        zip.file(f + '.svg', fonte[f]); zip.file(f + '.png', await png.arrayBuffer());
        previews[f] = URL.createObjectURL(png); urls.push(previews[f]);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      if (!ativo.current) { urls.forEach(u => URL.revokeObjectURL(u)); return; }
      const n = (saida?.n ?? 0) + 1;
      const { foto, logo, ...resto } = proj;
      setSaida({ preview: previews, zip: blob, n, ficha: { ...resto, revisao: n, usaFoto: !!foto, usaLogo: !!logo } });
      setMudou(false);
    } catch (e) { urls.forEach(u => URL.revokeObjectURL(u)); if (ativo.current) falha(e); }
    finally { if (ativo.current) setOcupado(false); }
  }
  return <section className="card piloto-local" aria-label="Piloto de criativos">
    <p className="rot">Piloto local · sem créditos</p>
    <h3>Feed e story editáveis</h3>
    <p className="muted">Nova composição editorial a partir da copy desta versão. Não reproduz o layout anterior, não altera a peça e não usa PhotoCraft.</p>
    <button className="btn" aria-expanded={aberto} onClick={() => abrir(!aberto)}>{aberto ? 'Recolher piloto' : 'Abrir piloto local'}</button>
    {aberto && <>
      <fieldset disabled={ocupado} className="piloto-campos">
        <label>Briefing original <textarea rows={3} maxLength={20000} value={p.original} onChange={e => alterar(x => ({ ...x, original: e.target.value }))} /></label>
        <label>Trechos obrigatórios (um por linha) <textarea rows={2} value={lista} onChange={e => { setLista(e.target.value); setMudou(true); setErro(''); }} /></label>
        <p className="muted">Cole os trechos que não podem mudar, incluindo preços, horários e condições. A conferência é literal, não interpreta todo o briefing.</p>
        {(Object.keys(CAMPOS) as Campo[]).map(k => <label key={k}>{CAMPOS[k]} <textarea rows={k === 'informacao' ? 2 : 1} value={p.textos[k]} maxLength={2200} onChange={e => alterar(x => ({ ...x, textos: { ...x.textos, [k]: e.target.value } }))} /></label>)}
        {(['foto', 'logo'] as const).map(k => <label key={k}>{k === 'foto' ? 'Foto original' : 'Logo original'} {(k === 'foto' ? p.exigeFoto : p.exigeLogo) ? '(obrigatória)' : '(opcional)'} {p[k] && '· anexado'}
          <input type="file" accept="image/png,image/jpeg" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; void anexar(k, f); }} /></label>)}
        <button className="btn btn-forte" onClick={() => void montar()}>{ocupado ? 'Preparando…' : saida ? 'Conferir nova revisão' : 'Conferir nos dois formatos'}</button>
      </fieldset>
      {erro && <p role="alert">{erro}</p>}
      {saida && !mudou && !ocupado && <>
        <div className="piloto-provas">{ordem.map(f => <figure key={f}><img src={saida.preview[f]} alt={'Prova: ' + leg[f]} /><figcaption>{leg[f]}</figcaption></figure>)}</div>
        <p className="muted">Revise as duas provas. O SVG mantém texto, foto, logo e fundo em camadas e inclui os arquivos de imagem inteiros, inclusive fora do recorte. Para compartilhar só o que aparece, use o PNG. A fonte tipográfica pode ser substituída se não estiver instalada no computador de destino.</p>
        <button className="btn btn-forte" onClick={() => baixar(saida.zip, 'pauta-piloto-v' + versao + '-r' + saida.n + '.zip')}>Baixar SVG + PNG (2 formatos)</button>
        <button className="btn" onClick={() => baixar(new Blob([JSON.stringify(saida.ficha, null, 2)], { type: 'application/json' }), 'pauta-briefing-interno-r' + saida.n + '.json')}>Baixar ficha interna com briefing</button>
      </>}
      {saida && mudou && <small>Há mudanças não conferidas; confira novamente antes de baixar.</small>}
    </>}
  </section>;
}
