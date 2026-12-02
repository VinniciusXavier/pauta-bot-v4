// Repetidor stdio -> HTTP da ponte MCP do Pauta Bot.
// O Claude CLI inicia este script como servidor MCP "stdio"; cada mensagem JSON-RPC recebida
// é repassada por POST para /api/mcp-agente/<token>. Usar stdio evita o cabeçalho
// Mcp-Protocol-Version no servidor HTTP, que faz o Node 26 corromper a resposta.
// Sem dependências: roda com o Node do sistema ou com o Electron (ELECTRON_RUN_AS_NODE=1).
import readline from 'node:readline';
import http from 'node:http';

// POST sem prazo: o fetch do Node desiste em 5 min sem resposta, e a equipe de agentes pode levar mais.
function postar(destino, corpo) {
  return new Promise((ok, falha) => {
    const u = new URL(destino);
    const r = http.request({ hostname: u.hostname, port: u.port, path: u.pathname + u.search, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(corpo) } }, (res) => {
      let texto = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { texto += c; });
      res.on('end', () => ok({ status: res.statusCode ?? 0, ok: (res.statusCode ?? 0) >= 200 && (res.statusCode ?? 0) < 300, texto }));
    });
    r.on('error', falha);
    r.end(corpo);
  });
}

const url = process.argv[2];
if (!url) {
  process.stderr.write('uso: mcp-ponte.mjs <url-da-ponte>\n');
  process.exit(1);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

async function repassar(linha) {
  let id = null;
  try {
    id = JSON.parse(linha)?.id ?? null;
  } catch {
    return;
  }
  try {
    const r = await postar(url, linha);
    if (r.status === 202) return; // notificação: sem resposta
    const texto = r.texto;
    if (r.ok) {
      process.stdout.write(texto.trim() + '\n');
      return;
    }
    if (id !== null) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32000, message: `Ponte respondeu ${r.status}: ${texto.slice(0, 200)}` } }) + '\n');
    }
  } catch (e) {
    if (id !== null) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32000, message: `Ponte indisponível: ${e?.message ?? e}` } }) + '\n');
    }
  }
}

rl.on('line', (linha) => {
  if (linha.trim()) repassar(linha);
});
rl.on('close', () => process.exit(0));
