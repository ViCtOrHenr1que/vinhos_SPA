import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// APIs de rolagem dependem de layout real, que não existe no DOM simulado.
// Viram mocks para que os testes possam verificar as chamadas feitas pela aplicação
// ao trocar de página (scrollTo) e ao escolher um prato na harmonização (scrollIntoView).
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
Element.prototype.scrollIntoView = vi.fn();

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});
