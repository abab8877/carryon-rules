import { useEffect, useState } from 'react';
import { initialCatalog, loadCatalog } from '@/lib/data';
import type { Catalog } from '@/lib/types';

export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog>(initialCatalog);

  useEffect(() => {
    let active = true;
    loadCatalog().then((next) => {
      if (active) setCatalog(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return catalog;
}
