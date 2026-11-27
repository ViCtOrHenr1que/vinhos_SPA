import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { isStringArray, readJSON, STORAGE_KEYS, writeJSON } from '../lib/storage';
import { FavoritesContext, type FavoritesContextValue } from './FavoritesContext';

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() =>
    readJSON(STORAGE_KEYS.favorites, [], isStringArray),
  );

  useEffect(() => {
    writeJSON(STORAGE_KEYS.favorites, favorites);
  }, [favorites]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((current) => (current.includes(id) ? current.filter((f) => f !== id) : [...current, id]));
  }, []);

  const clearFavorites = useCallback(() => setFavorites([]), []);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favorites,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite,
      clearFavorites,
    }),
    [favorites, toggleFavorite, clearFavorites],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
