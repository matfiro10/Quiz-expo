import AsyncStorageModule from '@react-native-async-storage/async-storage';

const AsyncStorage =
  (AsyncStorageModule as unknown as { default?: typeof AsyncStorageModule }).default ??
  AsyncStorageModule;

export async function getJSON<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return null;

  try {
    return JSON.parse(raw) as T;
  } catch {
    await AsyncStorage.removeItem(key);
    return null;
  }
}

export async function setJSON(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}
