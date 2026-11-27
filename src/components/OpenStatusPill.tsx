import { useNow } from '../hooks/useNow';
import { getOpenStatus } from '../lib/hours';

export function OpenStatusPill({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const status = getOpenStatus(useNow());
  return (
    <p className={`status-pill status-pill--${tone}${status.isOpen ? ' is-open' : ''}`}>
      <span className="status-pill__dot" aria-hidden="true" />
      {status.label}
    </p>
  );
}
