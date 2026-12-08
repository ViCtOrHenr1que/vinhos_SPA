import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { freezeTime, TUESDAY_MORNING } from '../test/fixtures';
import { renderApp } from '../test/renderApp';

describe('agenda de eventos', () => {
  it('agrupa os eventos dos próximos 60 dias por mês', () => {
    freezeTime(TUESDAY_MORNING);
    renderApp('/eventos');

    expect(screen.getByRole('heading', { level: 2, name: 'dezembro de 2026' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'janeiro de 2027' })).toBeInTheDocument();
    expect(screen.getAllByText('Ceia de fim de ano harmonizada')).toHaveLength(1);
    // O festival de 06/02/2027 fica fora da janela de 60 dias a partir de 08/12/2026.
    expect(screen.queryByText('Festival de Rosés de Verão')).not.toBeInTheDocument();
  });

  it('respeita as exceções dos eventos semanais', () => {
    freezeTime(TUESDAY_MORNING);
    renderApp('/eventos');

    const jazzDates = screen
      .getAllByRole('heading', { name: 'Jazz & Vinho' })
      .map((heading) => heading.closest('article')?.querySelector('time')?.getAttribute('datetime'));
    expect(jazzDates).toContain('2026-12-17T20:00');
    expect(jazzDates).not.toContain('2026-12-24T20:00');
    expect(jazzDates).not.toContain('2026-12-31T20:00');
  });

  it('filtra por tipo de evento', async () => {
    freezeTime(TUESDAY_MORNING);
    const { user } = renderApp('/eventos');

    await user.click(screen.getByRole('button', { name: 'Curso' }));

    expect(screen.getByRole('button', { name: 'Curso' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Curso básico de degustação' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Jazz & Vinho' })).not.toBeInTheDocument();
  });

  it('leva à reserva já vinculada ao evento escolhido', async () => {
    freezeTime(TUESDAY_MORNING);
    const { user } = renderApp('/eventos');

    const ceia = screen
      .getByRole('heading', { name: 'Ceia de fim de ano harmonizada' })
      .closest('article') as HTMLElement;
    await user.click(within(ceia).getByRole('link', { name: 'Reservar mesa' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Reserve sua mesa' })).toBeInTheDocument();
    expect(screen.getByText('Reserva para o evento')).toBeInTheDocument();
    expect(screen.getByText(/Ceia de fim de ano harmonizada · sábado, 19 de dezembro, 20h30/)).toBeInTheDocument();
    expect(screen.getByLabelText('Data')).toHaveValue('2026-12-19');
    expect(screen.getByLabelText('Horário')).toHaveValue('20:30');
  });
});
