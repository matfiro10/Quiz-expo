import { getJSON, setJSON } from './storage';

export type Result = {
  id: string;
  nick: string;
  score: number;
  total: number;
  type: string;
  date: string;
};

export type NewResultInput = Omit<Result, 'id' | 'date'>;

const RESULTS_KEY = 'QuizResults';

export async function getSavedResults(): Promise<Result[]> {
  const results = await getJSON<Result[]>(RESULTS_KEY);
  return Array.isArray(results) ? results : [];
}

export async function saveQuizResult(input: NewResultInput): Promise<Result> {
  const existing = await getSavedResults();
  const newEntry: Result = {
    ...input,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: new Date().toISOString().split('T')[0],
  };

  await setJSON(RESULTS_KEY, [newEntry, ...existing]);
  return newEntry;
}
