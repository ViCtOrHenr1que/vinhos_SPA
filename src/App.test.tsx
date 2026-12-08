import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WINES } from './data/wines';
import { getWineOfTheWeek } from './lib/wines';
import { freezeTime, TUESDAY_MORNING } from './test/fixtures';
import { renderApp } from './test/renderApp';

describe('página inicial', () => {
  it('apresenta o bar, o status de funcionamento e o vinho da semana', () => {
    freezeTime(TUESDAY_MORNING);
    renderApp('/');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vinhos para beber sem pressa');
    expect(screen.getByText('Fechado · abre hoje às 17h')).toBeInTheDocument();

    const wine = getWineOfTheWeek(WINES, TUESDAY_MORNING);
    expect(screen.getByRole('heading', { level: 2, name: wine?.name })).toBeInTheDocument();
    expect(document.title).toBe('Taça & Terroir · Bar de vinhos');
  });

  it('lista os próximos eventos e destaca o dia de hoje nos horários', () => {
    freezeTime(TUESDAY_MORNING);
    renderApp('/');

    const upcoming = screen.getByRole('region', { name: 'Próximos eventos' });
    expect(within(upcoming).getAllByRole('article')).toHaveLength(3);
    expect(within(upcoming).getByText('Jazz & Vinho')).toBeInTheDocument();

    const today = screen.getByRole('row', { name: /hoje/ });
    expect(today).toHaveClass('is-today');
    expect(today).toHaveTextContent('Terça');
  });

  it('exibe espaços publicitários identificados', () => {
    renderApp('/');
    expect(screen.getAllByRole('complementary', { name: 'Publicidade' }).length).toBeGreaterThan(0);
  });
});

describe('navegação', () => {
  it('leva às páginas pelo menu principal', async () => {
    const { user } = renderApp('/');
    const nav = screen.getByRole('navigation', { name: 'Principal' });

    await user.click(within(nav).getByRole('link', { name: 'Carta de vinhos' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Carta de vinhos' })).toBeInTheDocument();
    expect(document.title).toBe('Carta de vinhos · Taça & Terroir');

    await user.click(within(nav).getByRole('link', { name: 'Agenda' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Degustações, música e cursos' })).toBeInTheDocument();

    await user.click(within(nav).getByRole('link', { name: 'Início' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vinhos para beber sem pressa');
  });

  it('abre e fecha o menu no celular', async () => {
    const { user } = renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Abrir menu' }));
    const toggle = screen.getByRole('button', { name: 'Fechar menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    const nav = screen.getByRole('navigation', { name: 'Principal' });
    await user.click(within(nav).getByRole('link', { name: 'Reservas' }));
    expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('move o foco para o conteúdo pelo link de acessibilidade', async () => {
    const { user } = renderApp('/');
    await user.click(screen.getByRole('link', { name: 'Pular para o conteúdo' }));
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('exibe a página de "não encontrado" para rotas desconhecidas', async () => {
    const { user } = renderApp('/rota-que-nao-existe');

    expect(screen.getByRole('heading', { name: 'Essa garrafa não está na nossa adega' })).toBeInTheDocument();
    expect(document.title).toBe('Página não encontrada · Taça & Terroir');

    await user.click(screen.getByRole('link', { name: 'Ir para o início' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vinhos para beber sem pressa');
  });

  it('resume os horários no rodapé', () => {
    renderApp('/');
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByText('Terça a quinta')).toBeInTheDocument();
    expect(within(footer).getByText('Sexta a sábado')).toBeInTheDocument();
  });

  it('identifica no rodapé a versão e o commit publicados', () => {
    renderApp('/');
    const version = within(screen.getByRole('contentinfo')).getByText(/^Versão /);
    expect(version).toHaveTextContent(`Versão ${__APP_VERSION__} · ${__APP_COMMIT__}`);
  });
});
