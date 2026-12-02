import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { criativoIA } from './criativo-plugin';
import { skillsVivas } from './skills-plugin';
import { motoresIA } from './motores-plugin';
import { imagemIA } from './imagem-plugin';
import { producaoIA } from './producao-plugin';
import { extrasIA } from './extras-plugin';
import { organizadoresIA } from './organizadores-plugin';
import { leitorDocs } from './docs-plugin';
import { contasIA } from './contas-plugin';
import { intencaoIA } from './intencao-plugin';
import { cerebroIA } from './cerebro-plugin';
import { estadoLocal } from './estado-plugin';
import { documentosV4 } from './documentos-v4-plugin';
import { mcpPlugin } from './mcp-cliente';
import { navegadorPlugin } from './navegador-plugin';
import { sessaoAgentePlugin } from './sessao-agente';
import { vozIA } from './voz-plugin';

// Edição limpa (--mode limpo): os dados de clientes viram listas vazias antes de compilar.
const VAZIO = fileURLToPath(new URL('./src/data/clientes-vazio.ts', import.meta.url));
export default defineConfig(({ mode }) => ({
  resolve: mode === 'limpo'
    ? { alias: [{ find: /^\.\/(?:clientes(?:-blackops|-expert|-growth-masters|-growth)?|logos-drive\.json)$/, replacement: VAZIO }] }
    : {},
  plugins: [react(), skillsVivas(), criativoIA(), producaoIA(), imagemIA(), extrasIA(), motoresIA(), organizadoresIA(), leitorDocs(), contasIA(), intencaoIA(), cerebroIA(), estadoLocal(), documentosV4(), mcpPlugin(), navegadorPlugin(), sessaoAgentePlugin(), vozIA()],
  server: {
    port: 5178,
    host: '127.0.0.1',
    // Arquivos gerados pelos motores (LP, imagens, vídeo, criativos) não recarregam a página do app.
    watch: { ignored: ['**/public/lps/**', '**/public/videos/**', '**/public/logos/**', '**/public/fotos/**', '**/public/posts/**', '**/public/criativos/**', '**/public/vetores/**', '**/public/audios/**', '**/public/documentos/**', '**/public/v4/**', '**/public/navegador/**', '**/bin/**', '**/release/**', '**/dist-servidor/**', '**/build/**'] },
  },
}));
