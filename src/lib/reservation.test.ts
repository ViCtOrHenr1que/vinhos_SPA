import { describe, expect, it } from 'vitest';
import { localDate, makeReservationInput, TUESDAY_MORNING } from '../test/fixtures';
import type { Reservation, Seating } from '../types';
import {
  createReservation,
  generateReservationCode,
  getAvailableSlots,
  getBookingWindow,
  getUpcomingReservations,
  isValidEmail,
  MAX_NOTES_LENGTH,
  validateReservation,
} from './reservation';

/** Terça-feira, 8 de dezembro de 2026, 10h: a casa abre às 17h. */
const now = TUESDAY_MORNING;

describe('isValidEmail', () => {
  it.each(['ana@exemplo.com', 'ana.souza+vinho@exemplo.com.br', '  ana@exemplo.com  '])('aceita "%s"', (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each(['', 'ana', 'ana@', 'ana@exemplo', 'ana @exemplo.com', 'ana@exemplo.c'])('rejeita "%s"', (email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});

describe('getBookingWindow', () => {
  it('permite reservas de hoje até 60 dias à frente', () => {
    expect(getBookingWindow(now)).toEqual({ min: '2026-12-08', max: '2027-02-06' });
  });
});

describe('getAvailableSlots', () => {
  it('retorna lista vazia para data inválida', () => {
    expect(getAvailableSlots('', now)).toEqual([]);
  });

  it('oferece todos os horários em outros dias', () => {
    expect(getAvailableSlots('2026-12-10', now)).toHaveLength(11);
  });

  it('exige 60 minutos de antecedência para reservas no mesmo dia', () => {
    const evening = localDate(2026, 12, 8, 19, 30);
    expect(getAvailableSlots('2026-12-08', evening)[0]).toBe('20:30');
    expect(getAvailableSlots('2026-12-08', localDate(2026, 12, 8, 21, 0))).toEqual(['22:00']);
    expect(getAvailableSlots('2026-12-08', localDate(2026, 12, 8, 23, 0))).toEqual([]);
  });
});

describe('validateReservation', () => {
  it('aceita uma reserva completa e válida', () => {
    expect(validateReservation(makeReservationInput(), now)).toEqual({});
  });

  it('exige nome com pelo menos 3 letras', () => {
    expect(validateReservation(makeReservationInput({ name: '  Al  ' }), now).name).toMatch(/mínimo de 3 letras/);
  });

  it('valida o e-mail', () => {
    expect(validateReservation(makeReservationInput({ email: 'ana@' }), now).email).toBeDefined();
  });

  it.each([
    ['(51) 9999-999', false],
    ['(51) 3333-4444', true],
    ['(51) 99999-8888', true],
    ['051 99999-88881', false],
  ])('valida o telefone "%s" (válido: %s)', (phone, valid) => {
    expect(validateReservation(makeReservationInput({ phone }), now).phone === undefined).toBe(valid);
  });

  it.each([
    ['', 'Escolha a data da reserva.'],
    ['2026-12-07', 'A data escolhida já passou.'],
    ['2027-02-07', 'Aceitamos reservas com até 60 dias de antecedência.'],
    ['2026-12-14', 'Estamos fechados neste dia. Funcionamos de terça a domingo.'],
  ])('rejeita a data "%s"', (date, message) => {
    const errors = validateReservation(makeReservationInput({ date }), now);
    expect(errors.date).toBe(message);
    // Sem data válida, o horário não é avaliado.
    expect(errors.time).toBeUndefined();
  });

  it('aceita o último dia da janela de reservas', () => {
    expect(validateReservation(makeReservationInput({ date: '2027-02-06', time: '20:00' }), now)).toEqual({});
  });

  it('exige um horário', () => {
    expect(validateReservation(makeReservationInput({ time: '' }), now).time).toBe('Escolha um horário.');
  });

  it('rejeita horários fora do funcionamento', () => {
    expect(validateReservation(makeReservationInput({ time: '23:45' }), now).time).toBe(
      'Horário fora do nosso funcionamento.',
    );
  });

  it('explica a antecedência mínima nas reservas para hoje', () => {
    const evening = localDate(2026, 12, 8, 19, 30);
    const today = makeReservationInput({ date: '2026-12-08', time: '20:00' });
    expect(validateReservation(today, evening).time).toBe(
      'Para hoje, reserve com pelo menos 60 minutos de antecedência.',
    );
    expect(validateReservation({ ...today, time: '20:30' }, evening)).toEqual({});
  });

  it.each([0, 13, 2.5])('rejeita %s pessoas', (people) => {
    expect(validateReservation(makeReservationInput({ people }), now).people).toBe(
      'Reservas online são para 1 a 12 pessoas.',
    );
  });

  it('aceita grupos de até 12 pessoas', () => {
    expect(validateReservation(makeReservationInput({ people: 12 }), now)).toEqual({});
  });

  it('exige um ambiente válido', () => {
    const input = makeReservationInput({ seating: 'cozinha' as Seating });
    expect(validateReservation(input, now).seating).toBe('Escolha um ambiente.');
  });

  it('limita o tamanho das observações', () => {
    const limit = makeReservationInput({ notes: 'a'.repeat(MAX_NOTES_LENGTH) });
    expect(validateReservation(limit, now)).toEqual({});
    expect(validateReservation({ ...limit, notes: `${limit.notes}a` }, now).notes).toBeDefined();
  });

  it('acumula todos os erros de uma vez', () => {
    const errors = validateReservation(makeReservationInput({ name: '', email: '', phone: '', date: '' }), now);
    expect(Object.keys(errors).sort()).toEqual(['date', 'email', 'name', 'phone']);
  });
});

describe('generateReservationCode', () => {
  it('gera códigos legíveis, sem 0/O e 1/I', () => {
    expect(generateReservationCode()).toMatch(/^TT-[A-HJ-NP-Z2-9]{6}$/);
  });

  it('é determinístico quando recebe o gerador aleatório', () => {
    expect(generateReservationCode(() => 0)).toBe('TT-AAAAAA');
    expect(generateReservationCode(() => 0.9999)).toBe('TT-999999');
  });
});

describe('createReservation', () => {
  it('limpa os campos de texto e registra código e data de criação', () => {
    const input = makeReservationInput({
      name: '  Ana Souza ',
      email: ' ana@exemplo.com ',
      notes: ' Mesa perto da janela ',
    });
    const reservation = createReservation(input, now, () => 0);
    expect(reservation).toMatchObject({
      name: 'Ana Souza',
      email: 'ana@exemplo.com',
      notes: 'Mesa perto da janela',
      code: 'TT-AAAAAA',
      createdAt: now.toISOString(),
    });
  });
});

const makeReservation = (code: string, date: string, time: string): Reservation => ({
  ...makeReservationInput({ date, time }),
  code,
  createdAt: now.toISOString(),
});

describe('getUpcomingReservations', () => {
  it('mantém as reservas de hoje em diante, em ordem cronológica', () => {
    const reservations = [
      makeReservation('C', '2026-12-12', '18:00'),
      makeReservation('PASSADA', '2026-12-01', '20:00'),
      makeReservation('B', '2026-12-10', '21:00'),
      makeReservation('A', '2026-12-10', '19:00'),
      makeReservation('HOJE', '2026-12-08', '22:00'),
    ];
    expect(getUpcomingReservations(reservations, now).map((r) => r.code)).toEqual(['HOJE', 'A', 'B', 'C']);
  });
});
