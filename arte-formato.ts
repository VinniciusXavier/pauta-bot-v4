import fs from 'node:fs';

/** Descarta arquivos apenas renomeados como PSD; a estrutura de camadas exige inspeção no editor. */
export function temCabecalhoPSD(arquivo: string): boolean {
  const header = Buffer.alloc(26);
  try {
    const info = fs.lstatSync(arquivo);
    if (!info.isFile() || info.size <= header.length) return false;
    const fd = fs.openSync(arquivo, 'r');
    try {
      return fs.readSync(fd, header, 0, header.length, 0) === header.length
        && header.toString('ascii', 0, 4) === '8BPS' && header.readUInt16BE(4) === 1
        && header.readUInt16BE(12) > 0 && header.readUInt32BE(14) > 0 && header.readUInt32BE(18) > 0;
    } finally { fs.closeSync(fd); }
  } catch { return false; }
}

import { promisify } from 'node:util';
import { inflate } from 'node:zlib';
import { createHash } from 'node:crypto';

const inflar = promisify(inflate);
const CRC = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let b=0; b<8; b++) i = i & 1 ? 0xedb88320 ^ (i >>> 1) : i >>> 1;
  return i >>> 0;
});
function crcPNG(buf: Buffer) {
  let crc = 0xffffffff;
  for (const b of buf) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Confere estrutura, integridade dos blocos e linhas da imagem (inclusive Adam7); não é crítica visual. */
export async function lerPreviaPNG(arquivo: string) {
  const negar = (): never => { throw new Error('PNG inválido, incompleto ou acima do limite local de prévia.'); };
  const info = await fs.promises.lstat(arquivo).catch(()=>undefined);
  if (!info?.isFile() || info.size < 57 || info.size > 32*1024*1024) return negar();
  const bytes = await fs.promises.readFile(arquivo);
  if (!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return negar();
  let largura=0, altura=0, bits=0, interlace=0, palette=false, cor=-1, terminou=false, fechouIdat=false;
  const partes:Buffer[]=[];
  for (let p=8; p<bytes.length;) {
    if (p+12>bytes.length) return negar();
    const n=bytes.readUInt32BE(p), tipo=bytes.toString('ascii',p+4,p+8), fim=p+8+n;
    if (fim+4>bytes.length || crcPNG(bytes.subarray(p+4,fim))!==bytes.readUInt32BE(fim)) return negar();
    const d=bytes.subarray(p+8,fim);
    if (p===8 && tipo!=='IHDR') return negar();
    if (partes.length && tipo!=='IDAT') fechouIdat=true;
    if (tipo==='IHDR') {
      if (p!==8 || n!==13) return negar();
      largura=d.readUInt32BE(0); altura=d.readUInt32BE(4); const prof=d[8]; cor=d[9]; interlace=d[12];
      const formatos:Record<number,[number,number[]]>={0:[1,[1,2,4,8,16]],2:[3,[8,16]],3:[1,[1,2,4,8]],4:[2,[8,16]],6:[4,[8,16]]};
      if (!formatos[cor]?.[1].includes(prof) || !largura || !altura || largura>16384 || altura>16384 || d[10] || d[11] || interlace>1) return negar();
      bits=prof*formatos[cor][0];
    } else if (tipo==='PLTE') {
      if (!n || n%3 || n>768 || partes.length || palette || cor===0 || cor===4 || (cor===3 && n/3>2**bits)) return negar();
      palette=true;
    } else if (tipo==='IDAT') {
      if (fechouIdat || (cor===3 && !palette)) return negar();
      partes.push(d);
    } else if (tipo==='IEND') {
      if (n || !partes.length || fim+4!==bytes.length) return negar();
      terminou=true;
    } else if (!(bytes[p+4]&32)) return negar();
    p=fim+4;
  }
  if (!terminou) return negar();
  const passes = interlace ? [[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]] : [[0,0,1,1]];
  const linhas = passes.map(([x,y,dx,dy])=>[Math.ceil(Math.max(0,largura-x)/dx),Math.ceil(Math.max(0,altura-y)/dy)])
    .filter(([w,h])=>w&&h).map(([w,h])=>[1+Math.ceil(w*bits/8),h]);
  const limite=linhas.reduce((sum,[stride,h])=>sum+stride*h,0);
  if (limite>96*1024*1024) return negar();
  const raw=await inflar(Buffer.concat(partes),{maxOutputLength:limite}).catch(()=>undefined);
  if (!raw || raw.length!==limite) return negar();
  let p=0; for (const [stride,h] of linhas) for (let y=0;y<h;y++,p+=stride) if (raw[p]>4) return negar();
  return { bytes, largura, altura, sha256:createHash('sha256').update(bytes).digest('hex') };
}
