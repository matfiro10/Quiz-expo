import { type SQLiteDatabase, type SQLiteBindValue } from 'expo-sqlite';

export class QuizDatabase {
  constructor(private readonly db: SQLiteDatabase) {}

  static async initSchema(db: SQLiteDatabase): Promise<void> {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS tests (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        type TEXT NOT NULL,
        numberOfTasks INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS tasks (
        testId TEXT PRIMARY KEY NOT NULL,
        payload TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS results (
        id TEXT PRIMARY KEY NOT NULL,
        nick TEXT NOT NULL,
        score INTEGER NOT NULL,
        total INTEGER NOT NULL,
        type TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
    `);
  }

  async getFirst<T>(sql: string, ...params: SQLiteBindValue[]): Promise<T | null> {
    const row = await this.db.getFirstAsync<T>(sql, ...params);
    return row ?? null;
  }

  async getAll<T>(sql: string, ...params: SQLiteBindValue[]): Promise<T[]> {
    return await this.db.getAllAsync<T>(sql, ...params);
  }

  async run(sql: string, ...params: SQLiteBindValue[]): Promise<void> {
    await this.db.runAsync(sql, ...params);
  }

  async exec(sql: string): Promise<void> {
    await this.db.execAsync(sql);
  }

  async transaction(fn: () => Promise<void>): Promise<void> {
    await this.db.withTransactionAsync(fn);
  }
}
