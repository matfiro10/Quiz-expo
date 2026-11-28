import { getJSON, setJSON } from './storage';

const TERMS_KEY = 'AcceptedTerms';

export async function hasAcceptedTerms(): Promise<boolean> {
  try {
    const value = await getJSON<boolean>(TERMS_KEY);
    return value === true;
  } catch {
    return false;
  }
}

export async function acceptTerms(): Promise<void> {
  await setJSON(TERMS_KEY, true);
}
