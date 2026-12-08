/**
 * Testes de integridade dos dados da carta, da agenda e da harmonização.
 * Como não há backend, um erro de digitação nestes arquivos chegaria direto
 * ao usuário; estes testes barram a publicação de dados inconsistentes.
 */
import { describe, expect, it } from 'vitest';
import { clockToMinutes } from '../lib/format';
import { getShift } from '../lib/hours';
import { parseISODate } from '../lib/dates';
import { recommendWines } from '../lib/pairing';
import { AD_CREATIVES, OPENING_HOURS } from './bar';
import { EVENTS } from './events';
import { DISHES, PAIRING_CATEGORIES } from './pairing';
import { WINES } from './wines';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const categoryIds = new Set(PAIRING_CATEGORIES.map((category) => category.id));
const duplicates = (values: string[]) => values.filter((value, index) => values.indexOf(value) !== index);

describe('carta de vinhos', () => {
  it('possui ids únicos, em formato de URL', () => {
    const ids = WINES.map((wine) => wine.id);
    expect(duplicates(ids)).toEqual([]);
    for (const id of ids) expect(id).toMatch(SLUG);
  });

  it.each(WINES.map((wine) => [wine.id, wine] as const))('%s tem dados consistentes', (_id, wine) => {
    expect(wine.name.trim()).not.toBe('');
    expect(wine.grapes.length).toBeGreaterThan(0);
    expect(wine.tastingNotes.length).toBeGreaterThan(0);
    expect(wine.rating).toBeGreaterThanOrEqual(0);
    expect(wine.rating).toBeLessThanOrEqual(5);
    expect(wine.alcohol).toBeGreaterThan(5);
    expect(wine.alcohol).toBeLessThan(25);
    expect(wine.priceBottle).toBeGreaterThan(0);
    // Rótulos vendidos só em garrafa (taça null) e sem safra (NV) passam pelas regras abaixo.
    expect(wine.priceGlass ?? 0).toBeLessThan(wine.priceBottle);
    expect(wine.vintage ?? 0).toBeLessThanOrEqual(new Date().getFullYear());
    expect(wine.pairings.length).toBeGreaterThan(0);
    for (const pairing of wine.pairings) expect(categoryIds).toContain(pairing);
  });

  it('possui rótulos em destaque para o "vinho da semana"', () => {
    expect(WINES.some((wine) => wine.featured)).toBe(true);
  });
});

describe('harmonização', () => {
  it('possui categorias e petiscos com ids únicos', () => {
    expect(duplicates(PAIRING_CATEGORIES.map((category) => category.id))).toEqual([]);
    expect(duplicates(DISHES.map((dish) => dish.id))).toEqual([]);
  });

  it('associa cada petisco a uma categoria existente e com preço', () => {
    for (const dish of DISHES) {
      expect(categoryIds).toContain(dish.category);
      expect(dish.price).toBeGreaterThan(0);
    }
  });

  it.each(PAIRING_CATEGORIES.map((category) => [category.label, category] as const))(
    'recomenda ao menos um vinho para "%s"',
    (_label, category) => {
      expect(recommendWines(WINES, category, { maxPrice: null, byGlass: false }).length).toBeGreaterThan(0);
    },
  );
});

describe('agenda de eventos', () => {
  it('possui ids únicos', () => {
    expect(duplicates(EVENTS.map((event) => event.id))).toEqual([]);
  });

  it.each(EVENTS.map((event) => [event.id, event] as const))(
    '%s acontece em um dia e horário em que a casa está aberta',
    (_id, event) => {
      const start = clockToMinutes(event.time);
      expect(start).not.toBeNull();

      const dates =
        event.schedule.type === 'date'
          ? [parseISODate(event.schedule.date)]
          : (event.schedule.exceptions ?? []).map(parseISODate);
      for (const date of dates) expect(date).not.toBeNull();

      const weekday =
        event.schedule.type === 'weekly'
          ? event.schedule.weekday
          : (parseISODate(event.schedule.date) as Date).getDay();
      const shift = getShift(weekday);
      expect(shift).not.toBeNull();
      expect(start).toBeGreaterThanOrEqual(shift?.open ?? Infinity);
      expect(start).toBeLessThan(shift?.close ?? -Infinity);
    },
  );

  it('registra exceções de eventos semanais no mesmo dia da semana do evento', () => {
    for (const event of EVENTS) {
      if (event.schedule.type !== 'weekly') continue;
      for (const exception of event.schedule.exceptions ?? []) {
        expect(parseISODate(exception)?.getDay()).toBe(event.schedule.weekday);
      }
    }
  });
});

describe('funcionamento e anúncios', () => {
  it('define o horário dos 7 dias da semana, com abertura antes do fechamento', () => {
    expect(OPENING_HOURS).toHaveLength(7);
    const shifts = OPENING_HOURS.filter((shift) => shift !== null);
    expect(shifts.length).toBeGreaterThan(0);
    for (const shift of shifts) expect(shift.open).toBeLessThan(shift.close);
  });

  it('possui peças publicitárias com ids únicos', () => {
    expect(AD_CREATIVES.length).toBeGreaterThan(0);
    expect(duplicates(AD_CREATIVES.map((ad) => ad.id))).toEqual([]);
  });
});
