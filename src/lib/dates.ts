const pad = (n: number) => String(n).padStart(2, '0');

/** Data local → "AAAA-MM-DD" (sem conversão de fuso, ao contrário de toISOString). */
export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "AAAA-MM-DD" → Date local à meia-noite, ou `null` se a data não existir. */
export function parseISODate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  const sameDate = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return sameDate ? date : null;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Diferença em dias de calendário (b - a), imune ao horário de verão. */
export function daysBetween(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86_400_000);
}

function format(iso: string, options: Intl.DateTimeFormatOptions): string {
  const date = parseISODate(iso);
  return date ? new Intl.DateTimeFormat('pt-BR', options).format(date) : iso;
}

/** "sábado, 5 de dezembro" */
export function formatLongDate(iso: string): string {
  return format(iso, { weekday: 'long', day: 'numeric', month: 'long' });
}

/** "05/12/2026" */
export function formatShortDate(iso: string): string {
  return format(iso, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** "dezembro de 2026" */
export function formatMonthYear(iso: string): string {
  return format(iso, { month: 'long', year: 'numeric' });
}

/** "sáb" */
export function formatWeekdayShort(iso: string): string {
  return format(iso, { weekday: 'short' }).replace('.', '');
}

/** "dez" */
export function formatMonthShort(iso: string): string {
  return format(iso, { month: 'short' }).replace('.', '');
}
