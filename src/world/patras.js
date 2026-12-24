// What stands in the open in Patras: the two fountains of Georgiou Square with their winged lions, the flower clock on Trion Symmachon, Germanos on
// Psilalonia, the old steam engine by the station. Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x45443a, IRON = 0x2f3b36, BLACK = 0x1b1c1e, RED = 0x8f2a24;

/** A place to stand: metres ahead, up and to the right of (x, z) for one who looks towards yaw (0 is east, a quarter turn north), all of it k times as big. */
const place = (x, y, z, yaw, k = 1) => new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);

/** A lion with wings, sitting up, looking along +x. */
function lion(k, m, col) {
  k.ball(-0.25, 0.36, 0, 0.42, 0.34, 0.27, col, m), k.tube([-0.12, 0.42, 0], [0.2, 0.98, 0], 0.3, 0.23, col, m, 14);
  k.ball(0.27, 1.12, 0, 0.3, 0.33, 0.29, col, m), k.ball(0.44, 1.2, 0, 0.17, 0.19, 0.16, col, m), k.ball(0.6, 1.13, 0, 0.12, 0.1, 0.1, col, m);
  for (const s of [-1, 1]) {
    k.tube([0.24, 0.85, s * 0.15], [0.36, 0.06, s * 0.16], 0.11, 0.07, col, m), k.ball(0.43, 0.06, s * 0.16, 0.14, 0.07, 0.09, col, m);
    k.ball(-0.18, 0.26, s * 0.24, 0.32, 0.25, 0.12, col, m), k.ball(0.08, 0.06, s * 0.28, 0.2, 0.06, 0.08, col, m), k.ball(0.36, 1.42, s * 0.13, 0.05, 0.07, 0.04, col, m);
    // each wing is a fan of feathers, swept up and back
    for (let f = 0; f < 6; f++) k.tube([0.02 - f * 0.05, 0.92 - f * 0.05, s * 0.2], [-0.32 - f * 0.13, 1.92 - f * 0.24, s * (0.42 + f * 0.03)], 0.075, 0.025, col, m, 6);
  }
  k.tube([-0.6, 0.16, 0], [-0.9, 0.1, 0.2], 0.05, 0.04, col, m, 6), k.ball(-0.94, 0.12, 0.26, 0.1, 0.07, 0.08, col, m);
}

/** A bishop in his robes with a banner, as Antonios Sochos cast him. */
function germanos(k, m, col) {
  k.tube([0, 0, 0], [0, 1.0, 0], 0.36, 0.2, col, m, 16), k.tube([0, 0.95, 0], [0, 1.46, 0], 0.2, 0.22, col, m, 14), k.ball(0, 1.45, 0, 0.14, 0.09, 0.26, col, m);
  k.tube([-0.12, 0.05, 0], [-0.1, 1.4, 0], 0.4, 0.24, col, m, 14); // the cloak
  k.tube([0, 1.45, 0], [0.02, 1.58, 0], 0.07, 0.06, col, m), k.ball(0.03, 1.68, 0, 0.11, 0.14, 0.1, col, m), k.ball(0.1, 1.54, 0, 0.07, 0.14, 0.08, col, m);
  k.tube([0.01, 1.74, 0], [0.01, 1.94, 0], 0.105, 0.125, col, m, 14); // the tall hat
  k.tube([0, 1.4, 0.22], [0.16, 1.36, 0.42], 0.09, 0.07, col, m), k.tube([0.16, 1.36, 0.42], [0.34, 1.68, 0.42], 0.075, 0.05, col, m);
  k.tube([0, 1.4, -0.22], [0.1, 1.08, -0.36], 0.09, 0.07, col, m), k.tube([0.1, 1.08, -0.36], [0.34, 1.16, -0.2], 0.07, 0.045, col, m);
  k.tube([0.36, 0, 0.42], [0.36, 2.9, 0.42], 0.022, 0.018, col, m, 6), k.box(0.03, 0.05, 0.66, 0.36, 2.6, 0.42, col, m), k.box(0.022, 0.82, 0.6, 0.36, 1.8, 0.42, col, m), k.box(0.03, 0.22, 0.03, 0.36, 2.88, 0.42, col, m), k.box(0.03, 0.03, 0.14, 0.36, 2.98, 0.42, col, m);
}

