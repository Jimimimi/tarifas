// What stands in the open in Larissa: the horse of Thessaly below Agios Achillios, Hippocrates on his steps, Poseidon, Rigas Feraios, and the
// marble river with water in it that runs down the squares. Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x45443a, DARK = 0x5a4a36, WATER = 0x6f9aa0;
/** A place to stand: metres ahead, up and to the right of (x, z) for one who looks towards yaw (0 is east, a quarter turn north), all of it k times as big. */
const place = (x, y, z, yaw, k = 1) => new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);

/** Someone upright, life size, looking along +x. arms: where the left (z < 0) and the right hand are. cloak: how far down it falls. */
function standing(k, m, col, { arms, cloak = 0, beard = false }) {
  for (const s of [-1, 1]) {
    k.tube([0.02, 0.06, s * 0.1], [0, 0.95, s * 0.09], 0.065, 0.1, col, m), k.ball(0.09, 0.05, s * 0.1, 0.15, 0.05, 0.06, col, m);
    const hand = arms[s < 0 ? 0 : 1], elbow = [hand[0] * 0.4 - 0.05, (hand[1] + 1.4) / 2 - 0.08, s * 0.3];
    k.tube([0, 1.42, s * 0.2], elbow, 0.075, 0.06, col, m), k.tube(elbow, hand, 0.06, 0.045, col, m), k.ball(...hand, 0.055, 0.06, 0.045, col, m);
  }
  k.tube([0, 0.9, 0], [0, 1.45, 0], 0.17, 0.2, col, m, 14), k.ball(0, 1.44, 0, 0.13, 0.09, 0.25, col, m);
  if (cloak) k.tube([-0.01, cloak, 0], [0, 1.05, 0], 0.27, 0.19, col, m, 14), k.tube([0.02, 1.02, 0.14], [0, 1.46, -0.17], 0.12, 0.08, col, m); // and over one shoulder
  k.tube([0, 1.45, 0], [0.01, 1.58, 0], 0.06, 0.055, col, m), k.ball(0.02, 1.68, 0, 0.105, 0.135, 0.09, col, m);
  if (beard) k.ball(0.09, 1.59, 0, 0.06, 0.1, 0.065, col, m);
}
/** A horse at a trot, looking along +x: they were bred here before Alexander bought his. */
function horse(k, m, col) {
  for (const [x, z, knee, hoof] of [[0.62, -0.17, [0.98, 0.72], [0.86, 0.32]], [0.6, 0.17, [0.58, 0.58], [0.5, 0.04]], [-0.62, -0.17, [-0.72, 0.62], [-0.98, 0.06]], [-0.6, 0.17, [-0.44, 0.6], [-0.56, 0.04]]])
    k.tube([x, 1.15, z], [knee[0], knee[1], z], 0.14, 0.065, col, m), k.tube([knee[0], knee[1], z], [hoof[0], hoof[1], z], 0.06, 0.045, col, m), k.ball(hoof[0] + 0.03, hoof[1], z, 0.09, 0.06, 0.07, col, m);
  k.ball(0, 1.3, 0, 0.84, 0.33, 0.3, col, m), k.ball(-0.56, 1.34, 0, 0.36, 0.35, 0.31, col, m), k.ball(0.54, 1.34, 0, 0.34, 0.37, 0.28, col, m);
  k.tube([0.66, 1.46, 0], [1.08, 2.1, 0], 0.25, 0.13, col, m), k.tube([1.04, 2.14, 0], [1.5, 1.88, 0], 0.15, 0.08, col, m), k.ball(1.08, 2.13, 0, 0.17, 0.15, 0.11, col, m);
  k.box(0.1, 0.8, 0.07, 0, 0, 0, col, m.clone().multiply(new THREE.Matrix4().makeRotationZ(-0.58).setPosition(0.55, 1.56, 0))); // the mane
  for (const s of [-1, 1]) k.tube([1.02, 2.24, s * 0.06], [1, 2.4, s * 0.07], 0.035, 0.01, col, m, 6);
  k.tube([-0.86, 1.46, 0], [-1.2, 1.5, 0], 0.07, 0.1, col, m), k.tube([-1.2, 1.5, 0], [-1.5, 0.95, 0], 0.1, 0.03, col, m);
}

