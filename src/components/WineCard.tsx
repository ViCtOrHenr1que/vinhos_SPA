import { Link } from 'react-router';
import { formatCurrency } from '../lib/format';
import type { Wine } from '../types';
import { FavoriteButton } from './FavoriteButton';
import { Rating, SponsoredBadge, TypeBadge } from './WineBadges';
import { WineBottle } from './WineBottle';

export function WineCard({ wine }: { wine: Wine }) {
  return (
    <article className="wine-card">
      <div className={`wine-card__art wine-card__art--${wine.type}`}>
        <WineBottle type={wine.type} className="wine-card__bottle" />
        <div className="wine-card__fav">
          <FavoriteButton wineId={wine.id} wineName={wine.name} />
        </div>
      </div>
      <div className="wine-card__body">
        <div className="wine-card__badges">
          <TypeBadge type={wine.type} />
          {wine.sponsored && <SponsoredBadge />}
        </div>
        <h3 className="wine-card__title">
          <Link to={`/vinhos/${wine.id}`} className="stretched-link">
            {wine.name}
          </Link>
        </h3>
        <p className="wine-card__meta">
          {wine.region} · {wine.country}
          {wine.vintage ? ` · ${wine.vintage}` : ''}
        </p>
        <p className="wine-card__grapes">{wine.grapes.join(', ')}</p>
        <div className="wine-card__footer">
          <dl className="prices">
            <div>
              <dt>Taça</dt>
              <dd>{wine.priceGlass === null ? '—' : formatCurrency(wine.priceGlass)}</dd>
            </div>
            <div>
              <dt>Garrafa</dt>
              <dd>{formatCurrency(wine.priceBottle)}</dd>
            </div>
          </dl>
          <Rating value={wine.rating} />
        </div>
      </div>
    </article>
  );
}
