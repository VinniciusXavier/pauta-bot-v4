# Pauta Bot V4

App desktop (Electron + React + Vite) de criativos, pautas e agentes de IA.

## Baixar para Mac

1. Aba **Actions** → **Build Mac** → última execução verde → baixe **Pauta-Bot-V4-mac** (ou pegue o `.dmg` em **Releases**).
2. Abra o `.dmg`:
   - Mac com chip Apple (M1/M2/M3/M4): `Pauta-Bot-V4-<versão>-arm64.dmg`
   - Mac Intel: `Pauta-Bot-V4-<versão>-x64.dmg`
3. Arraste o app para **Aplicativos**.
4. **Primeira vez:** o app não é assinado pela Apple. Botão direito no app → **Abrir** → **Abrir**.
   Se aparecer "está danificado", rode no Terminal:
   ```bash
   xattr -cr "/Applications/Pauta Bot V4.app"
   ```

### O que muda no Mac
- Os motores *Craft (PhotoCraft, FigCraft etc.) são `.exe` do Windows e **não vão** no pacote do Mac. Recursos que dependem deles ficam indisponíveis até haver versão Mac (`~/.cargo/bin/<nome>-cli`).
- Claude, Codex e Gemini precisam estar instalados no Mac (o app procura em `~/.local/bin`, `/opt/homebrew/bin` e `/usr/local/bin`).

## Gerar uma nova versão para Mac
- Manual: **Actions → Build Mac → Run workflow**.
- Release: `git tag v0.1.1 && git push --tags` (gera o `.dmg` e publica em Releases).

## Rodar em desenvolvimento
```bash
npm ci
npm run dev        # interface em http://127.0.0.1:5178
npm run desktop    # app Electron local
```

## Windows
```bash
npm run dist:v4     # instalador "Pauta Bot V4"
npm run dist:limpo  # edição sem clientes
```
