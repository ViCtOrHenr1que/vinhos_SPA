import { PAIRING_CATEGORIES } from '../data/pairing';
import type { Dish, PairingCategory, PairingCategoryId, Wine } from '../types';
import { BODY_LABELS, WINE_TYPE_LABELS } from './labels';

export const MAX_SCORE = 5;

export interface PairingOptions {
  maxPrice: number | null;
  byGlass: boolean;
}

export interface Recommendation {
  wine: Wine;
  score: number;
  /** Compatibilidade de 0 a 100. */
  match: number;
  reasons: string[];
}

export function findCategory(id: string | null | undefined): PairingCategory | undefined {
  return PAIRING_CATEGORIES.find((category) => category.id === id);
}

/**
 * Pontuação de harmonização:
 *  +3 se o sommelier indica o rótulo para a categoria;
 *  +1 se o estilo (tinto, branco…) é o ideal para a categoria;
 *  +1 se o corpo do vinho é o ideal para a categoria.
 */
export function scoreWine(wine: Wine, category: PairingCategory): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  if (wine.pairings.includes(category.id)) {
    score += 3;
    reasons.push('Indicação do nosso sommelier');
  }
  if (category.idealTypes.includes(wine.type)) {
    score += 1;
    reasons.push(`Estilo ${WINE_TYPE_LABELS[wine.type].toLowerCase()} combina com ${category.label.toLowerCase()}`);
  }
  if (category.idealBodies.includes(wine.body)) {
    score += 1;
    reasons.push(`Corpo ${BODY_LABELS[wine.body].toLowerCase()} na medida certa`);
  }

  return { score, reasons };
}

/** Recomenda apenas rótulos indicados pelo sommelier, ordenados por compatibilidade e avaliação. */
export function recommendWines(
  wines: readonly Wine[],
  category: PairingCategory,
  options: PairingOptions,
  limit = 6,
): Recommendation[] {
  return wines
    .filter((wine) => wine.pairings.includes(category.id))
    .filter((wine) => options.maxPrice === null || wine.priceBottle <= options.maxPrice)
    .filter((wine) => !options.byGlass || wine.priceGlass !== null)
    .map((wine) => {
      const { score, reasons } = scoreWine(wine, category);
      return { wine, score, reasons, match: Math.round((score / MAX_SCORE) * 100) };
    })
    .sort((a, b) => b.score - a.score || b.wine.rating - a.wine.rating)
    .slice(0, limit);
}

export function getDishesByCategory(dishes: readonly Dish[], categoryId: PairingCategoryId): Dish[] {
  return dishes.filter((dish) => dish.category === categoryId);
}
