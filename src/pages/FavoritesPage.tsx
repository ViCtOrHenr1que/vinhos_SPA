import { Link } from 'react-router';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { WineCard } from '../components/WineCard';
import { useFavorites } from '../context/useFavorites';
import { WINES } from '../data/wines';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function FavoritesPage() {
  useDocumentTitle('Favoritos');
  const { favorites, clearFavorites } = useFavorites();
  // Mantém a ordem em que os rótulos foram salvos e ignora ids que saíram da carta.
  const wines = favorites.flatMap((id) => WINES.find((wine) => wine.id === id) ?? []);

  return (
    <>
      <PageHeader
        eyebrow="Sua seleção"
        title="Favoritos"
        lead="Rótulos que você salvou para pedir na próxima visita. Ficam guardados neste navegador."
      />
      <section className="section section--tight">
        <div className="container">
          {wines.length === 0 ? (
            <EmptyState title="Nenhum favorito por enquanto">
              <p>Toque no coração de um rótulo da carta para salvá-lo aqui.</p>
              <Link to="/carta" className="btn btn--primary">
                Explorar a carta
              </Link>
            </EmptyState>
          ) : (
            <>
              <div className="results-bar">
                <p>{wines.length === 1 ? '1 rótulo salvo' : `${wines.length} rótulos salvos`}</p>
                <button type="button" className="text-button" onClick={clearFavorites}>
                  Remover todos
                </button>
              </div>
              <ul className="wine-grid">
                {wines.map((wine) => (
                  <li key={wine.id}>
                    <WineCard wine={wine} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
