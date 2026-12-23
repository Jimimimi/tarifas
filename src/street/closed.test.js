// The market without a picture: the whole of a closing is played through, with a cab in the middle of it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { streets } from '../../server/traffic';
import { dayAt, momentOf } from '../game/clock.js';
import { MARKETS } from '../game/shut.js';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, document: { createElement: () => ({ getContext: nothing }) }, window: globalThis });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { Closed } = await import('./closed.js'), { Market } = await import('./market.js');

const nav = streets(), TODAY = dayAt(Date.UTC(2026, 0, 2)), all = new Map();
for (let day = TODAY; day < TODAY + 60; day++) { nav.shut.set(momentOf(day, 12)); for (const o of nav.shut.today) if (!all.has(o.kind + o.n)) all.set(o.kind + o.n, o); }
const markets = [...all.values()].filter((o) => o.kind === 'market');

/** The drawing part with nothing to draw on. */
function stage(k = 1, cars = []) {
  const items = new Set(), drawn = [], cl = Object.create(Closed.prototype), car = { x: 0, z: 0, h: 0, v: 0, len: 4.6 };
  const things = { items, mesh: { setGeometryIdAt() {} }, blob: {}, ids: {}, set() {}, cull() {}, put: (name, x, y, z, h, o) => { const it = { name, x, y, z, h, ...o }; items.add(it); return it; }, drop: (it) => items.delete(it) };
  Object.assign(cl, { k, nav, things, solid: [], near: [], reach: 170, frame: 0, g: { car, traffic: { cars, cabs: [car] }, people: { path: () => [0, 1, 0, 2], onScare() {} } }, st: { places: { clear: () => true, cats: [] }, sounds: new Proxy({}, { get: () => () => {} }), shout() {}, things } });
  cl.city = { H: () => 0, chunks: new Map() };
  cl.crowd = { begin: () => (drawn.length = 0), end() {}, draw: (p) => drawn.push(p) };
  cl.shows = [new Market(cl)];
  return { cl, car, items, drawn, at: (ms) => (nav.shut.set(ms), cl.update(true)) };
}
const put = (car, o, s, side = 0) => { const q = o.at(s); Object.assign(car, { x: q.x - q.dz * side, z: q.z + q.dx * side, h: Math.atan2(q.dz, q.dx), v: 0 }); };
/** How deep a place is inside a car. */
const inside = (m, x, z, more = 0) => { const c = Math.cos(m.h), s = Math.sin(m.h), dx = x - m.x, dz = z - m.z; return Math.min(m.len / 2 + more - Math.abs(dx * c + dz * s), (m.hw ?? 0.9) + more - Math.abs(-dx * s + dz * c)); };

