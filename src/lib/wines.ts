import type { Wine, WineType } from '../types';
import { daysBetween } from './dates';
import { normalizeText } from './format';
import { WINE_TYPES } from './labels';

export type SortOption = 'destaque' | 'preco-asc' | 'preco-desc' | 'avaliacao' | 'nome';

export const SORT_LABELS: Record<SortOption, string> = {
  destaque: 'Destaques',
  'preco-asc': 'Menor preço',
  'preco-desc': 'Maior preço',
  avaliacao: 'Melhor avaliação',
  nome: 'Nome (A–Z)',
};

export const PRICE_LIMITS = [130, 160, 200, 300] as const;

export interface WineFilters {
  query: string;
  type: WineType | 'todos';
  country: string;
  maxPrice: number | null;
  byGlass: boolean;
  sort: SortOption;
}

export const DEFAULT_FILTERS: WineFilters = {
  query: '',
  type: 'todos',
  country: '',
  maxPrice: null,
  byGlass: false,
  sort: 'destaque',
};

export function matchesQuery(wine: Wine, query: string): boolean {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = normalizeText(
    [wine.name, wine.producer, wine.region, wine.country, ...wine.grapes].join(' '),
  );
  return terms.every((term) => haystack.includes(term));
}

export function filterWines(wines: readonly Wine[], filters: WineFilters): Wine[] {
  return wines.filter(
    (wine) =>
      (filters.type === 'todos' || wine.type === filters.type) &&
      (filters.country === '' || wine.country === filters.country) &&
      (filters.maxPrice === null || wine.priceBottle <= filters.maxPrice) &&
      (!filters.byGlass || wine.priceGlass !== null) &&
      matchesQuery(wine, filters.query),
  );
}

const byName = (a: Wine, b: Wine) => a.name.localeCompare(b.name, 'pt-BR');

export function sortWines(wines: readonly Wine[], sort: SortOption): Wine[] {
  const sorted = [...wines];
  switch (sort) {
    case 'preco-asc':
      return sorted.sort((a, b) => a.priceBottle - b.priceBottle || byName(a, b));
    case 'preco-desc':
      return sorted.sort((a, b) => b.priceBottle - a.priceBottle || byName(a, b));
    case 'avaliacao':
      return sorted.sort((a, b) => b.rating - a.rating || byName(a, b));
    case 'nome':
      return sorted.sort(byName);
    case 'destaque':
      return sorted.sort(
        (a, b) =>
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          b.rating - a.rating ||
          byName(a, b),
      );
  }
}

export function applyFilters(wines: readonly Wine[], filters: WineFilters): Wine[] {
  return sortWines(filterWines(wines, filters), filters.sort);
}

export function hasActiveFilters(filters: WineFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.type !== DEFAULT_FILTERS.type ||
    filters.country !== DEFAULT_FILTERS.country ||
    filters.maxPrice !== DEFAULT_FILTERS.maxPrice ||
    filters.byGlass !== DEFAULT_FILTERS.byGlass
  );
}

export function getCountries(wines: readonly Wine[]): string[] {
  return [...new Set(wines.map((wine) => wine.country))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

const isSortOption = (value: string | null): value is SortOption =>
  value !== null && value in SORT_LABELS;

const isWineType = (value: string | null): value is WineType =>
  value !== null && (WINE_TYPES as string[]).includes(value);

/** Lê os filtros da URL (?q=&tipo=&pais=&preco=&taca=1&ordem=), ignorando valores inválidos. */
export function parseFilters(params: URLSearchParams): WineFilters {
  const type = params.get('tipo');
  const sort = params.get('ordem');
  const price = Number(params.get('preco'));
  return {
    query: params.get('q') ?? '',
    type: isWineType(type) ? type : 'todos',
    country: params.get('pais') ?? '',
    maxPrice: Number.isFinite(price) && price > 0 ? price : null,
    byGlass: params.get('taca') === '1',
    sort: isSortOption(sort) ? sort : 'destaque',
  };
}

/** Serializa apenas o que difere do padrão, para manter a URL curta e compartilhável. */
export function filtersToParams(filters: WineFilters): URLSearchParams {
  const params = new URLSearchParams();
  // Sem trim(): o campo de busca reflete a URL, e cortar o espaço impediria digitar "altos del".
  if (filters.query) params.set('q', filters.query);
  if (filters.type !== 'todos') params.set('tipo', filters.type);
  if (filters.country) params.set('pais', filters.country);
  if (filters.maxPrice !== null) params.set('preco', String(filters.maxPrice));
  if (filters.byGlass) params.set('taca', '1');
  if (filters.sort !== 'destaque') params.set('ordem', filters.sort);
  return params;
}

export function findWine(wines: readonly Wine[], id: string | undefined): Wine | undefined {
  return wines.find((wine) => wine.id === id);
}

/** O "vinho da semana" é escolhido entre os destaques e muda a cada 7 dias. */
export function getWineOfTheWeek(wines: readonly Wine[], date: Date): Wine | undefined {
  const pool = wines.filter((wine) => wine.featured);
  const candidates = pool.length > 0 ? pool : wines;
  if (candidates.length === 0) return undefined;
  // Referência: segunda-feira, 5 de janeiro de 2026.
  const week = Math.floor(daysBetween(new Date(2026, 0, 5), date) / 7);
  const index = ((week % candidates.length) + candidates.length) % candidates.length;
  return candidates[index];
}

/** Rótulos do mesmo estilo, priorizando a faixa de preço mais próxima. */
export function getSimilarWines(wine: Wine, wines: readonly Wine[], limit = 3): Wine[] {
  return wines
    .filter((other) => other.id !== wine.id && other.type === wine.type)
    .sort((a, b) => Math.abs(a.priceBottle - wine.priceBottle) - Math.abs(b.priceBottle - wine.priceBottle))
    .slice(0, limit);
}
