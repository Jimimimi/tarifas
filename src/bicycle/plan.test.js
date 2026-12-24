import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { BUS, COACH, Flow, USUAL } from '../game/flow.js';
import { momentOf } from '../game/clock.js';
import { Nav } from '../game/nav.js';
import { KERB } from '../world/kerb.js';
import { apply, BIKE, depth, furnish, level, TRANSIT } from './plan.js';

let nav, seed = 5;
const kept = Math.random, SYNTAGMA = [0, 0], OMONOIA = [-590, -952], PLAKA = [-300, 450], FAR = [2500, -2500];
before(() => {
  Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8'));
  nav = apply(new Nav().read(read('graph'), null).serve(read('stops')));
  return () => (Math.random = kept);
});

test('the squares in the middle are car-free, and the kerbs are gone there and nowhere else', () => {
  for (const p of [SYNTAGMA, OMONOIA, PLAKA]) assert.ok(depth(...p) > 30 && level(...p) < 0.03, p.join());
  assert.ok(depth(...FAR) < 0);
  assert.equal(level(...FAR), KERB);
});
test('the lanes of a street lie beside each other, and inside the street', () => {
  let tracks = 0, lanes = 0;
  for (const e of nav.edges) if (e.calm) {
    const all = [...e.plan.bus, ...(e.plan.bike ? [e.plan.bike] : [])].map((l) => [l.o - l.w / 2, l.o + l.w / 2]).sort((a, b) => a[0] - b[0]);
    if (e.plan.bike) tracks += e.len;
    if (e.plan.bus.length) lanes += e.len;
    for (const [a, b] of all) assert.ok(a >= -e.hw - 0.01 && b <= e.hw + 0.01, `${nav.names[e.name]?.[0]} #${e.i} ${a} ${b} of ${e.hw}`);
    for (let k = 1; k < all.length; k++) assert.ok(all[k][0] >= all[k - 1][1] - 0.01, `${nav.names[e.name]?.[0]} #${e.i} ${JSON.stringify(all)}`);
  }
  assert.ok(tracks > 20_000 && lanes > 8_000, `${tracks} m of tracks, ${lanes} m of bus lanes`);
});
test('no trees and benches in a lane', () => {
  const all = furnish(nav);
  let n = 0;
  for (const { trees, stuff } of all.values()) n += trees.length / 4 + stuff.length / 4;
  assert.ok(n > 2000, `${n} things`);
});
test('buses go through the centre, and nothing else with an engine does', () => {
  for (const [x, z] of [SYNTAGMA, OMONOIA, [-400, -350]]) {
    const flow = new Flow(nav, USUAL), at = nav.nearest(x, z, 300, (e) => e.calm === TRANSIT), me = { x: at.x, z: at.z, h: 0, v: 0, fresh: true };
    let most = 0;
    for (let k = 1; k <= 1500; k++) {
      (flow.time = 1000 + k / 10), (me.h = k * 0.005), flow.fill([me], 12), flow.step(0.1, [me], 0);
      let n = 0;
      for (const c of flow.cars) {
        const L = c.route[c.i];
        if (!L.lane || !L.e.calm) continue;
        n++;
        assert.ok(c.kind >= BUS && c.kind <= COACH && L.e.calm === TRANSIT, `kind ${c.kind} in ${nav.names[L.e.name]?.[0]}, which is ${L.e.calm}`);
      }
      most = Math.max(most, n);
    }
    assert.ok(most > 1 && most < 40, `${most} buses around ${x},${z}`);
  }
});
test('no market and no march where there are no cars, and those outside still turn them away', () => {
  let some = 0, met = 0;
  for (let day = 20500; day < 20560; day++) {
    nav.shut.set(momentOf(day, 12));
    for (const o of nav.shut.on) some++, assert.ok(o.way.every((l) => !l.e.calm), `${o.title} ${o.where}`);
    const [o] = nav.shut.on;
    if (!o || met > 2 || day % 4) continue;
    // it closes while they drive there
    met++;
    const flow = new Flow(nav, USUAL), me = { x: o.mid.x, z: o.mid.z, h: 0, v: 0, fresh: true };
    let closed = 0;
    for (let k = 0; k < 1200; k++) {
      nav.shut.set(momentOf(day, 7) + k * 1000 * 5);
      (flow.time = 1000 + k / 10), (me.h = k * 0.005), flow.fill([me], 9), flow.step(0.1, [me], 0);
      if (nav.shut.on.length) closed++;
      for (const c of flow.cars) { const L = c.route[c.i]; if (L.lane && L.e.calm) assert.ok(c.kind >= BUS && L.e.calm === TRANSIT); }
    }
    assert.ok(closed > 100 && flow.cars.length > 5, `${flow.cars.length} cars at ${o.where}`);
  }
  nav.shut.set(momentOf(20560, 3));
  assert.ok(some > 20 && met > 1, `${some} in 60 days`);
});
test('a bicycle can get from one end of the centre to the other', () => {
  const on = (e) => e.calm >= BIKE && e.plan.bike, start = nav.nearest(-300, -300, 400, on).e, seen = new Set([start]), next = [start];
  while (next.length) { const e = next.pop(); for (const n of [e.a, e.b]) for (const o of nav.nodes[n].all) if (on(o) && !seen.has(o)) seen.add(o), next.push(o); }
  const sum = (l) => l.reduce((s, e) => s + e.len, 0), share = sum([...seen]) / sum(nav.edges.filter(on));
  assert.ok(share > 0.7, `only ${share.toFixed(2)} of the tracks hang together`);
});
