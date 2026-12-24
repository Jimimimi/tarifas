// The heroes on the squares of Lamia: Athanasios Diakos in marble, the Evzone of the 5/42 regiment in bronze, and Aris
// Velouchiotis on his horse under the plane trees; and Achilles, who was king here, on Agios Loukas. Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe9e5da, PALE = 0xf3f0e8, BRONZE = 0x4b4a3c, STONE = 0xb9ad97, WATER = 0x4d6a6e;

/** A place to stand: metres ahead, up and to the right of (x, z) for one who looks towards yaw (0 is east, a quarter turn north), all of it k times as big. */
const place = (x, y, z, yaw, k = 1) => new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);

/** A fighter in the kilt of 1821, life size, looking along +x. arms: where the left (z < 0) and the right hand are; step: how far his feet are apart; cap: the fez of the regiment, and not a head of long hair. */
function klepht(k, m, col, { arms, step = 0, cap = false }) {
  for (const s of [-1, 1]) {
    const x = s * step;
    k.tube([x, 0.08, s * 0.12], [x * 0.55, 0.5, s * 0.12], 0.05, 0.075, col, m), k.tube([x * 0.55, 0.5, s * 0.12], [0, 0.95, s * 0.09], 0.075, 0.1, col, m), k.ball(x + 0.06, 0.05, s * 0.12, 0.16, 0.05, 0.06, col, m);
    const hand = arms[s < 0 ? 0 : 1], elbow = [hand[0] * 0.45 - 0.04, (hand[1] + 1.42) / 2 - 0.08, (hand[2] + s * 0.22) / 2 + s * 0.07];
    k.tube([0, 1.42, s * 0.2], elbow, 0.085, 0.07, col, m), k.tube(elbow, hand, 0.065, 0.045, col, m), k.ball(...hand, 0.055, 0.06, 0.045, col, m);
  }
  const kilt = new THREE.CylinderGeometry(0.19, 0.44, 0.5, 60, 1, true), p = kilt.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const f = i % 2 ? 1 : 0.85; p.setX(i, p.getX(i) * f), p.setZ(i, p.getZ(i) * f); }
  kilt.computeVertexNormals();
  k.add(kilt.translate(0, 0.82, 0), col, m);
  k.tube([0, 1, 0], [0, 1.46, 0], 0.175, 0.21, col, m, 14), k.tube([0, 1.02, 0], [0, 1.12, 0], 0.2, 0.2, col, m, 14), k.ball(0, 1.45, 0, 0.14, 0.09, 0.26, col, m);
  k.tube([0, 1.46, 0], [0.01, 1.58, 0], 0.06, 0.055, col, m), k.ball(0.02, 1.68, 0, 0.105, 0.135, 0.09, col, m);
  if (cap) k.tube([0, 1.73, 0], [-0.02, 1.84, 0], 0.105, 0.09, col, m, 16), k.tube([-0.04, 1.83, 0.03], [-0.12, 1.25, 0.16], 0.014, 0.03, col, m, 6);
  else k.ball(-0.05, 1.64, 0, 0.1, 0.17, 0.115, col, m), k.tube([0.09, 1.62, -0.07], [0.09, 1.62, 0.07], 0.018, 0.018, col, m, 6); // his hair, and a moustache
}

