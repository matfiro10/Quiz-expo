/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { ONE_DAY_MS, shouldSync } from '../utils/syncPolicy.ts';

const BASE = Date.parse('2026-12-18T12:00:00.000Z');

test('shouldSync returns true when there is no previous sync timestamp', () => {
  assert.equal(shouldSync(null, BASE), true);
});

test('shouldSync returns true when lastSyncedAt is not a finite number', () => {
  assert.equal(shouldSync(NaN, BASE), true);
  assert.equal(shouldSync(Infinity, BASE), true);
  assert.equal(shouldSync(-Infinity, BASE), true);
});

test('shouldSync returns true when now is not a finite number', () => {
  assert.equal(shouldSync(BASE, NaN), true);
});

test('shouldSync returns false right after a successful sync', () => {
  assert.equal(shouldSync(BASE, BASE), false);
});

test('shouldSync returns false 1ms before 24 hours have passed', () => {
  assert.equal(shouldSync(BASE, BASE + ONE_DAY_MS - 1), false);
});

test('shouldSync returns true when exactly 24 hours have passed', () => {
  assert.equal(shouldSync(BASE, BASE + ONE_DAY_MS), true);
});

test('shouldSync returns true after more than 24 hours', () => {
  assert.equal(shouldSync(BASE, BASE + ONE_DAY_MS + 1), true);
  assert.equal(shouldSync(BASE, BASE + 2 * ONE_DAY_MS), true);
});

test('shouldSync returns true if the device clock moved backwards', () => {
  assert.equal(shouldSync(BASE, BASE - 1000), true);
});

test('shouldSync treats Unix epoch 0 as a valid timestamp', () => {
  assert.equal(shouldSync(0, ONE_DAY_MS - 1), false);
  assert.equal(shouldSync(0, ONE_DAY_MS), true);
});
