import { describe, expect, it } from 'vitest';
import { localDate, makeWine } from '../test/fixtures';
import {
  applyFilters,
  DEFAULT_FILTERS,
  filterWines,
  filtersToParams,
  findWine,
  getCountries,
  getSimilarWines,
  getWineOfTheWeek,
  hasActiveFilters,
  matchesQuery,
  parseFilters,
  sortWines,
  type WineFilters,
} from './wines';

const malbec = makeWine({
  id: 'malbec',
  name: 'Altos Malbec',
  country: 'Argentina',
  region: 'Mendoza',
  grapes: ['Malbec'],
  priceBottle: 158,
  priceGlass: 32,
  rating: 4.5,
  featured: true,
});
const rose = makeWine({
  id: 'rose',
  name: 'Brisa Rosé',
  type: 'rose',
  country: 'França',
  region: 'Provence',
  grapes: ['Grenache', 'Cinsault'],
  priceBottle: 120,
  priceGlass: null,
  rating: 4.2,
});
const alvarinho = makeWine({
  id: 'alvarinho',
  name: 'Costa Alvarinho',
  type: 'branco',
  producer: 'Quinta do Mar',
  country: 'Portugal',
  region: 'Minho',
  grapes: ['Alvarinho'],
  priceBottle: 135,
  priceGlass: 28,
  rating: 4.5,
});
const nature = makeWine({
  id: 'nature',
  name: 'Serra Nature',
  type: 'espumante',
  country: 'Brasil',
  grapes: ['Chardonnay', 'Pinot Noir'],
  priceBottle: 210,
  priceGlass: 40,
  rating: 4.7,
  featured: true,
});

const WINES = [malbec, rose, alvarinho, nature];
const ids = (wines: { id: string }[]) => wines.map((wine) => wine.id);
const filters = (patch: Partial<WineFilters>): WineFilters => ({ ...DEFAULT_FILTERS, ...patch });

describe('matchesQuery', () => {
  it('aceita qualquer rótulo quando a busca está vazia', () => {
    expect(matchesQuery(rose, '   ')).toBe(true);
  });

  it('ignora acentos e maiúsculas', () => {
    expect(matchesQuery(rose, 'ROSE')).toBe(true);
    expect(matchesQuery(rose, 'rosé')).toBe(true);
  });

  it('procura em nome, produtor, região, país e uvas', () => {
    expect(matchesQuery(alvarinho, 'quinta minho')).toBe(true);
    expect(matchesQuery(nature, 'pinot')).toBe(true);
    expect(matchesQuery(malbec, 'argentina')).toBe(true);
  });

  it('exige que todos os termos sejam encontrados', () => {
    expect(matchesQuery(malbec, 'malbec frança')).toBe(false);
  });
});

describe('filterWines', () => {
  it('filtra por estilo', () => {
    expect(ids(filterWines(WINES, filters({ type: 'branco' })))).toEqual(['alvarinho']);
  });

  it('filtra por país', () => {
    expect(ids(filterWines(WINES, filters({ country: 'França' })))).toEqual(['rose']);
  });

  it('filtra pelo preço máximo da garrafa', () => {
    expect(ids(filterWines(WINES, filters({ maxPrice: 135 })))).toEqual(['rose', 'alvarinho']);
  });

  it('mantém apenas rótulos servidos em taça', () => {
    expect(ids(filterWines(WINES, filters({ byGlass: true })))).not.toContain('rose');
  });

  it('combina os filtros', () => {
    expect(ids(filterWines(WINES, filters({ maxPrice: 160, byGlass: true, query: 'a' })))).toEqual([
      'malbec',
      'alvarinho',
    ]);
  });
});

describe('sortWines', () => {
  it('ordena por preço crescente e decrescente', () => {
    expect(ids(sortWines(WINES, 'preco-asc'))).toEqual(['rose', 'alvarinho', 'malbec', 'nature']);
    expect(ids(sortWines(WINES, 'preco-desc'))).toEqual(['nature', 'malbec', 'alvarinho', 'rose']);
  });

  it('ordena por avaliação, desempatando pelo nome', () => {
    expect(ids(sortWines(WINES, 'avaliacao'))).toEqual(['nature', 'malbec', 'alvarinho', 'rose']);
  });

  it('ordena por nome', () => {
    expect(ids(sortWines(WINES, 'nome'))).toEqual(['malbec', 'rose', 'alvarinho', 'nature']);
  });

  it('coloca os destaques primeiro', () => {
    expect(ids(sortWines(WINES, 'destaque'))).toEqual(['nature', 'malbec', 'alvarinho', 'rose']);
  });

  it('desempata pelo nome em todas as ordenações', () => {
    const a = makeWine({ id: 'a', name: 'Alfa', priceBottle: 100, rating: 4 });
    const b = makeWine({ id: 'b', name: 'Beta', priceBottle: 100, rating: 4 });
    for (const sort of ['preco-asc', 'preco-desc', 'avaliacao', 'destaque'] as const) {
      expect(ids(sortWines([b, a], sort))).toEqual(['a', 'b']);
    }
  });

  it('não altera a lista original', () => {
    const original = [...WINES];
    sortWines(WINES, 'nome');
    expect(WINES).toEqual(original);
  });
});

