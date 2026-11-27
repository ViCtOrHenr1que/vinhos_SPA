import { formatRating } from '../lib/format';
import { WINE_TYPE_LABELS } from '../lib/labels';
import type { WineType } from '../types';
import { StarIcon } from './Icons';

export function TypeBadge({ type }: { type: WineType }) {
  return <span className={`badge badge--${type}`}>{WINE_TYPE_LABELS[type]}</span>;
}

export function SponsoredBadge() {
  return (
    <span className="badge badge--sponsored" title="Destaque patrocinado pela importadora">
      Patrocinado
    </span>
  );
}

export function Rating({ value }: { value: number }) {
  return (
    <span className="rating" aria-label={`Avaliação da casa: ${formatRating(value)} de 5`}>
      <StarIcon size={15} />
      <span aria-hidden="true">{formatRating(value)}</span>
    </span>
  );
}
