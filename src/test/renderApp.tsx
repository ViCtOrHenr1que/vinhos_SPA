import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from '../App';
import { FavoritesProvider } from '../context/FavoritesProvider';

/**
 * Renderiza a aplicação completa (rotas, layout e estado global) a partir de uma rota.
 * Usa MemoryRouter em vez do HashRouter de produção para controlar a URL inicial.
 */
export function renderApp(route = '/') {
  const user = userEvent.setup();
  const utils = render(
    <MemoryRouter initialEntries={[route]}>
      <FavoritesProvider>
        <App />
      </FavoritesProvider>
    </MemoryRouter>,
  );
  return { user, ...utils };
}
