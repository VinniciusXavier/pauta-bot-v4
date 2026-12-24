/** Compositor tipográfico local. Não executa prompts, não inventa copy, nem imita a arte final. */
import type { ConteudoPost, Marca } from '../types';

export type FormatoPiloto = 'feed' | 'story';
export const CAMPOS = { titulo: 'Título', apoio: 'Apoio', informacao: 'Informações e oferta', cta: 'Chamada para ação', condicao: 'Condições' } as const;
export type Campo = keyof typeof CAMPOS;
export type ProjetoPiloto = {
  esquema: 'pauta.piloto/1'; peca: string; versaoOrigem: number;
  original: string; obrigatorios: string[]; textos: Record<Campo, string>;
  cores: { fundo: string; tinta: string; acento: string };
  fontes: { titulo: string; corpo: string };
  foto: string; logo: string; exigeFoto: boolean; exigeLogo: boolean;
};

export function prepararPiloto(post: ConteudoPost, marca: Marca, peca: string, versao: number): ProjetoPiloto {
  const oferta = post.oferta;
  const informacao = [post.selo, oferta && [oferta.prefixo, oferta.destaque, oferta.tag, oferta.valor, oferta.sufixo].filter(Boolean).join(' '),
    ...post.itens ?? [], ...post.modulos?.itens.map(i => [i.rotulo, i.destaque, i.detalhe].filter(Boolean).join(' ')) ?? []].filter(Boolean).join('\n');
  return {
    esquema: 'pauta.piloto/1', peca, versaoOrigem: versao, original: '', obrigatorios: [],
    textos: { titulo: post.titulo, apoio: post.sub, informacao, cta: post.cta, condicao: [oferta?.nota, post.legal].filter(Boolean).join('\n') },
    cores: { fundo: post.fundo, tinta: post.tinta, acento: post.acento },
    fontes: { titulo: post.fontes?.titulo || marca.fonteTitulo || 'sans-serif', corpo: post.fontes?.corpo || marca.fonteCorpo || 'sans-serif' },
    foto: '', logo: '', exigeFoto: /url\(/i.test(post.foto || ''), exigeLogo: !post.semLogo && !!(marca.logo?.fundoClaro || marca.logo?.fundoEscuro),
  };
}
export const TAMANHO = { feed: [1080, 1350], story: [1080, 1920] } as const;
const normal = (s: string) => s.normalize('NFC').trim().replace(/\s+/gu, ' ');
const xml = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]!));
const imagemLocal = /^data:image\/(?:png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/)[A-Za-z0-9+/=]*$/;
const corHex = /^#[a-fA-F0-9]{6}$/;
const L = (hex: string) => {
  const c = [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5)].map(x => parseInt(x, 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
  return c[0] * .2126 + c[1] * .7152 + c[2] * .0722;
};
const contraste = (a: string, b: string) => (Math.max(L(a), L(b)) + .05) / (Math.min(L(a), L(b)) + .05);
export function conferirBriefing(p: ProjetoPiloto) {
  if (!p.original.trim() || p.original.length > 20000) throw Error('Cole o briefing original (até 20 mil caracteres).');
  if (!p.textos.titulo.trim() || !p.textos.cta.trim()) throw Error('Informe o título e a chamada para ação.');
  if (!p.obrigatorios.length || p.obrigatorios.length > 32 || p.obrigatorios.some(v => !v.trim() || v.length > 400)) throw Error('Liste de 1 a 32 trechos obrigatórios do briefing, um por linha.');
  if (Object.values(p.textos).some(t => t.length > 2200 || /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(t))) throw Error('Confira o tamanho e os caracteres dos campos de texto.');
  for (const trecho of p.obrigatorios) {
    const n = normal(trecho);
    if (!normal(p.original).includes(n)) throw Error('Trecho ausente do briefing original: ' + trecho);
    if (!Object.values(p.textos).some(t => normal(t).includes(n))) throw Error('Falta na arte um trecho obrigatório: ' + trecho);
  }
  if (!Object.values(p.cores).every(x => corHex.test(x))) throw Error('Este piloto exige uma paleta de três cores HEX de seis dígitos.');
  if (contraste(p.cores.tinta, p.cores.fundo) < 4.5) throw Error('Texto e fundo da peça não têm contraste suficiente (mínimo 4,5:1). Ajuste no editor antes de exportar.');
  if (p.exigeFoto && !p.foto) throw Error('Esta peça usa uma foto. Anexe o arquivo original, sem substituir a foto pela prévia achatada.');
  if (p.exigeLogo && !p.logo) throw Error('A marca tem logo. Anexe o PNG ou JPEG original.');
  for (const a of [p.foto, p.logo]) if (a && (a.length > 8 * 1024 * 1024 + 24 || !imagemLocal.test(a))) throw Error('Use apenas imagens PNG ou JPEG locais (até 6 MiB cada).');
}
export async function lerImagemPiloto(f: File) {
  if (f.size > 6 * 1024 * 1024) throw Error('Use um PNG ou JPEG de até 6 MiB.');
  const data = await new Promise<string>((ok, fail) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => fail(Error('Não foi possível ler a imagem.')); r.readAsDataURL(f); });
  if (!imagemLocal.test(data)) throw Error('Arquivo não é PNG ou JPEG válido.');
  const i = new Image(); i.src = data; await i.decode().catch(() => { throw Error('A imagem não pôde ser aberta.'); });
  if (!i.naturalWidth || i.naturalWidth * i.naturalHeight > 40000000) throw Error('A imagem deve ter até 40 megapixels.');
  return data;
}
export type Medir = (s: string, px: number, peso: number, familia: string) => number;
export const familiaSVG = (nome: string) => {
  const s = nome.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 80);
  return s && !['serif', 'sans-serif', 'monospace'].includes(s) ? '"' + s + '", sans-serif' : s || 'sans-serif';
};
/** Mesmas fontes locais do preview. Validação recusa corte/truncamento silencioso. */
export function medidorBrowser(): Medir {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) throw Error('O navegador não conseguiu medir a tipografia.');
  return (s, px, peso, familia) => { ctx.font = peso + ' ' + px + 'px ' + familia; return ctx.measureText(s).width; };
}
function bloco(id: string, nome: string, filhos: string) {
  return '<g id="' + id + '" inkscape:groupmode="layer" inkscape:label="' + xml(nome) + '">' + filhos + '</g>';
}
function comporTexto(p: ProjetoPiloto, k: Campo, medir: Medir, [x, y, w, h, max, min, peso]: number[], cor: string) {
  const s = p.textos[k].trim();
  if (!s) return bloco(k, CAMPOS[k], '');
  const familia = familiaSVG(k === 'titulo' ? p.fontes.titulo : p.fontes.corpo);
  for (let tam = max; tam >= min; tam -= 2) {
    let cabe = true; const linhas: string[] = [];
    for (const par of s.split(/\r?\n/)) {
      let linha = '';
      for (const palavra of par.trim().split(/\s+/)) {
        if (medir(palavra, tam, peso, familia) > w) { cabe = false; break; }
        if (linha && medir(linha + ' ' + palavra, tam, peso, familia) > w) { linhas.push(linha); linha = palavra; }
        else linha = linha ? linha + ' ' + palavra : palavra;
      }
      linhas.push(linha); if (!cabe) break;
    }
    const passo = Math.ceil(tam * 1.16);
    if (!cabe || linhas.length * passo > h) continue;
    // Um objeto de texto por parágrafo composto; tspans continuam editáveis em editor vetorial.
    return bloco(k, CAMPOS[k], '<text fill="' + cor + '" font-family="' + xml(familia) + '" font-size="' + tam + '" font-weight="' + peso + '" xml:space="preserve">' +
      linhas.map((l, i) => '<tspan x="' + x + '" y="' + (y + tam + i * passo) + '">' + xml(l) + '</tspan>').join('') + '</text>');
  }
  throw Error(CAMPOS[k] + ' não cabe nesta composição. Reduza o texto não obrigatório ou use outra direção. Nada foi cortado.');
}
export function renderPiloto(p: ProjetoPiloto, formato: FormatoPiloto, medir: Medir): string {
  conferirBriefing(p);
  const [w, h] = TAMANHO[formato], story = formato === 'story';
  const { tinta, fundo, acento } = p.cores;
  const img = (data: string, x: number, y: number, width: number, height: number, modo: string) => !data ? '' :
    '<image xlink:href="' + data + '" x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" preserveAspectRatio="' + modo + '"/>';
  // Layouts editoriais independentes. Story protege 250px do topo e 330px da base.
  const x = 80, util = 920, topo = story ? 258 : 68;
  const tituloY = topo + (p.logo ? 100 : 0);
  const fotoY = story ? 674 : 442, fotoH = story ? 390 : 280;
  const apoioY = p.foto ? fotoY + fotoH + 24 : (story ? 750 : 530);
  const infoY = story ? 1238 : 900, ctaY = story ? 1436 : 1125, condY = story ? 1520 : 1208;
  const tituloH = (p.foto ? fotoY : apoioY) - tituloY - 24;
  const mod = [
    bloco('fundo', 'Fundo', '<rect width="1080" height="' + h + '" fill="' + fundo + '"/>'),
    bloco('foto', 'Foto original', img(p.foto, x, fotoY, util, fotoH, 'xMidYMid slice')),
    bloco('logo', 'Logo original', img(p.logo, x, topo, 240, 72, 'xMinYMid meet')),
    comporTexto(p, 'titulo', medir, [x, tituloY, util, tituloH, p.foto ? 116 : 146, 50, 700], tinta),
    comporTexto(p, 'apoio', medir, [x, apoioY, util, infoY - apoioY - 22, 52, 33, 400], tinta),
    comporTexto(p, 'informacao', medir, [x + 26, infoY, util - 26, ctaY - infoY - 26, 45, 32, 650], tinta),
    bloco('marca-info', 'Acento das informações', p.textos.informacao ? '<rect x="' + x + '" y="' + (infoY + 7) + '" width="8" height="42" fill="' + acento + '"/>' : ''),
    comporTexto(p, 'cta', medir, [x, ctaY, util, condY - ctaY - 10, 52, 34, 700], contraste(acento, fundo) >= 4.5 ? acento : tinta),
    comporTexto(p, 'condicao', medir, [x, condY, util, (story ? 1590 : 1298) - condY, 32, 28, 400], tinta),
  ];
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + mod.join('\n') + '</svg>';
}
export async function exportarPng(svg: string, formato: FormatoPiloto) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image(); img.src = url; await img.decode();
    const canvas = document.createElement('canvas'); [canvas.width, canvas.height] = TAMANHO[formato];
    const ctx = canvas.getContext('2d'); if (!ctx) throw Error('Canvas indisponível.');
    ctx.drawImage(img, 0, 0);
    return await new Promise<Blob>((ok, fail) => canvas.toBlob(b => b ? ok(b) : fail(Error('Falha ao exportar PNG.')), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}