/** A horse that walks, one foreleg lifted, with a bearded man in a cap on it, looking along +x. */
function horseman(k, m, col) {
  for (const [x, s, lift] of [[0.62, -1, 1], [0.6, 1, 0], [-0.62, -1, 0], [-0.7, 1, 0]]) {
    const knee = lift ? [x + 0.34, 0.72, s * 0.17] : [x + 0.03, 0.55, s * 0.17], hoof = lift ? [x + 0.2, 0.34, s * 0.17] : [x - (x < 0 ? s * 0.12 : 0), 0.06, s * 0.17];
    k.tube([x, 1.15, s * 0.16], knee, 0.13, 0.07, col, m), k.tube(knee, hoof, 0.062, 0.05, col, m), k.ball(hoof[0] + 0.03, hoof[1], s * 0.17, 0.085, 0.065, 0.07, col, m);
  }
  k.ball(0, 1.3, 0, 0.88, 0.33, 0.31, col, m), k.ball(-0.6, 1.36, 0, 0.36, 0.36, 0.31, col, m), k.ball(0.6, 1.34, 0, 0.32, 0.36, 0.28, col, m);
  k.tube([0.68, 1.45, 0], [1.08, 2.08, 0], 0.25, 0.14, col, m), k.tube([1.04, 2.12, 0], [1.42, 1.8, 0], 0.15, 0.08, col, m), k.ball(1.06, 2.1, 0, 0.16, 0.15, 0.11, col, m);
  for (const s of [-1, 1]) k.tube([1.0, 2.2, s * 0.06], [0.99, 2.36, s * 0.07], 0.035, 0.01, col, m, 6);
  k.tube([0.55, 1.75, 0], [0.92, 2.2, 0], 0.07, 0.06, col, m, 6); // the mane
  k.tube([-0.9, 1.45, 0], [-1.12, 1.1, 0], 0.07, 0.1, col, m), k.tube([-1.12, 1.1, 0], [-1.15, 0.55, 0], 0.1, 0.03, col, m);
  for (const s of [-1, 1]) {
    k.tube([-0.05, 1.7, s * 0.15], [0.3, 1.34, s * 0.37], 0.12, 0.085, col, m), k.tube([0.3, 1.34, s * 0.37], [0.16, 0.88, s * 0.38], 0.075, 0.06, col, m), k.ball(0.25, 0.83, s * 0.38, 0.14, 0.05, 0.06, col, m);
    k.tube([-0.05, 2.24, s * 0.2], [0.1, 1.96, s * 0.3], 0.08, 0.065, col, m), k.tube([0.1, 1.96, s * 0.3], [0.42, 1.92, s * 0.08], 0.06, 0.045, col, m), k.tube([0.42, 1.92, s * 0.06], [1.32, 1.86, s * 0.08], 0.012, 0.012, col, m, 5);
    k.tube([-0.02, 2.28, s * 0.17], [0.12, 1.72, -s * 0.13], 0.035, 0.035, col, m, 6); // belts of cartridges, crossed
  }
  k.tube([-0.06, 1.62, 0], [-0.05, 2.26, 0], 0.18, 0.21, col, m, 14), k.ball(-0.05, 2.26, 0, 0.13, 0.09, 0.25, col, m), k.tube([-0.05, 2.28, 0], [-0.03, 2.42, 0], 0.065, 0.06, col, m);
  k.ball(-0.02, 2.52, 0, 0.11, 0.14, 0.095, col, m), k.ball(0.05, 2.42, 0, 0.075, 0.12, 0.08, col, m), k.tube([-0.03, 2.58, 0], [-0.03, 2.7, 0], 0.115, 0.12, col, m, 14);
}

