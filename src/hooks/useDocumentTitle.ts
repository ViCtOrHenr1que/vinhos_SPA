import { useEffect } from 'react';
import { BAR } from '../data/bar';

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${BAR.name}` : `${BAR.name} · Bar de vinhos`;
  }, [title]);
}
