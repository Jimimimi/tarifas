import test from 'node:test';
import assert from 'node:assert/strict';
import { Velo } from './velo.js';

const town = (slope = 0) => ({ H: (x) => x * slope, stand: (o, x = o.x) => x * slope, around: () => [], rocks: null }), still = { gas: 0, brake: 0, steer: 0, hand: false };
const ride = (b, secs, input) => { for (let t = 0; t < secs; t += 1 / 60) b.update(1 / 60, { ...still, ...input }, 0, []); return b; };
const fresh = (slope) => { const b = new Velo(town(slope), null); b.place(0, 0, 0); return b; };

test('legs make 24 to 30 km/h on the flat, less uphill, and never none', () => {
  const [flat, five, ten] = [0, 0.05, 0.1].map((s) => ride(fresh(s), 60, { gas: 1 }).v * 3.6);
  assert.ok(flat > 24 && flat < 30, `${flat}`);
  assert.ok(five > 11 && five < 20 && ten > 5 && ten < five, `${five} ${ten}`);
});
test('it rolls on for a while, and stops within a few metres when asked to', () => {
  const b = ride(fresh(), 40, { gas: 1 });
  assert.ok(ride(b, 5).v > 4);
  const x = b.x;
  ride(b, 4, { brake: 1, stay: true });
  assert.ok(Math.abs(b.v) < 0.1 && b.x - x < 12, `${b.x - x} m`);
});
test('the pedals turn with the wheels, no faster than legs do, and rest when one only rolls', () => {
  const b = fresh();
  for (let k = 0; k < 40; k++) ride(b, 0.5, { gas: 1 }), assert.ok(b.beat < 10.1);
  assert.ok(b.beat > 6);
  assert.ok(ride(b, 2).beat < 0.1);
});
test('a bend taken at full speed does not throw anybody off', () => {
  for (const steer of [1, -1]) {
    const b = ride(ride(fresh(), 20, { gas: 1 }), 2, { gas: 1, steer });
    assert.ok(b.falls === 0 && b.h * steer > 0.8, `${b.h}`);
  }
});
