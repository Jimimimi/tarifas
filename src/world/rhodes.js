// What stands in the open in Rhodes: the stag and the hind on their columns where the harbour of Mandraki opens, the sails of the windmills
// on its mole and along Psaropoula. Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const SAND = 0xc9ab7c, PALE = 0xe0cba4, BRONZE = 0x4b5648, WOOD = 0x6b5138, CLOTH = 0xe9e2d0;
const place = (x, y, z, yaw, k = 1) => new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);

/** A deer on all fours, looking along +x; the stag has antlers. */
function deer(k, m, stag) {
  const c = BRONZE;
  k.ball(0, 1.08, 0, 0.56, 0.25, 0.2, c, m), k.ball(0.36, 1.14, 0, 0.26, 0.27, 0.19, c, m), k.ball(-0.38, 1.12, 0, 0.25, 0.25, 0.2, c, m);
  for (const [x, knee] of [[0.42, 0.03], [-0.44, -0.1]]) for (const s of [-1, 1]) {
    const step = s * (x > 0 ? 0.1 : -0.08);
    k.tube([x, 1, s * 0.11], [x + knee + step * 0.4, 0.52, s * 0.11], 0.085, 0.045, c, m), k.tube([x + knee + step * 0.4, 0.52, s * 0.11], [x + step, 0.04, s * 0.11], 0.042, 0.03, c, m), k.ball(x + step + 0.03, 0.03, s * 0.11, 0.06, 0.035, 0.04, c, m);
  }
  k.tube([0.48, 1.22, 0], [0.74, 1.76, 0], 0.15, 0.08, c, m), k.ball(0.8, 1.83, 0, 0.14, 0.1, 0.08, c, m), k.tube([0.84, 1.83, 0], [1.05, 1.74, 0], 0.075, 0.04, c, m), k.tube([-0.6, 1.2, 0], [-0.7, 1.05, 0], 0.05, 0.02, c, m);
  for (const s of [-1, 1]) {
    k.tube([0.72, 1.88, s * 0.06], [0.64, 1.96, s * 0.2], 0.04, 0.01, c, m, 6);
    if (!stag) continue;
    const beam = [[0.76, 1.92, 0.04], [0.62, 2.16, 0.16], [0.6, 2.42, 0.28], [0.74, 2.66, 0.32]].map(([x, y, z]) => [x, y, z * s]);
    beam.forEach((p, i) => i && k.tube(beam[i - 1], p, 0.032 - i * 0.004, 0.028 - i * 0.004, c, m, 6));
    for (const [i, x, y, z] of [[1, 0.86, 2.28, 0.2], [2, 0.84, 2.52, 0.34], [2, 0.44, 2.6, 0.34]]) k.tube(beam[i], [x, y, z * s], 0.022, 0.006, c, m, 6);
  }
}

// the mills with sails: where, which way they look (0 is east, a quarter turn north), how high the axle is
const MILLS = [[158, -66, 1.2, 10.4], [158, -40, 1.2, 10.4], [159, -16, 1.2, 10.4], [-438, -633, 1.9, 7.3], [-404, -560, 1.9, 7.3], [-597, -668, 2.5, 7.3], [-627, -587, 2.5, 7.3], [-655, -551, 2.5, 7.3], [-611, -630, 2.5, 7.3]];

export function dressRhodes(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), glows = [];
  // ---- the deer: where the Colossus is said to have stood
  for (const [x, z, stag] of [[-30.2, -256.4, 1], [30.6, -267.8, 0]]) {
    const y = Math.max(H(x, z), 1.4), m = place(x, y, z, stag ? -0.18 : Math.PI - 0.18);
    for (const [w, h, up] of [[3.6, 0.5, -0.4], [2.8, 0.4, 0.1], [2, 1.5, 0.5]]) S.box(w, h, w, 0, up, 0, up < 0.3 ? SAND : PALE, m);
    S.box(2.3, 0.2, 2.3, 0, 2, 0, PALE, m), S.lathe([[0.86, 2.2], [0.86, 2.4], [0.72, 2.55], [0.7, 2.8], [0.6, 10.4], [0.66, 10.5], [0.64, 10.6], [0.98, 11.2]], SAND, m, 28), S.box(2.1, 0.35, 2.1, 0, 11.2, 0, PALE, m);
    deer(M, place(x, y + 11.55, z, stag ? -0.18 : Math.PI - 0.18, 1.05), stag);
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * 1.4, z + b * 1.4]);
    c.forEach((p, i) => solid(city, [...p, ...c[(i + 1) % 4], y + 11]));
    glows.push(x, y, z, 4.5, 5.4, 4.4, 2.8);
  }
  // ---- sails: twelve spars from a long axle, ropes round their ends, some cloth still rolled up on them
  const still = new Kit();
  for (const [x, z, yaw, high] of MILLS) {
    const mill = place(x, H(x, z) + high, z, yaw), R = high > 9 ? 5 : 4.1, n = 12;
    still.tube([0, 0, 0], [3.9, 0.12, 0], 0.17, 0.12, WOOD, mill), still.tube([3.4, 0.1, 0], [5.4, 0.16, 0], 0.09, 0.04, WOOD, mill);
    for (let k = 0; k < n; k++) {
      const p = (r, a) => [3.6, 0.1 + Math.cos(a) * r, Math.sin(a) * r], a = (k / n) * Math.PI * 2 + x, b = ((k + 1) / n) * Math.PI * 2 + x;
      still.tube(p(0, a), p(R, a), 0.055, 0.03, WOOD, mill, 5), still.tube(p(R, a), p(R, b), 0.012, 0.012, WOOD, mill, 4), still.tube([5.3, 0.16, 0], p(R, a), 0.01, 0.01, WOOD, mill, 4), still.tube(p(0.7, a + 0.05), p(R - 0.3, a + 0.02), 0.075, 0.05, CLOTH, mill, 6);
    }
  }
  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide }));
  const wood = mats.lit('spars', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
  scene.add(S.mesh(stone), M.mesh(metal), still.mesh(wood));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
