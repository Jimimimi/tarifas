// What stands in the open in Kavala: Mehmet Ali on his horse before the house he was born in, the monuments of the garden and of the tobacco workers,
// the lighthouse of Panagia, and the harbour with its fishing boats and the ferry to Thasos. Places from OpenStreetMap, shapes our own.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { inside, place, standing } from './salonica.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x45443a, DARK = 0x33342c, TUFA = 0xb9a88a, WHITE = 0xf3f1ea, BLUE = 0x1f5c94, TIMBER = 0x9a6b3f, STEEL = 0x9aa3aa;

/** A horse at a walk, one foreleg up, looking along +x; its hooves stand on y = 0. */
function horse(k, m, col) {
  for (const [x, s, up] of [[0.72, -1, 1], [0.72, 1, 0], [-0.72, -1, 0], [-0.72, 1, 0]]) {
    const knee = up ? [x + 0.42, 0.78, s * 0.17] : [x + (x > 0 ? 0.03 : -0.1), 0.58, s * 0.17], hoof = up ? [x + 0.26, 0.4, s * 0.17] : [x + (x > 0 ? 0 : 0.03), 0.06, s * 0.17];
    k.tube(hoof, knee, 0.055, 0.075, col, m), k.tube(knee, [x, 1.12, s * 0.17], 0.08, 0.17, col, m), k.ball(hoof[0] + 0.03, hoof[1], hoof[2], 0.1, 0.07, 0.08, col, m);
  }
  k.ball(0, 1.3, 0, 0.92, 0.36, 0.33, col, m), k.ball(-0.66, 1.34, 0, 0.42, 0.4, 0.34, col, m), k.ball(0.66, 1.34, 0, 0.36, 0.4, 0.3, col, m);
  k.tube([0.76, 1.46, 0], [1.2, 2.1, 0], 0.27, 0.15, col, m), k.tube([1.14, 2.14, 0], [1.5, 1.76, 0], 0.15, 0.085, col, m), k.ball(1.16, 2.14, 0, 0.17, 0.15, 0.11, col, m), k.ball(1.5, 1.75, 0, 0.09, 0.09, 0.08, col, m);
  k.box(0.72, 0.1, 0.06, 0, 0, 0, col, inside(m, 0.84, 1.88, 0, 0.98)); // the mane
  for (const s of [-1, 1]) k.tube([1.1, 2.24, s * 0.06], [1.1, 2.4, s * 0.075], 0.035, 0.01, col, m, 6);
  k.tube([-1.02, 1.5, 0], [-1.26, 1.3, 0], 0.07, 0.11, col, m), k.tube([-1.26, 1.3, 0], [-1.3, 0.55, 0], 0.12, 0.04, col, m);
}
/** Mehmet Ali: a turban, a full beard, wide trousers, and the sabre that he is putting back, for the war is over. */
function pasha(k, m, col) {
  horse(k, m, col);
  const r = inside(m, 0, 1.62, 0, 0);
  k.box(0.7, 0.07, 0.7, -0.02, -0.04, 0, col, r);
  for (const s of [-1, 1]) k.tube([0, 0.1, s * 0.15], [0.32, -0.16, s * 0.38], 0.16, 0.14, col, r), k.tube([0.32, -0.16, s * 0.38], [0.2, -0.66, s * 0.4], 0.12, 0.06, col, r), k.ball(0.28, -0.7, s * 0.4, 0.14, 0.05, 0.06, col, r);
  k.tube([0, 0.02, 0], [0.02, 0.62, 0], 0.21, 0.22, col, r, 14), k.ball(0.02, 0.63, 0, 0.15, 0.1, 0.28, col, r), k.tube([0.02, 0.64, 0], [0.04, 0.78, 0], 0.07, 0.065, col, r), k.ball(0.05, 0.88, 0, 0.115, 0.14, 0.1, col, r);
  k.ball(0.12, 0.76, 0, 0.09, 0.14, 0.09, col, r), k.ball(0.03, 1.02, 0, 0.17, 0.12, 0.17, col, r), k.ball(0.03, 1.12, 0, 0.09, 0.08, 0.09, col, r);
  k.tube([0.02, 0.6, -0.25], [0.24, 0.32, -0.34], 0.085, 0.07, col, r), k.tube([0.24, 0.32, -0.34], [0.46, 0.34, -0.1], 0.06, 0.045, col, r); // the reins
  k.tube([0.02, 0.6, 0.25], [-0.06, 0.34, 0.46], 0.085, 0.07, col, r), k.tube([-0.06, 0.34, 0.46], [0.26, 0.42, 0.42], 0.06, 0.045, col, r), k.tube([0.28, 0.44, 0.42], [-0.42, 0.02, 0.42], 0.02, 0.012, col, r, 6), k.tube([-0.3, 0.08, 0.43], [-0.86, -0.32, 0.4], 0.035, 0.025, col, r, 8);
}

