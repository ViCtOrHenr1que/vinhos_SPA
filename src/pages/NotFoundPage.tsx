import { Link } from 'react-router';
import { EmptyState } from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage({
  message = 'A página que você procura não existe ou mudou de endereço.',
}: {
  message?: string;
}) {
  useDocumentTitle('Página não encontrada');
  return (
    <section className="section">
      <div className="container">
        <EmptyState title="Essa garrafa não está na nossa adega">
          <p>{message}</p>
          <div className="empty-state__actions">
            <Link to="/" className="btn btn--primary">
              Ir para o início
            </Link>
            <Link to="/carta" className="btn btn--ghost">
              Ver a carta
            </Link>
          </div>
        </EmptyState>
      </div>
    </section>
  );
}
