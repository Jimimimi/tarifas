// What stands in the open in Heraklion: the fountain of the Lions, the statues of Venizelos and Korakas, the grave of Kazantzakis on the highest
// bastion, the old fountain on Kornarou Square. Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dccb, PALE = 0xf1ebde, WORN = 0xcfc4ae, BRONZE = 0x45443a, ROCK = 0xb9ab90, WATER = 0x5f8f96, WOOD = 0x5a4a38;
const TAU = Math.PI * 2;

/** A place to stand: metres ahead, up and to the right of (x, z) for one who looks towards yaw (0 is east, a quarter turn north), all of it k times as big. */
const place = (x, y, z, yaw, k = 1) => new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);

/** A man in a long coat, life size, looking along +x, his left hand (z < 0) on his chest or his sword. */
function standing(k, m, col, { boots = false, sword = false } = {}) {
  for (const s of [-1, 1]) {
    k.tube([0.02, 0.06, s * 0.1], [0, 0.95, s * 0.09], boots ? 0.085 : 0.065, 0.1, col, m), k.ball(0.09, 0.05, s * 0.1, 0.15, 0.05, 0.06, col, m);
    const hand = s < 0 ? [0.26, 1.16, -0.16] : [0.08, 0.86, 0.31], elbow = [-0.03, 1.13, s * 0.31];
    k.tube([0, 1.42, s * 0.2], elbow, 0.075, 0.06, col, m), k.tube(elbow, hand, 0.06, 0.045, col, m), k.ball(...hand, 0.055, 0.06, 0.045, col, m);
  }
  k.tube([-0.01, boots ? 0.72 : 0.48, 0], [0, 1.05, 0], boots ? 0.29 : 0.24, 0.18, col, m, 14), k.tube([0, 0.9, 0], [0, 1.45, 0], 0.17, 0.2, col, m, 14), k.ball(0, 1.44, 0, 0.13, 0.09, 0.25, col, m);
  k.tube([0, 1.45, 0], [0.01, 1.58, 0], 0.06, 0.055, col, m), k.ball(0.02, 1.68, 0, 0.105, 0.135, 0.09, col, m), k.ball(0.09, 1.6, 0, 0.05, 0.08, 0.055, col, m);
  if (sword) k.tube([0.1, 0.9, -0.24], [-0.5, 0.35, -0.36], 0.03, 0.015, col, m, 6), k.ball(0.02, 1.8, 0, 0.12, 0.07, 0.11, col, m);
}
/** A sitting lion that looks along +x, a metre and a half high, a jet of water from its jaws. */
function lion(k, m, water) {
  k.ball(-0.28, 0.42, 0, 0.42, 0.4, 0.3, WORN, m), k.tube([-0.2, 0.35, 0], [0.2, 1.0, 0], 0.32, 0.27, WORN, m, 12);
  for (const s of [-1, 1]) {
    k.tube([0.3, 0.92, s * 0.15], [0.42, 0.06, s * 0.17], 0.12, 0.08, WORN, m), k.ball(0.5, 0.06, s * 0.17, 0.16, 0.07, 0.09, WORN, m);
    k.ball(-0.1, 0.2, s * 0.27, 0.32, 0.2, 0.13, WORN, m), k.ball(0.34, 1.57, s * 0.15, 0.05, 0.07, 0.04, WORN, m);
  }
  k.ball(0.18, 1.16, 0, 0.3, 0.36, 0.31, WORN, m), k.ball(0.3, 1.34, 0, 0.3, 0.29, 0.28, WORN, m), k.ball(0.52, 1.28, 0, 0.17, 0.13, 0.14, WORN, m); // the mane, the head, the muzzle
  for (let i = 0; i < 6; i++) { const a = i * 0.17, b = a + 0.17, at = (t) => [0.66 + t * 1.15, 1.24 - t * t * 1.0, 0]; water.tube(at(a), at(b), 0.022 + i * 0.004, 0.026 + i * 0.004, 0xdfeef0, m, 6); }
}

