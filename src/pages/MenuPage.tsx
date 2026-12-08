import { Fragment, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { AdSlot } from '../components/AdSlot';
import { EmptyState } from '../components/EmptyState';
import { SearchIcon } from '../components/Icons';
import { PageHeader } from '../components/PageHeader';
import { WineCard } from '../components/WineCard';
import { WINES } from '../data/wines';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatCurrency } from '../lib/format';
import { WINE_TYPE_LABELS, WINE_TYPES } from '../lib/labels';
import {
  applyFilters,
  DEFAULT_FILTERS,
  filtersToParams,
  getCountries,
  hasActiveFilters,
  parseFilters,
  PRICE_LIMITS,
  SORT_LABELS,
  type SortOption,
  type WineFilters,
} from '../lib/wines';

/** Posição do anúncio dentro da grade de resultados. */
const AD_POSITION = 6;
const COUNTRIES = getCountries(WINES);

export function MenuPage() {
  useDocumentTitle('Carta de vinhos');
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);
  const results = useMemo(() => applyFilters(WINES, filters), [filters]);

  const update = (patch: Partial<WineFilters>) => {
    setParams(filtersToParams({ ...filters, ...patch }), { replace: true });
  };

  const typeOptions = ['todos', ...WINE_TYPES] as const;

  return (
    <>
      <PageHeader
        eyebrow="Carta"
        title="Carta de vinhos"
        lead="Taças de 150 ml e garrafas de 750 ml. A carta muda conforme as safras chegam à adega."
      />

      <section className="section section--tight">
        <div className="container">
          <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
            <div className="filters__search">
              <label htmlFor="busca" className="sr-only">
                Buscar por nome, uva, região ou produtor
              </label>
              <SearchIcon size={18} />
              <input
                id="busca"
                type="search"
                placeholder="Buscar por nome, uva, região ou produtor"
                value={filters.query}
                onChange={(e) => update({ query: e.target.value })}
                autoComplete="off"
              />
            </div>

            <fieldset className="chips" aria-label="Estilo">
              <legend className="sr-only">Estilo do vinho</legend>
              {typeOptions.map((type) => (
                <button
                  key={type}
                  type="button"
                  className="chip"
                  aria-pressed={filters.type === type}
                  onClick={() => update({ type })}
                >
                  {type === 'todos' ? 'Todos' : WINE_TYPE_LABELS[type]}
                </button>
              ))}
            </fieldset>

            <div className="filters__row">
              <label className="field field--inline">
                <span>País</span>
                <select value={filters.country} onChange={(e) => update({ country: e.target.value })}>
                  <option value="">Todos os países</option>
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field field--inline">
                <span>Garrafa até</span>
                <select
                  value={filters.maxPrice ?? ''}
                  onChange={(e) => update({ maxPrice: e.target.value ? Number(e.target.value) : null })}
                >
                  <option value="">Qualquer preço</option>
                  {PRICE_LIMITS.map((limit) => (
                    <option key={limit} value={limit}>
                      {formatCurrency(limit)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field field--inline">
                <span>Ordenar por</span>
                <select value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortOption })}>
                  {(Object.keys(SORT_LABELS) as SortOption[]).map((sort) => (
                    <option key={sort} value={sort}>
                      {SORT_LABELS[sort]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={filters.byGlass}
                  onChange={(e) => update({ byGlass: e.target.checked })}
                />
                <span>Servido em taça</span>
              </label>
            </div>
          </form>

          <div className="results-bar">
            <p aria-live="polite">
              {results.length === 1 ? '1 rótulo encontrado' : `${results.length} rótulos encontrados`}
            </p>
            {hasActiveFilters(filters) && (
              <button
                type="button"
                className="text-button"
                onClick={() => update({ ...DEFAULT_FILTERS, sort: filters.sort })}
              >
                Limpar filtros
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <EmptyState title="Nenhum rótulo com esses filtros">
              <p>Tente outro estilo ou aumente a faixa de preço.</p>
              <button type="button" className="btn btn--primary" onClick={() => update(DEFAULT_FILTERS)}>
                Ver a carta completa
              </button>
            </EmptyState>
          ) : (
            <ul className="wine-grid">
              {results.map((wine, index) => (
                <Fragment key={wine.id}>
                  {index === AD_POSITION && (
                    <li className="wine-grid__ad">
                      <AdSlot slot="carta-grade" variant="card" />
                    </li>
                  )}
                  <li>
                    <WineCard wine={wine} />
                  </li>
                </Fragment>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
