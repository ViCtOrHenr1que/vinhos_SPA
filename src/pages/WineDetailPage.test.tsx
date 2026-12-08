import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp';

describe('detalhe do rótulo', () => {
  it('exibe ficha técnica, notas, harmonizações e rótulos semelhantes', () => {
    renderApp('/vinhos/serra-alta-touriga-nacional');

    expect(screen.getByRole('heading', { level: 1, name: 'Serra Alta Touriga Nacional' })).toBeInTheDocument();
    expect(document.title).toBe('Serra Alta Touriga Nacional · Taça & Terroir');
    expect(screen.getByText('Touriga Nacional', { selector: 'dd' })).toBeInTheDocument();
    expect(screen.getByText('2020')).toBeInTheDocument();
    expect(screen.getByText('14%')).toBeInTheDocument();
    expect(screen.getByText('Violeta')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Você também pode gostar' })).toBeInTheDocument();
    expect(screen.getAllByRole('article').length).toBeGreaterThan(1);
  });

  it('indica rótulos sem safra e vendidos apenas em garrafa', () => {
    renderApp('/vinhos/maison-aurelien-champagne-brut');
    expect(screen.getByText('Sem safra (NV)')).toBeInTheDocument();
    expect(screen.getByText('Somente garrafa')).toBeInTheDocument();
  });

  it('salva o rótulo nos favoritos pelo botão da ficha', async () => {
    const { user } = renderApp('/vinhos/serra-alta-touriga-nacional');

    await user.click(screen.getByRole('button', { name: 'Salvar nos favoritos' }));
    expect(screen.getByRole('button', { name: 'Nos seus favoritos' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('leva à harmonização da categoria escolhida', async () => {
    const { user } = renderApp('/vinhos/serra-alta-touriga-nacional');

    await user.click(screen.getByRole('link', { name: 'Carnes vermelhas' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Harmonização' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Carnes vermelhas' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('volta para a carta pela trilha de navegação', async () => {
    const { user } = renderApp('/vinhos/serra-alta-touriga-nacional');
    const breadcrumb = screen.getByRole('navigation', { name: 'Trilha de navegação' });

    await user.click(breadcrumb.querySelector('a') as HTMLAnchorElement);
    expect(screen.getByRole('heading', { level: 1, name: 'Carta de vinhos' })).toBeInTheDocument();
  });

  it('informa quando o rótulo não existe', () => {
    renderApp('/vinhos/rotulo-inexistente');
    expect(screen.getByText('Este rótulo não está (mais) na nossa carta.')).toBeInTheDocument();
    expect(document.title).toBe('Rótulo não encontrado · Taça & Terroir');
  });
});
