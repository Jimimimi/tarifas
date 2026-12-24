// What stands in the open in Xanthi: the Kosynthos in its bed of stones, the parapets of its bridges, and the memorial under the trees of Eleftherias Square.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { BRIDGES, RIVER, river } from '../../tools/kosynthos.mjs';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { mirrored } from './round.js';
import { Kit } from './syntagma.js';

const STEP = 5, BED = 21, WET = 6, DEEP = 0.5; // metres: between two rows of points along the river, half of its bed and of its water, and how deep that is
const GRANITE = 0xaaa596, PALE = 0xd8d2c4;

/** Points along the river, a row every few metres: x, z, and which way is right. Corners of the line are rounded. */
function course() {
  let line = RIVER;
  for (let k = 0; k < 2; k++) line = line.flatMap((p, i) => (i ? [[p[0] * 0.25 + line[i - 1][0] * 0.75, p[1] * 0.25 + line[i - 1][1] * 0.75], [p[0] * 0.75 + line[i - 1][0] * 0.25, p[1] * 0.75 + line[i - 1][1] * 0.25]] : []));
  const rows = [];
  let left = 0;
  for (let k = 1; k < line.length; k++) {
    const [ax, az] = line[k - 1], dx = line[k][0] - ax, dz = line[k][1] - az, l = Math.hypot(dx, dz);
    for (; left < l; left += STEP) rows.push({ x: ax + (dx * left) / l, z: az + (dz * left) / l, dx: dx / l, dz: dz / l });
    left -= l;
  }
  return rows;
}

/** A strip along the river. at(row, s, i) gives the height at s, from -1 to 1 across it; half: its width there. */
function strip(rows, half, across, at, paint, gap = () => false) {
  const pos = [], col = [], run = [], idx = [], n = across + 1, c = new THREE.Color();
  rows.forEach((r, i) => {
    for (let j = 0; j < n; j++) {
      const s = (j / across) * 2 - 1, w = half(i, s), x = r.x - r.dz * s * w, z = r.z + r.dx * s * w;
      pos.push(x, at(x, z, i, s), z), run.push(i * STEP, s * w), paint(c, x, z, s), col.push(c.r, c.g, c.b);
      if (i && j && !gap(r)) { const d = i * n + j; idx.push(d, d - 1, d - n - 1, d, d - n - 1, d - n); }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)), g.setAttribute('run', new THREE.Float32BufferAttribute(run, 2));
  g.setIndex(idx), g.computeVertexNormals();
  return g;
}

/** The river itself. It never runs uphill, whatever the ground does; at the bridges it goes under the dam. */
function kosynthos(scene, city, mats) {
  const rows = course(), H = city.H, level = [];
  let y = Infinity;
  for (const r of rows) level.push((y = Math.min(y, Math.max(H(r.x, r.z), H(r.x - r.dz * 5, r.z + r.dx * 5), H(r.x + r.dz * 5, r.z - r.dx * 5)) + DEEP)));
  // steps of the ground become rapids of some length
  for (let k = 0; k < 6; k++) for (let i = 1; i < level.length - 1; i++) level[i] = Math.min(level[i], (level[i - 1] + level[i] + level[i + 1]) / 3 + 0.05);
  const bed = strip(rows, (i, s) => BED + (rnd(i >> 2, s > 0 ? 1 : 2, 31) - 0.5) * 6, 10, (x, z, i, s) => H(x, z) + (Math.abs(s) > 0.99 ? -0.3 : 0.32), (c, x, z, s) => c.setHex(0x625e54).multiplyScalar(0.72 + 0.4 * rnd(Math.round(x), Math.round(z), 3) - 0.12 * (1 - Math.abs(s))), (r) => BRIDGES.some((b) => Math.hypot(b[0] - r.x, b[1] - r.z) < 19));
  const stones = new THREE.Mesh(bed, mats.lit('riverbed', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.5, 0.6, 0.6] }));
  stones.receiveShadow = true;
  const flow = strip(rows, (i) => WET + 3 * Math.sin(i * 0.11) + 2 * Math.sin(i * 0.037 + 1), 4, (x, z, i) => level[i], (c) => c.setHex(0xffffff));
  const water = new THREE.Mesh(flow, mats.lit('river', new THREE.MeshStandardMaterial({ color: 0x2f4238, roughness: 0.12, metalness: 0.02, side: THREE.DoubleSide }), (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 run; varying vec2 vRun;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRun = run;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform sampler2D tNoise; varying vec2 vRun;')
      // it is shallow, and white where it breaks over stones
      .replace('#include <color_fragment>', `#include <color_fragment>
        float foam = texture2D(tNoise, vec2(vRun.x * .021 - uTime * .035, vRun.y * .06)).r * texture2D(tNoise, vRun * vec2(.09, .16) - vec2(uTime * .09, 0.)).g;
        foam = smoothstep(.4, .6, foam);
        diffuseColor.rgb = mix(diffuseColor.rgb * mix(.7, 1.35, texture2D(tNoise, vRun * vec2(.007, .03)).b), vec3(.78, .82, .8), foam * .45);`)
      .replace('#include <normal_fragment_maps>', `
        float far = length(fwidth(vRun));
        vec2 a = texture2D(tNoise, vRun * vec2(.07, .11) - vec2(uTime * .08, 0.)).rg - .5, b = texture2D(tNoise, vRun * vec2(.023, .05) - vec2(uTime * .03, uTime * .004)).gb - .5;
        vec2 o = (a * .3 + b * .2) / (1. + far * 2.);
        normal = normalize((viewMatrix * vec4(o.x, 1., o.y, 0.)).xyz);`);
  }));
  water.receiveShadow = true;
  scene.add(mirrored(stones), mirrored(water));
  return { rows, level };
}

