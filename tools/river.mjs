// A river that runs through a city in a bed of its own, some metres below the streets: how wide it can be between the houses and the
// roads along it, where bridges cross it, and what is cut out of the ground for it.
//   public/map-<city>/river.json   for src/world/river.js:
//     line     every STEP metres [x, z, to the left bank, to the right bank, half of the water, its height], in cm, and which way it goes, in thousandths
//     bridges  outlines of what crosses it, in cm
//     rims     the edges of the cut [ax, az, bx, bz, kind], in cm; kind 0 the top of the bank, 1 the side of a bridge, 2 a wall down to the water
import ClipperLib from 'clipper-lib';
import * as G from './geo.mjs';

const STEP = 4, SC = 100, NZ = ClipperLib.PolyFillType.pftNonZero, { etOpenButt, etClosedPolygon } = ClipperLib.EndType;
const PATHS = { pedestrian: 3.6, footway: 1.1, path: 0.8, steps: 1.3, cycleway: 1.2, track: 1.4 }; // half as wide as tools/chunk-worker.mjs lays them
const toC = (pts) => pts.map((p) => ({ X: Math.round(p[0] * SC), Y: Math.round(p[1] * SC) }));
const turned = (r) => (ClipperLib.Clipper.Area(r) > 0 ? r : r.slice().reverse());
function op(type, subj, clip = []) {
  const c = new ClipperLib.Clipper(), out = new ClipperLib.Paths();
  c.AddPaths(subj, ClipperLib.PolyType.ptSubject, true);
  if (clip.length) c.AddPaths(clip, ClipperLib.PolyType.ptClip, true);
  c.Execute(ClipperLib.ClipType[type], out, NZ, NZ);
  return out;
}
function offset(paths, d, end) {
  const co = new ClipperLib.ClipperOffset(2, 12), out = new ClipperLib.Paths();
  co.AddPaths(paths, ClipperLib.JoinType.jtMiter, end);
  co.Execute(out, d * SC);
  return out;
}

