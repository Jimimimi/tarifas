// What stands in the open in Kalamata and everybody knows: the locomotives, the water tower and the footbridge of the Railway Park, the old
// fighter outside the Military Museum, the two heroes of 1821 on the square. Where the park's platforms, bridge and paths are is from OpenStreetMap;
// which engine stands on which track, and where on the square the busts are, is a guess. The shapes are our own.
import * as THREE from 'three';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x45443a, BLACK = 0x1d1e20, RED = 0x9c2a22, STEEL = 0x7e858a, IRON = 0x3b3f42, BRASS = 0xc79a4e, RUBBLE = 0xc4b08e, TILE = 0xa8583a, PAVING = 0xa65a48;

/** A place to stand: metres ahead, up and to the right of (x, z) for one who looks towards yaw (0 is east, a quarter turn north). */
const place = (x, y, z, yaw, k = 1) => new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);
const NORTH = Math.PI / 2;

/** Wheels on both sides at the places given along the engine. */
const wheels = (k, m, at, r, col) => { for (const x of at) for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(r, r, 0.12, 18).rotateX(Math.PI / 2).translate(x, r + 0.12, s * 0.52), col, m), k.add(new THREE.CylinderGeometry(r * 0.25, r * 0.25, 0.18, 8).rotateX(Math.PI / 2).translate(x, r + 0.12, s * 0.54), STEEL, m); };
/** A steam engine for the metre gauge, chimney towards +x, 8.5 m long; drivers: how many big wheels. With `tender`, coal and water behind. */
function steam(k, m, { drivers = 3, body = BLACK, tender = false }) {
  k.box(8, 0.22, 1.9, 0, 0.98, 0, RED, m), k.box(0.16, 0.5, 2.1, 4.05, 0.72, 0, RED, m), k.box(0.16, 0.5, 2.1, -4.05, 0.72, 0, RED, m);
  k.tube([-1.1, 2.05, 0], [3.7, 2.05, 0], 0.68, 0.68, body, m, 22), k.tube([2.75, 2.05, 0], [3.8, 2.05, 0], 0.74, 0.74, body, m, 22), k.ball(3.8, 2.05, 0, 0.1, 0.56, 0.56, IRON, m);
  for (const x of [-0.4, 0.8, 2]) k.tube([x, 2.05, 0], [x + 0.06, 2.05, 0], 0.7, 0.7, BRASS, m, 22);
  k.tube([3.25, 2.7, 0], [3.25, 3.65, 0], 0.2, 0.25, body, m, 14), k.tube([3.25, 3.62, 0], [3.25, 3.72, 0], 0.31, 0.31, body, m, 14);
  k.tube([1.9, 2.6, 0], [1.9, 3.05, 0], 0.32, 0.3, body, m, 14), k.ball(1.9, 3.05, 0, 0.3, 0.2, 0.3, body, m), k.tube([0.5, 2.6, 0], [0.5, 3, 0], 0.28, 0.27, BRASS, m, 14), k.ball(0.5, 3, 0, 0.27, 0.2, 0.27, BRASS, m);
  if (!tender) for (const s of [-1, 1]) k.box(3.6, 1, 0.42, 0.7, 1.2, s * 0.92, body, m); // water in tanks along the boiler
  // the cab, open at the back
  for (const s of [-1, 1]) k.box(1.9, 1.05, 0.06, -2.1, 1.2, s * 1.02, body, m), k.box(0.12, 0.95, 0.06, -1.2, 2.25, s * 1.02, body, m), k.box(0.12, 0.95, 0.06, -3, 2.25, s * 1.02, body, m);
  k.box(0.06, 2, 2.05, -1.15, 1.2, 0, body, m), k.box(2.4, 0.1, 2.35, -2.1, 3.2, 0, body, m), k.box(1, 1.3, 2, -3.5, 1.2, 0, body, m);
  const at = Array.from({ length: drivers }, (_, i) => -1.3 + i * (3 / Math.max(1, drivers - 1)));
  wheels(k, m, at, 0.46, RED), wheels(k, m, [2.95], 0.28, RED), wheels(k, m, [-3.2], 0.28, RED);
  for (const s of [-1, 1]) k.box(at.at(-1) - at[0] + 0.3, 0.09, 0.06, (at[0] + at.at(-1)) / 2, 0.45, s * 0.64, STEEL, m), k.box(0.9, 0.45, 0.4, 2.95, 0.7, s * 0.85, body, m), k.ball(4.1, 2.95, s * 0.5, 0.12, 0.14, 0.14, BRASS, m), k.tube([4.15, 0.85, s * 0.7], [4.45, 0.85, s * 0.7], 0.1, 0.17, IRON, m, 10);
  if (tender) k.box(3.8, 0.2, 1.9, -6.3, 0.95, 0, RED, m), k.box(3.7, 1.25, 1.95, -6.3, 1.15, 0, body, m), k.box(2.6, 0.3, 1.5, -6.1, 2.3, 0, 0x111111, m), wheels(k, m, [-7.5, -6.3, -5.1], 0.34, RED);
}
/** The diesel: a long hood, a cab at one end, blue and cream. */
function diesel(k, m) {
  k.box(8.6, 0.3, 2, 0, 0.9, 0, IRON, m), k.box(5.9, 1.35, 1.5, 1.2, 1.2, 0, 0x2f5a8c, m), k.box(5.92, 0.2, 1.52, 1.2, 1.75, 0, 0xe8dcb8, m), k.box(2, 2.2, 2.1, -2.8, 1.2, 0, 0x2f5a8c, m), k.box(2.04, 0.75, 1.7, -2.8, 2.35, 0, 0x1c262c, m), k.box(1.6, 0.75, 2.14, -2.8, 2.35, 0, 0x1c262c, m), k.box(2.2, 0.1, 2.3, -2.8, 3.4, 0, 0xe8dcb8, m);
  for (let i = 0; i < 7; i++) k.box(0.4, 0.7, 1.56, -0.9 + i * 0.75, 1.95 - 0.55, 0, 0x26496f, m);
  k.tube([2, 2.5, 0], [2, 2.85, 0], 0.12, 0.12, IRON, m), wheels(k, m, [-2.6, -1.4, 1.6, 2.8], 0.4, IRON);
}
/** A carriage of wood with a platform at each end, 9 m; open: a goods wagon instead. */
function wagon(k, m, col, goods = false) {
  k.box(8.6, 0.25, 2, 0, 0.85, 0, IRON, m), wheels(k, m, [-2.9, -2, 2, 2.9], 0.36, IRON);
  if (goods) { k.box(6.4, 1.9, 2.1, 0, 1.1, 0, col, m), k.box(1.7, 1.75, 2.18, 0, 1.15, 0, 0x5a3a2a, m), k.add(new THREE.CylinderGeometry(1.6, 1.6, 6.7, 16, 1, false, -0.75, 1.5).rotateZ(Math.PI / 2).rotateX(0).translate(0, 1.55, 0), IRON, m); return; }
  k.box(7.2, 2, 2.1, 0, 1.1, 0, col, m), k.box(7.24, 0.12, 2.16, 0, 1.95, 0, 0xe8dcb8, m);
  for (let i = 0; i < 7; i++) k.box(0.68, 0.72, 2.14, -3.06 + i * 1.02, 2.12, 0, 0x1c262c, m);
  k.box(8.7, 0.12, 2.4, 0, 3.12, 0, 0xd8d2c2, m), k.box(8.4, 0.16, 1.4, 0, 3.24, 0, 0xc8c2b2, m);
  for (const e of [-1, 1]) for (const s of [-1, 1]) k.tube([e * 4.2, 1.1, s * 0.95], [e * 4.2, 3.12, s * 0.95], 0.035, 0.035, IRON, m, 6), k.box(0.05, 0.9, 0.5, e * 4.2, 1.1, s * 0.7, IRON, m);
}
/** Head and shoulders, looking along +x, half as big again as life. */
function bust(k, m, helmet) {
  k.ball(0, 0.3, 0, 0.2, 0.3, 0.4, BRONZE, m), k.tube([0, 0.5, 0], [0.03, 0.75, 0], 0.13, 0.11, BRONZE, m), k.ball(0.05, 0.93, 0, 0.17, 0.22, 0.155, BRONZE, m), k.ball(0.17, 0.82, 0, 0.09, 0.13, 0.1, BRONZE, m);
  if (helmet) k.ball(0.03, 1.05, 0, 0.21, 0.17, 0.19, BRONZE, m), k.box(0.42, 0.22, 0.05, -0.02, 1.13, 0, BRONZE, m), k.box(0.12, 0.05, 0.3, 0.22, 1, 0, BRONZE, m); // the helmet with a crest that Papaflessas rode out in
}

