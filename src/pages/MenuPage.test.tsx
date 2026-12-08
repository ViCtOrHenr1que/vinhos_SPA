import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WINES } from '../data/wines';
import { renderApp } from '../test/renderApp';

const resultCount = () => screen.getByText(/rótulos? encontrados?$/);

describe('carta de vinhos', () => {
  it('lista todos os rótulos, com um anúncio na grade', () => {
    renderApp('/carta');
    expect(resultCount()).toHaveTextContent(`${WINES.length} rótulos encontrados`);
    expect(screen.getAllByRole('article')).toHaveLength(WINES.length);
    expect(screen.getByRole('complementary', { name: 'Publicidade' })).toBeInTheDocument();
  });

  it('busca sem diferenciar acentos', async () => {
    const { user } = renderApp('/carta');
    await user.type(screen.getByRole('searchbox'), 'chateau');

    expect(screen.getByRole('link', { name: "Château Lys d'Or Bordeaux Supérieur" })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Altos del Viento Malbec Reserva' })).not.toBeInTheDocument();
  });

  it('filtra por estilo e permite limpar os filtros', async () => {
    const { user } = renderApp('/carta');
    const espumantes = WINES.filter((wine) => wine.type === 'espumante').length;

    await user.click(screen.getByRole('button', { name: 'Espumante' }));
    expect(screen.getByRole('button', { name: 'Espumante' })).toHaveAttribute('aria-pressed', 'true');
    expect(resultCount()).toHaveTextContent(`${espumantes} rótulos encontrados`);

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(resultCount()).toHaveTextContent(`${WINES.length} rótulos encontrados`);
  });

  it('combina país, preço, taça e ordenação', async () => {
    const { user } = renderApp('/carta');

    await user.selectOptions(screen.getByLabelText('País'), 'Portugal');
    await user.click(screen.getByRole('checkbox', { name: 'Servido em taça' }));
    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'preco-asc');

    const expected = WINES.filter((wine) => wine.country === 'Portugal' && wine.priceGlass !== null).sort(
      (a, b) => a.priceBottle - b.priceBottle,
    );
    const titles = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    expect(titles).toEqual(expected.map((wine) => wine.name));

    await user.selectOptions(screen.getByLabelText('Garrafa até'), '130');
    expect(screen.getByText('Nenhum rótulo com esses filtros')).toBeInTheDocument();
  });

  it('mostra um estado vazio e volta para a carta completa', async () => {
    const { user } = renderApp('/carta');
    await user.type(screen.getByRole('searchbox'), 'xyz inexistente');

    expect(screen.getByRole('heading', { name: 'Nenhum rótulo com esses filtros' })).toBeInTheDocument();
    expect(screen.queryAllByRole('article')).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Ver a carta completa' }));
    expect(resultCount()).toHaveTextContent(`${WINES.length} rótulos encontrados`);
  });

  it('lê os filtros compartilhados pela URL', () => {
    renderApp('/carta?tipo=branco&taca=1');
    const brancos = WINES.filter((wine) => wine.type === 'branco' && wine.priceGlass !== null).length;

    expect(screen.getByRole('button', { name: 'Branco' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('checkbox', { name: 'Servido em taça' })).toBeChecked();
    expect(resultCount()).toHaveTextContent(new RegExp(`^${brancos} rótulos? encontrados?$`));
  });

  it('marca os rótulos patrocinados', () => {
    renderApp('/carta');
    const sponsored = WINES.filter((wine) => wine.sponsored).length;
    expect(screen.getAllByText('Patrocinado')).toHaveLength(sponsored);
  });
});
