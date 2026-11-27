import type { ReactNode } from 'react';
import { GlassIcon } from './Icons';

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty-state">
      <GlassIcon size={40} />
      <h2>{title}</h2>
      {children}
    </div>
  );
}
