// Processo principal do app Desktop do Pauta Bot (Electron).
// Sobe o servidor próprio (dist-servidor/servidor.mjs) dentro do app e abre a interface numa janela.
const { app, BrowserWindow, shell, dialog, Menu } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const pkg = require('../package.json');
const EDICAO = pkg.pautaBotEdicao === 'limpo' ? 'limpo' : 'v4';
// Porta fixa por edição: o que o app guarda no navegador interno (preferências da tela) depende dela.
const PORTA_PREFERIDA = EDICAO === 'limpo' ? 5289 : 5288;
const PASTA_APP = app.getAppPath();
// Lido pelos plugins do servidor (ex.: documentos sem a marca V4 na edição limpa). Precisa vir antes do import.
process.env.PAUTA_BOT_EDICAO = EDICAO;

// No Mac, app aberto pelo Finder não herda o PATH do terminal: sem isso não acha claude, codex, gemini, node.
if (process.platform === 'darwin') {
  const home = require('node:os').homedir();
  const extras = [path.join(home, '.local', 'bin'), path.join(home, '.cargo', 'bin'), path.join(home, '.npm-global', 'bin'), '/opt/homebrew/bin', '/usr/local/bin'];
  const atual = (process.env.PATH || '').split(':').filter(Boolean);
  process.env.PATH = [...extras.filter((d) => !atual.includes(d)), ...atual].join(':');
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let janela = null;
let servidor = null;

async function subirServidor() {
  const mod = await import(pathToFileURL(path.join(PASTA_APP, 'dist-servidor', 'servidor.mjs')).href);
  try {
    return await mod.iniciarServidor({ pastaApp: PASTA_APP, porta: PORTA_PREFERIDA });
  } catch (e) {
    if (e && e.code === 'EADDRINUSE') return mod.iniciarServidor({ pastaApp: PASTA_APP, porta: 0 });
    throw e;
  }
}

function ehLocal(url) {
  try {
    const u = new URL(url);
    return (u.hostname === '127.0.0.1' || u.hostname === 'localhost') && servidor && Number(u.port) === servidor.porta;
  } catch {
    return false;
  }
}

async function criarJanela() {
  janela = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: '#0f0f0f',
    title: EDICAO === 'limpo' ? 'Pauta Bot' : 'Pauta Bot V4',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true },
  });

  // Links de fora (login do Magnific, Composio, sites) abrem no navegador do sistema.
  // Rotas do próprio app que abrem aba nova (ex.: /api/magnific/entrar) também, pois o login
  // volta para este servidor local pelo callback.
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  janela.webContents.on('will-navigate', (ev, url) => {
    if (!ehLocal(url)) {
      ev.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  await janela.loadURL(servidor.url);
}

app.on('second-instance', () => {
  if (janela) {
    if (janela.isMinimized()) janela.restore();
    janela.focus();
  }
});

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  try {
    servidor = await subirServidor();
  } catch (e) {
    dialog.showErrorBox('Pauta Bot não conseguiu iniciar', String((e && e.message) || e));
    app.quit();
    return;
  }
  await criarJanela();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) criarJanela();
  });
});

app.on('window-all-closed', async () => {
  try { if (servidor) await servidor.fechar(); } catch { /* ok */ }
  app.quit();
});
