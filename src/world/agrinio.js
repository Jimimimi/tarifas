// What stands in the open in Agrinio: on Dimokratias Square the jets out of the ground, the mosaic of Heracles who wrestles with the river Achelous,
// the column for the three who were hanged there on Good Friday 1944 and the old lamp of 1928; the memorial of the fallen, the fountain of Syntrivani,
// and the brothers Papastratos at the gate of their park. Where they stand is from OpenStreetMap or close to it, their shapes are our own.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { STONE as MASONRY } from './grain.js';
import { U } from './materials.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x4f4634, IRON = 0x23292a, WATER = 0x35595c;
const FOUNTAIN = [10.2, 10.9, 7.2]; // the ring that people walk round it

const place = (x, y, z, yaw) => new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);

/** The mosaic, as if laid of small stones: a dark ground, a border of waves, and the two of them. */
function mosaic() {
  const c = document.createElement('canvas'), N = 512, g = c.getContext('2d');
  c.width = c.height = N;
  g.fillStyle = '#d9cfb6', g.fillRect(0, 0, N, N);
  g.fillStyle = '#6d3a2c', g.fillRect(18, 18, N - 36, N - 36), g.fillStyle = '#d9cfb6', g.fillRect(30, 30, N - 60, N - 60);
  g.strokeStyle = '#2d4a5c', g.lineWidth = 9;
  for (const turn of [0, 1, 2, 3]) {
    g.save(), g.translate(N / 2, N / 2), g.rotate((turn * Math.PI) / 2), g.beginPath();
    for (let x = -190; x < 190; x += 38) g.moveTo(x, -196), g.bezierCurveTo(x + 8, -226, x + 34, -226, x + 30, -206), g.bezierCurveTo(x + 26, -196, x + 14, -204, x + 20, -210);
    g.stroke(), g.restore();
  }
  g.fillStyle = '#26323a', g.fillRect(74, 74, N - 148, N - 148);
  const limb = (w, col, ...p) => { g.strokeStyle = col, g.lineWidth = w, g.lineCap = g.lineJoin = 'round', g.beginPath(), g.moveTo(...p[0]), p.slice(1).forEach((q) => g.lineTo(...q)), g.stroke(); };
  const head = (x, y, r, col) => { g.fillStyle = col, g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(); };
  const river = '#7fa08f', man = '#c98d62';
  g.strokeStyle = river, g.lineWidth = 34, g.beginPath(), g.moveTo(330, 250), g.bezierCurveTo(400, 330, 300, 420, 230, 380), g.bezierCurveTo(170, 345, 150, 400, 120, 372), g.stroke(); // his body ends in a snake
  limb(50, river, [318, 190], [330, 262]), limb(22, river, [312, 186], [262, 226], [226, 208]), limb(22, river, [334, 186], [384, 220], [372, 262]), head(318, 142, 24, river), limb(9, river, [300, 126], [286, 104], [298, 92]), limb(9, river, [334, 126], [350, 104], [340, 92]);
  limb(30, man, [214, 262], [176, 318], [196, 392]), limb(30, man, [222, 262], [262, 312], [252, 384]), limb(54, man, [236, 188], [216, 256]), limb(24, man, [244, 180], [296, 206], [340, 196]), limb(24, man, [226, 184], [280, 236], [326, 238]), head(250, 142, 23, man);
  g.strokeStyle = '#a3763b', g.lineWidth = 12, g.beginPath(), g.moveTo(206, 172), g.bezierCurveTo(170, 210, 172, 260, 150, 290), g.stroke(); // the lion's skin
  // the joints between the stones
  g.strokeStyle = 'rgba(20,18,14,.26)', g.lineWidth = 1;
  for (let k = 0; k < N; k += 7) g.beginPath(), g.moveTo(k, 0), g.lineTo(k, N), g.moveTo(0, k), g.lineTo(N, k), g.stroke();
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace, map.anisotropy = 8;
  return map;
}

