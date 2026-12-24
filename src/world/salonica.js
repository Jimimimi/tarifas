// The statues and sculptures everybody in Thessaloniki meets at: the Umbrellas and Alexander on the new sea front, Aristotle and Venizelos
// on Aristotelous, Philip by the White Tower, the memorial on Eleftherias. Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x45443a, DARK = 0x5a4a36, STEEL = 0x9aa3aa, SHINE = 0xc79a4e;

/** A place to stand: metres ahead, up and to the right of (x, z) for one who looks towards yaw (0 is east, a quarter turn north), all of it k times as big. */
export const place = (x, y, z, yaw, k = 1) => new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);
export const inside = (m, x, y, z, roll) => m.clone().multiply(new THREE.Matrix4().makeRotationZ(roll).setPosition(x, y, z));

/** Someone upright, life size, looking along +x. arms: where the left (z < 0) and the right hand are. */
export function standing(k, m, col, { arms, coat = 0 }) {
  for (const s of [-1, 1]) {
    k.tube([0.02, 0.06, s * 0.1], [0, 0.95, s * 0.09], 0.065, 0.1, col, m), k.ball(0.09, 0.05, s * 0.1, 0.15, 0.05, 0.06, col, m);
    const hand = arms[s < 0 ? 0 : 1], elbow = [hand[0] * 0.4 - 0.05, (hand[1] + 1.4) / 2 - 0.08, s * 0.3];
    k.tube([0, 1.42, s * 0.2], elbow, 0.075, 0.06, col, m), k.tube(elbow, hand, 0.06, 0.045, col, m), k.ball(...hand, 0.055, 0.06, 0.045, col, m);
  }
  k.tube([0, 0.9, 0], [0, 1.45, 0], 0.17, 0.2, col, m, 14), k.ball(0, 1.44, 0, 0.13, 0.09, 0.25, col, m);
  if (coat) k.tube([-0.01, coat, 0], [0, 1.05, 0], 0.24, 0.18, col, m, 14);
  k.tube([0, 1.45, 0], [0.01, 1.58, 0], 0.06, 0.055, col, m), k.ball(0.02, 1.68, 0, 0.105, 0.135, 0.09, col, m);
}

