// The river of a city: water in a bed below the streets, banks of grass or walls of stone, and what one leans on along the top.
// tools/river.mjs says where, and cuts the ground open for it.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { load } from '../files.js';
import { STONE as MASONRY } from './grain.js';
import { mirrored } from './round.js';
import { RIPPLES } from './sea.js';

const KERB = 0.14, CELL = 500, DECK = 0.8, RAIL = 1.05; // metres: the pavement above the ground, what is drawn at a time, how thick a bridge is, how high a railing
const GRASS = [0x3f4e24, 0x49582b, 0x374420].map((c) => new THREE.Color(c)), WALL = new THREE.Color(0xa59b86), WET = new THREE.Color(0x4a4a3d), MUD = new THREE.Color(0x4d4a34), EDGE = new THREE.Color(0xbdb5a3), IRON = new THREE.Color(0x24382f), UNDER = new THREE.Color(0x807a6e);

/** Collects quads by the square they lie in, so that only what lies ahead is drawn. */
class Pieces {
  constructor() { this.cells = new Map(); }
  quad(P, n, c) {
    const key = Math.floor(P[0][0] / CELL) + '_' + Math.floor(P[0][2] / CELL), C = this.cells.get(key) || this.cells.set(key, { p: [], n: [], c: [], i: [] }).get(key), k = C.p.length / 3;
    P.forEach((v, i) => { const h = c[i] || c[0]; C.p.push(...v), C.n.push(...n), C.c.push(h.r, h.g, h.b); });
    // whatever way round the corners came: the front is where the normal points
    const e = [0, 1, 2].map((q) => P[1][q] - P[0][q]), f = [0, 1, 2].map((q) => P[2][q] - P[0][q]), turn = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2] < 0;
    C.i.push(...(turn ? [k, k + 2, k + 1, k, k + 3, k + 2] : [k, k + 1, k + 2, k, k + 2, k + 3]));
  }
  /** An upright or lying bar between two points, w wide and h high. */
  bar(a, b, w, h, c) {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, d = [(b[0] - a[0]) / l, (b[2] - a[2]) / l], s = [-d[1] * w / 2, d[0] * w / 2], at = (p, k, y) => [p[0] + s[0] * k, p[1] + y, p[2] + s[1] * k];
    for (const k of [1, -1]) this.quad([at(a, k, 0), at(b, k, 0), at(b, k, h), at(a, k, h)], [-d[1] * k, 0, d[0] * k], [c]);
    this.quad([at(a, 1, h), at(b, 1, h), at(b, -1, h), at(a, -1, h)], [0, 1, 0], [c]);
  }
  meshes(mat, name, shade = true) {
    return [...this.cells.values()].map((C) => {
      const g = new THREE.BufferGeometry();
      for (const [k, v] of [['position', C.p], ['normal', C.n], ['color', C.c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
      g.setIndex(C.i);
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = true, m.castShadow = shade, m.name = name;
      return m;
    });
  }
}

/** own: places [x, z, r] whose railings are modelled by themselves. Gives back how high the water stands near a place. */
export async function addRiver(scene, city, mats, own = []) {
  const { line, bridges, rims } = await load('map/river.json', 'json'), H = (x, z) => city.H(x, z) + KERB, land = new Pieces(), iron = new Pieces(), water = new Pieces();
  const P = line.map(([x, z, l, r, w, y, dx, dz], k) => ({ x: x / 100, z: z / 100, l: l / 100, r: r / 100, w: w / 100, y: y / 100, dx: dx / 1000, dz: dz / 1000, k }));
  const at = (p, o) => [p.x + p.dz * o, p.z - p.dx * o], blue = [new THREE.Color(1, 1, 1)];
  const levels = (x, z) => { let d = 1e9, y = 0; for (const p of P) { const e = (p.x - x) ** 2 + (p.z - z) ** 2; if (e < d) (d = e), (y = p.y); } return y; };
  for (let k = 1; k < P.length; k++) {
    const a = P[k - 1], b = P[k], on = (p, o, y) => { const [x, z] = at(p, o); return [x, y, z]; };
    water.quad([on(a, a.w + 0.6, a.y), on(b, b.w + 0.6, b.y), on(b, -b.w - 0.6, b.y), on(a, -a.w - 0.6, a.y)], [0, 1, 0], blue);
    for (const s of [1, -1]) {
      const A = s > 0 ? a.l : a.r, B = s > 0 ? b.l : b.r, steep = Math.min(A - a.w, B - b.w) < 2.2, top = (p, o) => { const [x, z] = at(p, s * o); return H(x, z); }, ya = top(a, A), yb = top(b, B);
      // from the edge of the bank down to the bottom; where there is room for it, a flat step of grass half way
      const cut = steep ? [[1, 0], [0.86, 0.98], [0, 1.12]] : [[1, 0], [0.9, 0.05], [0.42, 0.74], [0.24, 0.8], [0, 1.08]], pt = (p, W, y, [u, v]) => on(p, s * (p.w - 0.3 + (W - p.w + 0.3) * u), y + (p.y - y) * v);
      const shade = (q, n) => (steep ? [WALL, n > 1 ? WET : WALL][+(n > 0)] : n >= cut.length - 1 ? MUD : GRASS[Math.floor(rnd(q.k, s, n + 70) * 3)]);
      for (let n = 1; n < cut.length; n++) {
        const q = [pt(a, A, ya, cut[n - 1]), pt(b, B, yb, cut[n - 1]), pt(b, B, yb, cut[n]), pt(a, A, ya, cut[n])], e = q[1].map((v, i) => v - q[0][i]), f = q[3].map((v, i) => v - q[0][i]);
        let N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
        const m = Math.hypot(...N) * (N[1] < 0 ? -1 : 1) || 1;
        land.quad(q, N.map((v) => v / m), [shade(a, n - 1), shade(b, n - 1), shade(b, n), shade(a, n)]);
      }
    }
  }
  // what one sees of a bridge from the bank: its side, and the shade under it
  for (const flat of bridges) {
    const ring = Array.from({ length: flat.length / 2 }, (_, i) => new THREE.Vector2(flat[i * 2] / 100, flat[i * 2 + 1] / 100));
    for (const t of THREE.ShapeUtils.triangulateShape(ring, [])) { const q = t.map((i) => [ring[i].x, H(ring[i].x, ring[i].y) - DECK, ring[i].y]); land.quad([...q, q[2]], [0, -1, 0], [UNDER]); }
  }
  for (const [ax, az, bx, bz, kind] of rims) {
    const a = [ax / 100, az / 100], b = [bx / 100, bz / 100], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.03) continue;
    const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1], d[0]], ya = H(...a), yb = H(...b); // the cut runs round with the open side to the right hand
    if (kind) {
      const deep = kind === 2 ? ya - levels(...a) + 0.6 : DECK;
      land.quad([[a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb - deep, b[1]], [a[0], ya - deep, a[1]]], [n[0], 0, n[1]], kind === 2 ? [WALL, WALL, WET, WET] : [EDGE]);
    }
    if (own.some(([x, z, r]) => Math.hypot((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z) < r)) continue;
    const back = (p, y, o = -0.18) => [p[0] + n[0] * o, y, p[1] + n[1] * o];
    land.bar(back(a, ya - 0.05), back(b, yb - 0.05), 0.36, kind === 1 ? 0.24 : 0.16, EDGE);
    if (l < 0.4) continue;
    for (const [y, h] of [[RAIL, 0.06], [0.62, 0.035], [0.3, 0.035]]) iron.bar(back(a, ya + y), back(b, yb + y), 0.05, h, IRON);
    const posts = Math.max(1, Math.round(l / 2));
    for (let k = 0; k < posts; k++) { const t = k / posts, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = ya + (yb - ya) * t; iron.bar(back([x, z], y), back([x + d[0] * 0.06, z + d[1] * 0.06], y), 0.06, RAIL + 0.05, IRON); }
  }
  const earth = mats.lit('banks', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBank;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBank = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tNoise; varying vec3 vBank;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat fine = 1. - smoothstep(.03, .3, length(fwidth(vBank.xz)));\ndiffuseColor.rgb *= mix(.75, 1.25, texture2D(tNoise, vBank.xz * .06 + vBank.y * vec2(.05, -.02)).r) * mix(1., mix(.45, 1.5, texture2D(tNoise, vBank.xz * .9 + vBank.y * vec2(.9, -.5)).g) * mix(.7, 1.3, texture2D(tNoise, vBank.zx * 4.1 + vBank.y * vec2(2.7, -1.9)).r), fine);');
  }, { relief: [MASONRY, 0.9, 0.35, 0.3] });
  const stream = mats.lit('river', new THREE.MeshStandardMaterial({ color: 0x2d3a2b, roughness: 0.12, metalness: 0.02, defines: { STANDARD: '', AMBIENT_READ: '' } }), (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSea;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSea = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform sampler2D tNoise; varying vec3 vSea;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(.7, 1.35, texture2D(tNoise, vSea.xz * .021).r);')
      .replace('#include <normal_fragment_maps>', RIPPLES);
  });
  const metal = mats.lit('railings', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 }));
  scene.add(...land.meshes(earth, 'banks').map(mirrored), ...iron.meshes(metal, 'railings', false), ...water.meshes(stream, 'river', false));
  return levels;
}