/** Water that leaps out of the paving: jets [x, z, height] and how far round each it scatters. */
function spray(jets, each) {
  const N = jets.length * each, a = new Float32Array(N * 4), at = new Float32Array(N * 3), r = Math.max(...jets.map(([x, z, h]) => Math.hypot(x, z) + h));
  for (let i = 0; i < N; i++) { const [x, z, h] = jets[i % jets.length]; at.set([x, 0, z], i * 3), a.set([h, Math.random(), Math.random(), Math.random()], i * 4); }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(at, 3)).setAttribute('a', new THREE.BufferAttribute(a, 4));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), r);
  return new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: U.time, uDay: U.day, uNight: U.night },
    vertexShader: /* glsl */ `attribute vec4 a; uniform float uTime; varying float vA;
      void main(){
        float t = fract(a.y + uTime * .62 / sqrt(a.x * .5)), way = a.z * 6.2832, h = a.x * (.88 + .12 * a.w);
        vec3 p = position + vec3(cos(way), 0., sin(way)) * (.03 + .1 * a.x * t * t * a.w); p.y = .08 + 4. * h * t * (1. - t);
        vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v;
        gl_PointSize = clamp(projectionMatrix[1][1] * 34. * (.5 + a.w * .8 + t * .6) / -v.z, 1., 20.); vA = smoothstep(1., .75, t) * .45;
      }`,
    fragmentShader: /* glsl */ `uniform float uDay, uNight; varying float vA;
      void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.95, .98, 1.) * (.9 * uDay + .06) + vec3(.55, .8, 1.1) * .7 * uNight, vA * smoothstep(.5, .12, d)); }`,
  }));
}

