// What stands in the open in Serres: the fountain of Eleftherias Square, Emmanouil Pappas beside it, and Venizelos and Polyzoidis by the Government House.
// Where they stand is from OpenStreetMap; which way they look, and their shapes, are our own.
import * as THREE from 'three';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { standing } from './salonica.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x45443a, WATER = 0x5f8f98, FOAM = 0xe9f3f5;

export function dressSerres(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), W = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  /** A block of stone on two steps that nobody can drive through, and a place to stand on it, k times life size, looking towards yaw (0 is east, a quarter turn north). */
  const plinth = (x, z, yaw, w, h, k) => {
    const y = H(x, z), m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z), r = w / 2 + 0.3;
    S.box(w + 1.6, 0.75, w + 1.6, 0, -0.6, 0, MARBLE, m), S.box(w + 0.8, 0.9, w + 0.8, 0, -0.6, 0, MARBLE, m), S.box(w, h, w, 0, 0, 0, MARBLE, m), S.box(w + 0.2, 0.16, w + 0.2, 0, h - 0.16, 0, PALE, m);
    for (const [a, b, c, d] of [[-r, -r, r, -r], [r, -r, r, r], [r, r, -r, r], [-r, r, -r, -r]]) solid(city, [x + a, z + b, x + c, z + d, y + h]);
    return new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y + h, z);
  };

  // ---- the fountain: a round basin with a ring of low jets and a tall one
  {
    const x = 8, z = 11, y = H(x, z), m = new THREE.Matrix4().setPosition(x, y, z), n = 16;
    S.lathe([[6.1, -0.5], [6.1, 0.42], [5.55, 0.42], [5.55, 0.05], [0, 0.05]], MARBLE, m), S.lathe([[1.5, 0], [1.3, 0.55], [0.5, 0.7], [0, 0.7]], PALE, m, 24);
    W.lathe([[5.55, 0.3], [0, 0.3]], WATER, m);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      let last = [c * 4.7, 0.3, s * 4.7];
      for (let i = 1; i <= 6; i++) { const t = i / 6, r = 4.7 - t * 2.9, p = [c * r, 0.3 + t * (1 - t) * 6.4, s * r]; W.tube(last, p, 0.03 + t * 0.02, 0.035 + t * 0.03, FOAM, m, 5), last = p; }
      const b = ((k + 1) / n) * Math.PI * 2;
      solid(city, [x + c * 6.1, z + s * 6.1, x + Math.cos(b) * 6.1, z + Math.sin(b) * 6.1, y + 0.42]);
    }
    W.tube([0, 0.7, 0], [0, 4.1, 0], 0.09, 0.05, FOAM, m, 8), W.lathe([[0.42, 0.7], [0.3, 1.9], [0.12, 3.5], [0, 4.2]], FOAM, m, 10);
    glows.push(x, y, z, 8, 3.2, 4.2, 4.6);
  }

  // ---- Emmanouil Pappas, the merchant from here who raised Macedonia in 1821: marble, a scroll in one hand and a sword at his side
  {
    const x = 65.6, z = -14.6, m = plinth(x, z, Math.PI, 1.7, 2.6, 1.7);
    standing(S, m, PALE, { arms: [[0.36, 1.25, -0.32], [0.1, 0.95, 0.34]], coat: 0.42 });
    S.tube([0.36, 1.18, -0.42], [0.36, 1.36, -0.2], 0.03, 0.03, PALE, m, 7), S.tube([0.14, 0.98, 0.36], [-0.12, 0.12, 0.42], 0.03, 0.012, PALE, m, 7), S.ball(0.02, 1.8, 0, 0.115, 0.07, 0.1, PALE, m);
    lit(x - 2, z, 5);
  }
  // ---- Venizelos, and Polyzoidis, the judge who would not sign the death of Kolokotronis
  standing(M, plinth(-150, 422, 2.2, 1.4, 2.1, 1.45), BRONZE, { arms: [[0.3, 1.1, -0.34], [0.06, 0.92, 0.32]], coat: 0.5 }), lit(-150, 422, 4.5, 0.8);
  standing(M, plinth(-306, 554, 0.7, 1.4, 2.1, 1.45), BRONZE, { arms: [[0.34, 1.2, -0.2], [0.34, 1.12, 0.2]], coat: 0.3 }), lit(-306, 554, 4.5, 0.8);

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const water = mats.lit('fountain', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false }));
  scene.add(S.mesh(stone), M.mesh(metal), W.mesh(water));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
