import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { BootstrapPayload } from '../types/cms';
import { FALLBACK_BOOTSTRAP, fetchFirestoreBootstrap } from '../lib/firestore-cms';

interface CmsContextValue {
  data: BootstrapPayload;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BootstrapPayload>(FALLBACK_BOOTSTRAP);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const payload = await fetchFirestoreBootstrap();
      setData(payload);
      setError(null);
    } catch (err) {
      console.error('Firebase CMS bootstrap error:', err);
      setError('Showing cached studio content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <CmsContext.Provider value={{ data, loading, error, refresh }}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used inside CmsProvider');
  return ctx;
}
