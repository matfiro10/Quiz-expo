/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ShapeError,
  toAnswer,
  toResult,
  toResultList,
  toTask,
  toTaskList,
  toTestList,
  toTestSummary,
} from '../api/adapters.ts';

test('toTestSummary translates a real /quiz/tests entry', () => {
  const raw = {
    id: '62032610069ef9b2616c761c',
    name: 'Tranzystor bipolarny i polowy',
    description:
      'Test sprawdzający podstawową wiedzę z zakresu elektroniki, związany z transytorami bipolarnymi i polowymi.',
    tags: ['elektronika', 'fizyka'],
    level: 'średni',
    numberOfTasks: 15,
  };

  const summary = toTestSummary(raw);
  assert.deepEqual(summary, {
    id: '62032610069ef9b2616c761c',
    name: 'Tranzystor bipolarny i polowy',
    description:
      'Test sprawdzający podstawową wiedzę z zakresu elektroniki, związany z transytorami bipolarnymi i polowymi.',
    type: 'elektronika, fizyka',
    numberOfTasks: 15,
  });
});

test('_id is accepted where id is expected', () => {
  assert.equal(toTestSummary({ _id: 'xyz', name: 'Test' }).id, 'xyz');
});

test('toTestSummary accepts title, nrOfTasks, level fallback, and defaults description', () => {
  const summary = toTestSummary({
    _id: 'abc',
    title: 'Alt Quiz',
    level: 'podstawowy',
    nrOfTasks: 8,
  });

  assert.deepEqual(summary, {
    id: 'abc',
    name: 'Alt Quiz',
    description: '',
    type: 'podstawowy',
    numberOfTasks: 8,
  });
});

test('toTestSummary throws ShapeError on non-object or missing required fields', () => {
  assert.throws(() => toTestSummary(null), ShapeError);
  assert.throws(() => toTestSummary('invalid'), ShapeError);
  assert.throws(() => toTestSummary({ id: '1' }), ShapeError);
  assert.throws(() => toTestSummary({ name: 'Missing id' }), ShapeError);
});

test('one broken entry does not take the whole list down', () => {
  const list = toTestList([
    { id: 'a', name: 'First' },
    { id: 'b' },
    { id: 'c', name: 'Third' },
  ]);
  assert.equal(list.length, 2);
  assert.deepEqual(
    list.map((item) => item.id),
    ['a', 'c']
  );
});

test('toTestList throws ShapeError when input is not an array', () => {
  assert.throws(() => toTestList({ items: [] }), ShapeError);
});

test('toAnswer translates answer and defaults isCorrect to false', () => {
  assert.deepEqual(toAnswer({ content: 'OE', isCorrect: true }), {
    content: 'OE',
    isCorrect: true,
  });
  assert.deepEqual(toAnswer({ text: 'OB' }), {
    content: 'OB',
    isCorrect: false,
  });
  assert.throws(() => toAnswer({ isCorrect: true }), ShapeError);
});

test('toTask translates a real task and defaults duration to 30', () => {
  const task = toTask({
    question: 'Układ ze wspólnym emiterem oznaczamy:',
    answers: [
      { content: 'OE', isCorrect: true },
      { content: 'OB', isCorrect: false },
    ],
  });

  assert.deepEqual(task, {
    question: 'Układ ze wspólnym emiterem oznaczamy:',
    answers: [
      { content: 'OE', isCorrect: true },
      { content: 'OB', isCorrect: false },
    ],
    duration: 30,
  });
});

test('toTaskList translates a real quiz/test/{id} payload and skips broken tasks', () => {
  const rawPayload = {
    tags: ['elektronika', 'fizyka'],
    tasks: [
      {
        question: 'Układ ze wspólnym emiterem oznaczamy:',
        answers: [
          { content: 'OE', isCorrect: true },
          { content: 'OB', isCorrect: false },
        ],
        duration: 30,
      },
      {
        question: 'Broken task without answers',
      },
      {
        question: 'JFET to tranzystor:',
        answers: [
          { content: 'złączowy', isCorrect: true },
          { content: 'bipolarny', isCorrect: false },
        ],
        duration: 20,
      },
    ],
    name: 'Tranzystor bipolarny i polowy',
    id: '62032610069ef9b2616c761c',
  };

  const tasks = toTaskList(rawPayload);
  assert.equal(tasks.length, 2);
  assert.equal(tasks[0].question, 'Układ ze wspólnym emiterem oznaczamy:');
  assert.equal(tasks[1].duration, 20);
});

test('toTaskList also accepts a direct array of tasks', () => {
  const tasks = toTaskList([
    {
      question: 'Q1',
      answers: [{ content: 'A1', isCorrect: true }],
      duration: 15,
    },
  ]);
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].duration, 15);
});

test('toResult translates a real quiz/results?last=20 entry mapping createdOn to date', () => {
  const raw = {
    nick: 'test',
    score: 1,
    total: 5,
    type: 'Moda na sukces',
    createdOn: '2026-27-11 22:39:07',
    id: '6b09f87b374b4fc14270d362',
  };

  assert.deepEqual(toResult(raw), {
    id: '6b09f87b374b4fc14270d362',
    nick: 'test',
    score: 1,
    total: 5,
    type: 'Moda na sukces',
    date: '2026-27-11 22:39:07',
  });
});

test('toResultList skips broken entries', () => {
  const results = toResultList([
    { id: '1', nick: 'Anna', score: 4, total: 5, type: 'fizyka', createdOn: '2026-01-01' },
    { id: '2' },
    null,
  ]);
  assert.equal(results.length, 1);
  assert.equal(results[0].nick, 'Anna');
});
