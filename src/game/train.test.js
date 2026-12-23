import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAR, CARS, train } from './train.js';

test('a train of line 1 comes out of the tunnel, stops with its middle at the middle of the platform, and goes', () => {
  for (const long of [60, 96, 120]) for (const way of [1, -1]) {
    let was = null, stood = 0, seen = 0;
    for (let t = 1.75e9; t < 1.75e9 + 600; t += 0.1) {
      const a = train(3, way, long, t);
      if (a && was) assert.ok(a.s - was.s >= -1e-5 && a.s - was.s < 1.5, `${a.s - was.s} m in a tenth of a second`), assert.ok(Math.abs(a.v - was.v) < 0.2);
      if (a && !was && t > 1.75e9 + 1) assert.ok(a.s <= 0, `it appears ${a.s} m into the station`);
      if (!a && was) assert.ok(was.s - CAR * CARS > long, 'it disappears in the station');
      if (a?.v === 0) (stood += 0.1), assert.ok(Math.abs(a.s - (CAR * CARS) / 2 - long / 2) < 0.01);
      (was = a), (seen += a ? 1 : 0);
    }
    assert.ok(stood > 40 && seen > 1000);
  }
});