export function dressAgrinio(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), glows = [], globes = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  /** Nobody drives through it. */
  const block = (x, z, yaw, l, w, h) => {
    const m = place(x, H(x, z), z, yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
    P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, H(x, z) + h]); });
    return m;
  };
  const plinth = (x, z, yaw, l, w, h, col = MARBLE) => {
    const m = block(x, z, yaw, l, w, h);
    S.box(l + 0.5, 0.7, w + 0.5, 0, -0.5, 0, col, m), S.box(l, h, w, 0, 0, 0, col, m), S.box(l + 0.14, 0.12, w + 0.14, 0, h - 0.12, 0, PALE, m);
    return m;
  };
  const wet = mats.lit('pond', new THREE.MeshStandardMaterial({ color: WATER, roughness: 0.08, metalness: 0.1 }));

  // ---- the fountain of the square: a round field level with the paving, and two rows of jets
  {
    const [x, z, r] = FOUNTAIN, y = Math.max(...[0, 1.57, 3.14, 4.71].map((a) => H(x + Math.cos(a) * r, z + Math.sin(a) * r)));
    S.lathe([[r + 0.7, -0.4], [r + 0.7, 0.05], [r, 0.05], [r, -0.4]], 0x8c8a82, place(x, y, z, 0), 64), S.lathe([[r, 0.02], [0, 0.03]], 0x5d6466, place(x, y, z, 0), 64);
    const film = new THREE.Mesh(new THREE.CircleGeometry(r - 0.3, 48).rotateX(-Math.PI / 2), wet), jets = [];
    film.position.set(x, y + 0.045, z), film.receiveShadow = true;
    for (let k = 0; k < 20; k++) jets.push([Math.cos(k * 0.3142) * 5.2, Math.sin(k * 0.3142) * 5.2, 1.5]);
    for (let k = 0; k < 8; k++) jets.push([Math.cos(k * 0.7854) * 2, Math.sin(k * 0.7854) * 2, 3]);
    jets.push([0, 0, 4.6]);
    const water = spray(jets, 70);
    water.position.set(x, y, z);
    scene.add(film, water);
    glows.push(x, y, z, 7.5, 2.2, 3.4, 5.2);
  }

  // ---- the mosaic on a low slope of marble, and beside it the column for the three
  {
    const x = -10, z = -2.5, m = plinth(x, z, 0, 4.4, 4.4, 0.45), face = new THREE.Mesh(new THREE.PlaneGeometry(4, 4).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), mats.lit('mosaic', new THREE.MeshStandardMaterial({ map: mosaic(), roughness: 0.55 })));
    face.applyMatrix4(m), face.position.y += 0.46, face.receiveShadow = true;
    scene.add(face), lit(x, z, 4, 0.7);
    const cx = -13.6, cz = 3.5, c = plinth(cx, cz, 0, 1.5, 1.5, 0.5);
    for (let k = 0; k < 3; k++) { // three stems that grow into one
      const a = k * 2.094, u = Math.cos(a) * 0.3, v = Math.sin(a) * 0.3;
      M.tube([u, 0.5, v], [u * 0.35, 2.6, v * 0.35], 0.16, 0.14, BRONZE, c), M.tube([u * 0.35, 2.6, v * 0.35], [u * 0.8, 3.9 + k * 0.2, v * 0.8], 0.14, 0.05, BRONZE, c);
    }
    M.box(0.7, 0.45, 0.04, 0, 0.9, 0.52, 0x8a744a, c), lit(cx, cz, 3, 0.6);
  }

  // ---- the lamp of 1928 on its marble foot, and the round lamps of the square
  {
    const lamp = (x, z, arms, high) => {
      const m = place(x, H(x, z), z, 0.4), y = high;
      M.lathe([[0.22, 0], [0.22, 0.25], [0.12, 0.5], [0.07, 0.8], [0.055, y], [0.09, y + 0.08], [0, y + 0.3]], IRON, m, 12);
      for (let k = 0; k < arms; k++) {
        const t = (k / arms) * 6.2832, u = Math.cos(t) * 0.6, v = Math.sin(t) * 0.6, p = new THREE.Vector3(u, y + 0.28, v).applyMatrix4(m);
        M.tube([0, y - 0.1, 0], [u, y + 0.08, v], 0.02, 0.02, IRON, m, 6), globes.push(new THREE.SphereGeometry(0.18, 14, 10).translate(p.x, p.y, p.z));
      }
      const top = new THREE.Vector3(0, y + 0.5, 0).applyMatrix4(m);
      globes.push(new THREE.SphereGeometry(0.2, 14, 10).translate(top.x, top.y, top.z)), glows.push(x, H(x, z), z, 4.4, 5.2, 3.9, 2.4);
    };
    const m = plinth(33, -9, 0.1, 1.7, 1.7, 0.5);
    S.box(1.2, 1.5, 1.2, 0, 0.5, 0, PALE, m), S.box(1.45, 0.16, 1.45, 0, 2, 0, MARBLE, m);
    for (const s of [-1, 1]) S.box(0.16, 1.3, 1.26, s * 0.54, 0.6, 0, MARBLE, m), S.box(1.26, 1.3, 0.16, 0, 0.6, s * 0.54, MARBLE, m);
    M.tube([0, 2.1, 0], [0, 2.6, 0], 0.16, 0.08, IRON, m), M.tube([0, 2.6, 0], [0, 5, 0], 0.075, 0.055, IRON, m);
    for (let k = 0; k < 4; k++) {
      const t = k * 1.5708, u = Math.cos(t) * 0.75, v = Math.sin(t) * 0.75, p = new THREE.Vector3(u, 5.1, v).applyMatrix4(m);
      M.tube([0, 4.6, 0], [u, 4.92, v], 0.025, 0.025, IRON, m, 6), globes.push(new THREE.SphereGeometry(0.2, 14, 10).translate(p.x, p.y, p.z));
    }
    glows.push(33, H(33, -9), -9, 5, 5.4, 4.1, 2.5);
    for (const [x, z] of [[-16, 14], [-14, 24], [2, 24], [24, 23], [40, 22], [47, 10], [44, -4], [44, -16], [22, -14], [4, -13], [-9, -11]]) lamp(x, z, 3, 3.3);
  }
  // benches of stone and planters round the fountain
  for (const [x, z, yaw] of [[24, 14, 1.4], [22, 1, 0.9], [36, 6, 1.5], [36, 16, 1.5], [0, -7, 0.1], [14, -8, -0.1]]) { const m = block(x, z, yaw, 2.4, 0.6, 0.5); S.box(2.4, 0.12, 0.6, 0, 0.36, 0, PALE, m); for (const s of [-1, 1]) S.box(0.25, 0.36, 0.5, s * 0.85, 0, 0, MARBLE, m); }

  // ---- the memorial of the fallen on Dimadi Square: a soldier of marble before a slab with the names
  {
    const x = 73.3, z = -166, m = plinth(x, z, -0.9, 1.8, 1.8, 1.9);
    for (const s of [-1, 1]) {
      S.tube([0.02, 1.95, s * 0.17], [0, 3.6, s * 0.15], 0.14, 0.2, PALE, m), S.ball(0.14, 1.97, s * 0.17, 0.27, 0.1, 0.12, PALE, m);
      const hand = s < 0 ? [0.42, 3.55, -0.2] : [0.3, 3.35, 0.42];
      S.tube([0, 4.7, s * 0.4], [0.02, 4, s * 0.55], 0.15, 0.12, PALE, m), S.tube([0.02, 4, s * 0.55], hand, 0.12, 0.09, PALE, m), S.ball(...hand, 0.11, 0.12, 0.1, PALE, m);
    }
    S.tube([-0.02, 2.9, 0], [0, 3.9, 0], 0.46, 0.32, PALE, m, 14), S.tube([0, 3.7, 0], [0, 4.75, 0], 0.33, 0.4, PALE, m, 14), S.ball(0, 4.74, 0, 0.26, 0.18, 0.48, PALE, m);
    S.tube([0, 4.8, 0], [0.02, 5.05, 0], 0.12, 0.11, PALE, m), S.ball(0.04, 5.24, 0, 0.21, 0.27, 0.18, PALE, m), S.ball(0.02, 5.38, 0, 0.29, 0.17, 0.27, PALE, m); // under a helmet
    S.tube([0.32, 1.9, 0.44], [0.3, 4.3, 0.42], 0.05, 0.035, PALE, m, 8);
    S.box(0.4, 3, 4.4, -2.3, 0, 0, MARBLE, m), M.box(0.04, 1.6, 3.4, -2.08, 0.9, 0, BRONZE, m), lit(x, z, 5);
  }

  // ---- Syntrivani: the fountain that gave the square its name, under the planes
  {
    const x = 2, z = 158, y = H(x, z), m = block(x, z, 0, 5.4, 5.4, 0.7);
    S.lathe([[3, -0.5], [3, 0.55], [3.15, 0.55], [3.15, 0.68], [2.7, 0.68], [2.7, 0.1], [0, 0.1]], MARBLE, m), S.lathe([[0.5, 0.1], [0.3, 0.5], [0.24, 1.2], [1, 1.5], [1.15, 1.6], [0.95, 1.6], [0, 1.45]], PALE, m);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.7, 40).rotateX(-Math.PI / 2), wet), water = spray([[0, 0, 0.9], ...[0, 1, 2, 3, 4, 5].map((k) => [Math.cos(k * 1.0472) * 2, Math.sin(k * 1.0472) * 2, 1])], 60);
    pool.position.set(x, y + 0.5, z), water.position.set(x, y + 0.7, z), scene.add(pool, water), lit(x, z, 4.5, 0.7);
  }

  // ---- the brothers Papastratos, in bronze at the gate of the park they gave
  for (const [x, z] of [[-73, -790], [-67, -790]]) {
    const m = plinth(x, z, -1.57, 0.6, 0.6, 1.6);
    M.ball(0, 1.72, 0, 0.17, 0.2, 0.28, BRONZE, m), M.tube([0, 1.8, 0], [0.01, 1.98, 0], 0.08, 0.07, BRONZE, m), M.ball(0.03, 2.11, 0, 0.125, 0.16, 0.11, BRONZE, m), M.ball(0.12, 2.06, 0, 0.05, 0.02, 0.07, BRONZE, m);
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const bulbs = new THREE.Mesh(mergeGeometries(globes), new THREE.MeshBasicMaterial());
  scene.add(S.mesh(stone), M.mesh(metal), bulbs);
  return { glows, bulbs: bulbs.material };
}
