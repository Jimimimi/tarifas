import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOD, harm, verdict } from './food.js';

const cake = FOOD.find((f) => /Τούρτα/.test(f.what)), gyros = FOOD[0];
const order = (o) => ({ food: gyros, left: 20, whole: 1, warm: 0.9, ...o });

test('in time, warm and upright is five stars and a tip', () => {
  const v = verdict(order());
  assert.equal(v.stars, 5);
  assert.ok(v.tip > 0);
});
test('late, cold or upside down costs stars, and in the end the tip', () => {
  for (const bad of [{ left: -90 }, { warm: 0.3 }, { whole: 0.5 }]) assert.ok(verdict(order(bad)).stars < 5, JSON.stringify(bad));
  const v = verdict(order({ left: -300, warm: 0, whole: 0 }));
  assert.equal(v.stars, 1);
  assert.equal(v.tip, 0);
});
test('a kerb harms a cake more than a gyros, and gentle braking harms neither', () => {
  const after = (food, car) => { const O = order({ food }); harm(O, car, 1 / 60); return O.whole; };
  const kerb = { accel: 0, bump: 1, hits: [] };
  assert.ok(after(cake, kerb) < after(gyros, kerb));
  assert.equal(after(cake, { accel: -5, bump: 0, hits: [] }), 1);
});
