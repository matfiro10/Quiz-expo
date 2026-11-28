import { getJSON, setJSON } from './storage';

export type SavedResult = {
  id: string;
  testId: string;
  nick: string;
  score: number;
  total: number;
  date: string;
};

export type NewResultInput = Omit<SavedResult, 'id' | 'date'>;

const RESULTS_KEY = 'QuizResults';

export async function getSavedResults(): Promise<SavedResult[]> {
  const results = await getJSON<SavedResult[]>(RESULTS_KEY);
  return Array.isArray(results) ? results : [];
}

export async function saveQuizResult(input: NewResultInput): Promise<SavedResult> {
  const existing = await getSavedResults();
  const newEntry: SavedResult = {
    ...input,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: new Date().toISOString().split('T')[0],
  };

  await setJSON(RESULTS_KEY, [newEntry, ...existing]);
  return newEntry;
}
