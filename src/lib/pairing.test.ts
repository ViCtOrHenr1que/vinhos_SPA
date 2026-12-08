import { describe, expect, it } from 'vitest';
import { DISHES } from '../data/pairing';
import { makeWine } from '../test/fixtures';
import type { PairingCategory } from '../types';
import { findCategory, getDishesByCategory, MAX_SCORE, recommendWines, scoreWine } from './pairing';

const carnes = findCategory('carnes-vermelhas') as PairingCategory;

describe('findCategory', () => {
  it('encontra a categoria pelo id', () => {
    expect(carnes.label).toBe('Carnes vermelhas');
  });

  it.each([null, undefined, '', 'sushi'])('retorna undefined para %o', (id) => {
    expect(findCategory(id)).toBeUndefined();
  });
});

describe('scoreWine', () => {
  it('soma indicação do sommelier, estilo e corpo ideais', () => {
    const wine = makeWine({ type: 'tinto', body: 'encorpado', pairings: ['carnes-vermelhas'] });
    expect(scoreWine(wine, carnes)).toEqual({
      score: MAX_SCORE,
      reasons: [
        'Indicação do nosso sommelier',
        'Estilo tinto combina com carnes vermelhas',
        'Corpo encorpado na medida certa',
      ],
    });
  });

  it('pontua estilo e corpo mesmo sem indicação do sommelier', () => {
    const wine = makeWine({ type: 'tinto', body: 'medio', pairings: [] });
    expect(scoreWine(wine, carnes).score).toBe(2);
  });

  it('não pontua um vinho sem afinidade', () => {
    const wine = makeWine({ type: 'branco', body: 'leve', pairings: [] });
    expect(scoreWine(wine, carnes)).toEqual({ score: 0, reasons: [] });
  });
});

describe('recommendWines', () => {
  const perfeito = makeWine({ id: 'perfeito', body: 'encorpado', pairings: ['carnes-vermelhas'], rating: 4.5 });
  const bom = makeWine({ id: 'bom', body: 'leve', pairings: ['carnes-vermelhas'], rating: 4.8, priceBottle: 120 });
  const semTaca = makeWine({ id: 'sem-taca', body: 'medio', pairings: ['carnes-vermelhas'], priceGlass: null });
  const branco = makeWine({ id: 'branco', type: 'branco', body: 'leve', pairings: ['carnes-vermelhas'] });
  const naoIndicado = makeWine({ id: 'nao-indicado', body: 'encorpado', pairings: [] });
  const wines = [naoIndicado, branco, bom, semTaca, perfeito];
  const noPreferences = { maxPrice: null, byGlass: false };

  it('recomenda apenas os rótulos indicados pelo sommelier, do mais compatível ao menos', () => {
    const result = recommendWines(wines, carnes, noPreferences);
    expect(result.map((r) => r.wine.id)).toEqual(['perfeito', 'sem-taca', 'bom', 'branco']);
  });

  it('calcula a compatibilidade em percentual', () => {
    const result = recommendWines(wines, carnes, noPreferences);
    expect(result.map((r) => r.match)).toEqual([100, 100, 80, 60]);
  });

  it('desempata pela avaliação da casa', () => {
    const melhor = makeWine({ id: 'melhor', body: 'encorpado', pairings: ['carnes-vermelhas'], rating: 4.9 });
    const result = recommendWines([perfeito, melhor], carnes, noPreferences);
    expect(result.map((r) => r.wine.id)).toEqual(['melhor', 'perfeito']);
  });

  it('respeita o preço máximo e a preferência por taça', () => {
    expect(recommendWines(wines, carnes, { maxPrice: 130, byGlass: false }).map((r) => r.wine.id)).toEqual(['bom']);
    expect(recommendWines(wines, carnes, { maxPrice: null, byGlass: true }).map((r) => r.wine.id)).not.toContain(
      'sem-taca',
    );
  });

  it('limita a quantidade de sugestões', () => {
    expect(recommendWines(wines, carnes, noPreferences, 2)).toHaveLength(2);
  });
});

describe('getDishesByCategory', () => {
  it('lista os petiscos da categoria', () => {
    expect(getDishesByCategory(DISHES, 'peixes').map((dish) => dish.id)).toEqual([
      'polvo-grelhado',
      'bolinho-bacalhau',
    ]);
  });

  it('retorna lista vazia quando não há petiscos', () => {
    expect(getDishesByCategory([], 'peixes')).toEqual([]);
  });
});
