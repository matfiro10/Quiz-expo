import { useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSQLiteContext } from 'expo-sqlite';
import { ClientService } from '../api/client';
import { NetworkService } from '../network/network';
import type { Task } from '../data/tasks';
import type { TestSummary } from '../data/tests';
import { QuizDatabase } from '../data/local/database';
import { DBTestService } from '../data/local/DBTestService';
import type { TestRepository } from '../data/local/testRepository';
import {
  saveQuizResult,
  type NewResultInput,
  type Result,
} from '../storage/resultsStorage';
import { ONE_DAY_MS, shouldSync } from '../utils/syncPolicy';

export { ONE_DAY_MS, shouldSync };

export type DataSource = 'network' | 'cache';

export type DataResult<T> = {
  data: T;
  source: DataSource;
  lastSyncedAt?: number | null;
};

const LAST_TESTS_SYNC_KEY = 'last_tests_sync_at';

export class TestDataService {
  constructor(
    private readonly db: TestRepository,
    private readonly client: ClientService,
    private readonly network: NetworkService
  ) {}

  async getLastTestsSyncAt(): Promise<number | null> {
    const raw = await AsyncStorage.getItem(LAST_TESTS_SYNC_KEY);
    if (!raw) {
      return null;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }

  async shouldSyncTests(now: number = Date.now()): Promise<boolean> {
    const lastSync = await this.getLastTestsSyncAt();
    return shouldSync(lastSync, now);
  }

  async getTests(
    options: { forceRefresh?: boolean; now?: number } = {}
  ): Promise<DataResult<TestSummary[]>> {
    const { forceRefresh = false, now = Date.now() } = options;
    const lastSyncedAt = await this.getLastTestsSyncAt();

    if (!forceRefresh && !shouldSync(lastSyncedAt, now)) {
      const cached = await this.db.getAllTests();
      if (cached.length > 0) {
        return { data: cached, source: 'cache', lastSyncedAt };
      }
    }

    try {
      const online = await this.network.isOnline();
      if (!online) {
        throw new Error('Brak połączenia z internetem.');
      }

      const tests = await this.client.fetchTests();
      await this.db.saveTests(tests);
      // Save timestamp ONLY after a successful fetch and local save
      await AsyncStorage.setItem(LAST_TESTS_SYNC_KEY, String(now));
      return { data: tests, source: 'network', lastSyncedAt: now };
    } catch (error) {
      const cached = await this.db.getAllTests();
      if (cached.length > 0) {
        return { data: cached, source: 'cache', lastSyncedAt };
      }
      throw error;
    }
  }

  async getTasksForTest(testId: string): Promise<DataResult<Task[]>> {
    try {
      const online = await this.network.isOnline();
      if (!online) {
        throw new Error('Brak połączenia z internetem.');
      }

      const tasks = await this.client.fetchTestTasks(testId);
      await this.db.saveTasksForTest(testId, tasks);
      return { data: tasks, source: 'network' };
    } catch (error) {
      const cached = await this.db.getTasksForTest(testId);
      if (cached.length > 0) {
        return { data: cached, source: 'cache' };
      }
      throw error;
    }
  }

  async getResults(): Promise<DataResult<Result[]>> {
    try {
      const online = await this.network.isOnline();
      if (!online) {
        throw new Error('Brak połączenia z internetem.');
      }

      const results = await this.client.fetchResults();
      await this.db.saveResults(results);
      return { data: results, source: 'network' };
    } catch (error) {
      const cached = await this.db.getResults();
      if (cached.length > 0) {
        return { data: cached, source: 'cache' };
      }
      throw error;
    }
  }

  async saveResult(
    input: NewResultInput
  ): Promise<{ savedLocally: boolean; sentToServer: boolean }> {
    const entry = await saveQuizResult(input);
    await this.db.saveResult(entry);

    try {
      const online = await this.network.isOnline();
      if (!online) {
        return { savedLocally: true, sentToServer: false };
      }

      await this.client.postResult(input);
      return { savedLocally: true, sentToServer: true };
    } catch {
      return { savedLocally: true, sentToServer: false };
    }
  }
}

export function useTestDataService(): TestDataService {
  const db = useSQLiteContext();
  return useMemo(
    () =>
      new TestDataService(
        new DBTestService(new QuizDatabase(db)),
        new ClientService(),
        new NetworkService()
      ),
    [db]
  );
}
