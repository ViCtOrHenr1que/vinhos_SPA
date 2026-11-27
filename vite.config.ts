import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base relativa ('./') + HashRouter: o artefato funciona em qualquer
// hospedagem estática, inclusive em subcaminhos como usuario.github.io/repo/.
export default defineConfig({
  plugins: [react()],
  base: './',
});