/** Achilles: bare but for helmet, cloak and greaves, spear upright, the round shield on his arm, looking along +x. */
function achilles(k, m, col) {
  for (const s of [-1, 1]) {
    k.tube([s * 0.14, 0.08, s * 0.13], [s * 0.08 + 0.03, 0.52, s * 0.12], 0.05, 0.075, col, m), k.tube([s * 0.08 + 0.03, 0.52, s * 0.12], [0, 0.98, s * 0.09], 0.08, 0.11, col, m), k.ball(s * 0.14 + 0.06, 0.05, s * 0.13, 0.15, 0.05, 0.06, col, m);
    const hand = s < 0 ? [0.24, 1.08, -0.34] : [0.3, 1.42, 0.42], elbow = [hand[0] * 0.3, (hand[1] + 1.36) / 2 - 0.1, s * 0.33];
    k.tube([0, 1.44, s * 0.2], elbow, 0.08, 0.065, col, m), k.tube(elbow, hand, 0.06, 0.045, col, m), k.ball(...hand, 0.055, 0.06, 0.045, col, m);
  }
  k.tube([0, 0.86, 0], [0, 1.06, 0], 0.22, 0.17, col, m, 14), k.tube([0, 1.02, 0], [0, 1.47, 0], 0.165, 0.215, col, m, 14), k.ball(0, 1.46, 0, 0.14, 0.09, 0.26, col, m);
  k.tube([0, 1.47, 0], [0.01, 1.6, 0], 0.06, 0.055, col, m), k.ball(0.02, 1.7, 0, 0.115, 0.14, 0.1, col, m);
  for (let i = 0; i < 9; i++) { const a = 0.35 + (i / 8) * 2.5; k.ball(0.02 + Math.cos(a) * 0.2, 1.72 + Math.sin(a) * 0.2, 0, 0.06, 0.06, 0.025, col, m); } // the crest
  k.tube([0.3, 0.02, 0.42], [0.3, 2.45, 0.42], 0.016, 0.014, col, m, 6), k.tube([0.3, 2.45, 0.42], [0.3, 2.68, 0.42], 0.04, 0.003, col, m, 6);
  k.add(new THREE.SphereGeometry(0.44, 20, 5, 0, Math.PI * 2, 0, 0.9).scale(1, 0.5, 1).rotateZ(-Math.PI / 2).translate(0.2, 1.05, -0.36), col, m);
  k.add(new THREE.CylinderGeometry(0.2, 0.42, 1.15, 14, 1, true, Math.PI, Math.PI).scale(0.55, 1, 1).translate(-0.12, 0.9, 0), col, m);
}

