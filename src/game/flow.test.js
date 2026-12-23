import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { BUS, COACH, Flow, HALF, LENS, MOTO, POLICE, TROLLEY, USUAL } from './flow.js';
import { Nav, lightState } from './nav.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8'));
const nav = new Nav().read(read('graph'), null), wired = nav.edges.some((e) => e.wire);
// the same run every time
let seed = 1;
before(() => (Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647));

/** Do two vehicles stand in the same place? A hand's breadth does not count. */
function touch(a, b, less = 0.15) {
  const dx = b.x - a.x, dz = b.z - a.z, La = a.len / 2 - less, Lb = b.len / 2 - less, wa = a.hw - less, wb = b.hw - less;
  if (dx * dx + dz * dz > (La + Lb + 2) ** 2) return false;
  const ca = Math.cos(a.h), sa = Math.sin(a.h), cb = Math.cos(b.h), sb = Math.sin(b.h), c = Math.abs(ca * cb + sa * sb), s = Math.abs(ca * sb - sa * cb);
  return Math.abs(dx * ca + dz * sa) < La + Lb * c + wb * s && Math.abs(dz * ca - dx * sa) < wa + Lb * s + wb * c && Math.abs(dx * cb + dz * sb) < Lb + La * c + wa * s && Math.abs(dz * cb - dx * sb) < wb + La * s + wa * c;
}
/** Traffic around somebody who stands at the kerb and looks around. */
function stand(x, z, hour, secs, each) {
  seed = 7;
  const flow = new Flow(nav, USUAL), at = nav.nearest(x, z, 200, (e) => e.main && e.cls < 4), me = { x: at.x, z: at.z, h: 0, v: 0, fresh: true };
  for (let k = 1; k <= secs * 10; k++) (flow.time = 1000 + k / 10), (me.h = k * 0.005), flow.fill([me], hour), flow.step(0.1, [me], 0), each(flow, k);
  return flow;
}

test('buses in a crossroads without lights: nobody runs into them, and nobody waits for ever', () => {
  // two streets with two lanes each way, and others that join their ends: a bus does not go where there is no way on
  const N = [[0, 0], [-160, 0], [160, 0], [0, -160], [0, 160], [-160, -160], [160, -160], [160, 160], [-160, 160]], town = new Nav().read({
    names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]),
    edges: [[1, 0], [0, 2], [3, 0], [0, 4], [1, 5], [5, 3], [3, 6], [6, 2], [2, 7], [7, 4], [4, 8], [8, 1]].map(([a, b]) => [a, b, 1, 0, 0, 74, 50, 1, 4, [N[a], N[b]].flatMap(([x, z]) => [x * 10, z * 10]), 15, 0, 0]),
  });
  for (const first of [2, 3, 5]) {
    seed = first;
    const flow = new Flow(town, 0);
    let through = 0, touched = 0;
    for (let k = 0; k < 6000; k++) {
      if (k % 25 === 0) {
        const e = town.edges[Math.floor(Math.random() * 4)], dir = e.a === 0 ? -1 : 1, L = flow.lane(e, dir, Math.floor(Math.random() * 2)), kind = [BUS, BUS, 6, 0][Math.floor(Math.random() * 4)];
        const c = flow.make(L, LENS[kind] / 2, { kind, think: 0, free: true });
        if (!L.cars.some((o, i) => L.on[i] < 30)) c.v = 8, flow.plan(c), flow.add(c);
      }
      flow.time += 0.1;
      flow.step(0.1, [{ x: 0, z: 0, h: 0, has: 0, want: 0 }], 0);
      for (const c of [...flow.cars]) {
        if (c.route[c.i].lane && c.route[c.i].node !== 0 && c.s > c.route[c.i].len - 20) through++, flow.remove(c);
        if (c.stuck > 60) assert.fail(`${c.kind} waits for ${c.why}`);
      }
      flow.cars.forEach((a, i) => { for (let q = 0; q < i; q++) if (touch(a, flow.cars[q], 0.4)) touched++; }); // a bus that turns brushes those beside it, though not for long
      // whoever is in the junction with any part of it still has the right to be there
      for (const c of flow.cars) for (const s of [c.len / 2 - 1, 1 - c.len / 2]) { const [x, z] = flow.along(c, s, [0, 0, 0, 0]); if (Math.hypot(x, z) < 4) assert.ok(flow.boxes.get(0).has(c), 'somebody else was let in behind the middle of a bus'); }
    }
    assert.ok(through > 100 && touched < 30, `${through} got through, ${touched} times two of them were in the same place`);
  }
});

test('buses keep to streets they fit on, trolleys to their wires, and the others out of the bus lanes', { timeout: 120_000 }, () => {
  const seen = { [BUS]: new Set(), [TROLLEY]: new Set(), [COACH]: new Set() };
  let contra = 0, without = 0, under = 0;
  for (const [x, z] of [[-114, -483], [66, 6], [-1200, -3000]]) stand(x, z, 12, 90, (flow, k) => {
    if (k % 10) return;
    for (const c of flow.cars) {
      const P = c.route[c.i];
      if (!P.lane) continue;
      const { own, lo } = flow.lanes(P.e, P.dir), against = P.dir < 0 && P.e.one;
      if (c.kind >= BUS) {
        seen[c.kind].add(c);
        assert.ok(flow.fits(P.e, P.dir, false) || flow.fits(P.e, P.dir, true), `${c.kind} in ${nav.names[P.e.name][0]}`);
        if (against) contra++;
        if (c.kind === TROLLEY) P.e.wire ? under++ : without++;
      } else {
        assert.ok(!against, 'an ordinary car against the traffic');
        if (!c.free) assert.ok(P.k !== own && P.k >= lo, 'in the lane of the buses');
      }
    }
  });
  assert.ok(seen[BUS].size > 8, `${seen[BUS].size} buses`);
  if (wired) assert.ok(seen[TROLLEY].size > 4 && without < under * 0.05, `${seen[TROLLEY].size} trolleys, ${without} of ${under} times without wires`);
});

