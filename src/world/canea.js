// What stands in the open in Chania: the fountain on the harbour, the boats at their moorings, the graves of the Venizelos family above the city,
// Mantakas before the cathedral, Daskalogiannis behind the market. Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x45443a, SAND = 0xcfb68a, PLANK = 0x9a8568, WHITE = 0xf1f0ea;

// Jetties with boats on both sides, and stretches of quay with boats before them: from, to, metres apart, how many of them sail
const JETTIES = [[4, -496, -2, -556, 5.2, 0.75], [43, -493, 45, -550, 5.2, 0.8], [174, -506, 141, -534, 4, 0.1], [184, -541, 141, -589, 5.2, 0.6], [212, -567, 189, -594, 4, 0.2]];
const MOORED = [[-140, -515, -56, -526, 6.5, 0.35], [-30, -504, -6, -500, 4.2, 0], [52, -493, 72, -493, 4.2, 0], [104, -492.5, 150, -495, 4.2, 0.1]];
const PAINT = [0x2f6ea3, 0xf1f0ea, 0xa83a2c, 0x2f7a68, 0xe2b64a, 0x1f3f66];

/** A hull whose bow is at +x, l long and w wide, its deck h above the water. */
function hull(k, l, w, h, col, m) {
  const s = new THREE.Shape();
  s.moveTo(-l / 2, -w * 0.38), s.lineTo(-l * 0.1, -w / 2), s.quadraticCurveTo(l * 0.3, -w * 0.48, l / 2, 0), s.quadraticCurveTo(l * 0.3, w * 0.48, -l * 0.1, w / 2), s.lineTo(-l / 2, w * 0.38), s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 5 }).rotateX(Math.PI / 2).translate(0, 1, 0), p = g.attributes.position;
  // narrow at the keel, and the bow is higher than the stern
  for (let i = 0; i < p.count; i++) { const up = p.getY(i) > 0.5, x = p.getX(i); p.setXYZ(i, up ? x : x * 0.86, up ? h * (1 + 0.45 * Math.max(0, x / l) ** 1.4 * 2) : -0.35, p.getZ(i) * (up ? 1 : 0.55)); }
  g.computeVertexNormals();
  k.add(g, col, m);
}
/** One of the blue and white boats that fish at night, or a yacht with its sails rolled up. */
function boat(k, x, z, yaw, seed, sails) {
  const r = (n) => rnd(seed, n), m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  if (r(1) < sails) {
    const l = 9 + r(2) * 3.5, w = l * 0.31, mast = l * 1.25;
    hull(k, l, w, 1.05, r(3) < 0.8 ? WHITE : 0x1f3050, m), k.box(l * 0.42, 0.42, w * 0.56, -l * 0.02, 1.05, 0, WHITE, m), k.box(l * 0.3, 0.16, w * 0.58, 0, 1.17, 0, 0x26323b, m);
    k.tube([l * 0.08, 1, 0], [l * 0.08, mast, 0], 0.07, 0.05, 0xd4d7d8, m, 6), k.tube([l * 0.06, 2.1, 0], [-l * 0.36, 2.05, 0], 0.13, 0.12, r(4) < 0.6 ? 0x244a78 : 0xd8d2c2, m, 7);
    for (const e of [[l * 0.48, 1.4, 0], [-l * 0.48, 1.1, 0], [l * 0.05, 1.1, w * 0.46], [l * 0.05, 1.1, -w * 0.46]]) k.tube([l * 0.08, mast * 0.97, 0], e, 0.012, 0.012, 0x8d9294, m, 3);
    k.box(0.05, 0.05, w * 0.7, l * 0.08, mast * 0.58, 0, 0xd4d7d8, m);
  } else {
    const l = 5.2 + r(2) * 2.6, w = l * 0.36, c = PAINT[Math.floor(r(3) * PAINT.length)], trim = c === WHITE ? PAINT[0] : WHITE;
    hull(k, l, w, 0.75, c, m), hull(k, l * 1.015, w * 1.02, 0.79, trim, m.clone().multiply(new THREE.Matrix4().makeScale(1, 0.16, 1).setPosition(0, 0.66, 0)));
    if (r(4) < 0.7) k.box(l * 0.22, 1.25, w * 0.5, -l * 0.18, 0.7, 0, WHITE, m), k.box(l * 0.225, 0.42, w * 0.51, -l * 0.18, 1.35, 0, 0x26323b, m), k.box(l * 0.28, 0.08, w * 0.6, -l * 0.18, 1.95, 0, trim, m);
    k.tube([l * 0.2, 0.7, 0], [l * 0.2, 2.4, 0], 0.04, 0.03, 0x8a6a45, m, 5);
    if (r(5) < 0.6) k.ball(l * 0.05, 0.95, 0, 0.5, 0.22, 0.4, 0xd9a53a, m); // a heap of nets
  }
}

