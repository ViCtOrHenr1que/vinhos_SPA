import { describe, expect, it } from 'vitest';
import {
  clockToMinutes,
  formatAlcohol,
  formatClock,
  formatCurrency,
  formatMinutes,
  formatPhone,
  formatRating,
  minutesToClock,
  normalizeText,
  onlyDigits,
} from './format';

describe('formatação numérica', () => {
  it('formata valores em reais', () => {
    // O Intl usa espaço não separável entre "R$" e o número.
    expect(formatCurrency(185)).toMatch(/^R\$\s185,00$/);
    expect(formatCurrency(1234.5)).toMatch(/^R\$\s1\.234,50$/);
  });

  it('formata a avaliação sempre com uma casa decimal', () => {
    expect(formatRating(4.6)).toBe('4,6');
    expect(formatRating(5)).toBe('5,0');
  });

  it('formata o teor alcoólico sem casas desnecessárias', () => {
    expect(formatAlcohol(14.5)).toBe('14,5%');
    expect(formatAlcohol(14)).toBe('14%');
  });
});

describe('horários', () => {
  it.each([
    [17 * 60, '17h'],
    [23 * 60 + 30, '23h30'],
    [24 * 60, '0h'],
    [24 * 60 + 30, '0h30'],
  ])('formatMinutes(%i) = "%s"', (minutes, expected) => {
    expect(formatMinutes(minutes)).toBe(expected);
  });

  it.each([
    [17 * 60, '17:00'],
    [9 * 60 + 5, '09:05'],
    [24 * 60 + 30, '00:30'],
  ])('minutesToClock(%i) = "%s"', (minutes, expected) => {
    expect(minutesToClock(minutes)).toBe(expected);
  });

  it('converte "HH:MM" em minutos', () => {
    expect(clockToMinutes('00:00')).toBe(0);
    expect(clockToMinutes('20:30')).toBe(1230);
  });

  it.each(['', '9:00', '24:00', '12:60', '20h30'])('rejeita o horário inválido "%s"', (clock) => {
    expect(clockToMinutes(clock)).toBeNull();
  });

  it('exibe horários no formato da casa', () => {
    expect(formatClock('20:00')).toBe('20h');
    expect(formatClock('17:30')).toBe('17h30');
    expect(formatClock('inválido')).toBe('inválido');
  });
});

describe('texto', () => {
  it('remove acentos, espaços nas pontas e maiúsculas', () => {
    expect(normalizeText('  Rosé CHÂTEAU Carménère ')).toBe('rose chateau carmenere');
  });

  it('mantém apenas os dígitos', () => {
    expect(onlyDigits('(51) 99999-8888')).toBe('51999998888');
    expect(onlyDigits('sem números')).toBe('');
  });
});

describe('formatPhone', () => {
  it.each([
    ['', ''],
    ['abc', ''],
    ['5', '(5'],
    ['51', '(51'],
    ['513', '(51) 3'],
    ['513333', '(51) 3333'],
    ['5133334', '(51) 3333-4'],
    ['5133334444', '(51) 3333-4444'],
    ['51999998888', '(51) 99999-8888'],
    ['(51) 99999-8888', '(51) 99999-8888'],
    ['519999988881234', '(51) 99999-8888'],
  ])('formatPhone("%s") = "%s"', (input, expected) => {
    expect(formatPhone(input)).toBe(expected);
  });
});
