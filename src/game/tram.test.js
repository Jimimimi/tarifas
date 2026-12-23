import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Flow } from './flow.js';
import { Nav, lightState } from './nav.js';
import { EVERY, LONG, PARTS, Trams, trams } from './tram.js';

const data = JSON.parse(readFileSync(new URL('../../public/map/graph.json', import.meta.url), 'utf8')), skip = !data.tram && 'the map is from before tools/tram.mjs: npm run map';
const nav = new Nav().read(data, null), T = trams();
const now = 1.75e9; // seconds, as the clock of the city has them

test('the same time gives the same trams, on every page', { skip }, () => {
  const other = new Trams(data.tram);
  for (let t = now; t < now + 2000; t += 97.3) assert.deepEqual(T.at(t), other.at(t));
  assert.deepEqual(T.at(now).map((o) => o.s), T.at(now + EVERY).map((o) => o.s)); // and one follows the other
});
test('they drive at a sensible speed, without a jump, and slowly through the bends', { skip }, () => {
  const was = new Map();
  let fast = 0;
  for (let t = now; t < now + T.trip; t += 0.25) for (const o of T.at(t)) {
    const p = was.get(o.id);
    if (p && p.line === o.line) assert.ok(o.s - p.s >= -1e-6 && o.s - p.s < 12 * 0.25, `${o.s - p.s} m in a quarter of a second`), assert.ok(Math.abs(o.v - p.v) < 0.5, `from ${p.v} to ${o.v} m/s`);
    else if (p) { // it turned round: the same place on the ground, the other way about
      const [a, b] = [T.parts(p), T.parts(o).reverse()];
      a.forEach(([x, z], i) => assert.ok(Math.hypot(b[i][0] - x, b[i][1] - z) < 1, 'it jumped at the end of the line'));
    }
    if (o.v > 6) assert.ok(T.lines[o.line].rail.bend(o.s) > 25, `${o.v} m/s in a bend`);
    fast = Math.max(fast, o.v), was.set(o.id, o);
  }
  assert.ok(fast > 9);
});
test('each of them waits at every stop, beside the platform', { skip }, () => {
  const seen = new Map();
  for (let t = now; t < now + EVERY; t += 0.5) for (const o of T.at(t)) if (o.stop) {
    seen.set(o.line + o.stop.name, (seen.get(o.line + o.stop.name) || 0) + 0.5);
    assert.ok(o.since >= 0 && o.left >= 0 && Math.abs(o.s - LONG / 2 - o.stop.s) < 2);
  }
  for (const [l, line] of T.lines.entries()) for (const s of line.stops) assert.ok(seen.get(l + s.name) >= 15, `${line.to}: ${s.name} ${seen.get(l + s.name)}`);
});
test('no two are ever in the same place', { skip }, () => {
  for (let t = now; t < now + EVERY; t += 1) {
    const all = T.at(t).map((o) => T.parts(o));
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => a.forEach(([x, z, h], m) => b.forEach(([u, w, g], n) => {
      const d = Math.hypot(u - x, w - z);
      if (d > 8) return;
      const side = Math.abs(-(u - x) * Math.sin(h) + (w - z) * Math.cos(h)), along = Math.abs((u - x) * Math.cos(h) + (w - z) * Math.sin(h));
      assert.ok(side > 2.4 || along > (PARTS[m] + PARTS[n]) / 2 || Math.abs(Math.sin(h - g)) > 0.5, `${side} m apart at ${x}, ${z}`);
    }))));
  }
});
test('while one crosses, the cars have red, and most of the time they do not', { skip }, () => {
  for (const [cl, list] of T.gates) {
    let red = 0;
    for (let t = 0; t < EVERY; t++) red += T.closed(cl, t) === 2;
    assert.ok(red > 5 && red < EVERY * 0.35, `${cl} is red for ${red} s of ${EVERY}`);
    if (list.length) assert.ok([0, 1, 2].every((ph) => Array.from({ length: EVERY }, (_, t) => t).every((t) => T.closed(cl, t) < 2 || lightState(cl, ph, t) === 2)));
  }
  // wherever its front is over a street, the light of that street is red
  let checked = 0;
  for (const [i, l, s0, s1, e0, e1] of data.tram.over) for (const dir of [1, -1]) {
    const e = nav.edges[i], stop = e.stop?.[dir], here = dir > 0 ? e0 / 10 : e.len - e1 / 10;
    if (!stop || stop.s > here || stop.s < here - 45) continue;
    checked++;
    for (let t = 0; t < EVERY; t++) for (const o of T.at(t)) if (o.line === l && o.s > s0 / 10 + 0.5 && o.s < s1 / 10 + LONG - 0.5) assert.equal(lightState(stop.cl, stop.ph, t), 2, `street ${i} at ${t}`);
  }
  assert.ok(checked > 20, `${checked}`);
});
test('cars wait for it at a crossing', { skip }, () => {
  const [i, l, s0, s1] = data.tram.over.find(([i, , , , from]) => nav.edges[i].stop?.[1]?.s > 25 && nav.edges[i].stop[1].s < from / 10), e = nav.edges[i], f = new Flow(nav, 0), [x, z] = T.lines[l].rail.at((s0 + s1) / 20);
  let waited = 0, passed = 0;
  for (let run = 0; run < 60; run++) {
    f.clear(), (f.time = run * 4);
    const L = f.lane(e, 1, 0), c = f.make(L, 5, { think: 0 });
    f.plan(c), f.add(c);
    for (let k = 0, was = 0; k < 500 && f.cars.length && c.route[c.i] === L; k++) {
      f.time += 0.1;
      f.step(0.1, [{ x, z, h: 0, has: 0 }], 0);
      waited += c.v < 0.2;
      for (const o of T.at(f.time)) for (const [px, pz] of T.parts(o)) assert.ok(Math.hypot(px - c.x, pz - c.z) > 3, `a car in the tram at ${c.x}, ${c.z}`);
      const front = c.s + c.len / 2 - L.sig.s;
      if (front > 0.2 && was <= 0.2) passed++, assert.notEqual(f.state(L), 2, 'went over the line on red');
      was = front;
    }
  }
  assert.ok(passed > 40 && waited > 10, `${passed} passed, waited ${waited / 10} s`);
});
