import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as G from '../../tools/geo.mjs';
import { SHELTER, beside, keepsClear, number, places, stand, stops } from '../../tools/stops.mjs';

const node = (id, x, z, tags = {}) => ({ type: 'node', id, lon: G.toLon(x), lat: G.toLat(z), tags: { highway: 'bus_stop', name: 'ΣΤΑΣΗ ' + id, ...tags } });
/** A street from west to east, 10 m of asphalt with its middle on z = 0, between two houses. South of it, z > 0, is the right-hand side. */
const street = (more = {}) => ({ i: 0, name: 1, cls: 2, main: true, hw: 5, len: 200, pts: [[0, 0], [200, 0]], ...more });
const around = (...edges) => {
  const hash = new G.Hash(32);
  for (const e of edges) for (let k = 1; k < e.pts.length; k++) hash.insert(Math.min(e.pts[k - 1][0], e.pts[k][0]), Math.min(e.pts[k - 1][1], e.pts[k][1]), Math.max(e.pts[k - 1][0], e.pts[k][0]), Math.max(e.pts[k - 1][1], e.pts[k][1]), { e, k });
  return beside(hash);
};
const along = (p, d) => [p[0][0] + d, p[0][1], 1, 0];
/** Places them on a pavement `wide` metres wide. */
const build = (near, list, wide, free = () => true) => stand(list.map((s) => ({ ...s, places: places(s, near, () => [8, 8], along) })), { kerb: (x, z) => Math.abs(z) - 5, inB: (x, z) => Math.abs(z) > 5 + wide, free });

test('a stop belongs to the pavement its buses pass by', () => {
  const two = around(street()), side = (near, ...e) => stops(e, near).map((s) => s.side);
  assert.deepEqual(side(two, node(1, 50, 6), node(2, 50, -6)), [1, -1]);
  // drawn on the middle of the road: the line says which way it goes
  const west = { type: 'relation', id: 9, tags: { route: 'trolleybus', ref: '12' }, members: [[3, 90], [4, 50], [5, 10]].map(([ref]) => ({ type: 'node', role: 'platform', ref })) };
  const three = [node(3, 90, 0), node(4, 50, 0), node(5, 10, 0)];
  assert.deepEqual(side(two, ...three, west), [-1, -1, -1]);
  assert.deepEqual(stops([...three, west], two)[0].lines, ['12*']);
  // one-way: on the right wherever it was drawn, but for a bus lane against the traffic
  assert.deepEqual(side(around(street({ one: true })), node(1, 50, -6)), [1]);
  assert.deepEqual(side(around(street({ one: true, bus: 2 })), node(1, 50, -6)), [-1]);
  assert.deepEqual(stops([node(1, 50, 80)], two), []); // no street near it
});
test('a shelter stands on the pavement and people can pass behind it', () => {
  const near = around(street()), [s] = build(near, stops([node(1, 50, 6, { shelter: 'yes' })], near), 3.2);
  assert.ok(s.roof);
  assert.ok(Math.abs(s.a) < 1e-9); // looks east, as the traffic beside it
  assert.ok(s.z + SHELTER.kerb > 5.2 && s.z + SHELTER.wall + 0.9 <= 8.2, `z ${s.z}`);
  const [n] = build(near, stops([node(2, 50, -6, { shelter: 'yes' })], near), 3.2);
  assert.ok(Math.abs(Math.abs(n.a) - Math.PI) < 1e-9 && Math.abs(n.z + s.z) < 1e-9);
});
test('where there is no room for a shelter there is a pole, and without a pavement nothing', () => {
  const near = around(street()), list = stops([node(1, 50, 6, { shelter: 'yes' })], near);
  const [s] = build(near, list, 1.6);
  assert.ok(!s.roof && s.z > 5.4 && s.z < 6);
  assert.deepEqual(build(near, list, 0.3), []);
  assert.ok(!build(near, stops([node(1, 50, 6, { shelter: 'no' })], near), 3.2)[0].roof);
});
test('stops keep out of the way of junctions, other things and each other', () => {
  const near = around(street());
  const [first] = build(near, stops([node(1, 1, 6, { shelter: 'yes' })], near), 3.2);
  assert.ok(first.x + SHELTER.rear >= 8);
  const kiosk = (x, z, r) => Math.hypot(x - 50, z - 6.5) > r + 1.5, [s] = build(near, stops([node(1, 50, 6, { shelter: 'yes' })], near), 3.2, kiosk);
  assert.ok(s.roof && Math.abs(s.x - 50) > 3 && Math.abs(s.x - 50) < 8);
  const two = build(near, stops([node(1, 50, 6, { shelter: 'yes' }), node(2, 51, 6, { shelter: 'yes' })], near), 3.2);
  assert.ok(Math.abs(two[0].x - two[1].x) > SHELTER.pole - SHELTER.rear);
  const at = keepsClear(two);
  assert.ok(at(two[0].x, two[0].z, 0.3) && !at(two[0].x, two[0].z + 2, 0.3));
});
test('shelters are counted street by street', () => {
  const l = [[1, 90, 0], [2, 10, 1], [3, 10, 0], [4, 50, 0]].map(([id, x, e]) => ({ id, x, z: 0, e, roof: id !== 4 }));
  assert.equal(number(l, (e) => e), 3);
  assert.deepEqual(l.map((s) => s.n), [1, 2, 0, undefined]);
});
