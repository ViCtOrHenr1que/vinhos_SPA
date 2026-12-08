import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// APIs de rolagem dependem de layout real, que não existe no DOM simulado.
// Viram espiões para que os testes possam verificar as chamadas feitas pela aplicação
// ao trocar de página (scrollTo) e ao escolher um prato na harmonização (scrollIntoView).
// Como `restoreMocks` está ativo, eles são recriados antes de cada teste.
beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});
