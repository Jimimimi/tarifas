// What stands in the open in Katerini: the Statue of Liberty and the fountains of her square, the statues of the park and of Heroes Square,
// the pennants over Georgaki Olympiou. Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rnd } from '../../tools/geo.mjs';
import { STONE as MASONRY } from './grain.js';
import { U } from './materials.js';
import { solid } from './monuments.js';
import { place, standing } from './salonica.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x5a4c34, DARK = 0x45443a, STEEL = 0x9aa3aa, GRANITE = 0x9b9890;
// the basins of the squares as the map has them, x and z in turn: they wind between the trees like brooks
const BASINS = [
  [-20.3, -15.7, -21.9, -18.5, -25, -19.4, -26.8, -17.3, -23.7, -14.9, -25.1, -12.5, -28.6, -11.5, -30, -14.3, -32.7, -13.6, -32.9, -11.7, -29.3, -9.2, -22.5, -12.1, -15.6, -10, -13.5, -12.7, -18.4, -12.2, -19.5, -14.6, -17.6, -16.8, -17.1, -19.9, -13.9, -20.6, -14, -23.4, -18.7, -22.9, -19.1, -17.6],
  [1.4, 23.1, 3.6, 21.8, 7, 21.5, 7.8, 24.5, 4.4, 26.9, 5.7, 29.4, 8.1, 30.4, 7.6, 32.3, 4.8, 32.1, 1.7, 26.3, -0.7, 24, -6.2, 22.8, -11.1, 24.2, -14.9, 23.4, -19.6, 25.4, -19.9, 31.2, -23.6, 31.7, -24.5, 29.7, -23.5, 26, -21.2, 23.8, -16.6, 21.8, -9.7, 21, -9.8, 18.1, -7.5, 17.9, -7.5, 20.8, -2.6, 21.1],
  [-31.5, 21.9, -29.5, 20.2, -29.8, 16.3, -29.1, 9.4, -26.9, 5.7, -29.4, 7, -31, 6.3, -32.3, 3.3, -31.6, -0.7, -34.5, -0.6, -34, 4.1, -30.5, 10.8, -31.1, 15.6, -32.9, 20.2],
  [66.4, 195.8, 60.2, 192.7, 52.2, 186.2, 46.4, 177.7, 43.7, 171.4, 42.1, 182.9, 43.2, 188.4, 49.3, 195, 54.7, 196.5],
  [41.3, 201.6, 57.5, 203.2, 72.1, 199.9, 66.4, 211.9, 60, 222.5],
];
const JETS = [[-28.8, -13], [-23.5, -17.4], [-15.5, -21.8], [-16, -11.4], [5.3, 23.5], [-22, 28], [-8.4, 19.6], [-30.6, 18.5], [-32.8, 1.5], [46.5, 188], [55, 193.4], [55, 207], [63, 206], [60, 214]];

/** Liberty, 1973: a young woman in a long dress who walks into the wind, her hands lifted a little on both sides. She looks along +x. */
function liberty(k, m, col) {
  const dress = new THREE.LatheGeometry([[0.36, 0.02], [0.33, 0.25], [0.25, 0.6], [0.19, 0.92], [0.14, 1.08], [0.17, 1.24], [0.19, 1.36], [0.1, 1.46], [0, 1.47]].map((p) => new THREE.Vector2(...p)), 40), p = dress.attributes.position;
  for (let i = 0; i < p.count; i++) {
    // folds, and the hem that flies out behind her
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), low = Math.max(0, 1 - y / 1.05), f = 1 + 0.1 * low * Math.sin(a * 11 + y * 3);
    p.setXYZ(i, x * f - 0.42 * low * low * (x < 0 ? 1 : 0.25), y, z * f * 0.86);
  }
  dress.computeVertexNormals(), k.add(dress, col, m);
  k.tube([0.05, 0.5, 0.08], [0.36, 0.06, 0.09], 0.12, 0.05, col, m), k.ball(0.42, 0.05, 0.09, 0.12, 0.045, 0.045, col, m), k.ball(-0.12, 0.06, -0.09, 0.11, 0.05, 0.045, col, m);
  for (const s of [-1, 1]) {
    const elbow = [0.02, 1.14, s * 0.42], hand = [0.24, 1.28, s * 0.62];
    k.tube([0, 1.38, s * 0.16], elbow, 0.075, 0.06, col, m), k.tube(elbow, hand, 0.06, 0.035, col, m), k.ball(...hand, 0.06, 0.03, 0.035, col, m);
  }
  k.tube([0, 1.44, 0], [0.03, 1.56, 0], 0.05, 0.045, col, m), k.ball(0.05, 1.66, 0, 0.095, 0.12, 0.08, col, m);
  k.ball(-0.04, 1.68, 0, 0.12, 0.11, 0.1, col, m), k.tube([-0.08, 1.66, 0], [-0.4, 1.52, 0.03], 0.08, 0.02, col, m); // her hair
}
function bust(k, m, col) {
  k.tube([0, 0, 0], [0, 0.18, 0], 0.13, 0.22, col, m, 14), k.ball(0, 0.24, 0, 0.17, 0.15, 0.27, col, m), k.tube([0, 0.3, 0], [0.02, 0.48, 0], 0.075, 0.07, col, m), k.ball(0.03, 0.6, 0, 0.125, 0.16, 0.11, col, m);
}

