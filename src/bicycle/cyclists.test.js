import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';

// what the modules want of a browser before they load
const G = globalThis;
G.location ??= new URL('http://localhost/?q=light');
G.localStorage ??= { getItem: () => null, setItem() {} };
G.matchMedia ??= () => ({ matches: false, addEventListener() {} });
G.document ??= { createElement: () => ({ style: {}, getContext: () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ data: new Uint8ClampedArray(4 << 20), addColorStop() {} })), set: (t, k, v) => ((t[k] = v), true) }) }) };
let nav, tracks, Cyclists, astride, seed = 5;
before(async () => {
  Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const { Nav } = await import('../game/nav.js'), { apply } = await import('./plan.js'), { ribbons } = await import('./lanes.js'), C = await import('./cyclists.js');
  const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8'));
  nav = apply(new Nav().read(read('graph'), null));
  ({ astride } = await import('./riders.js'));
  (Cyclists = C.Cyclists), (tracks = new C.Tracks(ribbons(nav)));
});
/** How far a place is from the middle of the nearest track. */
const off = ({ x, z }) => {
  let d = 99;
  for (const w of tracks.all) if (Math.abs(w.pts[0][0] - x) < 400 && Math.abs(w.pts[0][1] - z) < 400) for (let k = 1; k < w.pts.length; k++) {
    const [ax, az] = w.pts[k - 1], [bx, bz] = w.pts[k], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    d = Math.min(d, Math.hypot(ax + dx * t - x, az + dz * t - z));
  }
  return d;
};

test('cyclists keep to their tracks, and get along with each other', () => {
  for (const [x, z] of [[-100, -450], [-590, -952], [-400, -350]]) {
    const C = new Cyclists({ city: { H: () => 0 }, nav }, tracks, null, 27), me = { x: x + 60, z: z + 60, h: 0, v: 0, len: 1.8, hw: 0.3 };
    let all = 0, out = 0, touch = 0, still = 0, far = 0;
    for (let k = 0; k < 2400; k++) {
      C.update(1 / 20, me);
      if (k % 20) continue;
      for (const c of C.all) {
        all++, (far += c.v);
        const d = off(c);
        if (d > 2.6) out++;
        if (c.v < 0.3) still++;
        if (C.all.some((o) => o !== c && Math.hypot(o.x - c.x, o.z - c.z) < 0.7)) touch++;
      }
    }
    const say = JSON.stringify({ x, z, all, out, touch, still, v: far / all });
    assert.ok(C.all.length > 20, say);
    assert.ok(out / all < 0.03 && touch / all < 0.01 && still / all < 0.05 && far / all > 3, say);
  }
});
test('feet reach the pedals, and hands the bars, all the way round', () => {
  for (const size of [0.9, 0.98, 1.06]) for (let a = 0; a < 6.3; a += 0.2) {
    const p = astride(a, size, 0, []);
    for (const k of [0, 2]) assert.ok(p[k] > 0 && p[k] < 2 && p[k + 1] > 0.15 && p[k + 1] < 2.3, `${size} ${a} ${p}`);
    assert.ok(p[7] > 0.3 && p[7] < 1.3 && p[8] < 1.2, `${p[7]} ${p[8]}`);
  }
});