export function dressCandia(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), W = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  const wall = (points, top) => points.forEach((a, i) => { const b = points[(i + 1) % points.length]; solid(city, [a[0], a[1], b[0], b[1], top]); });
  const round = (x, z, r, n = 10) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * r, z + Math.sin((i / n) * TAU) * r]);
  /** A block of stone nobody can drive through; its top, in metres above the sea. */
  const plinth = (x, z, yaw, l, w, h, col = MARBLE) => {
    const m = place(x, H(x, z), z, yaw);
    S.box(l + 0.9, 0.9, w + 0.9, 0, -0.6, 0, col, m), S.box(l + 0.4, 0.55, w + 0.4, 0, 0, 0, col, m), S.box(l, h, w, 0, 0, 0, col, m), S.box(l + 0.2, 0.16, w + 0.2, 0, h - 0.16, 0, PALE, m);
    wall([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m)).map((p) => [p.x, p.z]), H(x, z) + h);
    return H(x, z) + h;
  };

  // ---- the Lions, 1629: a basin of eight lobes with tritons and dolphins on its sides, four lions of an older fountain under a round bowl.
  // The marble Poseidon that Morosini put on top is gone.
  {
    const x = 0.4, z = -7, y = H(x, z), m = place(x, y, z, 0.35), lobes = (r, turn = 0) => {
      const s = new THREE.Shape(), n = 96;
      for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, q = r * (0.86 + 0.16 * Math.abs(Math.cos(4 * a + turn)) ** 0.8), p = [Math.cos(a) * q, Math.sin(a) * q]; i ? s.lineTo(...p) : s.moveTo(...p); }
      return s;
    };
    const slab = (kit, shape, y0, h, col) => kit.add(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y0, 0), col, m);
    const ring = (r, t) => { const s = lobes(r); s.holes.push(lobes(r - t)); return s; };
    slab(S, lobes(6.3), -0.5, 0.66, WORN), slab(S, lobes(5.7), 0.1, 0.24, MARBLE), slab(S, lobes(5.15), 0.3, 0.22, PALE);
    slab(S, ring(4.95, 0.36), 0.5, 0.86, MARBLE), slab(S, ring(5.12, 0.6), 1.32, 0.16, PALE), slab(W, lobes(4.62), 0.5, 0.62, WATER);
    // the reliefs, three figures to a lobe
    for (let i = 0; i < 24; i++) {
      const a = ((i + 0.5) / 24) * TAU, q = 4.97 * (0.86 + 0.16 * Math.abs(Math.cos(4 * a)) ** 0.8), c = [Math.cos(a) * q, Math.sin(a) * q], h = 0.13 + 0.07 * rnd(i, 3);
      S.ball(c[0], 0.86 + 0.1 * rnd(i, 4), -c[1], 0.12, h + 0.1, 0.14, WORN, m), S.ball(c[0] * 1.003, 1.13, -c[1], 0.09, 0.09, 0.09, WORN, m), S.ball(c[0] * 0.995, 0.68, -c[1], 0.16, 0.08, 0.3, WORN, m);
    }
    // the pedestal, the lions with their backs to it, the bowl over their heads
    S.tube([0, 0.4, 0], [0, 1.75, 0], 1.25, 1.1, MARBLE, m, 8), S.tube([0, 1.7, 0], [0, 1.86, 0], 1.55, 1.55, PALE, m, 24), S.tube([0, 1.8, 0], [0, 3.35, 0], 0.42, 0.36, MARBLE, m, 12);
    for (let i = 0; i < 4; i++) lion(S, m.clone().multiply(new THREE.Matrix4().makeRotationY((i / 4) * TAU + Math.PI / 4).multiply(new THREE.Matrix4().makeTranslation(0.88, 1.84, 0))), W);
    S.lathe([[0, 3.3], [0.7, 3.3], [1.35, 3.55], [1.72, 3.9], [1.72, 4.0], [1.56, 4.0], [1.2, 3.76], [0, 3.7]], MARBLE, m), W.tube([0, 3.72, 0], [0, 3.92, 0], 1.45, 1.5, WATER, m, 32);
    S.tube([0, 3.9, 0], [0, 4.25, 0], 0.2, 0.14, PALE, m), W.tube([0, 4.2, 0], [0, 4.7, 0], 0.03, 0.05, 0xdfeef0, m, 6);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; W.tube([Math.cos(a) * 1.72, 3.96, Math.sin(a) * 1.72], [Math.cos(a) * 1.8, 1.1, Math.sin(a) * 1.8], 0.012, 0.03, 0xdfeef0, m, 5); }
    wall(round(x, z, 5.6, 14), y + 1.4), lit(x, z, 9, 1.2);
  }

  // ---- Venizelos on Eleftherias Square, looking over the wall to the east
  { const x = 370, z = 195; standing(M, place(x, plinth(x, z, 0.3, 2.1, 2.1, 3.6), z, 0.3, 2.1), BRONZE), lit(x, z, 5.5); }
  // ---- Captain Korakas with his sword, outside the Chania Gate
  { const x = -783, z = 303; standing(M, place(x, plinth(x, z, 1.2, 1.6, 1.6, 2.4), z, 1.2, 1.5), BRONZE, { boots: true, sword: true }), lit(x, z, 4.5, 0.8); }
  // ---- Domenikos Theotokopoulos, El Greco, who was born here: a head in the garden with the big trees
  {
    const x = 5, z = -85, top = plinth(x, z, -0.6, 0.6, 0.6, 1.7), m = place(x, top, z, -0.6);
    M.ball(-0.02, 0.18, 0, 0.17, 0.14, 0.3, BRONZE, m), M.tube([0, 0.2, 0], [0.03, 0.46, 0], 0.1, 0.09, BRONZE, m), M.ball(0.05, 0.62, 0, 0.16, 0.22, 0.14, BRONZE, m), M.ball(0.14, 0.45, 0, 0.09, 0.13, 0.08, BRONZE, m), M.tube([0.02, 0.32, 0], [0.02, 0.38, 0], 0.2, 0.2, BRONZE, m, 16);
  }

  // ---- the grave of Nikos Kazantzakis: a slab of rough stone, a plain wooden cross, "I hope for nothing, I fear nothing, I am free"
  {
    const x = -222, z = 712, y = H(x, z), m = place(x, y, z, 1.1);
    for (const [l, w, h] of [[9, 7, 0.14], [7.4, 5.4, 0.3], [5.8, 3.8, 0.46]]) S.box(l, h + 0.5, w, 0, -0.5, 0, ROCK, m);
    S.box(3, 0.34, 1.7, 0, 0.44, 0, WORN, m), S.box(0.42, 0.95, 0.9, -1.9, 0.44, 0, MARBLE, m);
    M.box(0.13, 3.4, 0.13, -2.35, 0.4, 0, WOOD, m), M.box(0.12, 0.13, 1.7, -2.35, 2.9, 0, WOOD, m);
    wall([[-3.6, -2.6], [3.6, -2.6], [3.6, 2.6], [-3.6, 2.6]].map(([a, b]) => new THREE.Vector3(a, 0, b).applyMatrix4(m)).map((p) => [p.x, p.z]), y + 1), lit(x, z, 5, 0.6);
  }

  // ---- Bembo's fountain, 1553 to 1555, the first with running water in the town: a wall of old marbles, and in the middle a Roman statue without a head
  {
    const x = 26, z = 289, y = H(x, z), m = place(x, y, z, -Math.PI / 2 + 0.1);
    S.box(0.9, 4.1, 5.2, -0.3, -0.3, 0, WORN, m), S.box(1.1, 0.3, 5.6, -0.25, 3.8, 0, PALE, m), S.box(1.1, 0.7, 4.6, 0.6, -0.2, 0, MARBLE, m);
    for (const s of [-1, 1]) S.tube([0.3, 0.4, s * 1.0], [0.3, 3.4, s * 1.0], 0.17, 0.15, PALE, m, 12), S.box(0.4, 3.3, 0.45, 0.2, 0.4, s * 2.3, MARBLE, m), S.box(0.12, 0.7, 0.62, 0.18, 2.3, s * 1.65, PALE, m), S.box(0.5, 0.25, 0.5, 0.3, 3.4, s * 1.0, PALE, m);
    S.tube([0.32, 0.6, 0], [0.32, 1.6, 0], 0.3, 0.24, PALE, m, 12), S.ball(0.32, 1.85, 0, 0.2, 0.36, 0.3, PALE, m), S.ball(0.32, 2.12, 0, 0.13, 0.1, 0.25, PALE, m);
    W.box(0.9, 0.05, 4.2, 0.62, 0.48, 0, WATER, m), lit(x, z + 2, 4, 0.8);
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const water = W.mesh(mats.lit('water', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })));
  water.castShadow = false;
  scene.add(S.mesh(stone), M.mesh(metal), water);
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
