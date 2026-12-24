// What stands along the water in Volos and on its squares: the Argo twice, as a ship of fifty oars at the quay and in bronze on the promenade, the boats and
// the ferry to the Sporades, Rigas on his square, the Centaur by the eastern shore. Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x4d5a4a, STEEL = 0x9aa3aa, TIMBER = 0x7d5130, PLANK = 0xa8794a, PITCH = 0x3a2a20, SAIL = 0xe9dfc6;
const QUAY = -0.535; // the way the sea front runs, from the harbour to Agios Konstantinos

/** A place to stand: metres ahead, up and to the right of (x, z) for one who looks towards yaw (0 is east, a quarter turn north), all of it k times as big. */
const place = (x, y, z, yaw, k = 1) => new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);

/** A ship's body: ribs = [along, half its width, bottom, top], from stern to bow; a deck lies `deep` below the top. */
function hull(k, m, ribs, col, deck, { deep = 0.4, belly = 0.72, band = 0, stripe = col } = {}) {
  const sides = [], tops = [], lines = [], quad = (list, a, b, c, d) => list.push(...a, ...b, ...c, ...a, ...c, ...d);
  const rib = ([x, w, lo, hi]) => [[x, lo, 0], [x, lo + (hi - lo) * 0.25, w * belly], [x, lo + (hi - lo) * 0.62, w * 0.97], [x, hi, w]];
  for (let i = 1; i < ribs.length; i++) for (const s of [-1, 1]) {
    const [a, b] = [ribs[i - 1], ribs[i]].map((r) => rib(r).map(([x, y, z]) => [x, y, z * s]));
    for (let j = 1; j < 4; j++) quad(sides, a[j - 1], b[j - 1], b[j], a[j]);
    if (band) { const at = (p, d) => [p[0], p[1] - d, p[2] + s * 0.03]; quad(lines, at(a[3], band), at(b[3], band), at(b[3], 0), at(a[3], 0)); }
    const [p, q] = [ribs[i - 1], ribs[i]];
    quad(tops, [p[0], p[3] - deep, 0], [q[0], q[3] - deep, 0], [q[0], q[3] - deep, q[1] * s * 0.97], [p[0], p[3] - deep, p[1] * s * 0.97]);
  }
  for (const [list, c] of [[sides, col], [tops, deck], [lines, stripe]]) {
    if (!list.length) continue;
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(list), 3));
    g.computeVertexNormals(), k.add(g, c, m);
  }
}
const curve = (k, m, pts, r0, r1, col) => pts.forEach((p, i) => i && k.tube(pts[i - 1], p, r0 + ((r1 - r0) * (i - 1)) / (pts.length - 1), r0 + ((r1 - r0) * i) / (pts.length - 1), col, m, 8));

/** The Argo: 28 m of pine, a ram and an eye at the bow, the stern curling up over the steersman, twenty-five oars on each side. */
function argo(k, m, { hullCol = TIMBER, oars = 25, wood = PLANK, sail = true } = {}) {
  const ribs = [[-13.4, 0.3, 0.7, 3.1], [-11.5, 1.1, 0.1, 2.3], [-8, 1.75, -0.4, 1.75], [-3, 2.05, -0.6, 1.55], [3, 2.05, -0.6, 1.55], [8, 1.7, -0.45, 1.7], [11.2, 0.95, -0.2, 2.1], [13.2, 0.16, 0, 2.7]];
  hull(k, m, ribs, hullCol, wood, { deep: 0.55, band: 0.28, stripe: 0xa8372a });
  k.tube([12.4, 0.05, 0], [15.6, 0.15, 0], 0.32, 0.07, 0x8a7440, m), curve(k, m, [[13.1, 2.4, 0], [13.6, 3.3, 0], [13.5, 4.2, 0], [13, 4.7, 0]], 0.2, 0.1, hullCol);
  curve(k, m, [[-13.2, 2.8, 0], [-14.3, 4, 0], [-14.4, 5.3, 0], [-13.4, 6.2, 0], [-12.2, 6.2, 0]], 0.26, 0.08, hullCol);
  for (const s of [-1, 1]) {
    k.ball(11.9, 1.35, s * 0.72, 0.42, 0.26, 0.12, 0xf2ede0, m), k.ball(11.95, 1.35, s * 0.82, 0.16, 0.16, 0.08, 0x1c1c1c, m);
    for (let i = 0; i < oars; i++) { const x = -9.2 + (i * 18.6) / (oars - 1), w = 1.95; k.tube([x, 1.5, s * (w - 0.6)], [x - 0.5, 0.3, s * (w + 2.7)], 0.045, 0.045, wood, m, 5), k.box(0.09, 0.55, 0.75, x - 0.58, -0.05, s * (w + 2.95), wood, m); }
    k.tube([-11.8, 2.5, s * 0.9], [-12.9, -0.3, s * 1.9], 0.08, 0.12, wood, m, 6);
  }
  for (let i = 0; i < 13; i++) k.box(0.32, 0.1, 3.5, -8.8 + i * 1.5, 1.32, 0, wood, m);
  k.tube([1, 0.8, 0], [1, 11.4, 0], 0.17, 0.1, wood, m), k.tube([1, 10, -5], [1, 10, 5], 0.1, 0.1, wood, m, 8);
  if (sail) for (let i = 0; i < 10; i++) k.ball(1.12, 9.72, -4.5 + i, 0.24, 0.24 + rnd(i, 3) * 0.06, 0.56, SAIL, m); // furled
  for (const [x, z] of [[-11, 0], [12, 0], [0, -1.9], [0, 1.9]]) k.tube([1, 11.2, 0], [x, 1.9, z], 0.02, 0.02, PITCH, m, 4);
}