test('between the stalls there is room for a cab, and none of them stands in a crossing', () => {
  assert.equal(markets.length, MARKETS.length);
  for (const o of markets) {
    const { cl } = stage(), m = cl.shows[0];
    m.enter(o);
    assert.ok(m.slots.length > 40, `${o.where}: only ${m.slots.length} stalls`);
    for (const a of m.slots) {
      const front = (s) => s.hw - (s.isVan ? 0.76 + 0.86 : 0.545 + 0.5);
      for (const b of m.slots) if (b.g !== a.g && Math.abs(a.s - b.s) < (a.long + b.long) / 2 - 0.3) assert.ok(front(a) + front(b) > 2.45, `${o.where}: ${(front(a) + front(b)).toFixed(2)} m at ${Math.round(a.s)}`);
      for (const [n, s] of o.nodes) if (nav.nodes[n].deg > 2) for (const e of nav.nodes[n].all) if (!o.edges.has(e)) assert.ok(Math.abs(s - a.s) > e.hw + a.long / 2, `${o.where}: in the way at ${Math.round(s)}`);
      assert.ok(a.on >= o.set && a.on < o.full && a.off >= o.pack && a.off < o.open - 5000 && a.gone > o.open && a.gone <= o.clean);
    }
  }
});
test('everybody sees the same market', () => {
  for (const o of [markets[0]]) {
    const [a, b] = [stage(), stage()].map(({ cl }) => { const s = cl.shows[0]; s.enter(o); return JSON.stringify([s.slots, s.folk, s.rows?.map((r) => r.name)]); });
    assert.equal(a, b);
  }
});
test('a market comes and goes in its time and leaves nothing behind', () => {
  const o = markets[0], { car, items, at } = stage(), n = (r) => [...items].filter((i) => r.test(i.name)).length;
  put(car, o, o.len / 2);
  for (let t = o.shut - 5000; t < o.set - 9000; t += 200) at(t), assert.equal(items.size, 0, 'too early');
  for (let t = o.set; t < o.full + 2000; t += 100) at(t);
  assert.ok(n(/stall|fine/) > 30 && n(/barrier/) === 2);
  for (let t = o.pack; t < o.open; t += 100) at(t);
  assert.equal(n(/stall|fine|van|barrier|trolley/), 0, 'stalls among the cars');
  assert.ok(n(/leaves/) > 5);
  for (let t = o.open; t < o.clean + 1000; t += 100) at(t);
  assert.equal(items.size, 0);
});
test('the parked cars are gone while the market is there, and back afterwards, also if one has driven away', () => {
  const o = markets[0], { cl, car, at } = stage(), q = o.at(o.len / 2), ox = Math.floor(q.x / 250) * 250, oz = Math.floor(q.z / 250) * 250, M = new Float32Array(32), S = new Float32Array(6), material = {};
  // one in the street of the market and one round the corner
  for (const [k, x, z] of [[0, q.x - q.dz * 2, q.z + q.dx * 2], [1, q.x - q.dz * 40, q.z + q.dx * 40]]) (M[k * 16 + 12] = x - ox), (M[k * 16 + 14] = z - oz), S.set([x, z, 0], k * 3);
  const mesh = { isInstancedMesh: true, material, instanceMatrix: { array: M } }, blob = { instanceMatrix: { array: M.slice() } }, src = M.slice(), was = [M.slice(), S.slice()];
  cl.city.chunks.set(1, { detail: 'on', group: { position: { x: ox, z: oz } }, d: { solid: S, group: { children: [mesh, blob] } } });
  cl.g.vehicles = { material: [material], lods: [{ groups: new Set([{ mesh, src }]) }] };
  put(car, o, o.len / 2 + 20);
  for (let t = o.shut; t < o.set; t += 100) at(t);
  assert.ok(M[13] < -100 && src[13] < -100 && blob.instanceMatrix.array[13] < -100 && S[0] > 1e6, 'it still stands there');
  assert.ok(M[29] === 0 && S[3] === was[1][3], 'the wrong one');
  put(car, o, o.len / 2 + 20), (car.x += 400);
  for (let t = o.set; t < o.clean + 3000; t += 100) at(t);
  assert.deepEqual([M, S], was);
});
test('no stall is put on top of a cab, and the way out stays open', () => {
  const o = markets[0], { cl, car, items, at } = stage();
  put(car, o, o.len / 2, 1.4);
  for (let t = o.shut; t < o.full + 5000; t += 100) {
    at(t);
    for (const b of cl.solid) { const c = Math.cos(b.h), s = Math.sin(b.h); for (let u = -b.len / 2; u <= b.len / 2; u += 0.2) for (const v of [-b.hw, b.hw]) assert.ok(inside(car, b.x + c * u - s * v, b.z + s * u + c * v) < 0, 'a stall in the cab'); }
  }
  assert.ok(items.size > 30);
});
test('there is a way past the barriers, wide enough for a cab', () => {
  for (const o of markets) {
    const { cl } = stage(), show = cl.shows[0];
    show.enter(o), cl.bars(show, o, true);
    for (const g of show.gaps) for (const b of show.barriers) {
      const c = Math.cos(b.h + Math.PI / 2), s = Math.sin(b.h + Math.PI / 2);
      for (const u of [-1, 0, 1]) assert.ok(Math.hypot(b.x + c * u - g.x, b.z + s * u - g.z) > 1.3, `${o.where}: no way through`);
    }
  }
});