/** A horse on its hind legs with its rider, looking along +x; the hind hooves stand at the middle. */
export function rider(k, m, col) {
  const h = inside(m, 0, 0, 0, 0), up = inside(m, 0.05, 1.05, 0, 0.5); // the body is lifted, the hind legs are not
  for (const s of [-1, 1]) {
    k.tube([-0.05, 0, s * 0.2], [-0.32, 0.5, s * 0.2], 0.06, 0.06, col, h), k.tube([-0.32, 0.5, s * 0.2], [0.02, 0.98, s * 0.18], 0.07, 0.17, col, h), k.ball(0, 0.05, s * 0.2, 0.1, 0.06, 0.07, col, h);
    k.tube([1.25, -0.1, s * 0.16], [1.72, 0.02 + s * 0.1, s * 0.18], 0.11, 0.065, col, up), k.tube([1.72, 0.02 + s * 0.1, s * 0.18], [1.66, -0.42 + s * 0.1, s * 0.18], 0.06, 0.05, col, up);
    k.ball(1.66, -0.46 + s * 0.1, s * 0.18, 0.08, 0.06, 0.06, col, up);
  }
  k.ball(0.68, 0.02, 0, 0.86, 0.34, 0.31, col, up), k.ball(0.08, 0.02, 0, 0.38, 0.38, 0.32, col, up), k.ball(1.22, 0.06, 0, 0.32, 0.36, 0.28, col, up);
  k.tube([1.3, 0.16, 0], [1.72, 0.86, 0], 0.25, 0.14, col, up), k.tube([1.68, 0.9, 0], [2.12, 0.62, 0], 0.15, 0.08, col, up), k.ball(1.7, 0.9, 0, 0.17, 0.15, 0.11, col, up);
  k.box(0.5, 0.12, 0.05, 1.42, 0.62, 0, col, inside(up, 0.42, -0.95, 0, 0.75)); // the mane
  for (const s of [-1, 1]) k.tube([1.64, 1.0, s * 0.06], [1.62, 1.16, s * 0.07], 0.035, 0.01, col, up, 6);
  k.tube([-0.26, 0.12, 0], [-0.62, 0.02, 0], 0.07, 0.11, col, up), k.tube([-0.62, 0.02, 0], [-0.95, -0.5, 0], 0.11, 0.03, col, up);
  // Alexander: upright in spite of it, a cloak behind him and one arm out
  const r = inside(m, 0.42, 1.72, 0, 0.12);
  for (const s of [-1, 1]) k.tube([0.02, 0.1, s * 0.16], [0.34, -0.3, s * 0.36], 0.11, 0.08, col, r), k.tube([0.34, -0.3, s * 0.36], [0.12, -0.75, s * 0.36], 0.07, 0.05, col, r), k.ball(0.2, -0.79, s * 0.36, 0.13, 0.05, 0.06, col, r);
  k.tube([0, 0, 0], [0.02, 0.6, 0], 0.17, 0.21, col, r, 14), k.ball(0.02, 0.6, 0, 0.13, 0.1, 0.26, col, r), k.tube([0.02, 0.6, 0], [0.04, 0.76, 0], 0.06, 0.06, col, r), k.ball(0.05, 0.86, 0, 0.115, 0.145, 0.1, col, r);
  k.tube([0.02, 0.58, -0.22], [0.3, 0.36, -0.3], 0.07, 0.06, col, r), k.tube([0.3, 0.36, -0.3], [0.6, 0.5, -0.12], 0.055, 0.04, col, r);
  k.tube([0.02, 0.58, 0.22], [-0.1, 0.32, 0.42], 0.07, 0.06, col, r), k.tube([-0.1, 0.32, 0.42], [0.18, 0.2, 0.52], 0.055, 0.04, col, r), k.tube([0.14, 0.2, 0.52], [0.9, 0.36, 0.56], 0.022, 0.008, col, r, 6);
  k.add(new THREE.CylinderGeometry(0.2, 0.52, 0.95, 12, 1, true, Math.PI, Math.PI).scale(0.6, 1, 1).rotateZ(-0.5).translate(-0.3, 0.2, 0), col, r);
}

/** Aristotle in his chair, a scroll in his hand; his toe is bright from all who touch it for luck. */
function seated(k, m, col) {
  k.box(0.62, 0.46, 0.66, -0.12, 0, 0, col, m), k.box(0.1, 0.62, 0.66, -0.4, 0.4, 0, col, m);
  for (const s of [-1, 1]) {
    k.tube([-0.05, 0.56, s * 0.13], [0.42, 0.56, s * 0.16], 0.13, 0.1, col, m), k.tube([0.42, 0.56, s * 0.16], [0.46 + s * 0.05, 0.06, s * 0.16], 0.1, 0.06, col, m);
    k.ball(0.55 + s * 0.05, 0.05, s * 0.16, 0.15, 0.05, 0.06, col, m);
  }
  k.ball(0.71, 0.05, 0.16, 0.035, 0.035, 0.05, SHINE, m);
  k.tube([-0.12, 0.5, 0], [-0.08, 1.08, 0], 0.24, 0.23, col, m, 16), k.ball(-0.08, 1.08, 0, 0.16, 0.11, 0.27, col, m);
  k.tube([0.1, 0.62, 0], [0.42, 0.1, 0], 0.3, 0.27, col, m, 14); // the cloak over his knees
  k.tube([-0.06, 1.05, -0.24], [0.06, 0.76, -0.34], 0.085, 0.07, col, m), k.tube([0.06, 0.76, -0.34], [0.36, 0.7, -0.16], 0.065, 0.045, col, m);
  k.tube([-0.06, 1.05, 0.24], [0.04, 0.76, 0.34], 0.085, 0.07, col, m), k.tube([0.04, 0.76, 0.34], [0.36, 0.7, 0.2], 0.065, 0.045, col, m), k.tube([0.38, 0.72, 0.06], [0.38, 0.72, 0.34], 0.035, 0.035, col, m);
  k.tube([-0.07, 1.1, 0], [-0.03, 1.24, 0], 0.07, 0.065, col, m), k.ball(-0.01, 1.34, 0, 0.115, 0.145, 0.1, col, m), k.ball(0.07, 1.24, 0, 0.06, 0.1, 0.065, col, m); // and his beard
}

