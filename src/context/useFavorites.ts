import { useContext } from 'react';
import { FavoritesContext, type FavoritesContextValue } from './FavoritesContext';

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites deve ser usado dentro de <FavoritesProvider>.');
  }
  return context;
}
