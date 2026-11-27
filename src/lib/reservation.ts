import type { Reservation, ReservationInput } from '../types';
import { addDays, daysBetween, parseISODate, startOfDay, toISODate } from './dates';
import { clockToMinutes, onlyDigits } from './format';
import { getTimeSlots } from './hours';
import { SEATING_LABELS } from './labels';

export const MIN_PEOPLE = 1;
export const MAX_PEOPLE = 12;
/** Acima deste número, a casa entra em contato para confirmar. */
export const LARGE_GROUP = 8;
export const MAX_ADVANCE_DAYS = 60;
/** Reservas para o mesmo dia exigem esta antecedência mínima. */
export const MIN_NOTICE_MINUTES = 60;
export const MAX_NOTES_LENGTH = 300;

export type ReservationErrors = Partial<Record<keyof ReservationInput, string>>;

export const EMPTY_RESERVATION: ReservationInput = {
  name: '',
  email: '',
  phone: '',
  date: '',
  time: '',
  people: 2,
  seating: 'salao',
  occasion: '',
  notes: '',
};

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function getBookingWindow(now: Date): { min: string; max: string } {
  return { min: toISODate(now), max: toISODate(addDays(now, MAX_ADVANCE_DAYS)) };
}

/** Horários ainda reserváveis na data, respeitando a antecedência mínima quando a data é hoje. */
export function getAvailableSlots(dateIso: string, now: Date): string[] {
  const date = parseISODate(dateIso);
  if (!date) return [];
  const slots = getTimeSlots(date);
  if (daysBetween(now, date) !== 0) return slots;
  const earliest = now.getHours() * 60 + now.getMinutes() + MIN_NOTICE_MINUTES;
  return slots.filter((slot) => (clockToMinutes(slot) ?? 0) >= earliest);
}

export function validateReservation(input: ReservationInput, now: Date): ReservationErrors {
  const errors: ReservationErrors = {};

  if (input.name.trim().length < 3) {
    errors.name = 'Informe seu nome (mínimo de 3 letras).';
  }

  if (!isValidEmail(input.email)) {
    errors.email = 'Informe um e-mail válido, como nome@exemplo.com.';
  }

  const phoneDigits = onlyDigits(input.phone).length;
  if (phoneDigits < 10 || phoneDigits > 11) {
    errors.phone = 'Informe um telefone com DDD, como (51) 99999-8888.';
  }

  const date = parseISODate(input.date);
  if (!date) {
    errors.date = 'Escolha a data da reserva.';
  } else {
    const diff = daysBetween(startOfDay(now), date);
    if (diff < 0) {
      errors.date = 'A data escolhida já passou.';
    } else if (diff > MAX_ADVANCE_DAYS) {
      errors.date = `Aceitamos reservas com até ${MAX_ADVANCE_DAYS} dias de antecedência.`;
    } else if (getTimeSlots(date).length === 0) {
      errors.date = 'Estamos fechados neste dia. Funcionamos de terça a domingo.';
    }
  }

  if (!errors.date && date) {
    if (!input.time) {
      errors.time = 'Escolha um horário.';
    } else if (!getAvailableSlots(input.date, now).includes(input.time)) {
      errors.time =
        daysBetween(now, date) === 0
          ? `Para hoje, reserve com pelo menos ${MIN_NOTICE_MINUTES} minutos de antecedência.`
          : 'Horário fora do nosso funcionamento.';
    }
  }

  if (!Number.isInteger(input.people) || input.people < MIN_PEOPLE || input.people > MAX_PEOPLE) {
    errors.people = `Reservas online são para ${MIN_PEOPLE} a ${MAX_PEOPLE} pessoas.`;
  }

  if (!(input.seating in SEATING_LABELS)) {
    errors.seating = 'Escolha um ambiente.';
  }

  if (input.notes.length > MAX_NOTES_LENGTH) {
    errors.notes = `Use no máximo ${MAX_NOTES_LENGTH} caracteres.`;
  }

  return errors;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Código curto e legível (sem 0/O e 1/I), ex.: "TT-7KQ2M9". */
export function generateReservationCode(random: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)] ?? 'X';
  }
  return `TT-${code}`;
}

export function createReservation(input: ReservationInput, now: Date, random?: () => number): Reservation {
  return {
    ...input,
    name: input.name.trim(),
    email: input.email.trim(),
    notes: input.notes.trim(),
    code: generateReservationCode(random),
    createdAt: now.toISOString(),
  };
}

/** Reservas de hoje em diante, em ordem cronológica. */
export function getUpcomingReservations(reservations: readonly Reservation[], now: Date): Reservation[] {
  const today = toISODate(now);
  return reservations
    .filter((r) => r.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}
