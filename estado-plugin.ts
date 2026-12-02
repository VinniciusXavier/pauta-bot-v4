/**
 * Persistência real do estado do PautaBot no disco (~/.pauta-bot/estado.json),
 * evitando perda de conversas, peças e aprendizados quando o localStorage (5 MB) enche.
 * - GET  /api/estado → { estado }
 * - POST /api/estado { estado } → { ok: true }
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PASTA_DADOS } from './runtime-config';
import type { Plugin } from 'vite';

const DIR = PASTA_DADOS;
const ARQ = path.join(DIR, 'estado.json');
const LIMITE = 50 * 1024 * 1024;

function json(res: any, code: number, body: unknown) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function corpo(req: any): Promise<string> {
  return new Promise((ok, falha) => {
    const partes: Buffer[] = [];
    let total = 0;
    req.on('data', (c: Buffer) => {
      total += c.length;
      if (total > LIMITE) {
        falha(new Error('Estado maior que 50 MB'));
        req.destroy();
        return;
      }
      partes.push(c);
    });
    req.on('end', () => ok(Buffer.concat(partes).toString('utf8')));
    req.on('error', falha);
  });
}

export function estadoLocal(): Plugin {
  return {
    name: 'pauta-estado-local',
    configureServer(server) {
      server.middlewares.use('/api/estado', async (req, res, next) => {
        if (req.method === 'GET') {
          try {
            if (!fs.existsSync(ARQ)) return json(res, 200, { estado: null });
            return json(res, 200, { estado: JSON.parse(fs.readFileSync(ARQ, 'utf8')) });
          } catch {
            return json(res, 200, { estado: null });
          }
        }
        if (req.method === 'POST') {
          try {
            const bruto = await corpo(req);
            const parsed = JSON.parse(bruto || '{}');
            const estado = parsed.estado ?? parsed;
            if (!estado || typeof estado !== 'object') return json(res, 400, { erro: 'Estado inválido' });
            fs.mkdirSync(DIR, { recursive: true });
            const tmp = `${ARQ}.tmp`;
            fs.writeFileSync(tmp, JSON.stringify(estado));
            fs.renameSync(tmp, ARQ);
            return json(res, 200, { ok: true });
          } catch (e) {
            return json(res, 500, { erro: e instanceof Error ? e.message : 'Falha ao salvar estado' });
          }
        }
        return next();
      });
    },
  };
}
