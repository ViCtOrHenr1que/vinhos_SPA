import { AD_CREATIVES } from '../data/bar';

interface AdSlotProps {
  /** Identificador do espaço, usado para escolher a peça e, futuramente, por uma rede de anúncios. */
  slot: string;
  variant?: 'banner' | 'card';
}

function pickCreative(slot: string) {
  let hash = 0;
  for (const char of slot) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AD_CREATIVES[hash % AD_CREATIVES.length];
}

/** Espaço publicitário. As peças atuais são ilustrativas (monetização prevista, não implementada). */
export function AdSlot({ slot, variant = 'banner' }: AdSlotProps) {
  const ad = pickCreative(slot);
  if (!ad) return null;
  return (
    <aside className={`ad ad--${variant}`} aria-label="Publicidade" data-ad-slot={slot}>
      <span className="ad__label">Publicidade</span>
      <div className="ad__content">
        <p className="ad__sponsor">{ad.sponsor}</p>
        <p className="ad__headline">{ad.headline}</p>
        <p className="ad__body">{ad.body}</p>
      </div>
      <span className="ad__cta" aria-hidden="true">
        {ad.cta}
      </span>
    </aside>
  );
}
