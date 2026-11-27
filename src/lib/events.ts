import type { BarEvent, EventKind, EventOccurrence } from '../types';
import { addDays, formatMonthYear, startOfDay, toISODate } from './dates';

export function occursOn(event: BarEvent, date: Date): boolean {
  const iso = toISODate(date);
  if (event.schedule.type === 'date') return event.schedule.date === iso;
  return event.schedule.weekday === date.getDay() && !(event.schedule.exceptions ?? []).includes(iso);
}

/** Expande a agenda (eventos semanais + datas especiais) para os próximos `days` dias. */
export function getOccurrences(events: readonly BarEvent[], from: Date, days: number): EventOccurrence[] {
  const start = startOfDay(from);
  const occurrences: EventOccurrence[] = [];

  for (let offset = 0; offset < days; offset++) {
    const day = addDays(start, offset);
    const iso = toISODate(day);
    for (const event of events) {
      if (occursOn(event, day)) {
        occurrences.push({ key: `${event.id}@${iso}`, date: iso, event });
      }
    }
  }

  return occurrences.sort((a, b) => a.date.localeCompare(b.date) || a.event.time.localeCompare(b.event.time));
}

export function filterByKind(occurrences: readonly EventOccurrence[], kind: EventKind | 'todos'): EventOccurrence[] {
  return kind === 'todos' ? [...occurrences] : occurrences.filter((o) => o.event.kind === kind);
}

export interface MonthGroup {
  key: string;
  label: string;
  items: EventOccurrence[];
}

export function groupByMonth(occurrences: readonly EventOccurrence[]): MonthGroup[] {
  const groups = new Map<string, MonthGroup>();
  for (const occurrence of occurrences) {
    const key = occurrence.date.slice(0, 7);
    let group = groups.get(key);
    if (!group) {
      group = { key, label: formatMonthYear(occurrence.date), items: [] };
      groups.set(key, group);
    }
    group.items.push(occurrence);
  }
  return [...groups.values()];
}