export function dressKalamata(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  const block = (x0, z0, x1, z1, y) => { for (const w of [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]]) solid(city, [...w, y]); };

  // ---- the Railway Park: the end of the line from Athens, kept as it was. The tracks lie between the platforms, from north to south
  const RAILS = [-76, -84.6, -97.5], T = (z0, z1, x) => { for (const s of [-0.5, 0.5]) for (let z = z0; z < z1; z += 10) { const e = Math.min(z + 10, z1), a = H(x, z), b = H(x, e); M.tube([x + s, a + 0.07, z], [x + s, b + 0.07, e], 0.05, 0.05, STEEL, undefined, 4); } for (let z = z0; z < z1; z += 1.2) S.box(1.9, 0.12, 0.24, x, H(x, z) - 0.07, z, 0x5b4a3a); };
  for (const x of RAILS) T(1012, 1118, x);
  for (const [x, z0, z1] of [[-71.8, 1012, 1062], [-80.2, 1031, 1116], [-88.8, 1031, 1069], [-105.5, 1049, 1085]]) for (let z = z0; z < z1; z += 6) S.box(3, 0.34, Math.min(6, z1 - z), x, H(x, z + 3) - 0.1, z + Math.min(6, z1 - z) / 2, PAVING);
  const stand = (x, z, turn = 1) => { block(x - 1.3, z - 4.6, x + 1.3, z + 4.6, H(x, z) + 3); return place(x, H(x, z) + 0.05, z, turn * NORTH); };
  steam(M, stand(-76, 1050), { drivers: 3 }), wagon(M, stand(-76, 1038.5), 0x6e3426), wagon(M, stand(-76, 1021), 0x4f6b4a);
  steam(M, stand(-76, 1096, -1), { drivers: 4 }), steam(M, stand(-84.6, 1044), { drivers: 3, tender: true }), steam(M, stand(-84.6, 1106), { drivers: 3, body: 0x24382c });
  steam(M, stand(-84.6, 1022, -1), { drivers: 2 }), diesel(M, stand(-97.5, 1056)), wagon(M, stand(-97.5, 1044), 0x7a4a34, true), wagon(M, stand(-97.5, 1032), 0x6a5a48, true), steam(M, stand(-97.5, 1094), { drivers: 3 }), wagon(M, stand(-84.6, 1088), 0x35566e);
  for (const [x, z] of [[-80, 1040], [-88, 1056], [-80, 1096], [-94, 1100]]) lit(x, z, 6, 0.8);
  // the footbridge, 28 m of riveted iron over the tracks and the street beside them
  {
    const a = [-120.6, 1071.6], b = [-94.4, 1073.2], up = 5.4, y = Math.max(H(...a), H(...b)) + up, d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = place((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0])), L = d / 2, GREEN = 0x4a5a50;
    M.box(d, 0.16, 1.9, 0, -0.16, 0, 0x6b5a48, m);
    for (const s of [-1, 1]) {
      M.box(d, 0.14, 0.1, 0, 1.25, s, GREEN, m), M.box(d, 0.22, 0.1, 0, -0.3, s, GREEN, m);
      for (let i = 0, n = 16; i < n; i++) { const u = -L + (i * d) / n, v = u + d / n; M.tube([u, -0.1, s], [u, 1.3, s], 0.035, 0.035, GREEN, m, 5), M.tube([u, i % 2 ? 1.3 : -0.1, s], [v, i % 2 ? -0.1 : 1.3, s], 0.03, 0.03, GREEN, m, 5); }
      for (const u of [-L + 0.6, L - 0.6]) M.tube([u, -up - 0.6, s], [u, 0, s], 0.13, 0.11, GREEN, m, 10);
    }
    // stairs along the street and on the platform
    for (const [x, z, to] of [[-120.4, 1070.4, -1], [-94.8, 1074.4, 1]]) {
      const g = H(x, z + to * 7.5), n = 24;
      for (let i = 0; i < n; i++) S.box(1.5, 0.07, 0.36, x, y - ((i + 1) / n) * (y - g), z + to * (i + 0.5) * 0.31, 0x6b5a48);
      for (const s of [-0.8, 0.8]) M.tube([x + s, y - 0.1, z], [x + s, g, z + to * 7.5], 0.07, 0.07, GREEN, undefined, 6), M.tube([x + s, y + 1, z], [x + s, g + 1, z + to * 7.5], 0.035, 0.035, GREEN, undefined, 6);
      block(x - 0.9, Math.min(z, z + to * 7.5), x + 0.9, Math.max(z, z + to * 7.5), y);
    }
  }
  // the water tower: a round one of stone with its tank under a tiled cone, and the crane that filled the engines
  {
    const x = -66, z = 1094, m = place(x, H(x, z), z, 0);
    S.tube([0, -0.6, 0], [0, 5.4, 0], 2.3, 2.05, RUBBLE, m, 20), S.tube([0, 5.3, 0], [0, 5.7, 0], 2.45, 2.45, PALE, m, 20), M.tube([0, 5.7, 0], [0, 7.9, 0], 2.15, 2.15, IRON, m, 24), S.tube([0, 7.9, 0], [0, 9, 0], 2.6, 0.05, TILE, m, 20);
    for (const h of [5.9, 6.8, 7.7]) M.tube([0, h, 0], [0, h + 0.08, 0], 2.2, 2.2, STEEL, m, 24);
    S.box(0.2, 2.1, 1, 2.2, 0, 0, 0x4a3a2c, m), block(x - 2.2, z - 2.2, x + 2.2, z + 2.2, H(x, z) + 8);
    const c = place(-73.2, H(-73.2, 1088), 1088, Math.PI);
    M.tube([0, 0, 0], [0, 3.4, 0], 0.17, 0.13, IRON, c), M.tube([0, 3.4, 0], [2.1, 3.5, 0], 0.11, 0.09, IRON, c), M.tube([2.1, 3.5, 0], [2.1, 2.9, 0], 0.1, 0.12, IRON, c), solid(city, [-73.4, 1087.8, -73, 1088.2, H(-73, 1088) + 3]);
    lit(x, z, 5, 0.8);
  }

  // ---- the F-5 that flew with the Greek Air Force, in the yard of the Military Museum
  {
    const x = 415.8, z = -526.4, y = H(x, z), m = place(x, y + 1.5, z, 0.3).multiply(new THREE.Matrix4().makeRotationZ(0.04)), G = 0x8f989d, D = 0x6f787d;
    M.tube([-4.6, 0.6, 0], [3.4, 0.6, 0], 0.62, 0.52, G, m, 16), M.tube([3.4, 0.6, 0], [7.4, 0.5, 0], 0.52, 0.03, G, m, 16), M.tube([-6.6, 0.62, 0.3], [-4.4, 0.62, 0.3], 0.26, 0.42, D, m, 12), M.tube([-6.6, 0.62, -0.3], [-4.4, 0.62, -0.3], 0.26, 0.42, D, m, 12);
    M.ball(2.6, 1.1, 0, 1.3, 0.42, 0.36, 0x22303a, m), M.box(4, 0.9, 1.7, -1.2, 0.2, 0, G, m);
    const wing = (pts, thick, turn) => { const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }); return turn(g); };
    for (const s of [-1, 1]) M.add(wing([[1, 0], [-2.6, 0], [-2.4, 3.9], [-1.1, 3.9]], 0.09, (g) => g.rotateX(s * Math.PI / 2).translate(0, 0.35, 0)), G, m), M.add(wing([[-4.6, 0], [-6.4, 0], [-6.6, 2], [-5.8, 2]], 0.07, (g) => g.rotateX(s * Math.PI / 2).translate(0, 0.45, 0)), G, m), M.tube([-2.9, 0.33, s * 3.95], [0.6, 0.33, s * 3.95], 0.12, 0.05, PALE, m, 8);
    M.add(wing([[-3.2, 0], [-6.2, 0], [-6.4, 2.6], [-5.4, 2.6]], 0.1, (g) => g.translate(0, 1.05, -0.05)), G, m);
    for (const [a, b] of [[3.2, 0], [-1.6, 1.3], [-1.6, -1.3]]) M.tube([a, 0.3, b], [a, -1.2, b], 0.05, 0.05, STEEL, m), M.add(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14).rotateX(Math.PI / 2).translate(a, -1.22, b), BLACK, m);
    block(x - 5.5, z - 2, x + 5.5, z + 2, y + 2), lit(x, z - 4, 6, 0.7);
  }

  // ---- Papaflessas and Anagnostaras, who took the town with Kolokotronis in March 1821, on the square
  for (const [x, z, yaw, helmet] of [[-3.5, 104, -1.75, true], [18, -52, 1.39, false]]) {
    const y = H(x, z), m = place(x, y, z, yaw);
    S.box(1.5, 0.9, 1.5, 0, -0.6, 0, MARBLE, m), S.box(0.95, 2, 0.95, 0, 0.3, 0, MARBLE, m), S.box(1.15, 0.16, 1.15, 0, 2.3, 0, PALE, m), bust(M, place(x, y + 2.42, z, yaw, 1.4), helmet);
    block(x - 0.75, z - 0.75, x + 0.75, z + 0.75, y + 3), lit(x, z, 3.6, 0.7);
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0.35, side: THREE.DoubleSide }));
  scene.add(S.mesh(stone), M.mesh(metal));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