/** The pieces of the river that the map has, end to end. */
function whole(lines) {
  const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5;
  let best = [];
  while (lines.length) {
    const run = lines.pop().slice();
    for (let more = true; more; ) {
      more = false;
      for (let k = lines.length - 1; k >= 0; k--) {
        const l = lines[k];
        if (same(l[0], run.at(-1))) run.push(...l.slice(1));
        else if (same(l.at(-1), run[0])) run.unshift(...l.slice(0, -1));
        else continue;
        lines.splice(k, 1), (more = true);
      }
    }
    if (length(run) > length(best)) best = run;
  }
  return best;
}
const length = (p) => p.slice(1).reduce((l, b, i) => l + Math.hypot(b[0] - p[i][0], b[1] - p[i][1]), 0);
function sampled(p, step) {
  const out = [p[0]];
  let left = step;
  for (let k = 1; k < p.length; k++) {
    let [a, b] = [p[k - 1], p[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (l >= left) (a = [a[0] + ((b[0] - a[0]) * left) / l, a[1] + ((b[1] - a[1]) * left) / l]), out.push(a), (l -= left), (left = step);
    left -= l;
  }
  return out;
}
const mean = (list, k, r, f) => { let s = 0, n = 0; for (let i = Math.max(0, k - r); i <= Math.min(list.length - 1, k + r); i++) (s += f(list[i])), n++; return s / n; };

/** what: { name, half, water, deep }: a pattern for its name, how far its banks reach from the middle where there is room, half of the water's width, and how
    far below the streets that is. inside(x, z): is there a house. Nothing for a city without one. */
export function river(what, { els, P, edges, peds, inside, buildings, H, log }) {
  if (!what) return null;
  const X1 = G.X0 + G.NCX * G.CHUNK, Z1 = G.Z0 + G.NCZ * G.CHUNK, onMap = ([x, z]) => x > G.X0 && x < X1 && z > G.Z0 && z < Z1;
  const lines = [...els.values()].filter((e) => e.type === 'way' && e.tags?.waterway && what.name.test(e.tags.name || '') && e.geometry?.length > 1).map((e) => e.geometry.map(P));
  let mid = sampled(whole(lines), STEP);
  mid = mid.slice(mid.findIndex(onMap), mid.findLastIndex(onMap) + 1);
  if (mid.length < 10) return log('river: not on the map'), null;
  mid = mid.map((_, k) => [mean(mid, k, 2, (p) => p[0]), mean(mid, k, 2, (p) => p[1])]);
  const line = mid.map(([x, z], k) => {
    const a = mid[Math.max(0, k - 2)], b = mid[Math.min(mid.length - 1, k + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { x, z, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l };
  });

  // what runs along it keeps its place, and what crosses it is a bridge
  const near = new G.Hash(20), all = [...edges.map((e) => ({ pts: e.pts, r: e.hw + e.walk, road: true })), ...peds.filter((p) => !p.area).map((p) => ({ pts: p.pts, r: PATHS[p.kind] }))];
  for (const w of all) for (let k = 1; k < w.pts.length; k++) {
    const [a, b] = [w.pts[k - 1], w.pts[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    near.insert(Math.min(a[0], b[0]) - w.r, Math.min(a[1], b[1]) - w.r, Math.max(a[0], b[0]) + w.r, Math.max(a[1], b[1]) + w.r, { a, l, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l, r: w.r });
  }
  const beside = (p, x, z) => [...near.query(x, z, x, z)].some((s) => {
    const t = (x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz, d = Math.abs((x - s.a[0]) * s.dz - (z - s.a[1]) * s.dx);
    return t > -1 && t < s.l + 1 && d < s.r + 0.3 && Math.abs(s.dx * p.dx + s.dz * p.dz) > 0.75;
  });
  for (const [side, s] of [['l', 1], ['r', -1]]) {
    for (const p of line) {
      let d = 2.4;
      for (; d < what.half; d += 0.4) { const x = p.x + p.dz * s * (d + 0.4), z = p.z - p.dx * s * (d + 0.4); if (beside(p, x, z) || inside(x, z)) break; }
      p[side] = Math.min(d, what.half);
    }
    const least = line.map((_, k) => Math.min(...line.slice(Math.max(0, k - 2), k + 3).map((p) => p[side])));
    line.forEach((p, k) => (p[side] = mean(least, k, 2, (v) => v)));
  }
  for (const p of line) (p.w = Math.min(what.water, p.l - 0.5, p.r - 0.5)), (p.y = Math.min(H(p.x + p.dz * p.l, p.z - p.dx * p.l), H(p.x - p.dz * p.r, p.z + p.dx * p.r)) - what.deep);
  // it runs downhill, a little at a time
  const down = mean(line, 0, 40, (p) => p.y) > mean(line, line.length - 1, 40, (p) => p.y) ? line : line.toReversed();
  let low = Infinity;
  const ys = down.map((_, k) => mean(down, k, 12, (p) => p.y));
  down.forEach((p, k) => (p.y = low = Math.min(low, ys[k])));

  const at = (p, o) => [p.x + p.dz * o, p.z - p.dx * o], quads = [];
  for (let k = 1; k < line.length; k++) { const [a, b] = [line[k - 1], line[k]]; quads.push(turned(toC([at(a, a.l), at(b, b.l), at(b, -b.r), at(a, -a.r)]))); }
  const bed = op('ctUnion', quads);
  // under roads there is always ground, or a bridge; of the paths only what goes across counts
  const across = (pts) => { let on = false; for (let k = 1; k < line.length; k += 1) { const [a, b] = [line[k - 1], line[k]]; for (let i = 1; i < pts.length; i++) if (cross(a, b, pts[i - 1], pts[i])) on = true; } return on; };
  const cross = (a, b, p, q) => { const f = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]), A = [a.x, a.z], B = [b.x, b.z]; return f(A, B, p) * f(A, B, q) < 0 && f(p, q, A) * f(p, q, B) < 0; };
  const over = [], kept = [];
  for (const w of all) {
    if (!w.pts.some(([x, z]) => line.some((p) => Math.hypot(p.x - x, p.z - z) < 60))) continue;
    const strip = offset([toC(w.pts)], w.r + 0.15, etOpenButt);
    if (across(w.pts)) over.push(...strip);
    else if (w.road) kept.push(...strip);
  }
  for (const p of peds) if (p.area && p.pts.length > 3) { const r = turned(toC(p.pts)); if (op('ctIntersection', [r], bed).length) over.push(r); }
  for (const b of buildings) if (b.rings[0].some(([x, z]) => line.some((p) => Math.hypot(p.x - x, p.z - z) < what.half + 4))) kept.push(...offset([turned(toC(b.rings[0]))], 0.4, etClosedPolygon));
  const spans = over.length ? op('ctIntersection', op('ctUnion', over), bed) : [], stays = op('ctUnion', over.concat(kept));
  const cut = ClipperLib.Clipper.CleanPolygons(op('ctDifference', bed, stays), 4).filter((r) => r.length > 2 && Math.abs(ClipperLib.Clipper.Area(r)) > 6 * SC * SC);
  const ringsOf = (l) => l.map((r) => r.map((p) => [p.X / SC, p.Y / SC])), segs = (rings) => rings.flatMap((r) => r.map((a, i) => [a, r[(i + 1) % r.length]]));
  const hashOf = (rings) => { const h = new G.Hash(20); for (const [a, b] of segs(rings)) h.insert(Math.min(a[0], b[0]) - 1, Math.min(a[1], b[1]) - 1, Math.max(a[0], b[0]) + 1, Math.max(a[1], b[1]) + 1, [a, b]); return h; };
  const close = (h, [x, z], r) => [...h.query(x, z, x, z)].some(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < r; });
  const shore = hashOf(ringsOf(bed)), sides = hashOf(ringsOf(spans)), rims = [], fences = [], trees = [];
  for (const [a, b] of segs(ringsOf(cut))) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 8)), q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let k = 0; k < n; k++) {
      const [u, v] = [q(k / n), q((k + 1) / n)], m = q((k + 0.5) / n);
      rims.push([...u, ...v, close(shore, m, 0.15) ? 0 : close(sides, m, 0.15) ? 1 : 2]), fences.push([...u, ...v, 1.1, 2]);
    }
  }
  // tall planes along both banks
  for (const s of [1, -1]) for (let k = 2; k < line.length; k += 3) {
    const p = line[k], [x, z] = at(p, s * ((s > 0 ? p.l : p.r) + 0.9));
    if (G.rnd(k, s, 61) < (what.trees ?? 0.6) && !inside(x, z) && !beside(p, x, z) && !op('ctIntersection', stays, [turned(toC([[x - 1, z - 1], [x + 1, z - 1], [x + 1, z + 1], [x - 1, z + 1]]))]).length) trees.push([x, z]);
  }
  const cm = (v) => Math.round(v * SC);
  log('river', Math.round(length(mid)), 'm,', spans.length, 'bridges,', trees.length, 'trees, from', Math.max(...line.map((p) => p.y)).toFixed(1), 'to', Math.min(...line.map((p) => p.y)).toFixed(1), 'm above the sea; its bed is', (2 * mean(line, line.length >> 1, line.length, (p) => (p.l + p.r) / 2)).toFixed(1), 'm wide on the average');
  return {
    fences, trees,
    file: { line: line.map((p) => [p.x, p.z, p.l, p.r, p.w, p.y].map(cm).concat(Math.round(p.dx * 1000), Math.round(p.dz * 1000))), bridges: ringsOf(spans).map((r) => r.flatMap((p) => p.map(cm))), rims: rims.map((r) => [...r.slice(0, 4).map(cm), r[4]]) },
    /** The cut in a square, as rings of the world. */
    part: (x0, z0, x1, z1) => op('ctIntersection', cut, [turned(toC([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]))]).map((r) => r.map((p) => [p.X / SC, p.Y / SC])),
  };
}