/** A hull from bow (+x) to stern: l long, b wide, `high` out of the water, pointed at both ends like the boats of the Aegean, or with a flat stern. */
function hull(k, m, l, b, high, { side, band, deck = TIMBER, flat = 0, sheer = 0.45, low = 0.5 }) {
  const N = 14, at = (i) => { const t = (i / N) * 2 - 1, end = t > 0 ? Math.pow(1 - Math.pow(t, 2.6), 0.75) : flat + (1 - flat) * Math.pow(1 - Math.pow(-t, 2.6), 0.75); return { x: (t * l) / 2, w: Math.max(0.02, (b / 2) * end), y: high * (1 + sheer * t * t) }; };
  const P = [[], [], []];
  const quad = (list, a, b2, c, d) => list.push(...a, ...b2, ...c, ...a, ...c, ...d);
  for (let i = 0; i < N; i++) {
    const p = at(i), q = at(i + 1);
    for (const s of [-1, 1]) {
      const rows = [[-low, 0.62, 0], [0.45, 0.93, 0], [0.8, 1, 1], [1, 1.02, 1]], y = (e, f) => (f < 0 ? f : e.y * f), pt = (e, [f, w]) => [e.x, y(e, f), s * e.w * w];
      for (let j = 0; j < 3; j++) { const [a, c] = [rows[j], rows[j + 1]], L = P[j === 1 ? 1 : 0]; s > 0 ? quad(L, pt(p, a), pt(q, a), pt(q, c), pt(p, c)) : quad(L, pt(q, a), pt(p, a), pt(p, c), pt(q, c)); }
    }
    quad(P[2], [p.x, p.y * 0.86, p.w], [q.x, q.y * 0.86, q.w], [q.x, q.y * 0.86, -q.w], [p.x, p.y * 0.86, -p.w]);
  }
  if (flat) { const e = at(0); quad(P[0], [e.x, -low, -e.w * 0.62], [e.x, -low, e.w * 0.62], [e.x, e.y, e.w], [e.x, e.y, -e.w]); }
  P.forEach((v, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)), g.computeVertexNormals(), k.add(g, [side, band, deck][i], m); });
}
const PAINT = [[WHITE, BLUE], [WHITE, 0xb23a2c], [0x2f6f9f, WHITE], [WHITE, 0x2f7a5a], [0xe8b23c, 0x2b4a6a], [WHITE, 0x24323c]];
/** A caique for the lights and the nets. */
function caique(k, m, seed) {
  const l = 7.5 + rnd(seed, 1) * 5, [side, band] = PAINT[Math.floor(rnd(seed, 2) * PAINT.length)], b = l * 0.34, y = 0.95;
  hull(k, m, l, b, 1.05, { side, band });
  k.box(l * 0.2, 1.7, b * 0.5, -l * 0.17, y, 0, WHITE, m), k.box(l * 0.23, 0.1, b * 0.6, -l * 0.17, y + 1.7, 0, band, m), k.box(l * 0.205, 0.5, b * 0.42, -l * 0.17, y + 0.95, 0, 0x26323a, m);
  k.tube([l * 0.12, y, 0], [l * 0.12, y + 3.6 + rnd(seed, 3), 0], 0.07, 0.04, TIMBER, m, 6), k.tube([l * 0.12, y + 0.8, 0], [-l * 0.36, y + 2.5, 0], 0.045, 0.03, TIMBER, m, 6);
  for (let i = 0; i < 3; i++) k.ball(-l * 0.36 + i * 0.35, y + 0.22, (rnd(seed, i, 4) - 0.5) * b * 0.4, 0.42, 0.3, 0.42, [0xd9a13c, 0x9b3f2e, 0x3f6f5c][i], m); // nets
}
/** A yacht with its sails down. */
function yacht(k, m, seed) {
  const l = 9 + rnd(seed, 1) * 4, b = l * 0.3;
  hull(k, m, l, b, 1.1, { side: WHITE, band: rnd(seed, 2) < 0.5 ? BLUE : WHITE, deck: 0xd9cdb4, flat: 0.62, sheer: 0.18 });
  k.box(l * 0.36, 0.5, b * 0.5, l * 0.04, 0.95, 0, WHITE, m), k.box(l * 0.3, 0.18, b * 0.51, l * 0.04, 1.12, 0, 0x26323a, m);
  k.tube([l * 0.08, 1, 0], [l * 0.08, l * 1.25, 0], 0.07, 0.045, STEEL, m, 6), k.tube([l * 0.06, 2, 0], [-l * 0.32, 2.05, 0], 0.13, 0.11, rnd(seed, 3) < 0.6 ? 0x2a4a72 : WHITE, m, 8);
  k.tube([l * 0.08, l * 0.8, -b * 0.3], [l * 0.08, l * 0.8, b * 0.3], 0.025, 0.025, STEEL, m, 5);
  for (const e of [[l * 0.48, 1.2, 0], [-l * 0.48, 1.1, 0], [0, 1, b * 0.46], [0, 1, -b * 0.46]]) k.tube(e, [l * 0.08, l * 1.22, 0], 0.012, 0.012, STEEL, m, 4);
}
/** The open ferry to Prinos on Thasos, its ramp at the bow. */
function ferry(k, m) {
  const l = 74, b = 15;
  hull(k, m, l, b, 4.2, { side: WHITE, band: BLUE, deck: 0x5f6f62, flat: 0.9, sheer: 0.08, low: 1.4 });
  for (const s of [-1, 1]) k.box(50, 2.6, 1.6, -8, 3.6, s * 6.3, WHITE, m), k.box(46, 0.8, 0.06, -8, 5, s * 7.13, 0x26323a, m);
  k.box(34, 0.4, b, -15, 6.2, 0, WHITE, m), k.box(26, 2.7, 12.6, -17, 6.6, 0, WHITE, m), k.box(26.1, 1, 12.7, -17, 7.7, 0, 0x26323a, m), k.box(29, 0.3, 14, -16, 9.3, 0, WHITE, m), k.box(8, 2.6, 13, -5.4, 9.6, 0, WHITE, m), k.box(8.1, 1, 13.1, -5.4, 10.7, 0, 0x26323a, m), k.box(9, 0.3, 14.4, -5.4, 12.2, 0, WHITE, m);
  for (const s of [-1, 1]) k.box(4, 4.6, 2, -26, 9.6, s * 4, BLUE, m), k.box(4.1, 0.9, 2.1, -26, 12.4, s * 4, 0xe8b23c, m), k.box(5, 1.5, 1.2, -13, 9.6, s * 6.4, 0xe0602c, m); // funnels, and the boats for the worst
  k.tube([-5, 12.4, 0], [-5, 17, 0], 0.18, 0.1, WHITE, m), k.box(0.2, 0.2, 5, -5, 15, 0, WHITE, m);
  k.box(0.4, 5.5, 6.5, 0, 0, 0, 0x7a8a7c, inside(m, 32.6, 3.6, 0, -0.2)); // the ramp, up
  for (let i = 0; i < 10; i++) k.box(0.05, 0.9, b, -30 + i * 3.4, 9.5, 0, STEEL, m.clone().multiply(new THREE.Matrix4().makeScale(1, 1, 0.92)));
}

