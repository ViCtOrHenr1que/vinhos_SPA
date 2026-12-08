import { describe, expect, it } from 'vitest';
import { localDate } from '../test/fixtures';
import type { WeeklyHours } from '../types';
import { formatShift, getOpenStatus, getShift, getTimeSlots } from './hours';

describe('getShift', () => {
  it('retorna o turno do dia ou null quando a casa está fechada', () => {
    expect(getShift(2)).toEqual({ open: 17 * 60, close: 23 * 60 + 30 });
    expect(getShift(1)).toBeNull();
  });

  it('retorna null para um dia inexistente', () => {
    expect(getShift(9)).toBeNull();
  });
});

describe('getOpenStatus', () => {
  it('indica aberto durante o turno, com o horário de fechamento', () => {
    expect(getOpenStatus(localDate(2026, 12, 8, 18, 0))).toEqual({
      isOpen: true,
      label: 'Aberto agora · fecha às 23h30',
    });
  });

  it('considera o turno de sexta que atravessa a meia-noite', () => {
    expect(getOpenStatus(localDate(2026, 12, 12, 0, 15))).toEqual({
      isOpen: true,
      label: 'Aberto agora · fecha às 0h30',
    });
  });

  it('considera o turno de sábado que atravessa a meia-noite de domingo', () => {
    expect(getOpenStatus(localDate(2026, 12, 13, 0, 20)).isOpen).toBe(true);
  });

  it('indica que abre mais tarde no mesmo dia', () => {
    expect(getOpenStatus(localDate(2026, 12, 8, 10, 0))).toEqual({
      isOpen: false,
      label: 'Fechado · abre hoje às 17h',
    });
    expect(getOpenStatus(localDate(2026, 12, 12, 0, 45)).label).toBe('Fechado · abre hoje às 17h');
  });

  it('trata o horário de fechamento como fechado', () => {
    expect(getOpenStatus(localDate(2026, 12, 8, 23, 30))).toEqual({
      isOpen: false,
      label: 'Fechado · abre amanhã às 17h',
    });
  });

  it('na segunda-feira (fechado), indica a abertura de terça como "amanhã"', () => {
    expect(getOpenStatus(localDate(2026, 12, 14, 12, 0)).label).toBe('Fechado · abre amanhã às 17h');
  });

  it('depois do domingo, pula a segunda e indica a terça pelo nome', () => {
    expect(getOpenStatus(localDate(2026, 12, 13, 23, 0)).label).toBe('Fechado · abre na terça às 17h');
  });

  it('aceita uma grade de horários personalizada', () => {
    const onlyThursday: WeeklyHours = [null, null, null, null, { open: 19 * 60, close: 22 * 60 }, null, null];
    expect(getOpenStatus(localDate(2026, 12, 11, 20, 0), onlyThursday).label).toBe(
      'Fechado · abre na quinta às 19h',
    );
  });

  it('retorna apenas "Fechado" quando não há nenhum turno', () => {
    const closed: WeeklyHours = [null, null, null, null, null, null, null];
    expect(getOpenStatus(localDate(2026, 12, 8, 20, 0), closed)).toEqual({ isOpen: false, label: 'Fechado' });
  });
});

describe('getTimeSlots', () => {
  it('gera horários de 30 em 30 minutos até 1h30 antes de fechar', () => {
    const slots = getTimeSlots(localDate(2026, 12, 8));
    expect(slots).toHaveLength(11);
    expect(slots[0]).toBe('17:00');
    expect(slots.at(-1)).toBe('22:00');
  });

  it('estende os horários nos dias que fecham após a meia-noite', () => {
    expect(getTimeSlots(localDate(2026, 12, 11)).at(-1)).toBe('23:00');
  });

  it('respeita o horário de domingo', () => {
    const slots = getTimeSlots(localDate(2026, 12, 13));
    expect(slots[0]).toBe('16:00');
    expect(slots.at(-1)).toBe('20:30');
  });

  it('não oferece horários quando a casa está fechada', () => {
    expect(getTimeSlots(localDate(2026, 12, 14))).toEqual([]);
  });
});

describe('formatShift', () => {
  it('formata o turno ou indica fechado', () => {
    expect(formatShift({ open: 17 * 60, close: 24 * 60 + 30 })).toBe('17h – 0h30');
    expect(formatShift(null)).toBe('Fechado');
  });
});
