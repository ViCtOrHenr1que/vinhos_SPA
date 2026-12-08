import { vi } from 'vitest';
import type { BarEvent, ReservationInput, Wine } from '../types';

/** Cria uma data local; `month` vai de 1 a 12 para facilitar a leitura dos testes. */
export function localDate(year: number, month: number, day: number, hours = 0, minutes = 0): Date {
  return new Date(year, month - 1, day, hours, minutes);
}

/**
 * Datas de referência usadas nos testes (dezembro de 2026):
 * ter 8 · qua 9 · qui 10 · sex 11 · sáb 12 · dom 13 · seg 14 (fechado).
 */
export const TUESDAY_MORNING = localDate(2026, 12, 8, 10, 0);

/** Congela apenas o relógio (`Date`), mantendo os timers reais usados pelo user-event. */
export function freezeTime(date: Date): void {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(date);
}

export function makeWine(overrides: Partial<Wine> = {}): Wine {
  return {
    id: 'vinho-teste',
    name: 'Vinho Teste',
    producer: 'Vinícola Teste',
    type: 'tinto',
    grapes: ['Merlot'],
    country: 'Brasil',
    region: 'Serra Gaúcha',
    vintage: 2022,
    alcohol: 13,
    body: 'medio',
    priceGlass: 30,
    priceBottle: 150,
    rating: 4,
    description: 'Rótulo usado nos testes.',
    tastingNotes: ['Cereja'],
    pairings: [],
    ...overrides,
  };
}

export function makeEvent(overrides: Partial<BarEvent> = {}): BarEvent {
  return {
    id: 'evento-teste',
    title: 'Evento Teste',
    description: 'Evento usado nos testes.',
    kind: 'degustacao',
    time: '20:00',
    price: null,
    schedule: { type: 'date', date: '2026-12-10' },
    ...overrides,
  };
}

export function makeReservationInput(overrides: Partial<ReservationInput> = {}): ReservationInput {
  return {
    name: 'Ana Souza',
    email: 'ana@exemplo.com',
    phone: '(51) 99999-8888',
    date: '2026-12-10',
    time: '20:00',
    people: 2,
    seating: 'salao',
    occasion: '',
    notes: '',
    ...overrides,
  };
}