export function dressLamia(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), W = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  /** A block of stone nobody can drive through; its top, in metres above the sea. */
  const plinth = (x, z, yaw, l, w, h, col = MARBLE) => {
    const m = place(x, H(x, z), z, yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
    S.box(l + 1.4, 0.75, w + 1.4, 0, -0.6, 0, col, m), S.box(l + 0.6, 1, w + 0.6, 0, -0.6, 0, col, m), S.box(l, h, w, 0, 0, 0, col, m), S.box(l + 0.24, 0.16, w + 0.24, 0, h - 0.16, 0, PALE, m);
    P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, H(x, z) + h]); });
    return H(x, z) + h;
  };

  // ---- Athanasios Diakos, by Ioannis Karakatsanis, 1903: white marble, his broken yataghan still in his hand. A fence round it
  {
    const x = -199.7, z = 14.8, yaw = 0.2, m = place(x, plinth(x, z, yaw, 1.7, 1.7, 3.2), z, yaw, 1.35), g = place(x, H(x, z), z, yaw);
    klepht(S, m, PALE, { arms: [[0.34, 1.24, -0.42], [-0.14, 1.86, 0.42]], step: 0.3 });
    S.tube([-0.14, 1.86, 0.42], [0.04, 2.16, 0.36], 0.02, 0.028, PALE, m, 6), S.box(0.34, 0.5, 0.34, -0.32, 0, 0, PALE, m);
    for (let k = 0; k < 28; k++) { const s = Math.floor(k / 7), t = -2.1 + (k % 7) * 0.7, p = [[t, -2.1], [2.1, t], [-t, 2.1], [-2.1, -t]][s]; M.tube([p[0], 0, p[1]], [p[0], 0.8, p[1]], 0.018, 0.018, 0x24262a, g, 5); }
    for (const [w, d, u, v] of [[4.2, 0.04, 0, -2.1], [4.2, 0.04, 0, 2.1], [0.04, 4.2, -2.1, 0], [0.04, 4.2, 2.1, 0]]) M.box(w, 0.04, d, u, 0.7, v, 0x24262a, g);
    lit(x + 2, z, 5);
  }

  // ---- the Evzone on Parkou, by Nikolaos Perantinos, 1964: to the dead of the 5/42 regiment
  {
    const x = -3.2, z = 34.3, yaw = Math.PI / 2, m = place(x, plinth(x, z, yaw, 1.8, 1.8, 2.2, STONE), z, yaw, 1.4);
    klepht(M, m, BRONZE, { arms: [[0.3, 1.18, -0.2], [0.2, 0.98, 0.26]], step: 0.18, cap: true });
    M.tube([0.12, 0.72, 0.36], [0.42, 1.62, -0.42], 0.03, 0.016, BRONZE, m, 7), M.tube([0.42, 1.62, -0.42], [0.5, 1.88, -0.64], 0.012, 0.003, BRONZE, m, 5);
    lit(x, z - 2, 5);
  }

  // ---- Aris Velouchiotis, by Kostas Kazakos, on Laou
  {
    const x = -19.2, z = -234, yaw = -1.2, m = place(x, plinth(x, z, yaw, 3.4, 1.5, 1.7, STONE), z, yaw, 1.3);
    horseman(M, m, BRONZE), M.box(2.4, 0.08, 0.8, 0, 0, 0, BRONZE, m), lit(x, z, 6, 0.9);
  }
  // the spring that runs there all year: four spouts in a block of stone, and the trough round it
  {
    const x = -8, z = -231, m = place(x, H(x, z), z, 0.3);
    for (const [w, d, u, v] of [[3.4, 0.3, 0, -1.55], [3.4, 0.3, 0, 1.55], [0.3, 3.4, -1.55, 0], [0.3, 3.4, 1.55, 0]]) S.box(w, 0.95, d, u, -0.35, v, STONE, m);
    S.box(1.1, 2.3, 1.1, 0, -0.3, 0, STONE, m), S.box(1.4, 0.2, 1.4, 0, 2, 0, PALE, m), W.box(3, 0.02, 3, 0, 0.42, 0, WATER, m);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) M.tube([a * 0.5, 1.2, b * 0.5], [a * 0.82, 1.16, b * 0.82], 0.035, 0.035, BRONZE, m, 6), W.tube([a * 0.82, 1.15, b * 0.82], [a * 0.98, 0.42, b * 0.98], 0.025, 0.035, 0xc4d6da, m, 6);
    for (let k = 0; k < 4; k++) { const [p, q] = [k, k + 1].map((i) => new THREE.Vector3(i % 4 < 2 ? 1.7 : -1.7, 0, i % 4 === 1 || i % 4 === 2 ? 1.7 : -1.7).applyMatrix4(m)); solid(city, [p.x, p.z, q.x, q.z, H(x, z) + 1]); }
  }

  // ---- where Diakos died: a stele with his head in relief
  {
    const x = -14.6, z = -151.8, yaw = -1.3, top = plinth(x, z, yaw, 0.9, 1.7, 2.5), m = place(x, top, z, yaw, 1.3);
    S.tube([0, 0, 0], [0, 0.16, 0], 0.17, 0.1, PALE, m), S.ball(0, 0.18, 0, 0.16, 0.12, 0.27, PALE, m), S.ball(0.02, 0.46, 0, 0.11, 0.145, 0.095, PALE, m), S.ball(-0.05, 0.42, 0, 0.1, 0.17, 0.115, PALE, m), S.tube([0.1, 0.41, -0.07], [0.1, 0.41, 0.07], 0.018, 0.018, PALE, m, 6);
    lit(x, z, 3.5, 0.6);
  }

  // ---- Achilles, whose Phthia this was, on Agios Loukas over the town
  {
    const x = -570, z = -178, yaw = 0, m = place(x, plinth(x, z, yaw, 1.8, 1.8, 2.4), z, yaw, 1.6);
    achilles(M, m, BRONZE), lit(x + 2, z, 5);
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const water = mats.lit('spring', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.2 }));
  scene.add(S.mesh(stone), M.mesh(metal), W.mesh(water));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