export function dressXanthi(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), glows = [];
  const { rows, level } = kosynthos(scene, city, mats);

  // ---- boulders in the bed, out of the way of the bridges
  for (let k = 8; k < rows.length * 2; k++) {
    const i = k >> 1, r = rows[i], s = (rnd(k, 1, 41) * 2 - 1) * 17, x = r.x - r.dz * s, z = r.z + r.dx * s, big = 0.25 + rnd(k, 2, 41) ** 3 * 1.5;
    if (rnd(k, 3, 41) < 0.55 && !BRIDGES.some((b) => Math.hypot(b[0] - x, b[1] - z) < 26)) S.add(new THREE.IcosahedronGeometry(1, 1).scale(big, big * 0.62, big * (0.7 + rnd(k, 4, 41) * 0.5)).rotateY(rnd(k, 5, 41) * 6).translate(x, city.H(x, z) + big * 0.2, z), rnd(k, 6, 41) < 0.5 ? GRANITE : 0x8d887b);
  }

  // ---- the bridges: a parapet on both sides, and arches at the foot of the dam
  for (const [bx, bz] of BRIDGES) {
    const [, , wx, wz] = river(bx, bz), k = rows.reduce((a, r, i) => (Math.hypot(r.x - bx, r.z - bz) < Math.hypot(rows[a].x - bx, rows[a].z - bz) ? i : a), 0);
    for (const way of [-1, 1]) {
      let i = k;
      while (rows[i + way] && Math.abs(i - k) < 9 && city.H(rows[i].x, rows[i].z) > level[i] - 0.1) i += way;
      const r = rows[i], yaw = Math.atan2(-wx * way, -wz * way) + Math.PI, m = new THREE.Matrix4().makeRotationY(yaw).setPosition(r.x, level[i], r.z);
      S.box(26, 3.4, 1.2, 0, -0.9, 0, GRANITE, m), S.box(26.6, 0.35, 1.7, 0, 2.5, 0, PALE, m);
      for (const u of [-7.6, 0, 7.6]) {
        S.box(5, 1.3, 0.1, u, -0.6, 0.62, 0x1d1c1a, m), S.add(new THREE.CircleGeometry(2.5, 16, 0, Math.PI).scale(1, 0.62, 1).translate(u, 0.7, 0.68), 0x1d1c1a, m);
        S.add(new THREE.RingGeometry(2.5, 3, 16, 1, 0, Math.PI).scale(1, 0.64, 1).translate(u, 0.7, 0.7), PALE, m);
      }
    }
  }

  // ---- the memorial of the unknown soldier, at the head of Eleftherias Square
  {
    const x = -34, z = 310, y = H(x, z), m = new THREE.Matrix4().makeRotationY(-0.12).setPosition(x, y, z);
    for (const [k, r] of [[0, 4], [1, 3.2], [2, 2.4]]) S.box(r * 2, 0.18, r * 2, 0, k * 0.18 - (k ? 0 : 0.4), 0, PALE, m);
    S.box(1.9, 1.6, 1.9, 0, 0.54, 0, GRANITE, m), S.box(2.1, 0.16, 2.1, 0, 2.14, 0, PALE, m);
    S.add(new THREE.CylinderGeometry(0.42, 0.72, 5.4, 4).rotateY(Math.PI / 4).translate(0, 5, 0), 0xe4dfd2, m), S.add(new THREE.ConeGeometry(0.42, 0.6, 4).rotateY(Math.PI / 4).translate(0, 8, 0), 0xe4dfd2, m);
    solid(city, [x - 1.2, z - 1.2, x + 1.2, z + 1.2, y + 3]), solid(city, [x - 1.2, z + 1.2, x + 1.2, z - 1.2, y + 3]);
    glows.push(x, y, z, 6, 5.4, 4.4, 2.8);
  }
  // the clock is lit from below
  glows.push(-48.4, H(-48.4, -23.7), -23.7, 7, 5.4, 4.4, 2.8);

  scene.add(mirrored(S.mesh(mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.3, 0.3] }))));
  return { glows, bulbs: new THREE.MeshBasicMaterial() };
}