test('it flows at the busiest hour, where the queues are longest', { timeout: 240_000 }, () => {
  for (const [name, x, z] of [['Σύνταγμα', 66, 6], ['Πανεπιστημίου', -114, -483], ['Αλεξάνδρας', 1160, -1387], ['Περσεφόνης', -1838, -127]]) {
    let v = 0, n = 0, over = 0, touched = 0;
    const still = new Map();
    stand(x, z, 18, 240, (flow, k) => {
      for (const c of flow.cars) still.set(c, c.v < 0.3 ? (still.get(c) || 0) + 0.1 : 0);
      if (k % 10 || k < 300) return;
      for (const c of flow.cars) {
        (v += c.v), n++;
        if (still.get(c) > 60) over++;
        if (flow.around(c.x, c.z).some((o) => o !== c && o.kind !== MOTO && c.kind !== MOTO && touch(c, o))) touched++;
      }
    });
    assert.ok((v / n) * 3.6 > 8 && over < n * 0.12 && touched < n * 0.01, `${name}: ${((v / n) * 3.6).toFixed(1)} km/h, ${((100 * over) / n).toFixed(1)}% have stood for a minute, ${((100 * touched) / n).toFixed(2)}% inside another`);
  }
});

test('a bus never gets to where it cannot go on, and finds a way out if it is there already', () => {
  const flow = new Flow(nav, 0);
  for (const wired of [false, true]) for (const e of nav.edges) if (e.main && e.cls < 5) for (const dir of [1, -1]) {
    if (!flow.reach(e, dir, wired)) continue;
    const [, , dx, dz] = nav.at(e, e.len - 0.1, dir);
    assert.ok(flow.onward(e, dir).some((o) => o.e !== e && flow.reach(o.e, o.dir, wired) && (([, , x, z]) => dx * x + dz * z)(nav.at(o.e, 0.1, o.dir)) > -0.4), `${nav.names[e.name][0]} #${e.i} leads a bus into a trap`);
  }
  // in a street too narrow for them, which only leads to others of that kind: as when the city falls silent and the page goes on alone
  seed = 5;
  let moved = 0, tried = 0;
  for (const e of nav.edges) {
    if (tried === 12) break;
    if (!e.main || e.cls > 4 || e.len < 60 || e.i % 7 || flow.reach(e, 1, false) || !flow.lanes(e, 1).n || !flow.leads(e, 1)) continue;
    tried++, flow.clear();
    const c = flow.make(flow.lane(e, 1, 0), 10, { kind: BUS, think: 0 }), was = c.route[0];
    flow.plan(c), flow.add(c);
    for (let k = 0; k < 900 && flow.cars.length; k++) (flow.time += 0.1), flow.step(0.1, [{ x: c.x, z: c.z + 30, h: 0, has: 0, y: 0 }], 0), assert.ok(c.stuck < 60, `it stands in ${nav.names[c.route[c.i].e?.name]?.[0]} for ${c.why}`);
    moved += !c.route.includes(was) || c.route[c.i] !== was;
  }
  assert.ok(tried > 8 && moved === tried, `${moved} of ${tried} got away`);
});

test('two lights in a row: the longest bus finds a moment at which both let it go', () => {
  const flow = new Flow(nav, 0);
  let pairs = 0;
  for (const e of nav.edges) if (e.main && e.cls < 5) for (const dir of [1, -1]) {
    if (!flow.reach(e, dir, false)) continue;
    const { n, own } = flow.lanes(e, dir), A = flow.lane(e, dir, own < 0 ? n - 1 : own);
    if (nav.nodes[A.node].deg <= 2) continue;
    for (const o of flow.onward(e, dir)) {
      if (o.e === e || !flow.reach(o.e, o.dir, false)) continue;
      const m = flow.lanes(o.e, o.dir), B = flow.lane(o.e, o.dir, m.own < 0 ? m.n - 1 : m.own);
      if (!B.sig || B.sig.s > LENS[BUS] + 1.5) continue; // it fits in between
      let both = 0;
      for (let t = 0; t < 46; t++) both += (!A.sig || lightState(A.sig.cl, A.sig.ph, t) === 0) && lightState(B.sig.cl, B.sig.ph, t) === 0;
      assert.ok((pairs++, both >= 3), `${nav.names[e.name][0]} #${e.i} to ${nav.names[o.e.name][0]} #${o.e.i}: ${both} s`);
    }
  }
  assert.ok(pairs > 50, `${pairs}`);
});

test('no taxis drive by: every one in town is a player', () => {
  const flow = new Flow(nav, 0), e = nav.edges.find((e) => e.main && e.cls === 2 && !e.one), p = { x: 0, z: 0, long: 0, want: 80 }, looks = new Map();
  for (const hour of [1, 8, 13, 21]) for (let k = 0; k < 2000; k++) { const { look, taxi } = flow.kind(e, 1, hour, p); assert.ok(!taxi); looks.set(look, (looks.get(look) || 0) + 1); }
  assert.deepEqual([...looks.keys()].sort(), [POLICE, undefined]);
  assert.ok(looks.get(POLICE) < 160, 'and they are not all police instead');
});

test('every kind has a length and a width', () => {
  assert.equal(LENS.length, HALF.length);
  assert.ok(LENS[COACH] > 10);
});
