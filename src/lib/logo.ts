/**
 * Logos da marca: salva o arquivo real (public/logos e assets do modelo criativos-<slug>) e
 * descobre sozinho se é a versão para fundo escuro (logo claro) ou para fundo claro (logo escuro).
 */
import type { Marca } from '../types';

/** Luminância média dos pixels visíveis do logo (0 escuro → 1 claro). */
function luzDoLogo(file: File): Promise<number> {
  return new Promise((ok) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 200 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k));
      c.height = Math.max(1, Math.round(img.height * k));
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let soma = 0;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 128) continue;
        soma += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
        n++;
      }
      URL.revokeObjectURL(url);
      ok(n ? soma / n : 0.5);
    };
    img.onerror = () => ok(0.5);
    img.src = url;
  });
}

export async function salvarLogo(file: File, marca: Marca, papel?: 'escuro' | 'claro'): Promise<{ url?: string; papel: 'escuro' | 'claro'; modelo?: string; erro?: string }> {
  // Logo claro (texto branco/amarelo) vai em fundo escuro; logo escuro vai em fundo claro.
  const p = papel ?? ((await luzDoLogo(file)) > 0.45 ? 'escuro' : 'claro');
  const ext = (file.name.split('.').pop() || 'png').toLowerCase();
  try {
    const r = await fetch(`/api/logo?marca=${encodeURIComponent(marca.id)}&nome=${encodeURIComponent(marca.nome)}&papel=${p}&ext=${ext}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: file,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.url) return { papel: p, erro: j.erro ?? `servidor respondeu ${r.status}` };
    return { url: j.url, papel: p, modelo: j.modelo };
  } catch {
    return { papel: p, erro: 'o servidor local não está rodando' };
  }
}

export const comLogo = (m: Marca, papel: 'escuro' | 'claro', url: string): Marca => ({
  ...m,
  logo: { ...m.logo, [papel === 'escuro' ? 'fundoEscuro' : 'fundoClaro']: url },
});

export async function finalizarModelo(marca: Marca, regras: string[]): Promise<{ skill?: string; erro?: string }> {
  const estudos = marca.estudos.filter((e) => e.analise).map((e) => e.analise);
  if (!estudos.length) return { erro: 'ainda não há estudo de peça real desta marca. Mande o PSD/TIF/imagem primeiro' };
  try {
    const r = await fetch('/api/modelo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        marca: { id: marca.id, nome: marca.nome, segmento: marca.segmento, publico: marca.publico, tom: marca.tom, logo: marca.logo },
        estudos,
        regras,
        tipo: 'cliente',
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.skill) return { erro: j.erro ?? `servidor respondeu ${r.status}` };
    return { skill: j.skill };
  } catch {
    return { erro: 'o servidor local não está rodando' };
  }
}
