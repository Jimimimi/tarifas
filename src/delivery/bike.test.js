import test from 'node:test';
import assert from 'node:assert/strict';
import { Bike } from './bike.js';

const flat = { H: () => 0, stand: () => 0, around: () => [], rocks: null };
const still = { gas: 0, brake: 0, steer: 0, hand: false };
const ride = (bike, secs, input, wet = 0) => { for (let t = 0; t < secs; t += 1 / 60) bike.update(1 / 60, { ...still, ...input }, wet, []); return bike; };
const fresh = () => { const b = new Bike(flat, null); b.place(0, 0, 0); return b; };

test('away from the lights it beats the cab, and it has a top speed', () => {
  assert.ok(ride(fresh(), 3, { gas: 1 }).v * 3.6 > 40);
  assert.ok(ride(fresh(), 90, { gas: 1 }).v < 34);
});
test('it leans to the side it turns to, and no further than its tyres allow', () => {
  for (const steer of [1, -1]) {
    const b = ride(ride(fresh(), 3, { gas: 1 }), 1.2, { steer });
    assert.ok(b.h * steer > 0.3 && b.roll * steer > 0.4 && b.roll * steer < 0.75, `${b.h} ${b.roll}`);
    assert.equal(b.falls, 0);
  }
});
test('it stops, stands, and is pushed backwards at walking pace', () => {
  const b = ride(ride(fresh(), 3, { gas: 1 }), 2.2, { brake: 1 });
  assert.ok(Math.abs(b.v) < 0.5);
  assert.ok(ride(b, 4, { brake: 1 }).v > -1.5 && b.v < -0.5);
});
test('braking in a bend: fine when dry, a fall when wet, and then it stands up again', () => {
  const into = (wet) => ride(ride(ride(fresh(), 5, { gas: 1 }, wet), 0.6, { steer: 1 }, wet), 1, { steer: 1, brake: 1 }, wet);
  assert.equal(into(0).falls, 0);
  const b = into(1);
  assert.equal(b.falls, 1);
  ride(b, 4, {}, 1);
  assert.ok(b.v === 0 && b.down <= 0 && Math.abs(b.roll) < 0.1);
});
