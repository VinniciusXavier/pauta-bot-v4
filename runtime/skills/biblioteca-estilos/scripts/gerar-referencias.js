// Regenera references/segmentos.md a partir do catálogo.
// Uso: node gerar-referencias.js [caminho/para/criativos-ia]
const fs = require('fs');
const path = require('path');

const app = process.argv[2] || 'C:/Users/vinni/creative-studio-hub/criativos-ia';
const cat = JSON.parse(fs.readFileSync(path.join(app, 'referencias/catalogo.json'), 'utf8'));
const segs = JSON.parse(fs.readFileSync(path.join(app, 'segmentos.json'), 'utf8'));
const nome = Object.fromEntries(segs.map(s => [s.id, s.nome]));
nome['social-media-geral'] = 'Social media geral (estilos e tendências)';

const conta = arr => Object.entries(arr.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
const porSeg = {};
cat.forEach(r => (porSeg[r.segmento] = porSeg[r.segmento] || []).push(r));

let md = '# Referências por segmento\n\n';
md += `Gerado de \`criativos-ia/referencias/catalogo.json\` (${cat.length} refs). `;
md += 'Cada linha: id · arquétipo · formato · layout · paleta. Miniatura em `referencias/miniaturas/<id>.jpg`. 🔥 = viral.\n\n';
for (const seg of Object.keys(porSeg).sort()) {
  const rs = porSeg[seg];
  md += `## ${nome[seg] || seg} (\`${seg}\`) · ${rs.length} refs\n\n`;
  md += `Arquétipos: ${conta(rs.map(r => r.arquetipo)).map(([a, n]) => `${a} ×${n}`).join(', ')}  \n`;
  md += `Estilos mais comuns: ${conta(rs.flatMap(r => r.estilos)).slice(0, 6).map(e => e[0]).join(', ')}\n\n`;
  for (const r of rs) {
    const fogo = r.viral.viral ? ` · 🔥 ${r.viral.metrica}` : '';
    md += `- \`${r.id}\` · ${r.arquetipo} · ${r.formato}${fogo} — ${r.layout} Paleta: ${r.paleta.slice(0, 4).join(' ')}\n`;
  }
  md += '\n';
}
fs.writeFileSync(path.join(__dirname, '..', 'references', 'segmentos.md'), md);
console.log('segmentos.md:', Object.keys(porSeg).length, 'segmentos,', cat.length, 'refs');
