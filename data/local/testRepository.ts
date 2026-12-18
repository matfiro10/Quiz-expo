import type { TestSummary } from '../tests';
import type { Task } from '../tasks';
import type { Result } from '../../storage/resultsStorage';

export interface TestRepository {
  getTestById(id: string): Promise<TestSummary | null>;
  getAllTests(): Promise<TestSummary[]>;
  getTasksForTest(id: string): Promise<Task[]>;
  saveTests(tests: TestSummary[]): Promise<void>;
  saveTasksForTest(testId: string, tasks: Task[]): Promise<void>;
  getResults(): Promise<Result[]>;
  saveResult(result: Result): Promise<void>;
  saveResults(results: Result[]): Promise<void>;
}