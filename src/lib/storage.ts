/**
 * Acesso seguro ao localStorage: em modo privado, com cookies bloqueados
 * ou com dados corrompidos, a aplicação continua funcionando sem persistência.
 */
export function readJSON<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem armazenamento disponível: o estado vale apenas para esta sessão.
  }
}

export const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

export const STORAGE_KEYS = {
  favorites: 'tt:favoritos',
  reservations: 'tt:reservas',
} as const;
