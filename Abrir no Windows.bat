@echo off
rem Abre o Pauta Bot V4 no navegador (http://127.0.0.1:5178). Duplo clique.
cd /d "%~dp0"
where node >nul 2>nul || (echo Falta o Node.js. Instale em https://nodejs.org ^(LTS^). & pause & exit /b 1)
if not exist node_modules (
  echo Primeira vez: instalando dependencias...
  set ELECTRON_SKIP_BINARY_DOWNLOAD=1
  call npm install || (pause & exit /b 1)
)
echo Pauta Bot V4 em http://127.0.0.1:5178 - feche esta janela para parar.
call npm start
