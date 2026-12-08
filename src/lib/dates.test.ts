import { describe, expect, it } from 'vitest';
import { localDate } from '../test/fixtures';
import {
  addDays,
  daysBetween,
  formatLongDate,
  formatMonthShort,
  formatMonthYear,
  formatShortDate,
  formatWeekdayShort,
  parseISODate,
  startOfDay,
  toISODate,
} from './dates';

describe('toISODate', () => {
  it('formata a data local como AAAA-MM-DD, com zeros à esquerda', () => {
    expect(toISODate(localDate(2026, 1, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('parseISODate', () => {
  it('converte uma data válida para a meia-noite local', () => {
    expect(parseISODate('2026-12-10')).toEqual(localDate(2026, 12, 10));
  });

  it.each(['', 'abc', '10/12/2026', '2026-1-5', '2026-02-30', '2026-13-01', '2026-12-10T20:00'])(
    'rejeita o valor inválido "%s"',
    (value) => {
      expect(parseISODate(value)).toBeNull();
    },
  );
});

describe('startOfDay', () => {
  it('zera o horário sem mudar o dia', () => {
    expect(startOfDay(localDate(2026, 12, 8, 22, 45))).toEqual(localDate(2026, 12, 8));
  });
});

describe('addDays', () => {
  it('soma dias atravessando mês e ano', () => {
    expect(toISODate(addDays(localDate(2026, 12, 30), 3))).toBe('2027-01-02');
  });

  it('aceita valores negativos', () => {
    expect(toISODate(addDays(localDate(2026, 3, 1), -1))).toBe('2026-02-28');
  });

  it('não altera a data original', () => {
    const original = localDate(2026, 12, 8);
    addDays(original, 10);
    expect(toISODate(original)).toBe('2026-12-08');
  });
});

describe('daysBetween', () => {
  it('conta dias de calendário, ignorando o horário', () => {
    expect(daysBetween(localDate(2026, 12, 8, 23, 0), localDate(2026, 12, 9, 1, 0))).toBe(1);
    expect(daysBetween(localDate(2026, 12, 8, 1, 0), localDate(2026, 12, 8, 23, 0))).toBe(0);
  });

  it('retorna valores negativos quando a segunda data é anterior', () => {
    expect(daysBetween(localDate(2026, 12, 10), localDate(2026, 12, 8))).toBe(-2);
  });
});

describe('formatação de datas em pt-BR', () => {
  it('formata a data por extenso', () => {
    expect(formatLongDate('2026-12-10')).toBe('quinta-feira, 10 de dezembro');
  });

  it('formata a data curta', () => {
    expect(formatShortDate('2026-12-10')).toBe('10/12/2026');
  });

  it('formata mês e ano', () => {
    expect(formatMonthYear('2026-12-10')).toBe('dezembro de 2026');
  });

  it('abrevia dia da semana e mês sem o ponto final', () => {
    expect(formatWeekdayShort('2026-12-10')).toBe('qui');
    expect(formatMonthShort('2026-12-10')).toBe('dez');
  });

  it('devolve o texto original quando a data é inválida', () => {
    expect(formatLongDate('sem-data')).toBe('sem-data');
  });
});
