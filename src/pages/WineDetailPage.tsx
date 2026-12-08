import { Link, useParams } from 'react-router';
import { AdSlot } from '../components/AdSlot';
import { FavoriteButton } from '../components/FavoriteButton';
import { Rating, SponsoredBadge, TypeBadge } from '../components/WineBadges';
import { WineBottle } from '../components/WineBottle';
import { WineCard } from '../components/WineCard';
import { WINES } from '../data/wines';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatAlcohol, formatCurrency } from '../lib/format';
import { BODY_LABELS, BODY_LEVEL } from '../lib/labels';
import { findCategory } from '../lib/pairing';
import { findWine, getSimilarWines } from '../lib/wines';
import { NotFoundPage } from './NotFoundPage';

export function WineDetailPage() {
  const { id } = useParams();
  const wine = findWine(WINES, id);
  useDocumentTitle(wine?.name ?? 'Rótulo não encontrado');

  if (!wine) return <NotFoundPage message="Este rótulo não está (mais) na nossa carta." />;

  const similar = getSimilarWines(wine, WINES);
  const level = BODY_LEVEL[wine.body];

  return (
    <>
      <section className="section section--tight">
        <div className="container">
          <nav aria-label="Trilha de navegação" className="breadcrumb">
            <ol>
              <li>
                <Link to="/carta">Carta de vinhos</Link>
              </li>
              <li aria-current="page">{wine.name}</li>
            </ol>
          </nav>

          <article className="detail">
            <div className={`detail__art wine-card__art--${wine.type}`}>
              <WineBottle type={wine.type} className="detail__bottle" />
            </div>

            <div className="detail__body">
              <div className="wine-card__badges">
                <TypeBadge type={wine.type} />
                {wine.sponsored && <SponsoredBadge />}
                <Rating value={wine.rating} />
              </div>
              <h1 className="detail__title">{wine.name}</h1>
              <p className="detail__producer">
                {wine.producer} · {wine.region}, {wine.country}
              </p>
              <p className="detail__desc">{wine.description}</p>

              <div className="detail__prices">
                <div>
                  <span>Taça (150 ml)</span>
                  <strong>{wine.priceGlass === null ? 'Somente garrafa' : formatCurrency(wine.priceGlass)}</strong>
                </div>
                <div>
                  <span>Garrafa (750 ml)</span>
                  <strong>{formatCurrency(wine.priceBottle)}</strong>
                </div>
              </div>

              <dl className="spec-list">
                <div>
                  <dt>Uvas</dt>
                  <dd>{wine.grapes.join(', ')}</dd>
                </div>
                <div>
                  <dt>Safra</dt>
                  <dd>{wine.vintage ?? 'Sem safra (NV)'}</dd>
                </div>
                <div>
                  <dt>Teor alcoólico</dt>
                  <dd>{formatAlcohol(wine.alcohol)}</dd>
                </div>
                <div>
                  <dt>Corpo</dt>
                  <dd>
                    <span className="body-meter" aria-hidden="true">
                      {[1, 2, 3].map((n) => (
                        <span key={n} className={n <= level ? 'is-on' : undefined} />
                      ))}
                    </span>
                    {BODY_LABELS[wine.body]}
                  </dd>
                </div>
              </dl>

              <h2 className="detail__subtitle">Notas de degustação</h2>
              <ul className="tag-list">
                {wine.tastingNotes.map((note) => (
                  <li key={note} className="tag">
                    {note}
                  </li>
                ))}
              </ul>

              <h2 className="detail__subtitle">Harmoniza com</h2>
              <ul className="tag-list">
                {wine.pairings.map((categoryId) => (
                  <li key={categoryId}>
                    <Link to={`/harmonizacao?prato=${categoryId}`} className="tag tag--link">
                      {findCategory(categoryId)?.label ?? categoryId}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="detail__actions">
                <FavoriteButton wineId={wine.id} wineName={wine.name} variant="full" />
                <Link to="/reservas" className="btn btn--primary">
                  Reservar mesa
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <div className="container">
        <AdSlot slot={`vinho-${wine.type}`} />
      </div>

      {similar.length > 0 && (
        <section className="section" aria-labelledby="similares">
          <div className="container">
            <h2 className="section__title" id="similares">
              Você também pode gostar
            </h2>
            <ul className="wine-grid">
              {similar.map((other) => (
                <li key={other.id}>
                  <WineCard wine={other} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
