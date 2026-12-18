import type { Task } from '../data/tasks';
import type { TestSummary } from '../data/tests';
import type { Result } from '../storage/resultsStorage';
import { toResultList, toTaskList, toTestList } from './adapters';

export const BASE_URL = 'https://tgryl.pl';

const TESTS_URL = `${BASE_URL}/quiz/tests`;
const testDetailsUrl = (testId: string) =>
  `${BASE_URL}/quiz/test/${encodeURIComponent(testId)}`;
const RESULTS_URL = `${BASE_URL}/quiz/results?last=20`;
const POST_RESULT_URL = `${BASE_URL}/quiz/result`;

const TIMEOUT_MS = 10_000;

export class NetworkError extends Error {}

export type PostResultPayload = {
  nick: string;
  score: number;
  total: number;
  type: string;
};

export class ClientService {
  async request(url: string, init: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(url, { ...init, signal: controller.signal });

      if (!response.ok) {
        throw new NetworkError(`HTTP ${response.status} for ${url}`);
      }

      return response;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new NetworkError(
          `Request timed out after ${TIMEOUT_MS}ms for ${url}`
        );
      }

      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  private async fetchJson(url: string): Promise<unknown> {
    const response = await this.request(url);
    return (await response.json()) as unknown;
  }

  async fetchTests(): Promise<TestSummary[]> {
    const raw = await this.fetchJson(TESTS_URL);
    return toTestList(raw);
  }

  async fetchTestTasks(testId: string): Promise<Task[]> {
    const raw = await this.fetchJson(testDetailsUrl(testId));
    return toTaskList(raw);
  }

  async fetchResults(): Promise<Result[]> {
    const raw = await this.fetchJson(RESULTS_URL);
    return toResultList(raw);
  }

  async postResult({
    nick,
    score,
    total,
    type,
  }: PostResultPayload): Promise<void> {
    await this.request(POST_RESULT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nick, score, total, type }),
    });
  }
}