/** Someone in the breeches and boots of Crete, in bronze, looking along +x; hand: where the right one is. */
function cretan(k, m, hand) {
  for (const s of [-1, 1]) {
    k.ball(0.07, 0.05, s * 0.12, 0.16, 0.06, 0.07, BRONZE, m), k.tube([0, 0, s * 0.12], [0, 0.5, s * 0.12], 0.075, 0.095, BRONZE, m), k.tube([0, 0.46, s * 0.12], [0, 0.95, s * 0.1], 0.12, 0.17, BRONZE, m);
    const h = s > 0 ? hand : [0.05, 0.92, -0.32], e = [h[0] * 0.4 - 0.04, (h[1] + 1.4) / 2 - 0.08, s * 0.32];
    k.tube([0, 1.42, s * 0.21], e, 0.08, 0.065, BRONZE, m), k.tube(e, h, 0.062, 0.045, BRONZE, m), k.ball(...h, 0.055, 0.06, 0.05, BRONZE, m);
  }
  k.ball(0, 0.92, 0, 0.2, 0.17, 0.25, BRONZE, m), k.tube([0, 0.95, 0], [0, 1.45, 0], 0.18, 0.21, BRONZE, m, 14), k.ball(0, 1.45, 0, 0.13, 0.09, 0.26, BRONZE, m);
  k.tube([-0.12, 0.5, 0], [-0.03, 1.46, 0], 0.32, 0.2, BRONZE, m, 14); // the cape
  k.tube([0, 1.45, 0], [0.01, 1.58, 0], 0.065, 0.06, BRONZE, m), k.ball(0.02, 1.69, 0, 0.11, 0.14, 0.095, BRONZE, m), k.ball(0.09, 1.6, 0, 0.05, 0.1, 0.07, BRONZE, m), k.ball(0, 1.76, 0, 0.13, 0.07, 0.12, BRONZE, m);
}

