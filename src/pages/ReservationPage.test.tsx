import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../lib/storage';
import { freezeTime, makeReservationInput, TUESDAY_MORNING } from '../test/fixtures';
import { renderApp } from '../test/renderApp';
import type { Reservation } from '../types';

const storedReservations = () =>
  JSON.parse(window.localStorage.getItem(STORAGE_KEYS.reservations) ?? '[]') as Reservation[];

const myReservations = () => screen.getByRole('heading', { name: 'Minhas reservas' }).parentElement as HTMLElement;

describe('reservas', () => {
  it('aponta os campos inválidos ao tentar enviar o formulário vazio', async () => {
    freezeTime(TUESDAY_MORNING);
    const { user } = renderApp('/reservas');

    await user.click(screen.getByRole('button', { name: 'Confirmar reserva' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Revise os campos destacados para concluir a reserva.');
    expect(screen.getByLabelText('Nome completo')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Informe seu nome (mínimo de 3 letras).')).toBeInTheDocument();
    expect(screen.getByText('Escolha a data da reserva.')).toBeInTheDocument();
    await vi.waitFor(() => expect(screen.getByLabelText('Nome completo')).toHaveFocus());
    expect(storedReservations()).toEqual([]);
  });

  it('desabilita os horários nos dias em que a casa está fechada', () => {
    freezeTime(TUESDAY_MORNING);
    renderApp('/reservas');

    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '2026-12-14' } });

    expect(screen.getByText('Fechado às segundas-feiras.')).toBeInTheDocument();
    expect(screen.getByLabelText('Horário')).toBeDisabled();
  });

  it('registra a reserva, mostra o código e permite cancelar', async () => {
    freezeTime(TUESDAY_MORNING);
    const { user } = renderApp('/reservas');

    await user.type(screen.getByLabelText('Nome completo'), 'Ana Souza');
    await user.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com');
    await user.type(screen.getByLabelText('Telefone'), '51999998888');
    expect(screen.getByLabelText('Telefone')).toHaveValue('(51) 99999-8888');
    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '2026-12-10' } });
    await user.selectOptions(screen.getByLabelText('Horário'), '20:00');
    await user.selectOptions(screen.getByLabelText('Pessoas'), '10');
    expect(screen.getByText('Grupos acima de 8 pessoas são confirmados por telefone.')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Varanda' }));
    await user.type(screen.getByLabelText('Observações (opcional)'), 'Aniversário da Bia');
    expect(screen.getByText('18/300')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Confirmar reserva' }));

    const confirmation = screen.getByRole('status');
    expect(confirmation).toHaveTextContent('Reserva registrada!');
    expect(confirmation).toHaveTextContent('quinta-feira, 10 de dezembro');
    expect(confirmation).toHaveTextContent('10 pessoas · Varanda');
    expect(confirmation).toHaveTextContent('Para grupos grandes, entraremos em contato para confirmar.');

    const [saved] = storedReservations();
    expect(saved).toMatchObject({
      name: 'Ana Souza',
      date: '2026-12-10',
      time: '20:00',
      people: 10,
      seating: 'varanda',
    });
    expect(within(confirmation).getByText(saved?.code ?? '')).toHaveTextContent(/^TT-[A-Z0-9]{6}$/);
    expect(within(myReservations()).getByText(new RegExp(saved?.code ?? ''))).toBeInTheDocument();

    await user.click(within(myReservations()).getByRole('button', { name: 'Cancelar' }));
    await user.click(within(myReservations()).getByRole('button', { name: 'Manter' }));
    expect(storedReservations()).toHaveLength(1);

    await user.click(within(myReservations()).getByRole('button', { name: 'Cancelar' }));
    await user.click(within(myReservations()).getByRole('button', { name: 'Confirmar' }));
    expect(within(myReservations()).getByText(/Você ainda não tem reservas futuras/)).toBeInTheDocument();
    expect(storedReservations()).toEqual([]);

    await user.click(screen.getByRole('button', { name: 'Fazer outra reserva' }));
    expect(screen.getByLabelText('Nome completo')).toHaveValue('');
  });

  it('limpa o horário escolhido quando a nova data não o oferece', async () => {
    freezeTime(TUESDAY_MORNING);
    const { user } = renderApp('/reservas');

    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '2026-12-11' } });
    await user.selectOptions(screen.getByLabelText('Horário'), '23:00');
    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '2026-12-10' } });

    expect(screen.getByLabelText('Horário')).toHaveValue('');
  });

  it('lista as reservas futuras salvas neste navegador', () => {
    freezeTime(TUESDAY_MORNING);
    const reservation: Reservation = {
      ...makeReservationInput({ date: '2026-12-12', time: '19:00', people: 1 }),
      code: 'TT-ABC234',
      createdAt: TUESDAY_MORNING.toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEYS.reservations, JSON.stringify([reservation]));
    renderApp('/reservas');

    expect(within(myReservations()).getByText('sábado, 12 de dezembro')).toBeInTheDocument();
    expect(within(myReservations()).getByText(/19h · 1 pessoa · TT-ABC234/)).toBeInTheDocument();
  });

  it('ignora dados de reserva corrompidos', () => {
    window.localStorage.setItem(STORAGE_KEYS.reservations, JSON.stringify([{ code: 1 }]));
    renderApp('/reservas');
    expect(within(myReservations()).getByText(/Você ainda não tem reservas futuras/)).toBeInTheDocument();
  });
});
