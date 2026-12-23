import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as G from '../../tools/geo.mjs';
import { box, hole, outline, solid } from '../../tools/rail.mjs';
import { Nav } from '../game/nav.js';
import { trams } from '../game/tram.js';

const MAP = new URL('../../public/map/', import.meta.url), read = (f) => JSON.parse(readFileSync(new URL(f, MAP), 'utf8'));
const old = !existsSync(new URL('rail.json', MAP)) && 'the map is from before tools/rail.mjs: npm run map';
const { stations = [], open = [] } = old ? {} : read('rail.json'), nav = old ? null : new Nav().read(read('graph.json'), null);
const entrance = ([x, z, a, w, l]) => ({ x, z, a, w, l });
/** Points along the sides of a ring, and how far the nearest carriageway is from the worst of them. */
const rim = (ring) => ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length]; return [0, 0.25, 0.5, 0.75].map((t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); });
function kerb(points, cls = 5) {
  let least = 99;
  for (const [x, z] of points) for (const { e, k } of nav.hash.query(x - 12, z - 12, x + 12, z + 12)) {
    if (e.cls > cls) continue;
    const a = e.pts[k - 1], b = e.pts[k], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    least = Math.min(least, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) - e.hw);
  }
  return least;
}
/** One field of every piece of the map round a place. */
function* pieces(x, z, field) {
  const i0 = Math.floor((x - G.X0) / G.CHUNK), j0 = Math.floor((z - G.Z0) / G.CHUNK);
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
    const f = new URL(`c/${i}_${j}.bin`, MAP);
    if (!existsSync(f)) continue;
    const b = readFileSync(f), n = b.readUInt32LE(0), at = JSON.parse(b.subarray(4, 4 + n)).s[field];
    if (at) yield [new Int16Array(b.buffer.slice(b.byteOffset + 4 + n + at[1], b.byteOffset + 4 + n + at[1] + at[2] * 2)), G.X0 + G.CHUNK * i, G.Z0 + G.CHUNK * j];
  }
}
/** Outlines of the houses round a place. */
function houses(x, z) {
  const out = [];
  for (const [B, ox, oz] of pieces(x, z, 'bld')) {
    for (let p = 0; p < B.length; ) {
      let rings = B[p + 5];
      for (p += 6; rings--; ) {
        const ring = [];
        for (let k = B[p++]; k--; p += 3) ring.push([ox + B[p] / 50, oz + B[p + 1] / 50]);
        out.push(ring);
      }
    }
  }
  return out;
}

test('the metro is there: stations with stairs, lifts and signs', { skip: old }, () => {
  assert.ok(stations.length >= 25 && open.length >= 8, `${stations.length} and ${open.length}`);
  for (const n of ['Σύνταγμα', 'Ομόνοια', 'Ακρόπολη', 'Συγγρού-Φιξ', 'Βικτώρια']) assert.ok(stations.find((s) => s.name === n)?.ents.length > 1, n);
  for (const s of stations) assert.ok(s.signs.length && s.latin && s.lines.length, s.name);
});
test('no stairs, lift or sign stands on a carriageway', { skip: old }, () => {
  for (const s of stations) {
    for (const e of s.ents) assert.ok(kerb(rim(solid(entrance(e)))) > 0.2, `${s.name}: stairs at ${e}`);
    for (const [x, z, a] of s.lifts) assert.ok(kerb(rim(box({ x, z, a }, -1.05, 1.05, -1.05, 1.05))) > 0.2, `${s.name}: lift at ${[x, z]}`);
    for (const [x, z, a] of s.signs) assert.ok(kerb(rim(box({ x, z, a }, -0.15, 0.15, -0.75, 0.75))) > 0.1, `${s.name}: sign at ${[x, z]}`);
  }
  for (const o of open) for (const [from, to, l, r] of o.runs) assert.ok(kerb(rim(outline(o.mid.flatMap((v, i) => (i % 2 ? [] : [[v, o.mid[i + 1]]])), { from, to, l, r }))) > 0.2, o.name);
});
test('nor in a house', { skip: old }, () => {
  let seen = 0;
  for (const s of stations) for (const e of s.ents) {
    const near = houses(e[0], e[1]);
    seen += near.length;
    for (const [x, z] of rim(hole(entrance(e)))) for (const ring of near) assert.ok(!G.pointInRing(x, z, ring), `${s.name}: stairs at ${e}`);
  }
  assert.ok(seen > 1000);
});
test('two entrances never share a place', { skip: old }, () => {
  const all = stations.flatMap((s) => s.ents.map((e) => [s.name, box(entrance(e), 0, e[4], -e[3] / 2, e[3] / 2)]));
  const mid = (r) => [0, 1].map((k) => (r[0][k] + r[2][k]) / 2);
  all.forEach(([n, a], i) => all.slice(i + 1).forEach(([m, b]) => assert.ok(Math.hypot(mid(a)[0] - mid(b)[0], mid(a)[1] - mid(b)[1]) > 4, `${n} and ${m}`)));
});
test('the tracks of the tram go through no house and no bush, and its platforms leave the lanes to the cars', { skip: old || !trams() }, () => {
  const near = new Map(), things = new G.Hash(10);
  for (const { rail, stops } of trams().lines) {
    for (let s = 0; s <= rail.len; s += 4) {
      const [x, z, tx, tz] = rail.at(s), key = Math.floor(x / G.CHUNK) + ',' + Math.floor(z / G.CHUNK);
      if (!near.has(key)) {
        near.set(key, houses(x, z));
        for (const field of ['trees', 'cars']) for (const [B, ox, oz] of pieces(x, z, field)) for (let p = 0; p < B.length; p += 4) things.insert(ox + B[p] / 50, oz + B[p + 1] / 50, ox + B[p] / 50, oz + B[p + 1] / 50, [field, ox + B[p] / 50, oz + B[p + 1] / 50]);
      }
      for (const [what, a, b] of things.query(x - 1.2, z - 1.2, x + 1.2, z + 1.2)) assert.ok(Math.hypot(a - x, b - z) > 1.2, `${what} on the tracks at ${a}, ${b}`);
      for (const v of [-1.2, 0, 1.2]) for (const ring of near.get(key)) assert.ok(!G.pointInRing(x - tz * v, z + tx * v, ring), `a house on the tracks at ${x}, ${z}`);
    }
    for (const o of stops) for (let u = -o.long / 2; o.long && u <= o.long / 2; u += 3) {
      const [x, z, tx, tz] = rail.at(Math.min(rail.len, Math.max(0, o.s + u))), v = o.side * (1.32 + o.deep);
      assert.ok(kerb([[x - tz * v, z + tx * v]], 4) > -0.95, `${o.name}: ${kerb([[x - tz * v, z + tx * v]], 4)}`);
    }
  }
});