export function dressCanea(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), B = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  const at = (x, z, yaw = 0, k = 1, y = H(x, z)) => new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);
  /** Nobody drives through this. */
  const stop = (x, z, r, h) => { for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map((j) => (j / 6) * Math.PI * 2); solid(city, [x + Math.cos(a) * r, z + Math.sin(a) * r, x + Math.cos(b) * r, z + Math.sin(b) * r, H(x, z) + h]); } };
  const plinth = (x, z, yaw, w, h) => { const m = at(x, z, yaw); S.box(w + 0.8, 0.5, w + 0.8, 0, -0.25, 0, MARBLE, m), S.box(w, h, w, 0, 0, 0, MARBLE, m), S.box(w + 0.18, 0.14, w + 0.18, 0, h - 0.14, 0, PALE, m), stop(x, z, w * 0.75, h); return H(x, z) + h; };

  // ---- the fountain that Santrivani square has its name from: marble, a round basin, a bowl on a stem
  {
    const x = -228, z = -265, m = at(x, z);
    S.lathe([[3, -0.3], [3, 0.12], [2.5, 0.12], [2.5, 0.28], [2.2, 0.28], [2.2, 0.95], [2.3, 1], [2.3, 1.1], [1.95, 1.1], [1.95, 0.6], [0, 0.6]], MARBLE, m, 32);
    S.lathe([[0.42, 0.6], [0.42, 0.85], [0.24, 1], [0.2, 1.7], [0.34, 1.85], [1.05, 2.15], [1.12, 2.28], [1, 2.28], [0.3, 2.05], [0.2, 2.1], [0.15, 2.6], [0.26, 2.75], [0.5, 2.9], [0.52, 2.98], [0, 2.92]], PALE, m, 28);
    stop(x, z, 2.3, 1.2), lit(x, z, 5, 0.8);
  }

  // ---- Mantakas in the square of the cathedral, Daskalogiannis in his
  cretan(M, at(-240, -138, 1.2, 1.7, plinth(-240, -138, 1.2, 1.5, 2.2)), [0.12, 0.95, 0.34]), lit(-240, -138, 4, 0.7);
  cretan(M, at(-85, 49, -1.2, 1.6, plinth(-85, 49, -1.2, 1.4, 1.9)), [0.42, 1.2, 0.3]), lit(-85, 49, 4, 0.7);

  // ---- the graves of Eleftherios and Sofoklis Venizelos: two plain slabs of stone on a terrace over the whole city
  {
    const x = 3225, z = -1196, y = Math.max(...[-7, 0, 7].flatMap((a) => [-5, 5].map((b) => H(x + a, z + b)))), m = at(x, z, 0.18, 1, y);
    S.box(17, 3, 11, 0, -2.9, 0, SAND, m), S.box(17.3, 0.14, 11.3, 0, 0.05, 0, 0xddd3bf, m);
    for (const [u, v, l, w] of [[0, -5.4, 17, 0.45], [-8.3, 0, 0.45, 10.6], [8.3, 0, 0.45, 10.6]]) S.box(l, 0.75, w, u, 0.1, v, SAND, m);
    for (const v of [-2.1, 2.1]) S.box(4.6, 0.3, 2.6, 0, 0.15, v, 0xb9b09c, m), S.box(3.9, 0.55, 1.9, 0, 0.4, v, 0xd6cfbf, m), S.box(0.9, 0.08, 0.16, 0.6, 0.95, v, 0x9a917d, m), S.box(0.16, 0.08, 0.6, 0.75, 0.95, v, 0x9a917d, m);
    stop(x, z, 8, 1), lit(x, z, 8, 0.6);
  }

  // ---- the harbour: jetties on piles, yachts and fishing boats
  let seed = 0;
  for (const [x0, z0, x1, z1, gap, sails] of JETTIES) {
    const l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(z0 - z1, x1 - x0), m = new THREE.Matrix4().makeRotationY(yaw).setPosition((x0 + x1) / 2, 0, (z0 + z1) / 2);
    B.box(l, 0.16, 2.2, 0, 0.62, 0, PLANK, m);
    for (let u = -l / 2 + 2; u < l / 2; u += 6) for (const v of [-1, 1]) B.tube([u, -1.2, v], [u, 1.1, v], 0.12, 0.12, 0x6d5d49, m, 6);
    for (let u = -l / 2 + 7; u < l / 2 - 1; u += gap) for (const s of [-1, 1]) if (rnd(++seed, 21) < 0.86) { const p = new THREE.Vector3(u, 0, s * 7.2).applyMatrix4(m); boat(B, p.x, p.z, yaw + s * Math.PI / 2, seed, sails); }
  }
  for (const [x0, z0, x1, z1, gap, sails] of MOORED) {
    const l = Math.hypot(x1 - x0, z1 - z0), [ux, uz] = [(x1 - x0) / l, (z1 - z0) / l]; // the water is on the left, to the north
    for (let u = gap / 2; u < l; u += gap) if (rnd(++seed, 21) < 0.85) boat(B, x0 + ux * u + uz * 6, z0 + uz * u - ux * 6, Math.atan2(ux, uz), seed, sails);
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const paint = mats.lit('boats', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, side: THREE.DoubleSide }));
  scene.add(S.mesh(stone), M.mesh(metal), B.mesh(paint));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