/** A fishing boat of wood, pointed at both ends, a little cabin towards the stern. */
function caique(k, m, col, trim, cabin) {
  hull(k, m, [[-4, 0.2, 0, 1.35], [-3, 1.05, -0.4, 1.05], [-1, 1.5, -0.5, 0.85], [1.4, 1.45, -0.5, 0.95], [3.2, 0.8, -0.3, 1.4], [4.4, 0.08, 0.1, 1.9]], col, 0xb08a5a, { deep: 0.28, band: 0.2, stripe: trim });
  if (cabin) k.box(1.7, 1.45, 1.5, -1.6, 0.6, 0, PALE, m), k.box(1.72, 0.45, 1.52, -1.6, 1.3, 0, 0x2a3a44, m), k.box(2.1, 0.09, 1.8, -1.6, 2.05, 0, trim, m);
  k.tube([0.4, 0.6, 0], [0.4, 4, 0], 0.06, 0.04, TIMBER, m, 6), k.tube([0.4, 3.9, 0], [4.2, 1.9, 0], 0.012, 0.012, PITCH, m, 4);
}
/** A yacht with its sails down. */
function yacht(k, m, L) {
  hull(k, m, [[-0.5, 0.13, 0, 0.115], [-0.25, 0.16, -0.03, 0.105], [0.1, 0.15, -0.03, 0.11], [0.38, 0.07, 0, 0.125], [0.5, 0.005, 0.03, 0.135]].map((r) => r.map((v) => v * L)), 0xf4f5f3, 0xc8a878, { deep: 0.1, band: 0.16, stripe: 0x28456b });
  k.box(L * 0.3, 0.55, L * 0.17, 0, L * 0.1, 0, 0xf4f5f3, m), k.tube([L * 0.08, 0.8, 0], [L * 0.08, L * 1.25, 0], 0.09, 0.06, 0xd8dcde, m, 6), k.tube([L * 0.08, 2.3, 0], [-L * 0.33, 2.2, 0], 0.16, 0.13, 0x28456b, m, 7);
  k.tube([L * 0.08, L * 1.23, 0], [L * 0.49, L * 0.14, 0], 0.03, 0.03, 0xe6e8e8, m, 4), k.tube([L * 0.08, L * 1.23, 0], [-L * 0.48, L * 0.13, 0], 0.015, 0.015, STEEL, m, 4);
}
/** The boat to Skiathos, Skopelos and Alonnisos: white over blue, its ramp up. */
function ferry(k, m) {
  const WHITE = 0xf3f4f2, BLUE = 0x1d4a86, GLASS = 0x27323a;
  hull(k, m, [[-43, 7.2, -1, 7], [-30, 8, -2, 7], [15, 8, -2, 7.2], [30, 6, -2, 8.4], [40, 2.6, -1, 9.6], [46, 0.2, 1, 10.4]], WHITE, 0x7b8f82, { deep: 0.3 });
  hull(k, m, [[-43.1, 7.15, -1, 2.4], [-30, 7.95, -2, 2.4], [15, 7.95, -2, 2.5], [30, 5.2, -2, 2.8], [39, 2.1, -1, 3], [44, 0.2, 0, 3.2]], BLUE, BLUE, { deep: 0 });
  k.box(1, 6, 9, -43.2, 1, 0, 0xc9ced0, m);
  for (const [y, a, b, w] of [[7, -40, 27, 14.6], [9.8, -36, 24, 13.8], [12.6, -22, 20, 12]]) {
    k.box(b - a, 2.7, w, (a + b) / 2, y, 0, WHITE, m), k.box(b - a - 3, 0.95, w + 0.08, (a + b) / 2, y + 1.1, 0, GLASS, m), k.box(b - a + 1.4, 0.14, w + 1.2, (a + b) / 2, y + 2.66, 0, WHITE, m);
    k.box(0.1, 1, w - 1.6, b + 0.02, y + 1.1, 0, GLASS, m);
  }
  k.box(9, 5.4, 5, -17, 15.2, 0, BLUE, m), k.box(9.2, 1.1, 5.2, -17, 18, 0, WHITE, m), k.tube([10, 15.2, 0], [9.4, 23, 0], 0.3, 0.12, WHITE, m), k.tube([9.7, 20, -2.4], [9.7, 20, 2.4], 0.1, 0.1, WHITE, m, 6);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.ball(-10 + i * 8, 13.8, s * 6.9, 3, 0.9, 1, 0xe0702a, m);
}

