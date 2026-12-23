import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BUS, Flow, LENS } from '../src/game/flow.js';
import { pack, unpack } from '../src/game/wire.js';
import { type Driver, Streets, streets } from './traffic';

const nav = streets();
const at = (x: number, z: number) => nav.nearest(x, z, 400, (e: { main: boolean; cls: number }) => e.main && e.cls < 4)!;
const driver = (id: string, x: number, z: number, o: Partial<Driver> = {}): Driver => ({ id, ...(({ x, z }) => ({ x, z }))(at(x, z)), h: 0, v: 0, here: true, ...o });
/** A page that only listens. */
function page() {
  const cars = new Map<number, { x: number; z: number; v: number; kind: number; look: number }>();
  let bytes = 0;
  return {
    cars,
    get bytes() { return bytes; },
    hear(b: Uint8Array | null) {
      if (!b) return;
      bytes += b.length;
      const { gone, fresh, moved } = unpack(b.buffer as ArrayBuffer);
      for (const id of gone) assert.ok(cars.delete(id), 'gone, but never there');
      for (const f of fresh) assert.ok(!cars.has(f.id), 'twice'), cars.set(f.id, { ...f, x: NaN, z: NaN, v: 0 });
      for (const m of moved) assert.ok(cars.has(m.id), 'moves, but never came'), Object.assign(cars.get(m.id)!, m);
    },
  };
}
function run(drivers: Driver[], secs: number, each?: (s: Streets, now: number) => void) {
  const said: [string, any][] = [], s = new Streets(nav, (id, m) => said.push([id, m])), pages = drivers.map(page);
  let now = Date.UTC(2026, 0, 1, 19);
  const go = (secs: number) => { for (let k = 0; k < secs * 10; k++) s.tick((now += 100), drivers), drivers.forEach((d, i) => pages[i].hear(s.frame(d.id))), each?.(s, now); };
  go(secs);
  return { s, pages, said, go };
}

