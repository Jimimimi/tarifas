// What stands in the open on Eirinis Square in Komotini: the fountain, and Constantin Caratheodory, the mathematician whose family came from
// here. Where they stand is from OpenStreetMap, their shapes are our own. The clock tower and the Sword are in tools/komotini.mjs.
import * as THREE from 'three';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x45443a, WATER = 0x5f8b93;

export function dressKomotini(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), W = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  const at = (x, z, yaw = 0) => new THREE.Matrix4().makeRotationY(yaw).setPosition(x, H(x, z), z);
  /** Nobody drives through a ring of so many sides. */
  const fence = (x, z, r, h, n = 10) => { for (let k = 0; k < n; k++) { const p = (i) => [x + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r]; solid(city, [...p(k), ...p(k + 1), H(x, z) + h]); } };

  // ---- the fountain: a round basin with a rim to sit on, jets in a circle and a high one in the middle
  {
    const x = 2, z = 26, m = at(x, z), R = 5.2;
    S.lathe([[R + 0.5, -0.5], [R + 0.5, 0.42], [R + 0.55, 0.5], [R - 0.05, 0.5], [R - 0.05, 0.1]], MARBLE, m), S.lathe([[0.01, 1.35], [1.5, 1.3], [1.62, 1.18], [0.5, 0.85], [0.42, 0.1]], PALE, m, 28);
    W.add(new THREE.CircleGeometry(R, 40).rotateX(-Math.PI / 2).translate(0, 0.36, 0), WATER, m);
    const jet = (a, r, h, out) => { for (let k = 0; k < 8; k++) { const p = (i) => { const t = i / 8, d = r - out * t; return [Math.cos(a) * d, 0.36 + 4 * h * t * (1 - t), Math.sin(a) * d]; }; W.tube(p(k), p(k + 1), 0.035, 0.04, 0xdfeaec, m, 5); } };
    for (let k = 0; k < 16; k++) jet((k / 16) * Math.PI * 2, R - 0.7, 1.5, 2.4);
    W.tube([0, 1.3, 0], [0, 3.6, 0], 0.09, 0.03, 0xe8f0f1, m, 7), W.tube([0, 3.5, 0], [0, 1.4, 0], 0.03, 0.26, 0xdfeaec, m, 9);
    fence(x, z, R + 0.55, 0.6, 14), lit(x, z, 8, 0.9);
  }

  // ---- Caratheodory, in bronze, a book in his hand, his face to the street
  {
    const x = -9, z = 4, m = at(x, z, 1.1), top = 1.5, C = BRONZE;
    S.box(1.7, 0.7, 1.7, 0, -0.4, 0, MARBLE, m), S.box(1.05, top - 0.3, 1.05, 0, 0.3, 0, PALE, m), S.box(1.2, 0.12, 1.2, 0, top - 0.12, 0, MARBLE, m);
    const b = m.clone().multiply(new THREE.Matrix4().makeScale(1.25, 1.25, 1.25).setPosition(0, top, 0));
    for (const s of [-1, 1]) M.tube([0.02, 0.05, s * 0.1], [0, 0.95, s * 0.09], 0.075, 0.11, C, b), M.ball(0.09, 0.05, s * 0.1, 0.15, 0.05, 0.06, C, b), M.tube([0, 1.42, s * 0.21], [0.02, 1.1, s * 0.3], 0.075, 0.06, C, b);
    M.tube([0.02, 1.1, 0.3], [0.3, 1.14, 0.12], 0.06, 0.045, C, b), M.tube([0.02, 1.1, -0.3], [0.06, 0.84, -0.28], 0.06, 0.045, C, b), M.box(0.06, 0.26, 0.2, 0.32, 1.06, 0.08, C, b);
    M.tube([-0.01, 0.55, 0], [0, 1.05, 0], 0.25, 0.19, C, b, 14), M.tube([0, 0.95, 0], [0, 1.45, 0], 0.18, 0.21, C, b, 14), M.ball(0, 1.44, 0, 0.13, 0.09, 0.25, C, b);
    M.tube([0, 1.45, 0], [0.01, 1.58, 0], 0.06, 0.055, C, b), M.ball(0.02, 1.69, 0, 0.105, 0.135, 0.09, C, b), M.ball(0.08, 1.6, 0, 0.05, 0.06, 0.055, C, b);
    fence(x, z, 1, 2, 6), lit(x, z, 4, 0.6);
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const water = mats.lit('basin', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }));
  scene.add(S.mesh(stone), M.mesh(metal), W.mesh(water));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
