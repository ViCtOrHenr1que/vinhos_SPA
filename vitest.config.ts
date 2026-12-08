import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

// Fuso fixo: agenda, horários e reservas usam a data local, então os testes
// precisam dar o mesmo resultado na máquina do desenvolvedor e no runner do CI (UTC).
process.env.TZ = 'America/Sao_Paulo';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      restoreMocks: true,
      // Folga para os testes de interface em runners de CI mais lentos.
      testTimeout: 15_000,
      projects: [
        {
          extends: true,
          test: {
            name: 'app',
            // happy-dom: DOM simulado bem mais rápido que o jsdom para os testes de interface.
            environment: 'happy-dom',
            setupFiles: ['./src/test/setup.ts'],
            include: ['src/**/*.test.{ts,tsx}'],
          },
        },
        {
          extends: true,
          test: {
            name: 'scripts',
            // Scripts do pipeline (scripts/ci) rodam em Node puro, sem DOM.
            environment: 'node',
            include: ['scripts/**/*.test.mjs'],
          },
        },
      ],
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/types.ts', 'src/**/*.d.ts'],
        reporter: ['text', 'html', 'json-summary', 'lcov'],
        reportsDirectory: './coverage',
        // Critério de qualidade: abaixo destes percentuais, `npm run test:coverage` falha
        // e o pipeline é interrompido antes do build.
        thresholds: {
          statements: 95,
          branches: 90,
          functions: 95,
          lines: 95,
        },
      },
    },
  }),
);