describe('applyFilters', () => {
  it('filtra e ordena de uma vez', () => {
    expect(ids(applyFilters(WINES, filters({ byGlass: true, sort: 'preco-asc' })))).toEqual([
      'alvarinho',
      'malbec',
      'nature',
    ]);
  });
});

describe('hasActiveFilters', () => {
  it('ignora a ordenação e buscas em branco', () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);
    expect(hasActiveFilters(filters({ sort: 'nome', query: '   ' }))).toBe(false);
  });

  it.each<Partial<WineFilters>>([
    { query: 'malbec' },
    { type: 'tinto' },
    { country: 'Brasil' },
    { maxPrice: 200 },
    { byGlass: true },
  ])('detecta o filtro %o', (patch) => {
    expect(hasActiveFilters(filters(patch))).toBe(true);
  });
});

describe('getCountries', () => {
  it('lista os países sem repetição, em ordem alfabética', () => {
    expect(getCountries([...WINES, makeWine({ country: 'Argentina' })])).toEqual([
      'Argentina',
      'Brasil',
      'França',
      'Portugal',
    ]);
  });
});

describe('filtros na URL', () => {
  it('lê todos os filtros dos parâmetros', () => {
    const params = new URLSearchParams('q=malbec&tipo=tinto&pais=Argentina&preco=200&taca=1&ordem=nome');
    expect(parseFilters(params)).toEqual({
      query: 'malbec',
      type: 'tinto',
      country: 'Argentina',
      maxPrice: 200,
      byGlass: true,
      sort: 'nome',
    });
  });

  it('usa os valores padrão quando não há parâmetros', () => {
    expect(parseFilters(new URLSearchParams())).toEqual(DEFAULT_FILTERS);
  });

  it('ignora valores inválidos', () => {
    const params = new URLSearchParams('tipo=suco&ordem=aleatoria&preco=-5&taca=sim');
    expect(parseFilters(params)).toEqual(DEFAULT_FILTERS);
    expect(parseFilters(new URLSearchParams('preco=barato')).maxPrice).toBeNull();
  });

  it('serializa apenas o que difere do padrão', () => {
    expect(filtersToParams(DEFAULT_FILTERS).toString()).toBe('');
    expect(filtersToParams(filters({ type: 'rose', byGlass: true })).toString()).toBe('tipo=rose&taca=1');
  });

  it('preserva os espaços digitados na busca', () => {
    expect(filtersToParams(filters({ query: 'altos ' })).get('q')).toBe('altos ');
  });

  it('faz o caminho de ida e volta sem perder informação', () => {
    const original = filters({
      query: 'vale',
      type: 'espumante',
      country: 'Brasil',
      maxPrice: 300,
      byGlass: true,
      sort: 'preco-desc',
    });
    expect(parseFilters(filtersToParams(original))).toEqual(original);
  });
});

describe('findWine', () => {
  it('encontra pelo id', () => {
    expect(findWine(WINES, 'rose')).toBe(rose);
    expect(findWine(WINES, 'inexistente')).toBeUndefined();
    expect(findWine(WINES, undefined)).toBeUndefined();
  });
});

describe('getWineOfTheWeek', () => {
  it('escolhe entre os destaques e muda a cada semana', () => {
    // Referência do rodízio: segunda-feira, 5 de janeiro de 2026.
    expect(getWineOfTheWeek(WINES, localDate(2026, 1, 5))).toBe(malbec);
    expect(getWineOfTheWeek(WINES, localDate(2026, 1, 11))).toBe(malbec);
    expect(getWineOfTheWeek(WINES, localDate(2026, 1, 12))).toBe(nature);
    expect(getWineOfTheWeek(WINES, localDate(2026, 1, 19))).toBe(malbec);
  });

  it('funciona para datas anteriores à referência', () => {
    expect(getWineOfTheWeek(WINES, localDate(2025, 12, 29))).toBe(nature);
  });

  it('usa toda a carta quando não há destaques', () => {
    expect(getWineOfTheWeek([rose, alvarinho], localDate(2026, 1, 5))).toBe(rose);
  });

  it('retorna undefined para uma carta vazia', () => {
    expect(getWineOfTheWeek([], localDate(2026, 1, 5))).toBeUndefined();
  });
});

describe('getSimilarWines', () => {
  it('sugere rótulos do mesmo estilo com preço mais próximo', () => {
    const cheap = makeWine({ id: 'barato', priceBottle: 100 });
    const close = makeWine({ id: 'proximo', priceBottle: 160 });
    const near = makeWine({ id: 'perto', priceBottle: 150 });
    const pricey = makeWine({ id: 'caro', priceBottle: 300 });
    const result = getSimilarWines(malbec, [malbec, rose, cheap, close, near, pricey]);
    expect(ids(result)).toEqual(['proximo', 'perto', 'barato']);
  });

  it('respeita o limite e nunca sugere o próprio rótulo', () => {
    const result = getSimilarWines(malbec, [malbec, makeWine({ id: 'outro' })], 5);
    expect(ids(result)).toEqual(['outro']);
  });
});