export function dressSalonica(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), C = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  /** A block of stone nobody can drive through; its top, in metres above the sea. */
  const plinth = (x, z, yaw, l, w, h, col = MARBLE) => {
    const m = place(x, H(x, z), z, yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
    S.box(l + 0.7, 0.9, w + 0.7, 0, -0.6, 0, col, m), S.box(l, h, w, 0, 0, 0, col, m), S.box(l + 0.16, 0.14, w + 0.16, 0, h - 0.14, 0, PALE, m);
    P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, H(x, z) + h]); });
    return H(x, z) + h;
  };

  // ---- the Umbrellas: forty of steel on thin upright poles, thirteen metres high, on a deck at the water
  {
    const x = 900, z = 1145, y = H(x, z), m = place(x, y, z, 0.9);
    S.box(11, 0.5, 5, 0, -0.3, 0, 0x8a7458, m);
    for (let k = 0; k < 14; k++) {
      const u = -4.4 + (k % 7) * 1.45 + rnd(k, 1) * 0.3, v = k < 7 ? -0.8 : 0.8, high = 9.4 + rnd(k, 2) * 3.4;
      M.tube([u, 0, v], [u, high, v], 0.045, 0.03, STEEL, m, 6);
      for (let j = 0; j < (k % 7 === 3 ? 2 : 3); j++) {
        const up = high - j * (2.1 + rnd(k, j, 3) * 0.7), lean = j || k % 3 ? 0.25 + rnd(k, j, 4) * 0.85 : 0, way = rnd(k, j, 5) * Math.PI * 2, r = 0.95 + rnd(k, j, 6) * 0.35;
        const at = m.clone().multiply(new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(Math.sin(way), 0, -Math.cos(way)), -lean).setPosition(u + Math.cos(way) * 0.25, up, v + Math.sin(way) * 0.25));
        C.add(new THREE.ConeGeometry(r, r * 0.36, 8, 1, true).translate(0, -r * 0.18, 0), STEEL, at);
        for (let e = 0; e < 8; e++) {
          const a = (e / 8) * Math.PI * 2, n = ((e + 1) / 8) * Math.PI * 2, p = [Math.sin(a) * r, -r * 0.36, Math.cos(a) * r];
          M.tube([0, 0, 0], p, 0.022, 0.018, STEEL, at, 4), M.tube(p, [Math.sin(n) * r, -r * 0.36, Math.cos(n) * r], 0.01, 0.01, STEEL, at, 4);
        }
        M.tube([0, 0.12, 0], [0, -r * 0.95, 0], 0.016, 0.016, STEEL, at, 5);
      }
    }
    for (const [a, b] of [[-5.5, -2.5], [5.5, 2.5]]) {
      const p = new THREE.Vector3(a, 0, b).applyMatrix4(m), q = new THREE.Vector3(-a, 0, b).applyMatrix4(m);
      solid(city, [p.x, p.z, q.x, q.z, y + 3]);
    }
    lit(x, z, 9, 1.1);
  }

  // ---- Alexander on Bucephalus: six metres of bronze on five of marble, looking east; spears and shields beside him
  {
    const x = 919, z = 1033, top = plinth(x, z, 0, 5.2, 2.6, 5), m = place(x, H(x, z), z, 0);
    rider(M, place(x - 1.1, top, z, 0, 2), BRONZE);
    for (const s of [-1, 1]) {
      S.box(7, 0.5, 1.6, -4, -0.2, s * 8, MARBLE, m);
      for (let k = 0; k < 8; k++) M.tube([-7 + k * 0.85, 0.3, s * 8], [-6.6 + k * 0.85, 6.4, s * 8], 0.035, 0.03, DARK, m, 6), M.tube([-6.6 + k * 0.85, 6.4, s * 8], [-6.57 + k * 0.85, 6.9, s * 8], 0.07, 0.004, BRONZE, m, 6);
      for (let k = 0; k < 4; k++) M.add(new THREE.SphereGeometry(0.62, 18, 5, 0, Math.PI * 2, 0, 0.9).scale(1, 0.55, 1).rotateX(-s * Math.PI / 2 + s * 0.12).translate(-6.4 + k * 1.6, 1.15, s * 7.35), BRONZE, m);
    }
    // the battle of Issus in relief, on a long low wall behind him
    S.box(0.5, 2.3, 12, -11, -0.3, 0, MARBLE, m), M.box(0.06, 1.4, 11, -10.72, 0.35, 0, BRONZE, m);
    for (let k = 0; k < 26; k++) M.ball(-10.7, 0.75 + rnd(k, 7) * 0.7, -5.1 + k * 0.41, 0.09, 0.2 + rnd(k, 8) * 0.22, 0.13 + rnd(k, 9) * 0.12, BRONZE, m);
    lit(x + 5, z, 7), lit(x - 4, z - 6, 5, 0.7), lit(x - 4, z + 6, 5, 0.7);
  }

  // ---- Aristotle by the sea end of his square; Venizelos, all of marble, at the other, his face to the traffic of Egnatia
  seated(M, place(24, plinth(24, -4, 2.53, 1.7, 1.4, 0.75), -4, 2.53, 1.35), BRONZE), lit(24, -4, 4, 0.7);
  standing(S, place(306, plinth(306, -440, 1.06, 1.7, 1.7, 2.6), -440, 1.06, 2.3), PALE, { arms: [[0.4, 1.2, -0.34], [0.06, 0.92, 0.32]], coat: 0.5 }), lit(306, -440, 5);

  // ---- Philip with spear and shield, before the White Tower
  {
    const x = 740, z = 671, m = place(x, plinth(x, z, 0.6, 1.5, 1.5, 2.2), z, 0.6, 1.7);
    standing(M, m, BRONZE, { arms: [[0.22, 1.12, -0.36], [0.3, 1.34, 0.42]], coat: 0.62 });
    M.tube([0.3, 0, 0.42], [0.3, 2.5, 0.42], 0.018, 0.016, DARK, m, 6), M.tube([0.3, 2.5, 0.42], [0.3, 2.72, 0.42], 0.045, 0.003, BRONZE, m, 6);
    M.add(new THREE.SphereGeometry(0.42, 20, 5, 0, Math.PI * 2, 0, 0.9).scale(1, 0.5, 1).rotateZ(-Math.PI / 2).translate(0.18, 1.1, -0.36), BRONZE, m);
    lit(x, z, 4.5, 0.8);
  }

  // ---- to the Jews of the city who were taken away: a lampstand of seven arms, and its flames are people
  {
    const x = -236, z = -142, m = place(x, plinth(x, z, 0.5, 2.6, 2.6, 0.7), z, 0.5);
    M.tube([0, 0, 0], [0, 2.6, 0], 0.16, 0.12, BRONZE, m);
    for (let k = -3; k <= 3; k++) {
      const v = k * 0.46, bow = Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * (Math.PI / 2); return [0, 1.9 - Math.cos(a) * Math.abs(v) * 0.95, Math.sin(a) * v]; });
      if (k) bow.forEach((p, i) => i && M.tube(bow[i - 1], p, 0.07, 0.07, BRONZE, m, 7));
      const lean = (rnd(k + 9, 11) - 0.5) * 0.5;
      M.tube([0, k ? 1.9 : 2.5, v], [lean * 0.4, 2.75, v + lean * 0.3], 0.09, 0.14, BRONZE, m, 8), M.tube([lean * 0.4, 2.75, v + lean * 0.3], [lean, 3.55 - Math.abs(k) * 0.12, v - lean * 0.4], 0.14, 0.015, BRONZE, m, 8);
      M.ball(lean * 0.6, 2.98, v + 0.12, 0.08, 0.1, 0.07, BRONZE, m);
    }
    lit(x, z, 4.5, 0.7);
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const sheer = C.mesh(mats.lit('umbrellas', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.78, depthWrite: false })));
  scene.add(S.mesh(stone), M.mesh(metal), sheer);
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
