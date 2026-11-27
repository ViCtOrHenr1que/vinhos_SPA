const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const decimalFormatter = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatRating(value: number): string {
  return decimalFormatter.format(value);
}

export function formatAlcohol(value: number): string {
  return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(value)}%`;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Minutos desde 00:00 → "17h", "23h30", "0h30" (aceita valores após a meia-noite). */
export function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return minutes === 0 ? `${hours}h` : `${hours}h${pad(minutes)}`;
}

/** Minutos desde 00:00 → "HH:MM". */
export function minutesToClock(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60) % 24;
  return `${pad(hours)}:${pad(totalMinutes % 60)}`;
}

/** "HH:MM" → minutos desde 00:00, ou `null` se inválido. */
export function clockToMinutes(clock: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(clock);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/** "20:00" → "20h"; "17:30" → "17h30". */
export function formatClock(clock: string): string {
  const minutes = clockToMinutes(clock);
  return minutes === null ? clock : formatMinutes(minutes);
}

/** Remove acentos e normaliza caixa, para buscas tolerantes ("rose" encontra "Rosé"). */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function onlyDigits(text: string): string {
  return text.replace(/\D/g, '');
}

/** Aplica máscara de telefone brasileiro: (51) 3333-4444 ou (51) 99999-8888. */
export function formatPhone(text: string): string {
  const digits = onlyDigits(text).slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);
  if (rest.length <= 4) return `(${ddd}) ${rest}`;
  const splitAt = digits.length === 11 ? 5 : 4;
  return `(${ddd}) ${rest.slice(0, splitAt)}-${rest.slice(splitAt)}`;
}
