// How much sky there is over the car: counted by the page, where the answer can be worked out on paper.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { Ambient } from './ambient.js';

const M = CHUNK * 4, a = new Ambient();
/** Houses of this many metres wherever here(x, z) says so, x and z from the point that is looked at, on ground that slopes along x. */
function city(height, here, slope = 0) {
  a.H = (x) => (x - X0 - 300) * slope;
  a.map.fill(0);
  for (let z = 0; z < 600; z++) for (let x = 0; x < 600; x++) if (here(x + 0.5 - 300, z + 0.5 - 300)) a.map[(z * M + x) * 4 + 3] = height * 4;
}
const open = (y) => a.open(X0 + 300, y, Z0 + 300);

test('on an empty plain all of it', () => {
  city(0, () => false);
  assert.equal(open(1.3), 1);
});

test('between two rows of houses, what the angles say', () => {
  for (const [high, wide] of [[18, 12], [18, 30], [9, 20], [24, 60]]) {
    city(high, (x, z) => Math.abs(z) > wide / 2);
    let sum = 0;
    for (let i = 0; i < 16; i++) sum += 1 - Math.sin(Math.atan(((high - 1.3) * Math.abs(Math.sin((i * Math.PI) / 8))) / (wide / 2)));
    const paper = sum / 16, got = open(1.3);
    assert.ok(Math.abs(got - paper) < 0.07, `${high} m high, ${wide} m wide: ${got.toFixed(3)} and not ${paper.toFixed(3)}`);
  }
});

test('the narrower the street, the less, and uphill it is the ground that hides it', () => {
  const at = (wide) => (city(18, (x, z) => Math.abs(z) > wide / 2), open(1.3)), [narrow, street, avenue] = [8, 20, 50].map(at);
  assert.ok(narrow < street && street < avenue && avenue < 1);
  city(0, () => false, 0.2);
  assert.ok(open(1.3) < 1 && open(1.3) > 0.85);
});

test('nothing is known inside a house, so nothing gets dark there', () => {
  city(20, () => true);
  assert.equal(open(1.3), 1);
});
