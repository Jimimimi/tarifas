// What stands in the open in the middle of Trikala: the iron bridge of 1886 over the Lithaios, Asklepios in the river beside the next one,
// the fountains of the two squares, General Sarafis and Venizelos, and the umbrellas that hang over Apollonos. Where they stand is from
// OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { STONE as MASONRY } from './grain.js';
import { U } from './materials.js';
import { solid } from './monuments.js';
import { place, standing } from './salonica.js';
import { Kit } from './syntagma.js';

const IRON = 0x36483f, RIVET = 0x44584d, MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x45443a, ROCK = 0x8d8672, LAMP = 0x23292a;
const BRIDGE = { from: [-11.2, 20.6], to: [1.9, -12.8], half: 3.62 };
/** Round what the railings of the river leave a gap, see river.js: here they are of the bridge itself. */
export const OWN = [[(BRIDGE.from[0] + BRIDGE.to[0]) / 2, (BRIDGE.from[1] + BRIDGE.to[1]) / 2, 12.5]];

/** Drops that rise from a ring and fall back into the middle: [x, y, z, radius of the ring, height], or straight up where the radius is 0. */
function jets(list) {
  const N = 260, a = [], at = [];
  for (const [x, y, z, r, h] of list) for (let i = 0; i < N; i++) {
    const way = r ? (Math.floor(rnd(i, 1) * 12) / 12) * Math.PI * 2 : rnd(i, 1) * Math.PI * 2;
    at.push(x, y, z), a.push(r, way, rnd(i, x, 2), h * (0.9 + 0.2 * rnd(i, 3)));
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(at, 3)).setAttribute('a', new THREE.Float32BufferAttribute(a, 4));
  g.computeBoundingSphere(), (g.boundingSphere.radius += 8);
  return new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: U.time, uDay: U.day, uNight: U.night },
    vertexShader: /* glsl */ `attribute vec4 a; uniform float uTime; varying float vA;
      void main(){
        float t = fract(a.z + uTime * .62), r = a.x > .01 ? a.x * (1. - .62 * t) : .5 * t; vec3 p = position + vec3(cos(a.y) * r, a.w * 4. * t * (1. - t), sin(a.y) * r);
        vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v;
        gl_PointSize = clamp(projectionMatrix[1][1] * 30. * (.7 + a.z) / -v.z, 1., 16.); vA = smoothstep(1., .8, t) * .5;
      }`,
    fragmentShader: /* glsl */ `uniform float uDay, uNight; varying float vA;
      void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.95, .98, 1.) * (.9 * uDay + .06) + vec3(.7, .85, 1.) * .5 * uNight, vA * smoothstep(.5, .15, d)); }`,
  }));
}