test('the wire loses nothing that anybody would see', () => {
  const moved = [{ id: 65535, x: -1203.337, z: 88.012, h: -3.1, v: 13.84, lit: 5 }, { id: 0, x: -900.5, z: 400, h: 2, v: 0, lit: 0 }], r = unpack(pack(1.7e12 + 5, -1100.4, 100, [7, 9], [{ id: 3, kind: 4, look: 1001 }], moved).buffer as ArrayBuffer);
  assert.deepEqual([r.now, r.gone, r.fresh], [1.7e12 + 5, [7, 9], [{ id: 3, kind: 4, look: 1001 }]]);
  r.moved.forEach((m: any, i: number) => assert.ok(m.id === moved[i].id && m.lit === moved[i].lit && Math.hypot(m.x - moved[i].x, m.z - moved[i].z) < 0.02 && Math.abs(m.h - moved[i].h) < 0.001 && Math.abs(m.v - moved[i].v) <= 0.05));
});
test('a bus reaches a page of today as a bus, and an older one as something it can draw', () => {
  const b = pack(0, 0, 0, [], [{ id: 1, kind: BUS, look: 37 }, { id: 2, kind: LENS.length + 3, look: 5 }, { id: 3, kind: 3, look: 999 }], []);
  assert.deepEqual(unpack(b.buffer as ArrayBuffer).fresh.map((c: any) => [c.kind, c.look]), [[BUS, 37], [2, 5], [3, 999]]); // the second does not exist yet
  assert.deepEqual([0, 1, 2].map((i) => b[24 + i * 5 + 2] <= 4), [true, true, true]); // what a page from before the buses reads
});
test('rather fewer cars than late ones', () => {
  const s: any = new Streets(nav), work = (ms: number, ticks: number) => { for (let k = 0; k < ticks; k++) (s.spent = ms), s.spare(); return s.flow.thin; };
  assert.equal(work(20, 600), 1);
  const less = work(90, 200), least = work(90, 3000);
  assert.ok(less < 1 && less > 0.6 && least > 0.3 && least < 0.4, `${less}, ${least}`); // little by little, and never none
  assert.equal(work(10, 2000), 1);
  const count = (thin: number) => { const { s } = run([driver('a', 73, 40)], 5, (s) => (s.flow.thin = thin)); return s.flow.cars.length; };
  assert.ok(count(0.4) < count(1) * 0.7);
});
test('two who are side by side see the same cars in the same places', () => {
  const { s, pages: [a, b] } = run([driver('a', 73, 40), driver('b', 130, 60)], 30);
  const both = [...a.cars].filter(([id]) => b.cars.has(id));
  assert.ok(a.cars.size > 50 && both.length > a.cars.size * 0.8, `${both.length} of ${a.cars.size}`);
  for (const [id, c] of both) {
    const o = b.cars.get(id)!;
    assert.ok(Math.hypot(c.x - o.x, c.z - o.z) < 5 && c.kind === o.kind && c.look === o.look);
  }
  for (const c of s.flow.cars as any[]) { const o = a.cars.get(c.id); if (o) assert.ok(Math.hypot(c.x - o.x, c.z - o.z) < 6); }
  assert.ok(a.bytes / 30 < 12_000, `${Math.round(a.bytes / 30)} bytes a second`);
});
test('a cab that stands in a lane is in the way for everybody', () => {
  let inside = 0, near = 0;
  run([driver('a', 73, 40)], 60, (s) => {
    const p = s.pages.get('a')!, d = Math.min(...(s.flow.cars as any[]).map((c) => Math.hypot(c.x - p.x, c.z - p.z)));
    if (d < 1.4) inside++;
    if (d < 15) near++;
  });
  assert.ok(near > 50 && inside < 30, `somebody near for ${near / 10} s, in the middle of it for ${inside / 10} s`); // going round it they may brush it
});
test('nobody stands inside a cab that has just been given out', () => {
  const d = driver('a', 73, 40, { here: false }), { s, go } = run([d], 15);
  const c = (s.flow.cars as any[]).filter((c) => Math.hypot(c.x - d.x, c.z - d.z) < 100)[0];
  Object.assign(d, { x: c.x + 1, z: c.z, h: c.h, here: true });
  go(0.1);
  assert.ok(!s.flow.cars.includes(c));
});
test('cars stop for somebody on a zebra whom only one page knows about', () => {
  const { s, go } = run([driver('a', 73, 40)], 20), p = s.pages.get('a')!, cars = s.flow.cars as any[];
  const c = cars.filter((c) => c.v > 5 && c.kind < 3 && Math.hypot(c.x - p.x, c.z - p.z) < 60).map((c) => ({ c, to: s.flow.along(c, 24, [0, 0, 0, 0]) })).filter(({ c, to }) => cars.every((o) => o === c || Math.hypot(o.x - to[0], o.z - to[1]) > 20)).sort((a, b) => b.c.v - a.c.v)[0]; // nobody else is too close to stop
  if (!c) return;
  const [x, z] = c.to;
  Object.assign(p, { x, z }), (p.here = false);
  let nearest = 1e9;
  for (let k = 0; k < 70; k++) (s.pages.get('a')!.walkers = [{ x, z, h: 0, v: 0, on: true }]), (s.pages.get('a')!.walked = 1e15), go(0.1), (nearest = Math.min(nearest, ...cars.map((o) => Math.hypot(o.x - x, o.z - z))));
  assert.ok(nearest > 1.6 && c.c.v < 2, `${nearest.toFixed(1)} m, ${c.c.v.toFixed(1)} m/s`);
});
test('whoever runs into a car stops it, but only from close by', () => {
  const { s } = run([driver('a', 73, 40)], 20), p = s.pages.get('a')!, cars = s.flow.cars as any[];
  const far = cars.find((c) => Math.hypot(c.x - p.x, c.z - p.z) > 60 && c.v > 3);
  s.hit('a', far.id);
  assert.equal(far.struck > 0, false);
  Object.assign(p, { x: far.x + 4, z: far.z });
  s.hit('a', far.id);
  assert.equal(far.struck, 2.5);
});
test('nothing comes out of thin air before the eyes of another driver', () => {
  const ds = [driver('a', 73, 40), driver('b', 400, 300)], known = new Set<unknown>();
  let n = 0;
  run(ds, 40, (s, now) => {
    for (const c of s.flow.cars as any[]) if (!known.has(c)) {
      known.add(c);
      if (now - Date.UTC(2026, 0, 1, 19) < 500) continue;
      n++;
      assert.ok(!s.flow.watched(c.x, c.z, ds, null) || Math.min(...ds.map((d) => Math.hypot(d.x - c.x, d.z - c.z))) > 60, 'appeared in plain sight');
    }
  });
  assert.ok(n > 5);
});
test('when everybody has gone home the streets are empty, and somebody new finds them full', () => {
  const ds = [driver('a', 73, 40)], { s, go } = run(ds, 5);
  ds.length = 0;
  go(1);
  assert.equal(s.pages.size, 0);
  const b = driver('b', 73, 40);
  s.tick(Date.UTC(2026, 0, 1, 20), [b]);
  assert.ok(s.flow.cars.length > 40);
});
test('the black saloon follows, and is reported to the one who asked', () => {
  const d = driver('a', 73, 40), { s, said, pages: [page], go } = run([d], 1);
  s.tail('a', 1, 62);
  assert.deepEqual(said.pop(), ['a', { t: 'tail', n: 1, gone: true }], 'nobody has been anywhere yet');
  // round the block, by the lanes
  const own = new Flow(nav, 0), hit = at(73, 40), car = own.make(own.lane(hit.e, 1, 0), 0, {}) as any;
  own.plan(car);
  const drive = (secs: number) => { for (let k = 0; k < secs * 10; k++) {
    car.s += 0.7;
    while (car.s >= car.route[car.i].len) car.s -= car.route[car.i++].len;
    own.plan(car), own.pose(car), Object.assign(d, { x: car.x, z: car.z, h: car.h, v: 7 }), go(0.1);
  } };
  drive(40);
  let n = 1;
  for (; n < 30 && !said.some(([, m]) => m.car !== undefined); drive(1)) s.tail('a', ++n, 62);
  const told = said.filter(([, m]) => m.car !== undefined).pop()![1];
  assert.equal(page.cars.get(told.car)?.look, 1001);
  drive(15);
  s.dismiss('a');
  drive(1);
  assert.ok((s.flow.cars as any[]).filter((c) => c.look === 1001).every((c) => !c.tail));
});
