import test from 'node:test';
import assert from 'node:assert/strict';
import { buy, owns, PRICE, short } from './career.js';

test('whoever has driven the cab before keeps it', () => {
  assert.ok(owns({ money: 3, done: 1 }));
  assert.ok(!owns({ money: 500, done: 0 }));
  assert.ok(!owns(null));
});
test('the cab costs its price, once', () => {
  const s = { money: PRICE + 4.35, done: 0 };
  assert.ok(buy(s));
  assert.equal(s.money, 4.35);
  assert.ok(owns(s));
  assert.ok(!buy(s));
  assert.equal(s.money, 4.35);
});
test('no cab on credit', () => {
  const s = { money: PRICE - 0.05 };
  assert.ok(!buy(s));
  assert.equal(s.money, PRICE - 0.05);
  assert.equal(short(s), 0.05);
});