export function dressPatras(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), W = new Kit(), G = new Kit(), glows = [], globes = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  const fence = (x, z, r, h, n = 8) => { for (let k = 0; k < n; k++) { const [a, b] = [k, k + 1].map((q) => (q / n) * Math.PI * 2); solid(city, [x + Math.cos(a) * r, z + Math.sin(a) * r, x + Math.cos(b) * r, z + Math.sin(b) * r, H(x, z) + h]); } };

  // ---- the fountains, 1875: a round basin of marble, iron bowls on a tall foot, four lions round it that spout
  for (const [x, z] of [[-26, -30.2], [28.4, 24.2]]) {
    const y = H(x, z), m = place(x, y, z, 0);
    S.lathe([[6.2, -0.3], [6.2, 0.16], [5.8, 0.16], [5.75, 0.7], [5.95, 0.72], [5.95, 0.86], [5.3, 0.86], [5.3, 0.1], [0, 0.1]], MARBLE, m, 56);
    S.lathe([[1.5, 0], [1.5, 0.8], [1.2, 0.95], [0, 0.95]], PALE, m, 8);
    M.lathe([[1.0, 0.95], [0.6, 1.2], [0.42, 1.7], [0.5, 2.1], [0.36, 2.4], [0.9, 2.62], [1.9, 2.95], [2.05, 3.06], [1.95, 3.08], [0.9, 2.82], [0, 2.78]], IRON, m, 32);
    M.lathe([[0.32, 2.75], [0.24, 3.3], [0.32, 3.7], [0.22, 3.95], [0.6, 4.12], [1.05, 4.34], [1.1, 4.42], [0.98, 4.4], [0, 4.22]], IRON, m, 28);
    M.lathe([[0.2, 4.2], [0.14, 4.7], [0.24, 4.95], [0.08, 5.25], [0, 5.5]], IRON, m, 14);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2 + 0.785, at = place(x + Math.cos(a) * 3.2, y, z - Math.sin(a) * 3.2, a);
      S.box(1.7, 1.0, 1.0, -0.1, 0, 0, PALE, at), lion(M, at.clone().multiply(new THREE.Matrix4().makeTranslation(-0.05, 1, 0)), IRON);
      W.tube([0.72, 2.08, 0], [1.25, 1.75, 0], 0.03, 0.035, 0xdfeaec, at, 6), W.tube([1.25, 1.75, 0], [1.6, 0.6, 0], 0.035, 0.06, 0xdfeaec, at, 6);
    }
    for (const [r, h] of [[5.3, 0.66], [1.92, 3.04], [1.0, 4.38]]) G.add(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2).translate(0, h, 0), 0x2c5558, m);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); W.tube([c * 2.02, 3.0, s * 2.02], [c * 2.3, 0.66, s * 2.3], 0.02, 0.05, 0xdfeaec, m, 5), k % 2 || W.tube([c * 1.08, 4.36, s * 1.08], [c * 1.3, 3.04, s * 1.3], 0.015, 0.035, 0xdfeaec, m, 5); }
    fence(x, z, 6.1, 1), lit(x, z, 6.5, 1.1);
  }
  // round both of them iron lamps with globes
  for (const [cx, cz] of [[-26, -30.2], [28.4, 24.2]]) for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.26, x = cx + Math.cos(a) * 11.5, z = cz + Math.sin(a) * 11.5, y = H(x, z), m = place(x, y, z, 0);
    M.lathe([[0.22, 0], [0.22, 0.2], [0.12, 0.42], [0.075, 0.6], [0.06, 3.3], [0.1, 3.4], [0.04, 3.55], [0, 4]], IRON, m, 12);
    for (let j = 0; j < 3; j++) { const t = j * 2.094, c = Math.cos(t) * 0.5, s = Math.sin(t) * 0.5; M.tube([0, 3.25, 0], [c, 3.42, s], 0.02, 0.02, IRON, m, 6), globes.push(new THREE.SphereGeometry(0.17, 12, 8).translate(x + c, y + 3.6, z + s)); }
    glows.push(x, y, z, 3.9, 5.2, 3.9, 2.4);
  }

  // ---- the flower clock: a dial of flowers that leans towards the street that comes up from the sea
  {
    const x = -47.4, z = -292.4, y = H(x, z), m = place(x, y + 0.75, z, 2.36).multiply(new THREE.Matrix4().makeRotationZ(-0.3)), disc = (r, h, c, d = 0.1) => S.add(new THREE.CylinderGeometry(r, r, d, 48).translate(0, h, 0), c, m);
    S.lathe([[3.5, -0.6], [3.5, 0.35], [3.2, 0.42], [0, 0.42]], MARBLE, place(x, y, z, 0), 40);
    disc(2.9, 0, 0x4d6b2f, 0.5), disc(2.86, 0.26, 0x58793a), disc(1.5, 0.32, 0x6b8d45), disc(0.5, 0.36, 0xb8433c);
    for (let k = 0; k < 260; k++) { const a = rnd(k, 1) * Math.PI * 2, r = k % 3 ? 1.62 + rnd(k, 2) * 0.24 : 2.66 + rnd(k, 2) * 0.16; S.ball(Math.cos(a) * r, 0.36, Math.sin(a) * r, 0.07, 0.07, 0.07, [0xe0b83a, 0xc7473f, 0xeae4ea, 0x8a4a8f][k % 4], m); }
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, t = m.clone().multiply(new THREE.Matrix4().makeRotationY(a)); S.box(k % 3 ? 0.34 : 0.5, 0.12, k % 3 ? 0.1 : 0.17, 2.24, 0.3, 0, PALE, t); }
    for (const [turn, l, w] of [[0.9, 1.5, 0.13], [2.75, 2.25, 0.09]]) M.box(l, 0.05, w, l / 2 - 0.25, 0.46, 0, BLACK, m.clone().multiply(new THREE.Matrix4().makeRotationY(turn)));
    fence(x, z, 3.5, 1.4), lit(x, z, 5);
  }

  // ---- Palaion Patron Germanos, 1921, on a high base in the middle of Psilalonia, his face to the gulf
  {
    const x = -29, z = 545.4, yaw = 2.36, y = H(x, z), m = place(x, y, z, yaw);
    S.box(6.4, 0.5, 6.4, 0, -0.3, 0, MARBLE, m), S.box(4.8, 0.5, 4.8, 0, 0.2, 0, PALE, m), S.box(2.6, 0.7, 2.6, 0, 0.7, 0, MARBLE, m), S.box(1.9, 2.7, 1.9, 0, 1.4, 0, PALE, m), S.box(2.3, 0.3, 2.3, 0, 4.1, 0, MARBLE, m);
    germanos(M, place(x, y + 4.4, z, yaw, 1.75), BRONZE), M.box(0.05, 1.2, 1.3, 0.97, 2, 0, BRONZE, m);
    fence(x, z, 2.6, 4, 4), lit(x, z, 6);
  }

  // ---- the little engine that stands by the line, from the days when the railway of the Peloponnese ran on steam and on a metre of width
  {
    const x = 67, z = -455, yaw = 0.8, m = place(x, H(x, z), z, yaw);
    for (const s of [-1, 1]) {
      S.box(8.4, 0.16, 0.5, 0, 0, s * 0.62, 0x8d867a, m), M.box(8.2, 0.12, 0.07, 0, 0.16, s * 0.5, 0x6b5f55, m);
      for (const u of [-1.9, -0.7, 0.5]) M.add(new THREE.CylinderGeometry(0.52, 0.52, 0.12, 24).rotateX(Math.PI / 2).translate(u, 0.8, s * 0.55), RED, m);
      M.add(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 20).rotateX(Math.PI / 2).translate(2.1, 0.61, s * 0.55), RED, m), M.box(2.7, 0.1, 0.06, -0.7, 0.72, s * 0.66, 0x9aa0a4, m), M.box(0.9, 0.44, 0.4, 1.8, 0.75, s * 0.78, BLACK, m), M.box(3, 0.95, 0.34, -0.1, 1.2, s * 0.86, BLACK, m);
      M.add(new THREE.CylinderGeometry(0.17, 0.17, 0.22, 16).rotateZ(Math.PI / 2).translate(3.2, 1.05, s * 0.6), 0x6d6f70, m);
    }
    M.box(6, 0.22, 1.5, 0, 1.1, 0, BLACK, m), M.box(0.16, 0.34, 1.9, 3.05, 0.86, 0, RED, m);
    M.add(new THREE.CylinderGeometry(0.62, 0.62, 3.7, 24).rotateZ(Math.PI / 2).translate(0.9, 1.95, 0), BLACK, m), M.add(new THREE.CylinderGeometry(0.66, 0.66, 0.5, 24).rotateZ(Math.PI / 2).translate(2.7, 1.95, 0), 0x2a2b2d, m);
    M.tube([2.6, 2.5, 0], [2.6, 3.5, 0], 0.17, 0.2, BLACK, m, 14), M.tube([2.6, 3.5, 0], [2.6, 3.62, 0], 0.27, 0.27, BLACK, m, 14), M.ball(1.2, 2.6, 0, 0.32, 0.34, 0.32, 0xb08d3e, m), M.ball(0.1, 2.58, 0, 0.26, 0.24, 0.26, BLACK, m);
    for (const s of [-1, 1]) M.box(1.7, 1.15, 0.08, -2, 1.3, s * 0.92, BLACK, m), M.box(0.1, 1.1, 0.1, -1.2, 2.4, s * 0.9, BLACK, m), M.box(0.1, 1.1, 0.1, -2.8, 2.4, s * 0.9, BLACK, m);
    M.box(0.08, 2.1, 1.84, -1.18, 1.3, 0, BLACK, m), M.box(2.1, 0.1, 2.15, -2, 3.45, 0, BLACK, m);
    fence(x, z, 3.2, 2.5, 6), lit(x, z, 5, 0.7);
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const pond = mats.lit('pond', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.06, metalness: 0.1 }), (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying vec3 vP;').replace('#include <normal_fragment_maps>', `
      vec2 o = vec2(sin(vP.x * 11. + vP.z * 4. + uTime * 3.), cos(vP.z * 13. - vP.x * 3. - uTime * 2.6)) * .08; normal = normalize((viewMatrix * vec4(o.x, 1., o.y, 0.)).xyz);`);
  });
  const spray = mats.lit('spray', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.15, transparent: true, opacity: 0.5, depthWrite: false }));
  const jets = W.mesh(spray), bulbs = new THREE.MeshBasicMaterial();
  jets.castShadow = false;
  scene.add(S.mesh(stone), M.mesh(metal), G.mesh(pond), jets);
  const lamps = new Kit();
  for (const g of globes) lamps.add(g, 0xffffff);
  scene.add(lamps.mesh(bulbs));
  return { glows, bulbs };
}
