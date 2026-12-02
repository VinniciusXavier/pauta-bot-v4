// Gera o instalador Desktop (Windows) do Pauta Bot.
// Uso: node scripts/empacotar-desktop.mjs v4      → "Pauta Bot V4" (com os clientes da V4)
//      node scripts/empacotar-desktop.mjs limpo   → "Pauta Bot" (sem clientes, para distribuir)
// Etapas: interface (vite) → limpa saídas geradas do dist → servidor próprio (esbuild) → *Craft em ./bin → electron-builder.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const edicao = process.argv[2] === 'limpo' ? 'limpo' : process.argv[2] === 'v4' ? 'v4' : null;
if (!edicao) {
  console.error('Informe a edição: v4 ou limpo');
  process.exit(1);
}
const rodar = (cmd) => {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { cwd: RAIZ, stdio: 'inherit' });
};

// 1. Interface
rodar(edicao === 'limpo' ? 'npm run build:limpo' : 'npm run build:v4');

// 2. O Vite copia public/ inteiro para dist/. Saídas geradas (vídeos, criativos, LPs...) não vão no instalador.
const GERADOS = ['criativos', 'videos', 'lps', 'posts', 'fotos', 'navegador', 'vetores', 'documentos'];
const SO_V4 = ['logos', 'v4'];
const SKILLS_CLIENTE = ['criativos-gaya-spa', 'criativos-virtual-space', 'criativos-xavier-webp'];
for (const d of [...GERADOS, ...(edicao === 'limpo' ? SO_V4 : [])]) {
  fs.rmSync(path.join(RAIZ, 'dist', d), { recursive: true, force: true });
}

// 3. Servidor próprio (os mesmos plugins do vite dev, sem o Vite)
rodar('npx esbuild servidor/servidor.ts --bundle --platform=node --format=esm --packages=external --target=node20 --outfile=dist-servidor/servidor.mjs --log-level=warning');

// Mac: roda num Mac (ou no GitHub Actions, macos-latest). Gera .dmg para Apple Silicon e Intel.
const MAC = process.platform === 'darwin' || process.argv.includes('--mac');

// 4. Pacote *Craft em ./bin (os .exe são só do Windows; no Mac os *Craft ficam de fora)
if (MAC) fs.mkdirSync(path.join(RAIZ, 'bin'), { recursive: true });
else rodar('powershell -NoProfile -ExecutionPolicy Bypass -File scripts/empacotar-crafts.ps1');

