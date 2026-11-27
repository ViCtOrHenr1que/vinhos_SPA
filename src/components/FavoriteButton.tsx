import { useFavorites } from '../context/useFavorites';
import { HeartIcon } from './Icons';

interface FavoriteButtonProps {
  wineId: string;
  wineName: string;
  variant?: 'icon' | 'full';
}

export function FavoriteButton({ wineId, wineName, variant = 'icon' }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(wineId);
  const label = active ? `Remover ${wineName} dos favoritos` : `Adicionar ${wineName} aos favoritos`;

  if (variant === 'full') {
    return (
      <button
        type="button"
        className={`btn btn--ghost fav-full${active ? ' is-active' : ''}`}
        aria-pressed={active}
        onClick={() => toggleFavorite(wineId)}
      >
        <HeartIcon filled={active} size={18} />
        {active ? 'Nos seus favoritos' : 'Salvar nos favoritos'}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`fav-btn${active ? ' is-active' : ''}`}
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={() => toggleFavorite(wineId)}
    >
      <HeartIcon filled={active} size={18} />
    </button>
  );
}
