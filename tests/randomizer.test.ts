/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { shuffle } from '../utils/shuffle.ts';
import { pickOne } from '../utils/pickOne.ts';

test('shuffle returns an empty array for empty input', () => {
  assert.deepEqual(shuffle([]), []);
});

test('shuffle returns a new array for a single element', () => {
  const input = [42];
  const result = shuffle(input);

  assert.deepEqual(result, [42]);
  assert.notEqual(result, input);
});

test('shuffle does not mutate the input array', () => {
  const input = [1, 2, 3, 4, 5];
  const snapshot = [...input];

  const result = shuffle(input);

  assert.deepEqual(input, snapshot);
  assert.notEqual(result, input);
});

test('shuffle preserves all elements including duplicates', () => {
  const input = [1, 2, 2, 3, 4, 4, 4];
  const result = shuffle(input);

  assert.equal(result.length, input.length);
  assert.deepEqual(
    [...result].sort((a, b) => a - b),
    [...input].sort((a, b) => a - b)
  );
});

test('shuffle preserves object references', () => {
  const a = { id: 'a' };
  const b = { id: 'b' };
  const c = { id: 'c' };
  const result = shuffle([a, b, c]);

  assert.equal(result.length, 3);
  assert.ok(result.includes(a));
  assert.ok(result.includes(b));
  assert.ok(result.includes(c));
});

test('shuffle performs Fisher-Yates swaps when Math.random returns 0', (t) => {
  t.mock.method(Math, 'random', () => 0);

  // i=3: ['d', 'b', 'c', 'a']
  // i=2: ['c', 'b', 'd', 'a']
  // i=1: ['b', 'c', 'd', 'a']
  assert.deepEqual(shuffle(['a', 'b', 'c', 'd']), ['b', 'c', 'd', 'a']);
});

test('shuffle keeps the original order when Math.random is close to 1', (t) => {
  t.mock.method(Math, 'random', () => 0.9999);

  assert.deepEqual(shuffle(['a', 'b', 'c', 'd']), ['a', 'b', 'c', 'd']);
});

test('shuffle generates all 6 permutations of a 3-element array', (t) => {
  let queue: number[] = [];
  t.mock.method(Math, 'random', () => {
    const next = queue.shift();
    assert.notEqual(next, undefined, 'Unexpected extra Math.random call');
    return next as number;
  });

  const results = new Set<string>();
  for (const r2 of [0.0, 0.5, 0.9]) {
    for (const r1 of [0.0, 0.9]) {
      queue = [r2, r1];
      results.add(shuffle([1, 2, 3]).join(','));
    }
  }

  assert.deepEqual(
    results,
    new Set(['1,2,3', '1,3,2', '2,1,3', '2,3,1', '3,1,2', '3,2,1'])
  );
});

test('pickOne returns undefined for an empty array', () => {
  assert.equal(pickOne([]), undefined);
});

test('pickOne returns the only element regardless of Math.random', (t) => {
  let current = 0;
  t.mock.method(Math, 'random', () => current);

  for (const r of [0, 0.5, 0.9999]) {
    current = r;
    assert.equal(pickOne(['only']), 'only');
  }
});

test('pickOne selects first, middle, and last elements by Math.random range', (t) => {
  let current = 0;
  t.mock.method(Math, 'random', () => current);
  const input = ['a', 'b', 'c', 'd'];

  current = 0;
  assert.equal(pickOne(input), 'a');

  current = 0.5;
  assert.equal(pickOne(input), 'c');

  current = 0.9999;
  assert.equal(pickOne(input), 'd');
});

test('pickOne does not mutate the input array and returns an existing reference', () => {
  const first = { id: 't1' };
  const second = { id: 't2' };
  const input = [first, second];

  const picked = pickOne(input);

  assert.deepEqual(input, [first, second]);
  assert.ok(picked === first || picked === second);
});
