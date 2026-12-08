import { describe, expect, it } from 'vitest';
import { localDate, makeEvent } from '../test/fixtures';
import { filterByKind, getOccurrences, groupByMonth, occursOn } from './events';

const jazz = makeEvent({
  id: 'jazz',
  kind: 'musica',
  time: '20:00',
  schedule: { type: 'weekly', weekday: 4, exceptions: ['2026-12-24'] },
});
const degustacao = makeEvent({
  id: 'degustacao',
  kind: 'degustacao',
  time: '17:30',
  schedule: { type: 'weekly', weekday: 6 },
});
const ceia = makeEvent({
  id: 'ceia',
  kind: 'especial',
  time: '20:30',
  schedule: { type: 'date', date: '2026-12-19' },
});

describe('occursOn', () => {
  it('reconhece eventos semanais pelo dia da semana', () => {
    expect(occursOn(jazz, localDate(2026, 12, 10))).toBe(true);
    expect(occursOn(jazz, localDate(2026, 12, 9))).toBe(false);
  });

  it('respeita as exceções de eventos semanais', () => {
    expect(occursOn(jazz, localDate(2026, 12, 24))).toBe(false);
    expect(occursOn(jazz, localDate(2026, 12, 31))).toBe(true);
  });

  it('reconhece eventos com data marcada', () => {
    expect(occursOn(ceia, localDate(2026, 12, 19, 15, 0))).toBe(true);
    expect(occursOn(ceia, localDate(2026, 12, 26))).toBe(false);
  });
});

describe('getOccurrences', () => {
  const occurrences = getOccurrences([ceia, jazz, degustacao], localDate(2026, 12, 8, 14, 0), 14);

  it('expande a agenda dentro da janela de dias', () => {
    expect(occurrences.map((o) => o.key)).toEqual([
      'jazz@2026-12-10',
      'degustacao@2026-12-12',
      'jazz@2026-12-17',
      'degustacao@2026-12-19',
      'ceia@2026-12-19',
    ]);
  });

  it('ordena eventos do mesmo dia pelo horário', () => {
    const sameDay = occurrences.filter((o) => o.date === '2026-12-19');
    expect(sameDay.map((o) => o.event.time)).toEqual(['17:30', '20:30']);
  });

  it('retorna lista vazia para uma janela de zero dias', () => {
    expect(getOccurrences([jazz], localDate(2026, 12, 10), 0)).toEqual([]);
  });
});

describe('filterByKind', () => {
  const occurrences = getOccurrences([ceia, jazz, degustacao], localDate(2026, 12, 8), 14);

  it('retorna uma cópia de tudo quando o filtro é "todos"', () => {
    const result = filterByKind(occurrences, 'todos');
    expect(result).toEqual(occurrences);
    expect(result).not.toBe(occurrences);
  });

  it('filtra pelo tipo de evento', () => {
    expect(filterByKind(occurrences, 'especial').map((o) => o.event.id)).toEqual(['ceia']);
  });
});

describe('groupByMonth', () => {
  it('agrupa por mês, em ordem, com o nome do mês', () => {
    const occurrences = getOccurrences([jazz], localDate(2026, 12, 20), 28);
    const groups = groupByMonth(occurrences);
    expect(groups.map((g) => g.label)).toEqual(['dezembro de 2026', 'janeiro de 2027']);
    expect(groups.map((g) => g.items.length)).toEqual([1, 2]);
  });

  it('retorna lista vazia sem ocorrências', () => {
    expect(groupByMonth([])).toEqual([]);
  });
});
