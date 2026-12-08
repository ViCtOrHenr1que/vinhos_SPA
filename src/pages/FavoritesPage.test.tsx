import { renderHook, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useFavorites } from '../context/useFavorites';
import { STORAGE_KEYS } from '../lib/storage';
import { renderApp } from '../test/renderApp';

const TOURIGA = { id: 'serra-alta-touriga-nacional', name: 'Serra Alta Touriga Nacional' };
const storedFavorites = () => JSON.parse(window.localStorage.getItem(STORAGE_KEYS.favorites) ?? 'null') as unknown;

describe('favoritos', () => {
  it('mostra um estado vazio quando nada foi salvo', () => {
    renderApp('/favoritos');
    expect(screen.getByRole('heading', { name: 'Nenhum favorito por enquanto' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explorar a carta' })).toBeInTheDocument();
  });

  it('salva um rótulo da carta, atualiza o contador e persiste no navegador', async () => {
    const { user } = renderApp('/carta');

    await user.click(screen.getByRole('button', { name: `Adicionar ${TOURIGA.name} aos favoritos` }));

    expect(screen.getByRole('button', { name: `Remover ${TOURIGA.name} dos favoritos` })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByLabelText('1 salvos')).toBeInTheDocument();
    expect(storedFavorites()).toEqual([TOURIGA.id]);

    const nav = screen.getByRole('navigation', { name: 'Principal' });
    await user.click(within(nav).getByRole('link', { name: /Favoritos/ }));

    expect(screen.getByText('1 rótulo salvo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: TOURIGA.name })).toBeInTheDocument();
  });

  it('restaura os favoritos salvos e ignora rótulos que saíram da carta', () => {
    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([TOURIGA.id, 'rotulo-antigo']));
    renderApp('/favoritos');

    expect(screen.getByText('1 rótulo salvo')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });

  it('remove um favorito e permite limpar todos', async () => {
    window.localStorage.setItem(
      STORAGE_KEYS.favorites,
      JSON.stringify([TOURIGA.id, 'altos-del-viento-malbec-reserva']),
    );
    const { user } = renderApp('/favoritos');
    expect(screen.getByText('2 rótulos salvos')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: `Remover ${TOURIGA.name} dos favoritos` }));
    expect(screen.getByText('1 rótulo salvo')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remover todos' }));
    expect(screen.getByRole('heading', { name: 'Nenhum favorito por enquanto' })).toBeInTheDocument();
    expect(storedFavorites()).toEqual([]);
  });

  it('acusa o uso do hook fora do provedor', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => renderHook(() => useFavorites())).toThrow(
      'useFavorites deve ser usado dentro de <FavoritesProvider>.',
    );
  });
});
