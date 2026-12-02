#!/bin/bash
# Abre o Pauta Bot V4 no navegador (http://127.0.0.1:5178). Duplo clique no Finder.
cd "$(dirname "$0")" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

if ! command -v node >/dev/null 2>&1; then
  echo "Falta o Node.js. Instale em https://nodejs.org (versão LTS) e abra de novo."
  read -r -p "Enter para fechar"
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Primeira vez: instalando dependências (alguns minutos)..."
  ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm install || { read -r -p "Falhou. Enter para fechar"; exit 1; }
fi

echo "Pauta Bot V4 em http://127.0.0.1:5178 — feche esta janela para parar."
npm start
