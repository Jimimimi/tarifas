import assert from 'node:assert/strict';
import { test } from 'node:test';
import { most } from './crowd';

test('the most at any one moment, not all who passed by', () => {
  // two after each other are never two at a time; the third is there with the second
  assert.deepEqual(most([[0, 4], [4, 9], [8, 12]], 0, 10, 2), [2, 1]);
});
test('who was there before, and who is still there, counts all the way', () => {
  assert.deepEqual(most([[-50, 25], [12, 99]], 0, 10, 4), [1, 2, 2, 1]);
  assert.deepEqual(most([[-50, -10]], 0, 10, 2), [0, 0]);
  assert.deepEqual(most([], 0, 10, 3), [0, 0, 0]);
});