export function dressKavala(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), B = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  /** A block of stone nobody can drive through; its top, in metres above the sea. */
  const plinth = (x, z, yaw, l, w, h, col = MARBLE) => {
    const m = place(x, H(x, z), z, yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
    S.box(l + 0.7, 0.9, w + 0.7, 0, -0.6, 0, col, m), S.box(l, h, w, 0, 0, 0, col, m), S.box(l + 0.16, 0.14, w + 0.16, 0, h - 0.14, 0, PALE, m);
    P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, H(x, z) + h]); });
    return H(x, z) + h;
  };

  // ---- Mehmet Ali, by Konstantinos Dimitriadis: a gift of the Greeks of Egypt. A base of rough stone with stairs on both sides, marble above it
  {
    const x = 268.5, z = 567, yaw = 3.7, m = place(x, H(x, z), z, yaw), low = plinth(x, z, yaw, 6.4, 4.4, 1.5, TUFA);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) S.box(1.3, 1.5 - i * 0.25, 0.36, 1.4, 0, s * (2.3 + i * 0.34), TUFA, m);
    S.box(3.9, 2.1, 2, 0, 1.5, 0, MARBLE, m), S.box(4.2, 0.22, 2.3, 0, 3.5, 0, PALE, m), S.box(4.2, 0.3, 2.3, 0, 1.5, 0, PALE, m);
    pasha(M, place(x, low + 2.22, z, yaw, 1.55), BRONZE), lit(x + 3, z - 2, 6), lit(x - 4, z + 2, 5, 0.7);
  }

  // ---- the tobacco workers, before the warehouse where they sorted the leaves: a man and a woman, a bale between them
  {
    const x = -188.1, z = -228.4, yaw = -1.4, top = plinth(x, z, yaw, 2, 3.4, 0.9, 0xc9c0b0), m = place(x, top, z, yaw);
    standing(M, m.clone().multiply(place(0, 0, -0.95, 0.2, 1.25)), DARK, { arms: [[0.3, 1.5, -0.4], [0.36, 1.02, 0.2]] }), standing(M, m.clone().multiply(place(0.1, 0, 0.95, -0.2, 1.18)), DARK, { arms: [[0.36, 1.05, -0.2], [0.1, 0.86, 0.34]], coat: 0.25 });
    M.box(0.75, 0.62, 0.8, 0.05, 0, 0, DARK, m), M.box(0.79, 0.06, 0.06, 0.05, 0.28, 0, BRONZE, m), lit(x, z, 5, 0.8);
  }

  // ---- in the municipal garden: Victory with her wings up for the fallen, Venizelos, and Pavlos Melas
  {
    const x = -294.5, z = -133.1, yaw = -1.3, top = plinth(x, z, yaw, 2.2, 2.2, 3), m = place(x, top, z, yaw, 1.9);
    standing(M, m, BRONZE, { arms: [[0.4, 1.95, -0.3], [0.2, 0.95, 0.36]], coat: 0.12 });
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) M.tube([-0.12, 1.35 - i * 0.05, s * 0.1], [-0.42 - i * 0.05, 2.35 - i * 0.24, s * (0.42 + i * 0.09)], 0.05, 0.02, BRONZE, m, 6);
    S.box(0.5, 1.4, 9, -2.6, 0, 0, MARBLE, place(x, H(x, z), z, yaw)), lit(x, z, 7);
  }
  standing(M, place(-304, plinth(-304, -106, 1.7, 1.3, 1.3, 1.8), -106, 1.7, 1.3), BRONZE, { arms: [[0.3, 1.1, -0.34], [0.04, 0.9, 0.32]], coat: 0.5 }), lit(-304, -106, 4, 0.7);
  {
    const m = place(-274, plinth(-274, -109, 1.7, 0.8, 0.8, 1.9), -109, 1.7, 1.5);
    M.ball(0, 0.1, 0, 0.16, 0.2, 0.28, BRONZE, m), M.tube([0, 0.2, 0], [0.01, 0.38, 0], 0.07, 0.065, BRONZE, m), M.ball(0.02, 0.48, 0, 0.11, 0.14, 0.095, BRONZE, m), M.tube([0.01, 0.56, 0], [0, 0.66, 0], 0.11, 0.1, BRONZE, m);
  }

  // ---- the lighthouse on the last rock of Panagia
  {
    const x = 186, z = 660, y = H(x, z), m = place(x, y, z, 0);
    S.lathe([[1.9, -1], [1.9, 0.5], [1.55, 0.6], [1.2, 7.4], [1.75, 7.7], [1.75, 7.95], [0, 7.95]], WHITE, m, 20), S.box(0.12, 2, 0.95, 1.55, 0.4, 0, 0x2f5a46, m);
    M.lathe([[0.85, 7.95], [0.85, 9.5], [1, 9.55], [0.5, 10.1], [0.08, 10.3], [0.06, 11]], 0x2f6a56, m, 14);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; M.tube([Math.cos(a) * 1.65, 7.95, Math.sin(a) * 1.65], [Math.cos(a) * 1.65, 8.95, Math.sin(a) * 1.65], 0.02, 0.02, STEEL, m, 4); }
    const P = Array.from({ length: 8 }, (_, i) => [x + Math.cos((i * Math.PI) / 4) * 1.9, z + Math.sin((i * Math.PI) / 4) * 1.9]);
    P.forEach((a, i) => { const b = P[(i + 1) % 8]; solid(city, [...a, ...b, y + 8]); });
    glows.push(x, y + 8.8, z, 6, 6, 5.6, 4.4);
  }

  // ---- the harbour. Quays from a to b; boats lie with the bow out, or along it
  const along = ([ax, az], [bx, bz], step, draw) => { const l = Math.hypot(bx - ax, bz - az), d = [(bx - ax) / l, (bz - az) / l]; for (let u = step / 2, i = 0; u < l; u += step, i++) draw(ax + d[0] * u, az + d[1] * u, d, i); };
  let n = 0;
  // fishing boats, stern to the old quay under the town
  along([-122, 7], [-66, 18], 5.4, (x, z, d) => { if (rnd(++n, 40) > 0.18) caique(B, place(x - d[1] * 6.4, 0, z + d[0] * 6.4, -Math.atan2(d[0], -d[1]) + (rnd(n, 41) - 0.5) * 0.14), n); });
  along([-60, 20], [14, 61], 5.2, (x, z, d) => { if (rnd(++n, 40) > 0.15) caique(B, place(x - d[1] * 6.6, 0, z + d[0] * 6.6, -Math.atan2(d[0], -d[1]) + (rnd(n, 41) - 0.5) * 0.14), n); });
  along([88, 113], [58, 167], 6.5, (x, z, d) => { if (rnd(++n, 40) > 0.2) caique(B, place(x - d[1] * 3, 0, z + d[0] * 3, -Math.atan2(d[1], d[0]) + (rnd(n, 41) - 0.5) * 0.1), n); });
  // two piers that float, with yachts on both sides
  for (const [a, b] of [[[18, 62], [-30, 135]], [[56, 83], [12, 150]]]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    S.box(l, 0.7, 2.4, 0, -0.1, 0, 0xb5aa98, place((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yaw));
    along(a, b, 4.9, (x, z, d, i) => { for (const s of [-1, 1]) if (i > 2 && rnd(++n, 42) > 0.25) yacht(B, place(x - d[1] * 7.4 * s, 0, z + d[0] * 7.4 * s, -Math.atan2(d[0] * s, -d[1] * s)), n); });
  }
  // the ferry, at the quay under the walls
  { const [a, b] = [[-17, 200], [70, 480]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; ferry(B, place(a[0] + d[0] * 105 - d[1] * 9.6, 0, a[1] + d[1] * 105 + d[0] * 9.6, -Math.atan2(-d[1], -d[0]))); }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const boats = mats.lit('boats', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide }));
  scene.add(S.mesh(stone), M.mesh(metal), B.mesh(boats));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
