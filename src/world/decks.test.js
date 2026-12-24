import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Decks } from './decks.js';

// a bridge along x, level with a bank of 6 m at either end and 6 m over the ground in the middle
const ground = (x) => (Math.abs(x) > 40 ? 6 : 0);
const decks = new Decks([{ id: 'a', hw: 4, walk: 1, pts: [-500, 60, 0, 500, 60, 0] }], ground);
const go = (o, dx, dz, n) => {
  for (let k = 0; k < n; k++) (o.x += dx), (o.z += dz), decks.follow(o);
  return o;
};

test('who drives onto a bridge stays up on it, and is back on the ground behind it', () => {
  const o = go({ x: -60, z: 0, h: 0 }, 1, 0, 60);
  assert.equal(o.aloft, true);
  assert.equal(decks.height(o.aloft, o.x, o.z), 6);
  go(o, 1, 0, 60);
  assert.equal(o.aloft, false);
  assert.equal(decks.height(o.aloft, o.x, o.z), 6);
});

test('who comes from the side passes underneath', () => {
  const o = go({ x: 0, z: -20, h: Math.PI / 2 }, 0, 1, 20);
  assert.equal(o.z, 0);
  assert.equal(o.aloft, false);
  assert.equal(decks.height(o.aloft, o.x, o.z), 0);
});

test('who is put down in the middle of it is up there if they look along it', () => {
  for (const [h, up] of [[0, true], [Math.PI, true], [Math.PI / 2, false]]) {
    const o = { x: 0, z: 0, h };
    decks.follow(o, true);
    assert.equal(o.aloft, up);
  }
});
