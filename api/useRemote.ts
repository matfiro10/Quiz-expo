import { useCallback, useEffect, useRef, useState } from 'react';

export type Remote<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

export function useRemote<T>(
  load: () => Promise<T>,
  deps: readonly unknown[] = []
): Remote<T> {
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const requestIdRef = useRef(0);

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const result = await loadRef.current();
      if (mountedRef.current && requestId === requestIdRef.current) {
        setData(result);
      }

    } catch (caught) {
      console.warn(caught);
      if (mountedRef.current && requestId === requestIdRef.current) {
        setError('Nie udało się pobrać danych. Sprawdź połączenie z internetem.');
      }
      
    } finally {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload, ...deps]);

  return { data, loading, error, reload };
}
