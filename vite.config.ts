import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import pkg from './package.json' with { type: 'json' };

/**
 * Commit que gerou o build. No GitHub Actions vem de GITHUB_SHA; no build da imagem
 * Docker, de APP_COMMIT (build-arg). Fora do CI, "local".
 */
const commit = process.env.APP_COMMIT || process.env.GITHUB_SHA || 'local';

/**
 * Gera dist/version.json, que identifica exatamente o que está publicado. O smoke test
 * pós-deploy e o monitoramento leem este arquivo para confirmar a versão no ar.
 */
function versionFile(): Plugin {
  return {
    name: 'taca-e-terroir:version-file',
    apply: 'build',
    generateBundle() {
      const info = { name: pkg.name, version: pkg.version, commit, builtAt: new Date().toISOString() };
      this.emitFile({ type: 'asset', fileName: 'version.json', source: `${JSON.stringify(info, null, 2)}\n` });
    },
  };
}

// base relativa ('./') + HashRouter: o artefato funciona em qualquer
// hospedagem estática, inclusive em subcaminhos como usuario.github.io/repo/.
export default defineConfig({
  plugins: [react(), versionFile()],
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_COMMIT__: JSON.stringify(commit.slice(0, 7)),
  },
});
