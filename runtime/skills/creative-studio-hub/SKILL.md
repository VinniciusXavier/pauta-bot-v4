---
name: creative-studio-hub
description: "REFERÊNCIA de infraestrutura (não é skill de criação): onde ficam e como operar os apps Craft locais (FigCraft, VectorCraft, PhotoCraft, FilmCraft, EffectCraft, PdfCraft, DeckCraft, VoiceStudio, CapCut Mate, ArtCraft) em creative-studio-hub. Consulte só para caminho, binário, formato ou protocolo de comando. Para CRIAR: vídeo/motion → motion; criativo → criativos (execução no modo photocraft do mesmo criativos); vetor → vectorcraft-ilustracao."
---

# Creative Studio Hub (Estúdio Criativo Local)

Todos os repositórios, binários Rust (`*-cli.exe`) e ambientes Python (`.venv`) estão instalados em `C:\Users\vinni\creative-studio-hub\` e registrados como servidores MCP tanto no Claude Code/Desktop quanto dentro do servidor `antigravity` (`antigravity_creative_studio`).

## 1. Ferramentas Instaladas

| Estúdio | Equivalente | Binário / Comando MCP | Formatos |
|---|---|---|---|
| **FigCraft** | Figma (Desktop) | `figcraft-cli mcp` | `.figcraft`, `.fig`, `.json`, `.svg`, `.png`, `.pdf` |
| **VectorCraft** | Adobe Illustrator | `vectorcraft-cli mcp --headless` | `.vectorcraft`, `.svg`, `.ai`, `.pdf`, `.png` |
| **PhotoCraft** | Adobe Photoshop | `photocraft-cli mcp` | `.photocraft`, `.psd`, `.png`, `.jpg`, `.webp` |
| **FilmCraft** | Adobe Premiere Pro | `filmcraft-cli mcp` | `.filmcraft`, `.mp4`, `.mov`, `.wav`, `.fcpxml`, `.edl` |
| **EffectCraft** | Adobe After Effects | `effectcraft-cli mcp` | `.effectcraft`, `.mp4`, `.mov`, `.gif`, `.json` (Lottie) |
| **PdfCraft** | Adobe Acrobat Pro | `pdfcraft-cli mcp` | `.pdf`, `.png`, `.txt`, `.html` |
| **DeckCraft** | PowerPoint / Keynote | `deckcraft-cli mcp` | `.deckcraft`, `.pptx`, `.pdf`, `.png`, `.html` |
| **VoiceStudio** | ElevenLabs (Local) | `C:\Users\vinni\creative-studio-hub\tools\VoiceStudio\.venv\Scripts\python.exe -m backend.mcp_server` | `.wav`, `.mp3` (TTS, clonagem XTTS/Chatterbox, Whisper) |
| **CapCut Mate** | Automação CapCut | `C:\Users\vinni\creative-studio-hub\tools\capcut-mate\.venv\Scripts\python.exe -m uvicorn main:app --port 30000` | Drafts CapCut / OpenCut |

## 2. Como Operar Qualquer Aplicativo `*Craft`

Todos os aplicativos da Storytold compartilham a mesma arquitetura de protocolo MCP:
1. **Descobrir comandos internos**: Chame `command_list` (ou `antigravity_creative_studio` com `acao: "listar_comandos"`).
2. **Inspecionar documento ativo**: Chame `doc_inspect` (ou `acao: "inspecionar_documento"`).
3. **Executar comandos**: Chame `command_run` passando `{ id: "<comando>", params: { ... } }` ou `command_batch` para rodar vários comandos em sequência.
4. **Salvar e exportar**: Chame `save_file` (formato editável nativo) e `export` (para `.svg`, `.ai`, `.psd`, `.mp4`, `.pdf`, `.pptx`, `.png`).

## 3. Co-piloto Claude + Antigravity

Regras de delegação, modelos (Gemini 3.8 Flash padrão; Argon só sob pedido) e histórico estão na skill `antigravity-agents`. Não duplique aqui.

## 4. ArtCraft (IDE de imagem/vídeo com IA) e extras — instalado em 24/10/2026

- **ArtCraft desktop** v0.41.0: `C:\Users\vinni\AppData\Local\ArtCraft\artcraft.exe` (atalho no Menu Iniciar). É app de GUI (Tauri): compõe em 2D, monta cena em 3D, posa personagens/câmera e só então gera (62 modelos: Nano Banana Pro, GPT Image, Sora, Grok, Midjourney, Marble...). Eu não controlo a GUI por MCP; o Vinicius opera e eu preparo prompts/briefing.
- **ArtCraft Launcher** v0.7.0: instala/atualiza todos os apps Craft (PhotoCraft, LightCraft, FilmCraft, DesignCraft, VectorCraft, PdfCraft, EffectCraft, WordCraft, DeckCraft, GridCraft, CADCraft, SoundCraft, FigCraft). Use-o para apps que ainda não temos como CLI.
- **ArtCraft Omni API** (programático, chave `artcraft_api_...` em app.getartcraft.com → Account → API Keys; acesso por conta, a Storytold precisa liberar): `POST https://api.storyteller.ai/v1/omni_api/generate/video`, polling em `GET /v1/omni_api/job_status/job/{token}`. Docs: `tools\artcraft-services\_docs\omni_api\artcraft_omni_api.md`; referência completa: https://storyteller-docs.netlify.app/. Nunca colar a chave em chat/arquivos versionados.
- **craft-libs** (referência, não precisa instalar): `tools\craft-libs` — bibliotecas Rust compartilhadas (craft-media = demux/mux MP4/MKV, craft-cms = ICC, craft-pdf, craft-ai-core...). Só serve para quem desenvolve apps Craft.
- **artcraft-services** (backend, só docs em `tools\artcraft-services`): exige MySQL+Redis+Elasticsearch+S3; não é para rodar local. O hosted já faz o papel.
- Repos storytold ainda sem CLI aqui: lightcraft, designcraft, gridcraft (Excel), wordcraft (Word), soundcraft (Pro Tools), cadcraft, AniCraft.

- **Quem usa cada ferramenta (27/10/2026):** ilustração/logo/ícone/vetorização → `vectorcraft-ilustracao`; criativo novo → `criativos` (ou `criativos (modo motor)`), com foto/composição/PSD em `criativos (modo photocraft)`; **todo vídeo, motion, 3D e ganchos → `motion`** (a antiga `video-studio` foi fundida nela). Cada uma tem `pegadinhas` verificadas. Atenção: o MCP `photocraft` está registrado sem pastas de leitura/escrita (use a CLI `photocraft-cli run`).
