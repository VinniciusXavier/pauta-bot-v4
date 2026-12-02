# Launcher · Bot Design

**Atalho:** `C:\Users\vinni\Desktop\Bot Design.lnk` (ícone da direção A · Módulo).

## Como funciona
Clique duplo no atalho → roda `branding/launcher/abrir-bot-design.vbs` (sem janela preta):
1. Se `http://127.0.0.1:5178` já responde (servidor aberto por você ou por outro chat), só abre o navegador.
2. Se não, roda `npm run dev` numa janela minimizada "Bot Design (servidor)", espera até 60 s e abre o navegador.

Para desligar o servidor: feche a janela minimizada "Bot Design (servidor)".

## Arquivos
- `branding/launcher/abrir-bot-design.vbs` — script
- `branding/launcher/bot-design.ico` — ícone (16 a 256 px), gerado de `logo/a-modulo/png/app-icon-1024.png`

## Remover
1. Apague `Bot Design.lnk` da Área de Trabalho.
2. Apague a pasta `branding/launcher/`.

Nada foi instalado nem registrado no Windows.
