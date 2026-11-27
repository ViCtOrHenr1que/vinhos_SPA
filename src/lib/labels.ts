import type { EventKind, Seating, WineBody, WineType } from '../types';

export const WINE_TYPE_LABELS: Record<WineType, string> = {
  tinto: 'Tinto',
  branco: 'Branco',
  rose: 'Rosé',
  espumante: 'Espumante',
  sobremesa: 'Sobremesa',
};

export const WINE_TYPES = Object.keys(WINE_TYPE_LABELS) as WineType[];

export const BODY_LABELS: Record<WineBody, string> = {
  leve: 'Leve',
  medio: 'Médio',
  encorpado: 'Encorpado',
};

export const BODY_LEVEL: Record<WineBody, number> = {
  leve: 1,
  medio: 2,
  encorpado: 3,
};

export const EVENT_KIND_LABELS: Record<EventKind, string> = {
  degustacao: 'Degustação',
  musica: 'Música ao vivo',
  curso: 'Curso',
  especial: 'Especial',
};

export const SEATING_LABELS: Record<Seating, string> = {
  salao: 'Salão',
  varanda: 'Varanda',
  balcao: 'Balcão do sommelier',
};

export const OCCASIONS = ['Aniversário', 'Encontro', 'Negócios', 'Comemoração', 'Outra'] as const;

export const WEEKDAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'] as const;

/** "no domingo", "na segunda"… usado em frases como "abre na terça às 17h". */
export const WEEKDAY_WITH_ARTICLE = [
  'no domingo',
  'na segunda',
  'na terça',
  'na quarta',
  'na quinta',
  'na sexta',
  'no sábado',
] as const;