export function dressKaterini(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), C = new Kit(), W = [], glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  /** A block of stone nobody can drive through, and the place on top of it. */
  const plinth = (x, z, yaw, l, w, h, col = MARBLE, k = 1) => {
    const y = H(x, z), m = place(x, y, z, yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
    S.box(l + 0.5, 0.8, w + 0.5, 0, -0.6, 0, col, m), S.box(l, h, w, 0, 0, 0, col, m), S.box(l + 0.1, 0.1, w + 0.1, 0, h - 0.1, 0, PALE, m);
    P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, y + h]); });
    return place(x, y + h, z, yaw, k);
  };

  // ---- Eleftherias Square: she stands a little higher than life; the traffic comes towards her
  S.lathe([[2.6, -0.5], [2.6, 0.16], [2.2, 0.16], [2.2, 0.34], [0, 0.34]], GRANITE, place(0.2, H(0.2, 0.1), 0.1, 0));
  liberty(M, plinth(0.2, 0.1, 0.35, 0.95, 0.95, 1.9, MARBLE, 1.2), BRONZE), lit(0.2, 0.1, 5);
  for (const b of BASINS) {
    const n = b.length / 2, sheet = new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: n }, (_, i) => new THREE.Vector2(b[i * 2], -b[i * 2 + 1])))).rotateX(-Math.PI / 2), p = sheet.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i)) + 0.2);
    W.push(sheet);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, [x, z, u, w] = [b[i * 2], b[i * 2 + 1], b[j * 2], b[j * 2 + 1]], l = Math.hypot(u - x, w - z);
      S.box(l + 0.24, 0.62, 0.3, 0, -0.3, 0, PALE, place((x + u) / 2, H((x + u) / 2, (z + w) / 2), (z + w) / 2, Math.atan2(z - w, u - x)));
    }
  }
  lit(-24, -14, 5, 0.6), lit(-12, 24, 5, 0.6), lit(56, 196, 6, 0.6);

  // ---- round it: Olympios on the corner, the bishop by his cathedral
  for (const [x, z, yaw, col] of [[-38.4, 42, 0.6, BRONZE], [95.3, 75.3, 2.8, BRONZE], [485.3, 251.3, 1.3, DARK], [490, 238.1, 1.3, BRONZE], [180.7, 102.2, -1.9, PALE], [-6.8, 749.8, 0, BRONZE]]) bust(col === PALE ? S : M, plinth(x, z, yaw, 0.55, 0.55, 1.6, MARBLE, 1.15), col);
  // the marble fountain of Ionias Square, round and low
  {
    const x = -407.5, z = -27, m = place(x, H(x, z), z, 0);
    S.lathe([[2.5, -0.4], [2.5, 0.5], [2.62, 0.5], [2.62, 0.62], [2.2, 0.62], [2.2, 0.2], [0, 0.2]], PALE, m), S.lathe([[0.3, 0.2], [0.22, 0.9], [0.9, 1.12], [1, 1.22], [0.85, 1.22], [0, 1.06]], PALE, m);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.2832, b = ((k + 1) / 8) * 6.2832; solid(city, [x + Math.cos(a) * 2.6, z + Math.sin(a) * 2.6, x + Math.cos(b) * 2.6, z + Math.sin(b) * 2.6, H(x, z) + 0.6]); }
    JETS.push([x, z]), lit(x, z, 4, 0.6);
  }

  // ---- Heroes Square and the park
  standing(M, plinth(517.9, 232.9, 1.2, 1.2, 1.2, 1.7, GRANITE, 1.25), DARK, { arms: [[0.05, 0.92, -0.32], [0.1, 0.95, 0.32]] }), lit(517.9, 232.9, 4.5, 0.8); // Batsaras, who flew
  standing(M, plinth(-740.2, -10.3, 1.57, 1.3, 1.3, 2, MARBLE, 1.35), DARK, { arms: [[0.35, 1.2, -0.3], [0.06, 0.92, 0.32]], coat: 0.5 }), lit(-740.2, -10.3, 5, 0.8);
  { // to the fallen of 1912 to 1922: a slab of marble up some steps, and the two guns
    const x = -664, z = -3.5, m = place(x, H(x, z), z, 1.57);
    for (let k = 0; k < 3; k++) S.box(5 - k, 0.8, 6 - k, 0, -0.6 + k * 0.18, 0, PALE, m);
    plinth(x, z, 1.57, 0.9, 2.6, 4.2), S.box(0.1, 1.6, 1.6, 0.46, 1.7, 0, GRANITE, m), lit(x, z, 5, 0.8);
    for (const s of [-1, 1]) {
      const c = place(x + s * 6, H(x + s * 6, z - 2), z - 2, 1.57);
      M.tube([-0.7, 0.75, 0], [1.6, 1.25, 0], 0.15, 0.09, DARK, c, 12), M.tube([-0.2, 0.7, 0], [-1.7, 0.08, 0], 0.09, 0.07, DARK, c, 8);
      for (const w of [-0.6, 0.6]) M.add(new THREE.TorusGeometry(0.55, 0.06, 8, 24).translate(0, 0.6, w), DARK, c), [0, 1, 2, 3].forEach((q) => M.tube([Math.cos(q * 0.785) * 0.52, 0.6 + Math.sin(q * 0.785) * 0.52, w], [-Math.cos(q * 0.785) * 0.52, 0.6 - Math.sin(q * 0.785) * 0.52, w], 0.025, 0.025, DARK, c, 6));
      M.tube([0, 0.6, -0.62], [0, 0.6, 0.62], 0.06, 0.06, DARK, c, 8), solid(city, [x + s * 6, z - 4, x + s * 6, z - 0.4, H(x + s * 6, z) + 1.3]);
    }
  }
  { // to the Resistance: three figures of bronze that lean on one another
    const m = plinth(-871.7, 29.7, 0.8, 2.4, 2.4, 1);
    for (const [u, v, k] of [[-0.4, -0.5, 1.2], [0.35, 0.1, 1.4], [-0.2, 0.6, 1.15]]) standing(M, m.clone().multiply(place(u, 0, v, v * 0.6, k)), DARK, { arms: [[0.3, 1.5, -0.3], [0.2, k > 1.3 ? 2.1 : 1.1, 0.25]], coat: 0.6 });
  }
  { // Orpheus and his lyre, of steel sheets
    const m = plinth(-855.7, 163.6, 0.4, 1.4, 1.4, 0.6, GRANITE, 1.5);
    standing(M, m, STEEL, { arms: [[0.4, 1.35, -0.2], [0.42, 1.15, 0.2]], coat: 0.4 });
    for (const s of [-1, 1]) M.tube([0.42, 1, 0], [0.46, 1.35, s * 0.24], 0.03, 0.03, STEEL, m, 6), M.tube([0.46, 1.35, s * 0.24], [0.44, 1.7, s * 0.16], 0.03, 0.02, STEEL, m, 6);
    M.tube([0.45, 1.62, -0.2], [0.45, 1.62, 0.2], 0.02, 0.02, STEEL, m, 6);
    for (let k = -2; k <= 2; k++) M.tube([0.44, 1.05, k * 0.03], [0.45, 1.62, k * 0.06], 0.005, 0.005, STEEL, m, 4);
  }
  { // to the Greeks of Pontus, east of the centre: a broken wall of marble with one who looks back
    const m = plinth(792.8, 14.2, 2.4, 2, 2, 1.1);
    standing(M, m.clone().multiply(place(0.3, 0, 0, 0, 1.3)), DARK, { arms: [[0.1, 0.95, -0.34], [0.3, 1.7, 0.3]], coat: 0.4 });
    S.box(0.5, 3.4, 2.2, -0.8, 0, -1.1, PALE, m), S.box(0.5, 2.3, 1.7, -0.8, 0, 0.9, PALE, m), lit(792.8, 14.2, 4.5, 0.7);
  }

  // ---- pennants from side to side over Georgaki Olympiou, where the cafes are
  const RUN = [[-41, 66], [-47, 104], [-59, 119], [-93, 176], [-123, 207]], HUES = [0x2f6fb5, 0xf2f2ec, 0xd8452f, 0xe9b93a, 0x4f9a5a];
  for (let i = 1, n = 0; i < RUN.length; i++) {
    const [a, b] = [RUN[i - 1], RUN[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
    for (let s = 5; s < l; s += 9, n++) {
      const x = a[0] + dx * s, z = a[1] + dz * s, y = H(x, z) + 6.2, lean = n % 2 ? 0.35 : -0.35;
      const at = (t) => [x - dz * t * 5 + dx * t * 5 * lean, y - 0.7 * (1 - t * t), z + dx * t * 5 + dz * t * 5 * lean];
      for (let k = 0; k < 18; k++) {
        const p = at(k / 9 - 1), q = at((k + 1) / 9 - 1);
        C.tube(p, q, 0.008, 0.008, 0x3a3a3a, undefined, 4);
        const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([...p, ...q, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.42, (p[2] + q[2]) / 2], 3));
        g.computeVertexNormals(), C.add(g, HUES[Math.floor(rnd(n, k, 5) * HUES.length)]);
      }
    }
  }

  // ---- water: low jets, all in one cloud of points
  const N = 90, a = new Float32Array(JETS.length * N * 4), at = new Float32Array(JETS.length * N * 3);
  JETS.forEach(([x, z], j) => { const y = H(x, z) + (j === JETS.length - 1 ? 1.1 : 0.05); for (let i = 0; i < N; i++) at.set([x, y, z], (j * N + i) * 3), a.set([rnd(j, i, 1) * 6.2832, rnd(j, i, 2), rnd(j, i, 3), 0.8 + rnd(j, 4) * 0.7], (j * N + i) * 4); });
  const spray = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(at, 3)).setAttribute('a', new THREE.BufferAttribute(a, 4)), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: U.time, uDay: U.day, uNight: U.night },
    vertexShader: /* glsl */ `attribute vec4 a; uniform float uTime; varying float vA;
      void main(){
        float t = fract(a.y + uTime * .9), r = .05 + .5 * t * a.z; vec3 p = position + vec3(cos(a.x) * r, a.w * 4. * t * (1. - t), sin(a.x) * r);
        vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v;
        gl_PointSize = clamp(projectionMatrix[1][1] * 26. * (.7 + a.z) / -v.z, 1., 14.); vA = smoothstep(1., .75, t) * .5;
      }`,
    fragmentShader: /* glsl */ `uniform float uDay, uNight; varying float vA;
      void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.95, .98, 1.) * (.9 * uDay + .06) + vec3(1., .86, .62) * .5 * uNight, vA * smoothstep(.5, .15, d)); }`,
  }));
  spray.geometry.computeBoundingSphere();

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const cloth = mats.lit('pennants', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
  const pond = mats.lit('pond', new THREE.MeshStandardMaterial({ color: 0x2c5558, roughness: 0.08, metalness: 0.1 }), (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying vec3 vP;').replace('#include <normal_fragment_maps>', `
      vec2 o = vec2(sin(vP.x * 5. + vP.z * 2. + uTime * 2.4), cos(vP.z * 6. - vP.x * 2. - uTime * 2.1)) * .05 / (1. + 9. * length(fwidth(vP.xz)));
      normal = normalize((viewMatrix * vec4(o.x, 1., o.y, 0.)).xyz);`);
  });
  const water = new THREE.Mesh(mergeGeometries(W), pond);
  water.receiveShadow = true;
  scene.add(water, S.mesh(stone), M.mesh(metal), C.mesh(cloth), spray);
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
