import type { TestSummary } from '../data/tests';
import type { Answer, Task } from '../data/tasks';
import type { Result } from '../storage/resultsStorage';

export class ShapeError extends Error {}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function str(obj: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = obj[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value;
    }
  }
  throw new ShapeError(`Missing required string field: ${keys.join(' | ')}`);
}

function optStr(
  obj: Record<string, unknown>,
  fallback: string,
  ...keys: string[]
): string {
  for (const key of keys) {
    const value = obj[key];
    if (typeof value === 'string') {
      return value;
    }
  }
  return fallback;
}

function num(
  obj: Record<string, unknown>,
  fallback: number,
  ...keys: string[]
): number {
  for (const key of keys) {
    const value = obj[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
  }
  return fallback;
}

function bool(
  obj: Record<string, unknown>,
  fallback: boolean,
  ...keys: string[]
): boolean {
  for (const key of keys) {
    const value = obj[key];
    if (typeof value === 'boolean') {
      return value;
    }
  }
  return fallback;
}

function extractTestType(obj: Record<string, unknown>): string {
  if (typeof obj.type === 'string' && obj.type.trim().length > 0) {
    return obj.type;
  }

  if (Array.isArray(obj.tags)) {
    const tags = obj.tags.filter(
      (tag): tag is string => typeof tag === 'string' && tag.trim().length > 0
    );
    if (tags.length > 0) {
      return tags.join(', ');
    }
  }

  return optStr(obj, '', 'level');
}

function mapValid<T>(items: unknown[], convert: (item: unknown) => T): T[] {
  const result: T[] = [];
  for (const item of items) {
    try {
      result.push(convert(item));
    } catch (error) {
      if (error instanceof ShapeError) {
        continue;
      }
      throw error;
    }
  }
  return result;
}

export function toTestSummary(raw: unknown): TestSummary {
  if (!isObject(raw)) {
    throw new ShapeError('A test has to be an object');
  }

  const tasksFallback = Array.isArray(raw.tasks) ? raw.tasks.length : 0;

  return {
    id: str(raw, 'id', '_id'),
    name: str(raw, 'name', 'title'),
    description: optStr(raw, '', 'description', 'desc'),
    type: extractTestType(raw),
    numberOfTasks: num(raw, tasksFallback, 'numberOfTasks', 'nrOfTasks', 'total'),
  };
}

export function toTestList(raw: unknown): TestSummary[] {
  if (!Array.isArray(raw)) {
    throw new ShapeError('Test list has to be an array');
  }
  return mapValid(raw, toTestSummary);
}

export function toAnswer(raw: unknown): Answer {
  if (!isObject(raw)) {
    throw new ShapeError('An answer has to be an object');
  }

  return {
    content: str(raw, 'content', 'text', 'answer'),
    isCorrect: bool(raw, false, 'isCorrect', 'correct'),
  };
}

export function toTask(raw: unknown): Task {
  if (!isObject(raw)) {
    throw new ShapeError('A task has to be an object');
  }
  if (!Array.isArray(raw.answers)) {
    throw new ShapeError('Task answers have to be an array');
  }

  const answers = mapValid(raw.answers, toAnswer);
  if (answers.length === 0) {
    throw new ShapeError('Task must contain at least one valid answer');
  }

  return {
    question: str(raw, 'question', 'text', 'title'),
    answers,
    duration: num(raw, 30, 'duration', 'time'),
  };
}

export function toTaskList(raw: unknown): Task[] {
  if (Array.isArray(raw)) {
    return mapValid(raw, toTask);
  }
  if (isObject(raw) && Array.isArray(raw.tasks)) {
    return mapValid(raw.tasks, toTask);
  }
  throw new ShapeError(
    'Tasks payload has to be an array or an object with a tasks array'
  );
}

export function toResult(raw: unknown): Result {
  if (!isObject(raw)) {
    throw new ShapeError('A result has to be an object');
  }

  return {
    id: str(raw, 'id', '_id'),
    nick: str(raw, 'nick', 'name', 'user'),
    score: num(raw, 0, 'score', 'points'),
    total: num(raw, 0, 'total', 'numberOfTasks', 'maxScore'),
    type: optStr(raw, '', 'type', 'quiz', 'testName'),
    date: optStr(raw, '', 'date', 'createdOn', 'createdAt'),
  };
}

export function toResultList(raw: unknown): Result[] {
  if (!Array.isArray(raw)) {
    throw new ShapeError('Result list has to be an array');
  }
  return mapValid(raw, toResult);
}
