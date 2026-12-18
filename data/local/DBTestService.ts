import type { QuizDatabase } from './database';
import type { TestSummary } from '../tests';
import type { Task } from '../tasks';
import type { Result } from '../../storage/resultsStorage';
import type { TestRepository } from './testRepository';

export class DBTestService implements TestRepository {
  private readonly db: QuizDatabase;

  constructor(db: QuizDatabase) {
    this.db = db;
  }

  async getTestById(id: string): Promise<TestSummary | null> {
    return await this.db.getFirst<TestSummary>(
      'SELECT id, name, description, type, numberOfTasks FROM tests WHERE id = ?;',
      id
    );
  }

  async getAllTests(): Promise<TestSummary[]> {
    return await this.db.getAll<TestSummary>(
      'SELECT id, name, description, type, numberOfTasks FROM tests;'
    );
  }

  async getTasksForTest(id: string): Promise<Task[]> {
    const row = await this.db.getFirst<{ payload: string }>(
      'SELECT payload FROM tasks WHERE testId = ?;',
      id
    );

    if (!row) {
      return [];
    }

    return JSON.parse(row.payload) as Task[];
  }

  async saveTests(tests: TestSummary[]): Promise<void> {
    await this.db.transaction(async () => {
      await this.db.exec('DELETE FROM tests;');

      for (const test of tests) {
        await this.db.run(
          'INSERT INTO tests (id, name, description, type, numberOfTasks) VALUES (?, ?, ?, ?, ?);',
          test.id,
          test.name,
          test.description,
          test.type,
          test.numberOfTasks
        );
      }
    });
  }

  async saveTasksForTest(testId: string, tasks: Task[]): Promise<void> {
    await this.db.run(
      'INSERT OR REPLACE INTO tasks (testId, payload) VALUES (?, ?);',
      testId,
      JSON.stringify(tasks)
    );
  }

  async getResults(): Promise<Result[]> {
    return await this.db.getAll<Result>(
      'SELECT id, nick, score, total, type, date FROM results;'
    );
  }

  async saveResult(result: Result): Promise<void> {
    await this.db.run(
      'INSERT OR REPLACE INTO results (id, nick, score, total, type, date) VALUES (?, ?, ?, ?, ?, ?);',
      result.id,
      result.nick,
      result.score,
      result.total,
      result.type,
      result.date
    );
  }

  async saveResults(results: Result[]): Promise<void> {
    await this.db.transaction(async () => {
      await this.db.exec('DELETE FROM results;');

      for (const result of results) {
        await this.saveResult(result);
      }
    });
  }
}