// 5. Instalador
const { build, Platform, Arch } = await import('electron-builder');
const nome = edicao === 'limpo' ? 'Pauta Bot' : 'Pauta Bot V4';
const icone = ['build/icon.ico', 'build/icon.png'].map((p) => path.join(RAIZ, p)).find((p) => fs.existsSync(p));
const iconeMac = path.join(RAIZ, 'build', 'icon.png');
await build({
  // Quem publica é o workflow (Release), não o electron-builder.
  publish: 'never',
  targets: MAC
    ? Platform.MAC.createTarget(['dmg'], Arch.arm64, Arch.x64)
    : Platform.WINDOWS.createTarget(['nsis'], Arch.x64),
  config: {
    appId: edicao === 'limpo' ? 'com.pautabot.app' : 'com.pautabot.v4',
    productName: nome,
    artifactName: MAC ? `${nome.replace(/ /g, '-')}-\${version}-\${arch}.\${ext}` : `${nome.replace(/ /g, '-')}-Setup-\${version}.\${ext}`,
    directories: { output: `release/${edicao}`, buildResources: 'build' },
    // Sem asar: os plugins leem e gravam em public/, runtime/ e bin/ a partir da pasta do app.
    asar: false,
    extraMetadata: { main: 'electron/main.cjs', pautaBotEdicao: edicao },
    files: [
      'package.json',
      'electron/**/*',
      'dist/**/*',
      'dist-servidor/**/*',
      'runtime/**/*',
      'biblioteca/**/*',
      'bin/**/*',
      // Skills de modelo de cliente (criativos-<cliente>) só vão na edição V4.
      ...(edicao === 'limpo' ? SKILLS_CLIENTE.map((sk) => `!runtime/skills/${sk}/**`) : []),
      // Exemplo de LP feito para um cliente real.
      ...(edicao === 'limpo' ? ['!runtime/skills/figma-para-greatpages/assets/exemplo-natlaser/**'] : []),
    ],
    win: { target: 'nsis', ...(icone ? { icon: icone } : {}) },
    // Sem assinatura Apple (identity: null): na 1ª vez, abrir com botão direito → Abrir (ver README).
    mac: { target: 'dmg', category: 'public.app-category.graphics-design', identity: null, ...(fs.existsSync(iconeMac) ? { icon: iconeMac } : {}) },
    // Conhecimento anônimo (estilos, estudos e aprendizados dos clientes sem nome, logo ou imagem) e, na edição limpa,
    // tira nome, caminhos do PC e clientes dos arquivos já copiados (antes do instalador).
    afterPack: async (ctx) => {
      const pastaApp = ctx.electronPlatformName === 'darwin'
        ? path.join(ctx.appOutDir, `${ctx.packager.appInfo.productFilename}.app`, 'Contents', 'Resources', 'app')
        : path.join(ctx.appOutDir, 'resources', 'app');
      const tmp = path.join(RAIZ, 'build', `conhecimento-${edicao}`);
      fs.rmSync(tmp, { recursive: true, force: true });
      const { gerarConhecimentoAnonimo } = await import('./anonimizar-conhecimento.mjs');
      const { modelos } = await gerarConhecimentoAnonimo(tmp);
      // Repertório anônimo vai nas duas edições: marca nova já nasce aprendendo com as peças da casa.
      fs.copyFileSync(path.join(tmp, 'biblioteca', 'repertorio.json'), path.join(pastaApp, 'biblioteca', 'repertorio.json'));
      if (edicao !== 'limpo') return;

      fs.copyFileSync(path.join(tmp, 'biblioteca', 'estilos.json'), path.join(pastaApp, 'biblioteca', 'estilos.json'));
      const skills = path.join(pastaApp, 'runtime', 'skills');
      for (const m of modelos) {
        fs.rmSync(path.join(skills, m.de), { recursive: true, force: true });
        fs.cpSync(path.join(tmp, 'runtime', 'skills', m.para), path.join(skills, m.para), { recursive: true });
      }
      // Quem citava o modelo antigo (/criativos-gaya-spa) passa a citar o modelo por segmento.
      const indice = path.join(skills, 'criativos', 'modelos', 'INDICE.md');
      if (fs.existsSync(indice)) {
        fs.writeFileSync(indice, [
          '# Modelos de criativo',
          '',
          'Modelos tirados de peças aprovadas de clientes reais, anônimos. Use a ESTRUTURA e aplique a identidade da marca do pedido.',
          '',
          '| Modelo | Skill | Tipo | Resumo |',
          '|---|---|---|---|',
          ...modelos.map((m) => `| ${m.titulo} | \`${m.para}\` | segmento | ${m.resumo} |`),
          '',
        ].join('\n'));
      }
      const trocarNomes = (dir) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
          const p = path.join(dir, e.name);
          if (e.isDirectory()) trocarNomes(p);
          else if (/\.(md|json|txt)$/i.test(e.name)) {
            const antes = fs.readFileSync(p, 'utf8');
            let depois = antes;
            for (const m of modelos) depois = depois.split(m.de).join(m.para);
            if (depois !== antes) fs.writeFileSync(p, depois);
          }
        }
      };
      trocarNomes(skills);
      // Estilos com "v4" no nome do arquivo ganham nome neutro (e quem cita o arquivo acompanha).
      const ESTILOS_V4 = [
        ['v4-john-mapa-de-camadas', 'mapa-de-camadas-carrossel'],
        ['v4-oficial-narrativo', 'carrossel-narrativo-agencia'],
        ['jornalistico-v4', 'jornalistico-agencia'],
      ];
      const dirEstilos = path.join(skills, 'criativos', 'estilos');
      for (const [de, para] of ESTILOS_V4) {
        const arq = path.join(dirEstilos, `${de}.md`);
        if (fs.existsSync(arq)) fs.renameSync(arq, path.join(dirEstilos, `${para}.md`));
      }
      const trocarEstilos = (dir) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
          const p = path.join(dir, e.name);
          if (e.isDirectory()) trocarEstilos(p);
          else if (/\.(md|json|txt)$/i.test(e.name)) {
            const antes = fs.readFileSync(p, 'utf8');
            let depois = antes;
            for (const [de, para] of ESTILOS_V4) depois = depois.split(de).join(para);
            if (depois !== antes) fs.writeFileSync(p, depois);
          }
        }
      };
      trocarEstilos(skills);
      // Memória por empresa (criativos/marcas): sai a ficha de cada cliente; ficam os aprendizados por ramo (_ramos).
      const dirMarcas = path.join(skills, 'criativos', 'marcas');
      if (fs.existsSync(dirMarcas)) {
        for (const f of fs.readdirSync(dirMarcas)) {
          if (f.endsWith('.md') && f !== 'INDICE.md') fs.rmSync(path.join(dirMarcas, f), { force: true });
        }
        fs.writeFileSync(path.join(dirMarcas, 'INDICE.md'), '# Marcas (memória por empresa)\n\n| marca | slug | ramo | criada |\n|---|---|---|---|\n');
      }

      const { neutralizarApp, restos } = await import('./neutralizar-limpo.mjs');
      console.log(`  • neutralizando edição limpa: ${neutralizarApp(pastaApp)} arquivos ajustados`);
      const { nomesDeClientes, procurarRestos } = await import('./verificar-anonimo.mjs');
      const sobra = [...restos(pastaApp), ...procurarRestos(pastaApp, await nomesDeClientes())];
      if (sobra.length) throw new Error(['Ainda há dados pessoais/de cliente no pacote limpo:', ...sobra.slice(0, 40)].join(String.fromCharCode(10)));
      console.log('  • conferência: nenhum nome de cliente, logo ou caminho pessoal no pacote limpo');
    },
    // Instala só para o usuário (sem pedir administrador), numa pasta onde o app pode gravar.
    nsis: { oneClick: true, perMachine: false, shortcutName: nome, deleteAppDataOnUninstall: false },
  },
});
console.log(`\nPronto: instalador em release/${edicao}/`);
