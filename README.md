# Pauta Bot V4

App de criativos, pautas e agentes de IA. Roda **no navegador, em localhost** (http://127.0.0.1:5178).

## Precisa ter
- [Node.js](https://nodejs.org) versão LTS (20 ou mais nova)
- [Git](https://git-scm.com) (ou baixar o ZIP: botão verde **Code → Download ZIP**)

## Abrir no Mac
```bash
git clone https://github.com/VinniciusXavier/pauta-bot-v4.git
cd pauta-bot-v4
npm install
npm start
```
O navegador abre em **http://127.0.0.1:5178**. Para parar: `Ctrl + C` no Terminal.

Atalho: depois de baixar, dê duplo clique em **`Abrir no Mac.command`**.
Se o Mac bloquear: botão direito → **Abrir**. Ou rode uma vez no Terminal, dentro da pasta:
```bash
chmod +x "Abrir no Mac.command" && xattr -c "Abrir no Mac.command"
```

## Abrir no Windows
Duplo clique em **`Abrir no Windows.bat`**, ou:
```bash
npm install
npm start
```

## Contas de IA
O app usa o Claude, Codex ou Gemini **instalados e logados no computador**, ou chaves de API cadastradas na tela de Contas.

## Limites
Os motores *Craft (PhotoCraft, FigCraft etc.) são `.exe` do Windows e não vêm no repositório. Sem eles, os recursos que dependem deles ficam indisponíveis.
