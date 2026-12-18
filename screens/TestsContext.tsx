import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import type { TestSummary } from '../data/tests';
import {
  useTestDataService,
  type DataSource,
} from '../service/TestDataService';
import { useRemote } from '../api/useRemote';
import { shuffle } from '../utils/shuffle';

type TestsContextValue = {
  tests: TestSummary[];
  source: DataSource | null;
  lastSyncedAt: number | null;
  loading: boolean;
  error: string | null;
  refresh: (forceRefresh?: boolean) => Promise<void>;
};

const TestsContext = createContext<TestsContextValue | null>(null);

export function TestsProvider({ children }: { children: ReactNode }) {
  const service = useTestDataService();
  const forceNextRef = useRef(false);

  const { data, loading, error, reload } = useRemote(() => {
    const forceRefresh = forceNextRef.current;
    forceNextRef.current = false;
    return service.getTests({ forceRefresh });
  });

  const refresh = useCallback(
    async (forceRefresh = true) => {
      forceNextRef.current = forceRefresh;
      await reload();
    },
    [reload]
  );

  const tests = useMemo(() => shuffle(data?.data ?? []), [data?.data]);

  return (
    <TestsContext.Provider
      value={{
        tests: tests,
        source: data?.source ?? null,
        lastSyncedAt: data?.lastSyncedAt ?? null,
        loading,
        error,
        refresh,
      }}
    >
      {children}
    </TestsContext.Provider>
  );
}

export function useTests(): TestsContextValue {
  const context = useContext(TestsContext);
  if (!context) {
    throw new Error('useTests must be used within a TestsProvider');
  }
  return context;
}
