import { useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AdSlot } from '../components/AdSlot';
import { EmptyState } from '../components/EmptyState';
import { CheckIcon } from '../components/Icons';
import { PageHeader } from '../components/PageHeader';
import { TypeBadge } from '../components/WineBadges';
import { WineBottle } from '../components/WineBottle';
import { DISHES, PAIRING_CATEGORIES } from '../data/pairing';
import { WINES } from '../data/wines';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatCurrency } from '../lib/format';
import { findCategory, getDishesByCategory, recommendWines } from '../lib/pairing';
import { PRICE_LIMITS } from '../lib/wines';
import type { PairingCategoryId } from '../types';

export function PairingPage() {
  useDocumentTitle('Harmonização');
  const [params, setParams] = useSearchParams();
  const resultsRef = useRef<HTMLDivElement>(null);

  const category = findCategory(params.get('prato'));
  const maxPriceParam = Number(params.get('preco'));
  const maxPrice = Number.isFinite(maxPriceParam) && maxPriceParam > 0 ? maxPriceParam : null;
  const byGlass = params.get('taca') === '1';

  const recommendations = useMemo(
    () => (category ? recommendWines(WINES, category, { maxPrice, byGlass }) : []),
    [category, maxPrice, byGlass],
  );
  const dishes = category ? getDishesByCategory(DISHES, category.id) : [];

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null || value === '') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const choose = (id: PairingCategoryId, scroll = false) => {
    setParam('prato', id);
    if (scroll) {
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Petiscos & vinhos"
        title="Harmonização"
        lead="Diga o que vai à mesa e o nosso sommelier sugere os rótulos da casa que combinam, explicando o porquê de cada escolha."
      />

      <section className="section section--tight">
        <div className="container">
          <div className="pairing-panel">
            <fieldset className="chips chips--wrap">
              <legend className="pairing-panel__legend">1. O que vai à mesa?</legend>
              {PAIRING_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="chip chip--lg"
                  aria-pressed={category?.id === c.id}
                  onClick={() => choose(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </fieldset>

            <div className="filters__row">
              <span className="pairing-panel__legend">2. Preferências</span>
              <label className="field field--inline">
                <span>Garrafa até</span>
                <select value={maxPrice ?? ''} onChange={(e) => setParam('preco', e.target.value)}>
                  <option value="">Qualquer preço</option>
                  {PRICE_LIMITS.map((limit) => (
                    <option key={limit} value={limit}>
                      {formatCurrency(limit)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={byGlass}
                  onChange={(e) => setParam('taca', e.target.checked ? '1' : null)}
                />
                <span>Quero pedir em taça</span>
              </label>
            </div>
          </div>

          <div ref={resultsRef} className="pairing-results" aria-live="polite">
            {!category ? (
              <p className="pairing-results__hint">Escolha uma categoria acima para ver as sugestões.</p>
            ) : (
              <>
                <div className="callout callout--wine">
                  <strong>{category.label}</strong>
                  <p>{category.tip}</p>
                </div>

                {recommendations.length === 0 ? (
                  <EmptyState title="Nenhum rótulo com essas preferências">
                    <p>Aumente a faixa de preço ou desmarque a opção de taça.</p>
                  </EmptyState>
                ) : (
                  <ol className="reco-list">
                    {recommendations.map(({ wine, match, reasons }) => (
                      <li key={wine.id} className="reco">
                        <div className={`reco__art wine-card__art--${wine.type}`}>
                          <WineBottle type={wine.type} className="reco__bottle" />
                        </div>
                        <div className="reco__body">
                          <div className="reco__head">
                            <TypeBadge type={wine.type} />
                            <span className="reco__match">
                              <span className="meter" aria-hidden="true">
                                <span style={{ width: `${match}%` }} />
                              </span>
                              {match}% de compatibilidade
                            </span>
                          </div>
                          <h3 className="reco__title">
                            <Link to={`/vinhos/${wine.id}`}>{wine.name}</Link>
                          </h3>
                          <ul className="reco__reasons">
                            {reasons.map((reason) => (
                              <li key={reason}>
                                <CheckIcon size={16} /> {reason}
                              </li>
                            ))}
                          </ul>
                          <p className="reco__price">
                            {wine.priceGlass !== null && <>Taça {formatCurrency(wine.priceGlass)} · </>}
                            Garrafa {formatCurrency(wine.priceBottle)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}

                {dishes.length > 0 && (
                  <div className="pairing-dishes">
                    <h3>Na nossa cozinha</h3>
                    <ul>
                      {dishes.map((dish) => (
                        <li key={dish.id}>
                          <span>{dish.name}</span>
                          <span>{formatCurrency(dish.price)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <div className="container">
        <AdSlot slot="harmonizacao" />
      </div>

      <section className="section section--alt" aria-labelledby="petiscos">
        <div className="container">
          <h2 className="section__title" id="petiscos">
            Petiscos da casa
          </h2>
          <p className="section__lead">Clique em “Harmonizar” para ver os vinhos que acompanham cada prato.</p>
          <ul className="dish-grid">
            {DISHES.map((dish) => (
              <li key={dish.id} className="dish">
                <div className="dish__head">
                  <h3>{dish.name}</h3>
                  <span className="dish__price">{formatCurrency(dish.price)}</span>
                </div>
                <p>{dish.description}</p>
                <div className="dish__foot">
                  <span className="dish__tags">
                    {findCategory(dish.category)?.label}
                    {dish.vegetarian && <span className="tag tag--veg">Vegetariano</span>}
                  </span>
                  <button type="button" className="text-button" onClick={() => choose(dish.category, true)}>
                    Harmonizar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
