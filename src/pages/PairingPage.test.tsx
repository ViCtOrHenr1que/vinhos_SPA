import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WINES } from '../data/wines';
import { findCategory, recommendWines } from '../lib/pairing';
import { renderApp } from '../test/renderApp';
import type { PairingCategory } from '../types';

describe('harmonização', () => {
  it('orienta o usuário antes da escolha', () => {
    renderApp('/harmonizacao');
    expect(screen.getByText('Escolha uma categoria acima para ver as sugestões.')).toBeInTheDocument();
  });

  it('recomenda vinhos com compatibilidade e justificativas', async () => {
    const { user } = renderApp('/harmonizacao');

    await user.click(screen.getByRole('button', { name: 'Carnes vermelhas' }));

    expect(screen.getByRole('button', { name: 'Carnes vermelhas' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Taninos firmes/)).toBeInTheDocument();
    const recommendations = screen.getAllByText(/% de compatibilidade$/);
    expect(recommendations.length).toBeGreaterThan(0);
    expect(screen.getAllByText('Indicação do nosso sommelier')).toHaveLength(recommendations.length);
    expect(screen.getByRole('heading', { name: 'Na nossa cozinha' })).toBeInTheDocument();
  });

  it('aplica as preferências de preço e de taça', async () => {
    const carnes = findCategory('carnes-vermelhas') as PairingCategory;
    const expected = (maxPrice: number | null, byGlass: boolean) =>
      recommendWines(WINES, carnes, { maxPrice, byGlass }).map((r) => r.wine.name);
    const { user } = renderApp('/harmonizacao?prato=carnes-vermelhas');
    for (const name of expected(null, false)) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    }

    await user.click(screen.getByRole('checkbox', { name: 'Quero pedir em taça' }));
    expect(screen.getAllByText(/% de compatibilidade$/)).toHaveLength(expected(null, true).length);

    await user.selectOptions(screen.getByLabelText('Garrafa até'), '130');
    expect(screen.getAllByText(/% de compatibilidade$/)).toHaveLength(expected(130, true).length);

    await user.selectOptions(screen.getByLabelText('Garrafa até'), '');
    await user.click(screen.getByRole('checkbox', { name: 'Quero pedir em taça' }));
    expect(screen.getAllByText(/% de compatibilidade$/)).toHaveLength(expected(null, false).length);
  });

  it('avisa quando nenhum rótulo atende às preferências', () => {
    renderApp('/harmonizacao?prato=sobremesas&preco=130');
    expect(screen.getByRole('heading', { name: 'Nenhum rótulo com essas preferências' })).toBeInTheDocument();
  });

  it('harmoniza a partir de um petisco do cardápio', async () => {
    const { user } = renderApp('/harmonizacao');
    const dish = screen.getByRole('heading', { name: 'Polvo grelhado' }).closest('li') as HTMLElement;

    await user.click(within(dish).getByRole('button', { name: 'Harmonizar' }));

    expect(screen.getByRole('button', { name: 'Peixes e frutos do mar' })).toHaveAttribute('aria-pressed', 'true');
    await vi.waitFor(() => expect(Element.prototype.scrollIntoView).toHaveBeenCalled());
  });
});
