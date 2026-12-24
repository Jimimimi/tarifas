// What stands in the open in Ioannina: King Pyrros on his square, the boats for the Island at the Molos, and General Zervas.
// Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { place, standing } from './salonica.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xdcd6c6, PALE = 0xeeeae0, BRONZE = 0x45443a, DARK = 0x4a3b2c, BLUE = 0x2c5f94, DECK = 0x8a6a48;

/** One of the little ships, seventeen metres, its bow towards +x: a white hull with a blue line, a low cabin of windows, an awning behind it. */
function boat(k, m, name) {
  const at = [[-8.4, 1.7], [-6, 2.1], [2, 2.1], [5.8, 1.4], [8.2, 0.1]];
  for (const [y0, y1, w, col] of [[-0.6, 0.35, 0.86, BLUE], [0.35, 1.25, 1, PALE], [1.25, 1.4, 1.05, BLUE]])
    for (let i = 1; i < at.length; i++) {
      const [a, b] = [at[i - 1], at[i]], s = new THREE.Shape([[a[0], -a[1] * w], [b[0], -b[1] * w], [b[0], b[1] * w], [a[0], a[1] * w]].map((p) => new THREE.Vector2(p[0], -p[1])));
      k.add(new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0), y0 > 1 ? DECK : col, m);
    }
  k.box(8.6, 0.55, 3.3, -1.6, 1.4, 0, PALE, m), k.box(8.4, 0.95, 3.2, -1.6, 1.95, 0, 0x26323a, m), k.box(10.4, 0.14, 3.7, -2, 2.9, 0, PALE, m);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) k.box(0.12, 0.95, 0.08, -5.7 + i * 1.17, 1.95, s * 1.62, PALE, m);
  k.box(1.7, 1.1, 1.9, 1.4, 3, 0, PALE, m), k.box(1.72, 0.55, 1.7, 1.42, 3.35, 0, 0x26323a, m), k.box(2, 0.1, 2.2, 1.4, 4.1, 0, name % 2 ? BLUE : 0x9c3a2c, m);
  for (const s of [-1, 1]) k.tube([-8, 1.4, s * 1.5], [-8, 2.9, s * 1.5], 0.035, 0.035, PALE, m, 6), k.tube([3, 2.3, s * 1.8], [7.9, 2.3, s * 0.15], 0.025, 0.025, PALE, m, 5);
  k.tube([-8.3, 1.4, 0], [-8.6, 3.6, 0], 0.03, 0.03, PALE, m, 6), k.box(0.9, 0.6, 0.03, -9, 2.95, 0, BLUE, m);
}

export function dressIoannina(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  const plinth = (x, z, yaw, l, w, h) => {
    const m = place(x, H(x, z), z, yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
    S.box(l + 1, 0.9, w + 1, 0, -0.6, 0, MARBLE, m), S.box(l, h, w, 0, 0, 0, MARBLE, m), S.box(l + 0.2, 0.18, w + 0.2, 0, h - 0.18, 0, PALE, m);
    P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, H(x, z) + h]); });
    return H(x, z) + h;
  };

  // ---- Pyrros, king of Epirus, with helmet, spear and shield; he looks over his square to the traffic
  {
    const x = -59, z = 160, yaw = 1.0, m = place(x, plinth(x, z, yaw, 1.9, 1.9, 2.8), z, yaw, 1.7);
    standing(M, m, BRONZE, { arms: [[0.24, 1.14, -0.36], [0.3, 1.36, 0.42]], coat: 0.55 });
    M.ball(0.02, 1.76, 0, 0.13, 0.11, 0.115, BRONZE, m), M.box(0.34, 0.16, 0.035, -0.03, 1.83, 0, BRONZE, m);
    M.tube([0.3, 0, 0.42], [0.3, 2.4, 0.42], 0.018, 0.016, DARK, m, 6), M.tube([0.3, 2.4, 0.42], [0.3, 2.62, 0.42], 0.045, 0.003, BRONZE, m, 6);
    M.add(new THREE.SphereGeometry(0.42, 20, 5, 0, Math.PI * 2, 0, 0.9).scale(1, 0.5, 1).rotateZ(-Math.PI / 2).translate(0.2, 1.08, -0.36), BRONZE, m);
    lit(x, z, 5);
  }
  // ---- General Zervas, a bust on a pillar
  {
    const x = -154, z = 228, m = place(x, plinth(x, z, 0.6, 0.8, 0.8, 1.9), z, 0.6, 1.5);
    M.ball(0, 0.16, 0, 0.16, 0.2, 0.27, BRONZE, m), M.tube([0, 0.28, 0], [0.02, 0.44, 0], 0.07, 0.06, BRONZE, m), M.ball(0.03, 0.54, 0, 0.11, 0.14, 0.1, BRONZE, m), M.ball(0.08, 0.45, 0, 0.07, 0.1, 0.08, BRONZE, m);
    lit(x, z, 3.5, 0.6);
  }
  // ---- the boats, bow to the quay, at the landing of the Molos
  for (let k = 0; k < BOATS.length; k++) { const [x, z, yaw] = BOATS[k]; boat(S, new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0.05, z), k); }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.08, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  scene.add(S.mesh(stone), M.mesh(metal));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
const BOATS = [[275, -874.4, 0.1], [284, -872, -0.05], [293, -869.4, 0.04], [303, -867.1, -0.1], [313, -865, 0.06]].map(([x, z, lean]) => [x, z, -Math.PI / 2 + lean]); // where the shore runs from east to west