/** level(x, z): the height of the river there. */
export function dressTrikala(scene, city, mats, level) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), C = new Kit(), glows = [], globes = [], spouts = [];
  const lit = (x, z, r, k = 1, y = H(x, z)) => glows.push(x, y, z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  /** A block of stone nobody can drive through; its top, in metres above the sea. */
  const plinth = (x, z, yaw, l, w, h) => {
    const m = place(x, H(x, z), z, yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
    S.box(l + 0.7, 0.9, w + 0.7, 0, -0.6, 0, MARBLE, m), S.box(l, h, w, 0, 0, 0, MARBLE, m), S.box(l + 0.16, 0.14, w + 0.16, 0, h - 0.14, 0, PALE, m);
    P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, H(x, z) + h]); });
    return H(x, z) + h;
  };

  // ---- the iron bridge: two lattice girders one leans on, five ribs in a flat arch underneath, lamps along both sides
  {
    const { from: [ax, az], to: [bx, bz], half } = BRIDGE, L = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(-(bz - az), bx - ax), m = place(ax, 0, az, yaw);
    const ya = H(ax, az), yb = H(bx, bz), low = Math.min(H(...along(0.2)), H(...along(0.8)));
    function along(t) { return [ax + (bx - ax) * t, az + (bz - az) * t]; }
    const y = (u) => { const [x, z] = along(Math.min(1, Math.max(0, u / L))); return Math.max(H(x, z), ya + ((yb - ya) * u) / L); };
    const high = 1.25, n = Math.round(L / 1.55);
    for (const s of [-1, 1]) {
      const w = s * half;
      for (let k = 0; k < n; k++) {
        const u0 = (L * k) / n, u1 = (L * (k + 1)) / n, y0 = y(u0), y1 = y(u1);
        for (const [h, r] of [[high, 0.07], [0.12, 0.06], [-0.55, 0.08]]) M.tube([u0, y0 + h, w], [u1, y1 + h, w], r, r, IRON, m, 6);
        M.tube([u0, y0 + 0.12, w], [u1, y1 + high, w], 0.03, 0.03, IRON, m, 5), M.tube([u0, y0 + high, w], [u1, y1 + 0.12, w], 0.03, 0.03, IRON, m, 5);
        M.ball((u0 + u1) / 2, (y0 + y1) / 2 + 0.685, w, 0.09, 0.09, 0.045, RIVET, m);
        M.box(0.1, high + 0.7, 0.13, u0, y0 - 0.58, w, IRON, m);
      }
      M.box(0.1, high + 0.7, 0.13, L, y(L) - 0.58, w, IRON, m);
      // lamps on the girder
      for (const t of [0.04, 0.35, 0.65, 0.96]) {
        const u = L * t, h = y(u);
        M.tube([u, h - 0.1, w], [u, h + 3.3, w], 0.07, 0.045, LAMP, m, 8), M.tube([u, h + 1.2, w], [u, h + 1.45, w], 0.11, 0.07, LAMP, m, 8);
        for (const d of [-1, 1]) M.tube([u, h + 2.9, w], [u + d * 0.42, h + 3.05, w], 0.03, 0.03, LAMP, m, 6), globes.push(new THREE.Vector3(u + d * 0.42, h + 3.24, w).applyMatrix4(m));
      }
      const [a, b] = [0, L].map((u) => new THREE.Vector3(u, 0, w).applyMatrix4(m));
      solid(city, [a.x, a.z, b.x, b.z, Math.max(ya, yb) + high]);
    }
    for (const w of [-0.95, -0.48, 0, 0.48, 0.95].map((v) => v * half)) {
      const rib = (t) => [L * (0.1 + 0.8 * t), low - 2.5 + 1.72 * (1 - (2 * t - 1) ** 2), w];
      for (let k = 0; k < 12; k++) {
        const a = rib(k / 12), b = rib((k + 1) / 12);
        M.tube(a, b, 0.09, 0.09, IRON, m, 6);
        if (Math.abs(w) > 3) M.tube(a, [a[0], y(a[0]) - 0.5, w], 0.045, 0.045, IRON, m, 5);
      }
    }
    for (const t of [0.075, 0.925]) S.box(1.7, 2.9, half * 2 + 0.3, L * t, low - 3.5, 0, 0xbfb397, m); // what it stands on
    for (const t of [0.1, 0.5, 0.9]) lit(...along(t), 5, 0.8);
  }

  // ---- Asklepios with his staff, on the rocks in the middle of the river, and the water that falls beside him
  {
    const x = -75.8, z = 10.6, y = level(x, z) - 0.2, m = place(x, y, z, 0.35);
    for (let k = 0; k < 26; k++) {
      const a = rnd(k, 21) * 6.283, r = 0.6 + rnd(k, 22) * 2.3, h = 2.4 * (1 - r / 3.4) + 0.3;
      S.ball(Math.cos(a) * r, h * 0.3, Math.sin(a) * r * 0.8, 0.5 + rnd(k, 23) * 0.6, h, 0.5 + rnd(k, 24) * 0.5, k % 3 ? ROCK : 0x7a7462, m);
    }
    S.box(1.5, 4.6, 1.5, 0, 0, 0, 0xb3ab98, m), S.box(1.75, 0.2, 1.75, 0, 4.6, 0, PALE, m); // he looks over the railings of the bank
    const him = place(x, y + 4.8, z, 0.35, 1.75);
    standing(M, him, BRONZE, { arms: [[0.24, 1.0, -0.4], [0.18, 0.95, 0.3]], coat: 0.12 });
    M.ball(0.09, 1.58, 0, 0.06, 0.12, 0.07, BRONZE, him); // his beard
    M.tube([0.26, 0, -0.42], [0.24, 1.25, -0.4], 0.028, 0.028, BRONZE, him, 7);
    for (let k = 0; k < 22; k++) { const p = (q) => [0.25 + Math.cos(q * 0.95) * 0.06, 0.1 + q * 0.05, -0.41 + Math.sin(q * 0.95) * 0.06]; M.tube(p(k), p(k + 1), 0.018, 0.018, BRONZE, him, 5); } // the snake
    spouts.push([x + 2.5, y + 0.2, z - 1.4, 0, 1.6], [x - 1.8, y + 0.2, z + 2, 0, 1.3], [x + 1.2, y + 0.2, z + 2.2, 0, 1.1]);
    lit(x, z, 6, 0.9, y);
  }

  // ---- the fountains: like a flower on the square of Rigas Feraios, and a round pond on the one of the Heroes
  const pond = mats.lit('pond', new THREE.MeshStandardMaterial({ color: 0x2c5558, roughness: 0.08, metalness: 0.1 }), (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying vec3 vP;').replace('#include <normal_fragment_maps>', `
      vec2 o = vec2(sin(vP.x * 5. + vP.z * 3. + uTime * 3.), cos(vP.z * 6. - vP.x * 2. - uTime * 2.6)) * .06; normal = normalize((viewMatrix * vec4(o.x, 1., o.y, 0.)).xyz);`);
  });
  const fountain = (x, z, R, petals, high) => {
    const y = H(x, z), edge = (a, d = 0) => (petals ? R * (0.72 + 0.28 * Math.abs(Math.cos((a * petals) / 2)) ** 0.7) : R) + d, N = petals ? petals * 10 : 48, turn = (k) => (k / N) * Math.PI * 2;
    const shape = new THREE.Shape(Array.from({ length: N }, (_, k) => new THREE.Vector2(Math.cos(turn(k)) * edge(turn(k)), Math.sin(turn(k)) * edge(turn(k)))));
    shape.holes.push(new THREE.Path(Array.from({ length: N }, (_, k) => new THREE.Vector2(Math.cos(turn(k)) * edge(turn(k), -0.45), Math.sin(turn(k)) * edge(turn(k), -0.45)))));
    S.add(new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(x, y - 0.5, z), PALE);
    const face = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(shape.holes[0].getPoints())).rotateX(-Math.PI / 2).translate(x, y + 0.34, z), pond);
    face.receiveShadow = true, scene.add(face);
    S.lathe([[R * 0.2, 0], [R * 0.13, 0.5], [R * 0.09, 0.95], [R * 0.3, 1.2], [R * 0.33, 1.32], [R * 0.28, 1.32], [0, 1.16]], MARBLE, place(x, y, z, 0));
    spouts.push([x, y + 1.25, z, 0, high], [x, y + 0.35, z, R * 0.7, high * 0.55]);
    for (let k = 0; k < 12; k++) { const p = (i) => { const a = (i / 12) * Math.PI * 2; return [x + Math.cos(a) * R, z + Math.sin(a) * R]; }; solid(city, [...p(k), ...p(k + 1), y + 0.5]); }
    lit(x, z, R + 1, 0.8);
  };
  fountain(8, 61, 5.4, 8, 2.6);
  fountain(8, -70, 6.2, 0, 3.4);

  // ---- General Sarafis on the big square, Venizelos before the law courts
  standing(M, place(19, plinth(19, -53, 1.57, 1.3, 1.3, 2.1), -53, -1.35, 1.35), BRONZE, { arms: [[0.05, 0.92, -0.32], [0.24, 1.08, 0.34]], coat: 0.5 }), lit(19, -53, 4, 0.7);
  standing(M, place(364, plinth(364, -8, 0, 1.5, 1.5, 2.4), -8, -1.3, 1.6), BRONZE, { arms: [[0.4, 1.2, -0.34], [0.06, 0.92, 0.32]], coat: 0.5 }), lit(364, -8, 4.5, 0.7);

  // ---- the umbrellas of Apollonos, in all colours, on wires from house to house
  {
    const A = [-12, 85], B = [14, 133], L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], COLOURS = [0xd8322c, 0xf2b61c, 0x2c86c9, 0x3fa04a, 0xe86aa0, 0xf07a22, 0x7a4fb0];
    for (let k = 0; k * 2.1 < L; k++) {
      const u = k * 2.1, x = A[0] + d[0] * u, z = A[1] + d[1] * u, y = H(x, z) + 5.6;
      M.tube([x - d[1] * -4.4, y + 0.75, z + d[0] * -4.4], [x - d[1] * 4.4, y + 0.75, z + d[0] * 4.4], 0.012, 0.012, 0x55554f, undefined, 4);
      for (let j = -1; j <= 1; j++) {
        const o = j * 1.9 + (k % 2 ? 0.5 : -0.5), at = new THREE.Matrix4().makeRotationZ((rnd(k, j, 31) - 0.5) * 0.3).setPosition(x - d[1] * o, y + 0.3 * rnd(k, j, 32), z + d[0] * o);
        C.add(new THREE.ConeGeometry(0.62, 0.3, 8, 1, true).translate(0, 0.45, 0), COLOURS[Math.floor(rnd(k, j, 33) * 7)], at), M.tube([0, -0.25, 0], [0, 0.66, 0], 0.012, 0.012, 0x3a3a38, at, 4);
      }
    }
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide }));
  const cloth = mats.lit('umbrellas', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }));
  const bulbs = new THREE.MeshBasicMaterial({ color: 0xffffff }), lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 12, 8), bulbs, globes.length);
  globes.forEach((p, i) => lamps.setMatrixAt(i, new THREE.Matrix4().setPosition(p)));
  lamps.computeBoundingSphere?.();
  scene.add(S.mesh(stone), M.mesh(metal), C.mesh(cloth), lamps, jets(spouts));
  return { glows, bulbs };
}