/** Someone upright, life size, looking along +x. arms: where the left (z < 0) and the right hand are. */
function upper(k, m, col, arms) {
  k.tube([0, 0.9, 0], [0, 1.45, 0], 0.17, 0.2, col, m, 14), k.ball(0, 1.44, 0, 0.13, 0.09, 0.25, col, m), k.tube([0, 1.45, 0], [0.01, 1.58, 0], 0.06, 0.055, col, m), k.ball(0.02, 1.68, 0, 0.105, 0.135, 0.09, col, m);
  for (const s of [-1, 1]) { const hand = arms[s < 0 ? 0 : 1], elbow = [hand[0] * 0.4 - 0.05, (hand[1] + 1.4) / 2 - 0.08, s * 0.3]; k.tube([0, 1.42, s * 0.2], elbow, 0.075, 0.06, col, m), k.tube(elbow, hand, 0.06, 0.045, col, m), k.ball(...hand, 0.055, 0.06, 0.045, col, m); }
}
function standing(k, m, col, arms, robe) {
  for (const s of [-1, 1]) k.tube([0.02, 0.06, s * 0.1], [0, 0.95, s * 0.09], 0.065, 0.1, col, m), k.ball(0.09, 0.05, s * 0.1, 0.15, 0.05, 0.06, col, m);
  upper(k, m, col, arms), k.tube([-0.01, robe, 0], [0, 1.05, 0], 0.26, 0.18, col, m, 14);
}