export function dressLarissa(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), W = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  /** A block of stone nobody can drive through; its top, in metres. */
  const plinth = (x, z, yaw, l, w, h, col = MARBLE, y = H(x, z)) => {
    const m = place(x, y, z, yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
    S.box(l + 0.7, 0.9, w + 0.7, 0, -0.6, 0, col, m), S.box(l, h, w, 0, 0, 0, col, m), S.box(l + 0.16, 0.14, w + 0.16, 0, h - 0.14, 0, PALE, m);
    P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, y + h]); });
    return y + h;
  };

  // ---- the horse, by the road up from the bridge
  horse(M, place(-273, plinth(-273, -325, 2.2, 3.2, 1.5, 1.9), -325, 2.2, 1.5), BRONZE), lit(-273, -325, 5);
  // ---- Hippocrates, all of marble, on the steps that tools/larissa.mjs builds; he looks south, to the town
  standing(S, place(-492.2, plinth(-492.2, -876.5, -1.57, 2.2, 2.2, 1.6, MARBLE, H(-492.2, -876.5) + 1.7), -876.5, -1.57, 2.3), PALE, { arms: [[0.3, 1.16, -0.3], [0.34, 1.3, 0.34]], cloak: 0.25, beard: true }), lit(-492, -870, 9);
  // ---- Poseidon, with a trident; Rigas Feraios, who came from over the plain
  {
    const m = place(156, plinth(156, -423, -1.57, 1.3, 1.3, 1.5), -423, -1.57, 1.35);
    standing(M, m, BRONZE, { arms: [[0.4, 1.3, -0.4], [0.24, 1.5, 0.45]], cloak: 0.5, beard: true });
    M.tube([0.24, 0, 0.45], [0.24, 2.3, 0.45], 0.02, 0.018, DARK, m, 6), M.tube([0.24, 2.3, 0.3], [0.24, 2.3, 0.6], 0.018, 0.018, DARK, m, 6);
    for (const z of [0.3, 0.45, 0.6]) M.tube([0.24, 2.3, z], [0.24, 2.6, z], 0.018, 0.004, DARK, m, 6);
    lit(156, -423, 4, 0.7);
  }
  standing(M, place(-91, plinth(-91, 308, 0, 1.3, 1.3, 2), 308, 0, 1.4), BRONZE, { arms: [[0.42, 1.2, -0.3], [0.2, 1.75, 0.42]], cloak: 0.55 }), lit(-91, 308, 4, 0.7);
  // ---- three heads: Papanikolaou and Fleming before the hospital, Anne Frank by the school
  for (const [x, z, yaw] of [[533, -444, -1.57], [535, -444, -1.57], [480, -407, -1.57]]) {
    const m = place(x, plinth(x, z, yaw, 0.55, 0.55, 1.6), z, yaw, 1.3);
    M.ball(0, 0.12, 0, 0.13, 0.14, 0.24, BRONZE, m), M.tube([0, 0.15, 0], [0.02, 0.34, 0], 0.07, 0.06, BRONZE, m), M.ball(0.03, 0.43, 0, 0.11, 0.145, 0.095, BRONZE, m);
  }

  // ---- the Sculpted River: water between broken slabs of marble, over low falls, through the middle of the squares
  for (const course of [[[-44, -34], [-34, -22], [-37, -8], [-26, 4], [-28, 20], [-17, 32]], [[158, 124], [166, 132], [164, 144], [172, 154], [170, 166]]]) {
    course.forEach(([bx, bz], i) => {
      if (!i) return;
      const [ax, az] = course[i - 1], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx), y = Math.max(H(ax, az), H(bx, bz)), m = place((ax + bx) / 2, y, (az + bz) / 2, yaw), wide = 2.6 + rnd(i, bx) * 1.2;
      W.box(l + 1.2, 0.05, wide, 0, 0.24, 0, WATER, m), S.box(l + 1.4, 0.7, wide + 0.4, 0, -0.5, 0, 0xb9b2a2, m);
      for (const s of [-1, 1]) {
        for (let u = -l / 2, k = 0; u < l / 2 - 0.4; k++) { const w = 1 + rnd(k, i + s, 3) * 1.6, h = 0.34 + rnd(k, i, s + 5) * 0.5, d = 0.7 + rnd(i, k, 9) * 0.9; S.box(w - 0.06, h + 0.4, d, u + w / 2, -0.4, s * (wide / 2 + d / 2), rnd(k, s, i) > 0.5 ? MARBLE : 0xd3ccbc, m), (u += w); }
        const p = [-l / 2, l / 2].map((u) => new THREE.Vector3(u, 0, s * (wide / 2 + 0.8)).applyMatrix4(m));
        solid(city, [p[0].x, p[0].z, p[1].x, p[1].z, y + 0.8]);
      }
      // where it bends the stones stand up, and the water comes over them
      for (let k = 0; k < 3; k++) S.box(0.7, 0.9 + k * 0.45 + rnd(i, k) * 0.5, 0.8, -l / 2 - 0.3 + k * 0.35, 0, -wide / 2 + 0.4 + k * 0.7, k % 2 ? 0xd3ccbc : PALE, m);
      W.box(0.08, 0.75, wide * 0.36, -l / 2 + 0.75, 0.2, 0.75, 0xc4dbdc, m);
      if (i % 2) lit(ax, az, 6, 0.6);
    });
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const wet = mats.lit('pool', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.05 }));
  scene.add(S.mesh(stone), M.mesh(metal), W.mesh(wet));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
