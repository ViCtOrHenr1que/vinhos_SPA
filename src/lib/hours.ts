import { OPENING_HOURS } from '../data/bar';
import type { Shift, WeeklyHours } from '../types';
import { formatMinutes, minutesToClock } from './format';
import { WEEKDAY_WITH_ARTICLE } from './labels';

const MINUTES_IN_DAY = 24 * 60;

/** Última reserva aceita: 1h30 antes do fechamento. */
export const LAST_SEATING_BEFORE_CLOSE = 90;
export const SLOT_INTERVAL = 30;

export interface OpenStatus {
  isOpen: boolean;
  label: string;
}

export function getShift(weekday: number, hours: WeeklyHours = OPENING_HOURS): Shift | null {
  return hours[weekday] ?? null;
}

/**
 * Informa se o bar está aberto em `now`, considerando turnos que
 * atravessam a meia-noite (ex.: sexta 17h → sábado 0h30).
 */
export function getOpenStatus(now: Date, hours: WeeklyHours = OPENING_HOURS): OpenStatus {
  const weekday = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();

  const previous = getShift((weekday + 6) % 7, hours);
  if (previous && previous.close > MINUTES_IN_DAY && minutes < previous.close - MINUTES_IN_DAY) {
    return { isOpen: true, label: `Aberto agora · fecha às ${formatMinutes(previous.close)}` };
  }

  const today = getShift(weekday, hours);
  if (today && minutes >= today.open && minutes < today.close) {
    return { isOpen: true, label: `Aberto agora · fecha às ${formatMinutes(today.close)}` };
  }

  if (today && minutes < today.open) {
    return { isOpen: false, label: `Fechado · abre hoje às ${formatMinutes(today.open)}` };
  }

  for (let offset = 1; offset <= 7; offset++) {
    const day = (weekday + offset) % 7;
    const shift = getShift(day, hours);
    if (shift) {
      const when = offset === 1 ? 'amanhã' : WEEKDAY_WITH_ARTICLE[day];
      return { isOpen: false, label: `Fechado · abre ${when} às ${formatMinutes(shift.open)}` };
    }
  }

  return { isOpen: false, label: 'Fechado' };
}

/** Horários disponíveis para reserva em uma data, de 30 em 30 minutos. */
export function getTimeSlots(date: Date, hours: WeeklyHours = OPENING_HOURS): string[] {
  const shift = getShift(date.getDay(), hours);
  if (!shift) return [];
  const slots: string[] = [];
  for (let t = shift.open; t <= shift.close - LAST_SEATING_BEFORE_CLOSE; t += SLOT_INTERVAL) {
    slots.push(minutesToClock(t));
  }
  return slots;
}

/** "17h – 23h30" ou "Fechado". */
export function formatShift(shift: Shift | null): string {
  return shift ? `${formatMinutes(shift.open)} – ${formatMinutes(shift.close)}` : 'Fechado';
}