export function dressVolos(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), W = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  /** A block of stone nobody can drive through; its top, in metres above the sea. */
  const plinth = (x, z, yaw, l, w, h, col = MARBLE) => {
    const m = place(x, H(x, z), z, yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
    S.box(l + 0.7, 0.9, w + 0.7, 0, -0.6, 0, col, m), S.box(l, h, w, 0, 0, 0, col, m), S.box(l + 0.16, 0.14, w + 0.16, 0, h - 0.14, 0, PALE, m);
    P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, H(x, z) + h]); });
    return H(x, z) + h;
  };

  // ---- the Argo: afloat, and in bronze on a tall stone where the promenade begins
  argo(W, place(-58, 0, 121, QUAY));
  argo(M, place(-105, plinth(-105, 81, QUAY, 4.2, 1.5, 3) + 0.25, 81, QUAY, 0.24), { hullCol: BRONZE, wood: BRONZE, oars: 13 }), lit(-105, 81, 6), lit(-58, 104, 7, 0.8);

  // ---- boats along the quay, most of them near the harbour
  const PAINT = [0x2f6f9f, 0xf2f1ea, 0x3f8f86, 0xf2f1ea, 0xb5402f, 0x2b4f86], along = [Math.cos(QUAY), -Math.sin(QUAY)], out = [-along[1], along[0]];
  for (let i = 0; i < 17; i++) { // from the quay by the hotels to the breakwater
    const u = 80 + i * 17 + rnd(i, 21) * 6, v = 8.5 + rnd(i, 22) * 1.5, x = -105 + along[0] * u + out[0] * v, z = 81 + along[1] * u + out[1] * v;
    if (i % 3 === 2) yacht(W, place(x, 0, z, QUAY - Math.PI / 2, 1), 11 + rnd(i, 23) * 4);
    else caique(W, place(x, 0, z, QUAY - Math.PI / 2 + (rnd(i, 24) - 0.5) * 0.14, 1 + rnd(i, 25) * 0.25), PAINT[i % 6], PAINT[(i + 3) % 6 === i % 6 ? 0 : (i * 5 + 1) % 6], i % 2);
  }
  for (let i = 0; i < 9; i++) caique(W, place(-405 + (i * 128) / 9, 0, -84 + (i * 78) / 9, QUAY - Math.PI / 2 + (rnd(i, 31) - 0.5) * 0.2, 1 + rnd(i, 32) * 0.3), PAINT[(i * 5 + 2) % 6], PAINT[(i + 1) % 6], i % 3); // in the old harbour
  ferry(W, place(-336, 0, 156, Math.atan2(-0.93, -0.37)));

  // ---- Rigas Feraios, from Velestino close by, and Athena in marble before the station
  standing(M, place(-535, plinth(-535, -358, -0.6, 1.5, 1.5, 2.3), -358, -0.6, 1.6), BRONZE, [[0.42, 1.5, -0.34], [0.12, 0.95, 0.32]], 0.4), lit(-535, -358, 4.5, 0.8);
  {
    const x = -826, z = -470, m = place(x, plinth(x, z, 0.32, 1.1, 1.1, 1.7), z, 0.32, 1.25);
    standing(S, m, PALE, [[0.2, 1.05, -0.36], [0.28, 1.5, 0.42]], 0.05), S.tube([0.28, 0, 0.42], [0.28, 2.3, 0.42], 0.018, 0.014, PALE, m, 6), S.ball(-0.01, 1.82, 0, 0.13, 0.1, 0.09, PALE, m), lit(x, z, 3.5, 0.6);
  }

  // ---- the Centaur: Pelion was their mountain. Of steel, his bow drawn at the sea
  {
    const x = 1595, z = 988, m = place(x, plinth(x, z, -1.2, 3.6, 1.6, 1.2), z, -1.2, 1.5);
    for (const [a, s] of [[-0.75, -1], [-0.75, 1], [0.6, -1], [0.6, 1]]) M.tube([a, 0, s * 0.17], [a + (a < 0 ? -0.12 : 0.04), 0.5, s * 0.17], 0.045, 0.06, STEEL, m), M.tube([a + (a < 0 ? -0.12 : 0.04), 0.5, s * 0.17], [a, 1, s * 0.15], 0.06, 0.13, STEEL, m);
    M.ball(-0.05, 1.12, 0, 0.92, 0.3, 0.27, STEEL, m), M.ball(-0.72, 1.12, 0, 0.34, 0.34, 0.29, STEEL, m), M.tube([-0.98, 1.2, 0], [-1.3, 0.45, 0], 0.09, 0.02, STEEL, m);
    const up = m.clone().multiply(new THREE.Matrix4().makeTranslation(0.68, 0.25, 0));
    upper(M, up, STEEL, [[0.75, 1.5, -0.1], [0.05, 1.46, 0.26]]);
    curve(M, up, [[0.5, 2.25, -0.1], [0.72, 1.95, -0.1], [0.78, 1.5, -0.1], [0.72, 1.05, -0.1], [0.5, 0.75, -0.1]], 0.02, 0.02, STEEL), M.tube([0.5, 2.25, -0.1], [0.05, 1.46, 0.26], 0.006, 0.006, STEEL, up, 4), M.tube([0.5, 0.75, -0.1], [0.05, 1.46, 0.26], 0.006, 0.006, STEEL, up, 4);
    lit(x, z, 5, 0.8);
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const wood = mats.lit('boats', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }));
  scene.add(S.mesh(stone), M.mesh(metal), W.mesh(wood));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
