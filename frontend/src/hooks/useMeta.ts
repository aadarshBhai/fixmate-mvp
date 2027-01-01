import { useEffect, useState } from 'react';
import { apiRequest, DEFAULT_META } from '../lib/api';
import { MetaData } from '../types';

let cachedMeta: MetaData | null = null;

export function useMeta() {
  const [meta, setMeta] = useState<MetaData>(cachedMeta || (DEFAULT_META as MetaData));
  const [loading, setLoading] = useState(!cachedMeta);

  useEffect(() => {
    if (cachedMeta) return;
    let active = true;
    apiRequest<MetaData>('/meta')
      .then((data) => {
        if (!active) return;
        cachedMeta = data;
        setMeta(data);
      })
      .catch(() => {
        // Fallback to static Bengaluru/brand/category defaults if backend is unreachable
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { meta, loading };
}
