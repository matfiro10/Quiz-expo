import { createContext, useContext, type ReactNode } from 'react';
import type { TestSummary } from '../data/tests';
import { fetchTests } from './client';
import { useRemote } from './useRemote';

type TestsContextValue = {
  tests: TestSummary[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const TestsContext = createContext<TestsContextValue | null>(null);

export function TestsProvider({ children }: { children: ReactNode }) {
  const { data, loading, error, reload } = useRemote(fetchTests);

  return (
    <TestsContext.Provider
      value={{
        tests: data ?? [],
        loading,
        error,
        refresh: reload,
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
