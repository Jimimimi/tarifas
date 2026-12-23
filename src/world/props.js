// Shared small geometry: trees, street lamps, traffic lights.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/** Foliage from leaf cards whose normals point away from the crown centre. */
function crown(blobs, cards, size, seed, fruit = 0, ripe = [0.95, 0.27, 0.012], thick = 0.054) {
  const r = rng(seed);
  const p = [], n = [], uv = [], col = [], idx = [];
  const total = blobs.reduce((s, b) => s + b[3] * b[3], 0);
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion();
  let lo = 1e9, hi = -1e9;
  for (const [, y, , rad, squash = 1] of blobs) (lo = Math.min(lo, y - rad * squash)), (hi = Math.max(hi, y + rad * squash));
  for (const [cx, cy, cz, rad, squash = 1] of blobs) {
    const count = Math.round((cards * rad * rad) / total);
    for (let i = 0; i < count; i++) {
      const u = r() * 2 - 1, t = r() * 6.283, s = Math.sqrt(1 - u * u);
      v.set(s * Math.cos(t), u, s * Math.sin(t));
      // an uneven outline: some sprays reach further out than others
      const reach = 0.86 + 0.2 * Math.sin(t * 3 + cx) * Math.cos(u * 4 + seed) + 0.08 * r();
      const d = rad * (0.5 + 0.42 * Math.sqrt(r())) * reach;
      const c = [cx + v.x * d, cy + v.y * d * squash, cz + v.z * d];
      q.setFromEuler(new THREE.Euler(r() * 6.28, r() * 6.28, r() * 6.28));
      a.set(1, 0, 0).applyQuaternion(q);
      b.set(0, 1, 0).applyQuaternion(q);
      const h = size * (0.75 + 0.5 * r());
      const k = p.length / 3;
      for (const [i1, j1] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const x = c[0] + (a.x * i1 + b.x * j1) * h, y = c[1] + (a.y * i1 + b.y * j1) * h, z = c[2] + (a.z * i1 + b.z * j1) * h;
        p.push(x, y, z);
        const nx = x - cx, ny = (y - cy) / squash + rad * 0.35, nz = z - cz, l = Math.hypot(nx, ny, nz) || 1;
        n.push(nx / l, ny / l, nz / l);
        const depth = Math.min(1, Math.hypot(x - cx, (y - cy) / squash, z - cz) / rad);
        const g = (0.34 + 0.66 * Math.min(1, Math.max(0, (y - lo) / (hi - lo)))) * (0.3 + 0.7 * depth * depth);
        col.push(g, g, g);
      }
      uv.push(0.09, 0.09, 0.91, 0.09, 0.91, 0.91, 0.09, 0.91);
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    // oranges hang just inside the skin of the crown
    for (let i = 0; i < Math.round((fruit * rad * rad) / total); i++) {
      const u = r() * 1.5 - 0.85, t = r() * 6.283, s = Math.sqrt(Math.max(0, 1 - u * u)), k = p.length / 3, d = rad * (0.8 + 0.13 * r());
      const o = new THREE.IcosahedronGeometry(thick, thick > 0.05 ? 1 : 0), op = o.attributes.position, tone = 0.8 + 0.3 * r();
      for (let j = 0; j < op.count; j++) {
        p.push(cx + s * Math.cos(t) * d + op.getX(j), cy + u * d * squash + op.getY(j), cz + s * Math.sin(t) * d + op.getZ(j));
        n.push(op.getX(j) / thick, op.getY(j) / thick, op.getZ(j) / thick);
        uv.push(0.02, 0.98);
        col.push(...ripe.map((v) => v * tone));
        idx.push(k + j);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

/** The head of a date palm: feathers that rise from the top of the trunk and bend over, the oldest hanging down. */
function fronds(top, count, steps, seed) {
  const r = rng(seed), p = [], n = [], uv = [], col = [], idx = [];
  for (let i = 0; i < count; i++) {
    const old = (i + 0.5) / count, az = i * 2.39996, c = Math.cos(az), s = Math.sin(az), len = 2.5 + 0.7 * r(), v0 = 0.1 + 0.5 * r();
    let e = 1.35 - 1.75 * old, x = 0.12, y = top;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, wide = 0.46 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.8)), g = (0.45 + 0.55 * t) * (1 - 0.35 * old);
      // left edge, rib, right edge: the leaflets hang a little to both sides
      for (const [q, side] of [[-1, 0.03], [0, 0.17], [1, 0.31]]) {
        p.push(c * x - s * wide * q, y - Math.abs(q) * wide * 0.42, s * x + c * wide * q);
        const nx = -Math.sin(e) * c * 0.5 - s * q * 0.5, nz = -Math.sin(e) * s * 0.5 + c * q * 0.5, l = Math.hypot(nx, 0.8, nz);
        n.push(nx / l, 0.8 / l, nz / l), uv.push(0.12 + 0.76 * t, v0 + side), col.push(g, g, g);
      }
      if (k < steps) for (const q of [0, 1]) { const a = p.length / 3 - 3 + q; idx.push(a, a + 1, a + 4, a, a + 4, a + 3); }
      (x += (Math.cos(e) * len) / steps), (y += (Math.sin(e) * len) / steps), (e -= 1.5 / steps);
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, a, k] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, k));
  return g.setIndex(idx);
}

function limb(x0, y0, z0, x1, y1, z1, r0, r1, colour) {
  const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const g = new THREE.CylinderGeometry(r1, r0, len, 7, 1, true);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0).normalize());
  g.applyQuaternion(q).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const c = new THREE.Color(colour);
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
  return g;
}

/** Seven species: bitter orange, mulberry, Aleppo pine, cypress, palm, the tall planes of the avenues, and the oleanders on their medians. Each has a near and a far crown. */
export function treeKinds() {
  const pine = [[0, 6.6, 0, 1.9, 0.62], [1.3, 5.7, 0.6, 1.5, 0.6], [-1.2, 5.9, -0.7, 1.5, 0.6], [0.2, 7.6, -0.2, 1.3, 0.7]];
  const mul = [[0, 4.9, 0, 2.0, 0.85], [1.2, 4.3, 0.4, 1.4], [-1.1, 4.4, 0.6, 1.4], [0.1, 4.3, -1.2, 1.4]];
  const cyp = [[0, 1.6, 0, 0.75, 1.3], [0, 3.2, 0, 0.8, 1.4], [0, 5.0, 0, 0.7, 1.5], [0, 6.8, 0, 0.45, 1.7]];
  // nerantzia: a dense round head on a short trunk, whitewashed up to the waist
  const ner = [[0, 3.25, 0, 1.12, 0.95], [0.42, 2.95, 0.3, 0.86, 0.9], [-0.4, 3.0, -0.28, 0.88, 0.9], [-0.12, 3.75, 0.2, 0.78, 0.85]];
  // plane: a high, broad head that shades half the street, clear of the buses below
  const tall = [[0, 7.0, 0, 2.2, 0.85], [1.5, 6.3, 0.5, 1.6, 0.85], [-1.4, 6.5, 0.7, 1.6, 0.85], [0.2, 6.2, -1.5, 1.55, 0.85], [-0.2, 8.4, 0.1, 1.6, 0.85]];
  const bush = [[0, 0.62, 0, 0.62, 1.05], [0.38, 0.46, 0.2, 0.48, 1], [-0.34, 0.48, -0.22, 0.5, 1], [0.05, 1.05, 0.05, 0.42, 1]];
  return [
    { leaf: 0, near: crown(ner, 190, 0.36, 5, 26), far: crown(ner, 30, 0.68, 6), wood: [
      limb(0, 0, 0, 0.02, 1.15, 0.01, 0.1, 0.08, 0xe9e6dc), limb(0.02, 1.15, 0.01, 0.05, 2.0, 0, 0.078, 0.066, 0x5b5040),
      limb(0.05, 1.95, 0, 0.5, 2.9, 0.32, 0.05, 0.02, 0x4e4436), limb(0.05, 1.95, 0, -0.42, 2.95, -0.3, 0.05, 0.02, 0x4e4436), limb(0.05, 1.95, 0, -0.1, 3.4, 0.22, 0.05, 0.02, 0x4e4436),
      new THREE.CylinderGeometry(0.62, 0.62, 0.07, 4).rotateY(Math.PI / 4).toNonIndexed(),
    ] },
    { leaf: 1, near: crown(mul, 210, 0.52, 7), far: crown(mul, 34, 1.0, 8), wood: [limb(0, 0, 0, 0.1, 3.0, 0, 0.17, 0.12, 0x57493b), limb(0.1, 2.8, 0, 1.1, 4.3, 0.4, 0.09, 0.04, 0x57493b), limb(0.1, 2.8, 0, -1.0, 4.4, 0.5, 0.09, 0.04, 0x57493b)] },
    { leaf: 2, near: crown(pine, 170, 0.6, 9), far: crown(pine, 26, 1.15, 10), wood: [limb(0, 0, 0, 0.35, 3.4, 0.1, 0.2, 0.15, 0x6a5240), limb(0.35, 3.4, 0.1, 0.1, 6.6, 0, 0.15, 0.07, 0x6a5240), limb(0.35, 3.4, 0.1, 1.3, 5.5, 0.6, 0.09, 0.04, 0x6a5240)] },
    { leaf: 2, near: crown(cyp, 130, 0.42, 11), far: crown(cyp, 22, 0.8, 12), wood: [limb(0, 0, 0, 0, 1.2, 0, 0.13, 0.1, 0x5b4a3a)] },
    { leaf: 2, near: fronds(6.9, 44, 6, 13), far: fronds(6.9, 22, 3, 13), wood: [limb(0, 0, 0, 0, 6.4, 0, 0.3, 0.24, 0x6b5a45), limb(0, 6.3, 0, 0, 7.05, 0, 0.36, 0.2, 0x5d4a30)] },
    { leaf: 1, near: crown(tall, 400, 0.52, 15), far: crown(tall, 46, 1.2, 16), wood: [limb(0, 0, 0, 0.12, 4.2, 0.05, 0.24, 0.17, 0x6d6353), limb(0.12, 4.1, 0.05, 0, 7.4, 0, 0.15, 0.07, 0x6d6353), limb(0.12, 4.1, 0.05, 1.4, 6.2, 0.5, 0.11, 0.05, 0x6d6353), limb(0.12, 4.1, 0.05, -1.3, 6.4, 0.6, 0.11, 0.05, 0x6d6353), limb(0.12, 4.1, 0.05, 0.2, 6.1, -1.4, 0.1, 0.05, 0x6d6353)] },
    { leaf: 1, near: crown(bush, 90, 0.26, 17, 34, [0.9, 0.36, 0.46], 0.032), far: crown(bush, 16, 0.5, 18) }, // its stems are never seen
  ].map((t) => ({
    ...t,
    wood: t.wood && mergeGeometries(t.wood.map((g) => {
      if (!g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [0.075, 0.055, 0.038][i % 3]), 3)); // soil
      return g.index ? g.toNonIndexed() : g;
    })),
  }));
}

const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

/** Lamp: arm reaches along +x over the road. */
export function lampGeometry() {
  const pole = new THREE.CylinderGeometry(0.05, 0.085, 7, 8).translate(0, 3.5, 0);
  const arm = new THREE.CylinderGeometry(0.035, 0.045, 1.7, 6).rotateZ(-Math.PI / 2 + 0.16).translate(0.8, 7.1, 0);
  return { metal: mergeGeometries([pole, arm, box(0.62, 0.1, 0.24, 1.8, 7.22, 0)]), head: box(0.5, 0.03, 0.18, 1.8, 7.155, 0) };
}

/** The same light on the wall of a narrow street, clear of the balconies. */
export function bracketGeometry() {
  const arm = new THREE.CylinderGeometry(0.026, 0.034, 1.62, 6).rotateZ(-Math.PI / 2 + 0.14).translate(0.8, 5.62, 0);
  return { metal: mergeGeometries([arm, box(0.03, 0.34, 0.12, 0.015, 5.5, 0), box(0.5, 0.09, 0.2, 1.72, 5.74, 0)]), head: box(0.4, 0.03, 0.15, 1.72, 5.68, 0) };
}

/** Traffic lights facing +x (towards arriving drivers), in the grey and dark green of Athens. The arm reaches one metre along +z and is
    stretched to its length; the head on it is the same as the one on the post, `lift` metres higher. */
export function signalGeometry() {
  const coloured = (g, colour) => {
    const c = new THREE.Color(colour);
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    return g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
  };
  const GREEN = 0x1d3a30, BLACK = 0x0d1110, Y = [3.25, 2.95, 2.65], X = 0.2;
  // a hood over every light: open at the bottom, and seen from inside as well
  const hood = (y) => {
    const g = new THREE.CylinderGeometry(0.142, 0.142, 0.2, 10, 1, true, -Math.PI * 0.72, Math.PI * 1.44).rotateZ(-Math.PI / 2).toNonIndexed(), inner = g.clone();
    for (const a of Object.values(inner.attributes)) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) {
      const p = i * a.itemSize + k, q = (i + 2) * a.itemSize + k, v = a.array[p];
      (a.array[p] = a.array[q]), (a.array[q] = v);
    }
    for (let i = 0; i < inner.attributes.normal.array.length; i++) inner.attributes.normal.array[i] *= -1;
    return [coloured(g.translate(X + 0.2, y, 0), GREEN), coloured(inner.translate(X + 0.2, y, 0), BLACK)];
  };
  const lens = (y) => new THREE.CircleGeometry(0.125, 16).rotateY(Math.PI / 2).translate(X + 0.108, y, 0);
  return {
    post: mergeGeometries([new THREE.CylinderGeometry(0.052, 0.06, 3.48, 8).translate(0, 1.74, 0), new THREE.CylinderGeometry(0.085, 0.1, 0.3, 8).translate(0, 0.15, 0)]),
    mast: mergeGeometries([new THREE.CylinderGeometry(0.075, 0.105, 5.9, 8).translate(0, 2.95, 0), new THREE.CylinderGeometry(0.13, 0.15, 0.35, 8).translate(0, 0.17, 0)]),
    arm: new THREE.CylinderGeometry(0.045, 0.065, 1, 7).rotateX(Math.PI / 2).translate(0, 5.72, 0.5),
    head: mergeGeometries([
      coloured(box(0.18, 0.94, 0.33, X, 2.95, 0), GREEN), coloured(box(0.01, 0.9, 0.29, X + 0.093, 2.95, 0), BLACK),
      ...[2.52, 3.38].map((y) => coloured(box(X, 0.05, 0.06, X / 2, y, 0), 0x5f6568)), ...Y.flatMap(hood),
    ]),
    lens: Y.map(lens),
    lift: 5.72 - 3.38,
  };
}

/** A scooter some way down the street: the same outline and colours in a hundred triangles. */
export function distantScooter() {
  const parts = [
    ...[-0.62, 0.62].map((x) => [new THREE.CylinderGeometry(0.25, 0.25, 0.1, 7).rotateX(Math.PI / 2).translate(x, 0.25, 0), 0x17181a]),
    [box(0.16, 0.6, 0.3, 0.46, 0.7, 0), 0xffffff], [box(0.46, 0.07, 0.3, 0.12, 0.33, 0), 0x17181a],
    [new THREE.SphereGeometry(1, 5, 3).scale(0.47, 0.2, 0.17).translate(-0.42, 0.55, 0), 0xffffff], [box(0.7, 0.09, 0.25, -0.27, 0.77, 0), 0x17181a],
    [box(0.04, 0.04, 0.64, 0.36, 1.04, 0), 0x17181a], [box(0.34, 0.27, 0.36, -0.8, 0.98, 0), 0x17181a],
  ];
  return mergeGeometries(parts.map(([g, colour]) => {
    g = g.toNonIndexed();
    g.deleteAttribute('uv');
    const c = new THREE.Color(colour);
    return g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
  }));
}

/** Scooters and motorbikes, side on along +x. Vertex colours; white parts take the instance colour. box: with the big box of those who bring food. */
export function scooterGeometry(rider = false, lite = false, box = false) {
  const parts = [], q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const add = (g, colour) => {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    const c = new THREE.Color(colour);
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
    parts.push(g);
  };
  const tube = (a, b, r0, r1, colour, seg = 8) => {
    if (lite) seg = 5;
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length();
    add(new THREE.CylinderGeometry(r1, r0, len, seg).applyQuaternion(q.setFromUnitVectors(up, d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), colour);
  };
  const ball = (x, y, z, sx, sy, sz, colour, w = 12, h = 9) => add(new THREE.SphereGeometry(1, lite ? 6 : w, lite ? 4 : h).scale(sx, sy, sz).translate(x, y, z), colour);
  const BODY = 0xffffff, DARK = 0x17181a, STEEL = 0x8c9092;
  for (const x of [-0.62, 0.62]) {
    add(new THREE.TorusGeometry(0.2, 0.052, lite ? 4 : 8, lite ? 9 : 18).translate(x, 0.25, 0), DARK);
    add(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 12).rotateX(Math.PI / 2).translate(x, 0.25, 0), STEEL);
  }
  tube([0.62, 0.25, 0.07], [0.42, 0.95, 0.05], 0.022, 0.022, STEEL), tube([0.62, 0.25, -0.07], [0.42, 0.95, -0.05], 0.022, 0.022, STEEL);
  ball(0.63, 0.41, 0, 0.23, 0.09, 0.085, BODY); // front mudguard
  tube([0.52, 0.42, 0], [0.4, 0.98, 0], 0.17, 0.12, BODY, 10); // leg shield
  add(new THREE.BoxGeometry(0.46, 0.07, 0.3).translate(0.12, 0.33, 0), DARK);
  ball(-0.42, 0.55, 0, 0.47, 0.2, 0.16, BODY, 14, 10); // tail
  ball(-0.27, 0.77, 0, 0.42, 0.07, 0.14, DARK);
  tube([-0.62, 0.3, 0.15], [-0.15, 0.36, 0.15], 0.05, 0.03, STEEL);
  tube([0.36, 1.04, -0.32], [0.36, 1.04, 0.32], 0.018, 0.018, DARK);
  for (const z of [-0.29, 0.29]) tube([0.36, 1.05, z], [0.4, 1.22, z * 1.15], 0.008, 0.008, DARK), ball(0.4, 1.25, z * 1.18, 0.02, 0.045, 0.07, DARK, 8, 6);
  ball(0.46, 0.99, 0, 0.09, 0.09, 0.12, BODY);
  ball(0.535, 0.99, 0, 0.03, 0.05, 0.07, 0xdfe6ea, 10, 8);
  ball(-0.88, 0.6, 0, 0.03, 0.04, 0.08, 0x9c1014, 8, 6);
  if (box) add(new THREE.BoxGeometry(0.46, 0.46, 0.5).translate(-0.66, 1.03, 0), BODY), add(new THREE.BoxGeometry(0.48, 0.07, 0.52).translate(-0.66, 1.2, 0), DARK), add(new THREE.BoxGeometry(0.4, 0.06, 0.3).translate(-0.62, 0.77, 0), DARK);
  else add(new THREE.BoxGeometry(0.34, 0.27, 0.36).translate(-0.8, 0.98, 0), DARK);
  if (rider) {
    const LEG = 0x232833, TOP = 0x33404f, SKIN = 0xc08a66;
    for (const s of [-1, 1]) {
      tube([-0.2, 0.86, s * 0.1], [0.16, 0.74, s * 0.16], 0.09, 0.07, LEG), tube([0.16, 0.74, s * 0.16], [0.1, 0.4, s * 0.14], 0.065, 0.05, LEG);
      ball(0.16, 0.38, s * 0.14, 0.13, 0.05, 0.05, DARK, 8, 6);
      tube([-0.1, 1.32, s * 0.19], [0.1, 1.1, s * 0.27], 0.055, 0.045, TOP), tube([0.1, 1.1, s * 0.27], [0.34, 1.07, s * 0.26], 0.042, 0.035, TOP);
      ball(0.36, 1.07, s * 0.26, 0.05, 0.035, 0.04, SKIN, 8, 6);
    }
    tube([-0.22, 0.82, 0], [-0.13, 1.4, 0], 0.17, 0.15, TOP, 12), ball(-0.12, 1.39, 0, 0.13, 0.08, 0.21, TOP);
    ball(-0.06, 1.62, 0, 0.145, 0.15, 0.125, 0xe6e6e2, 14, 12), ball(0.03, 1.6, 0, 0.085, 0.07, 0.1, DARK, 12, 8);
  } else tube([0.0, 0.3, 0.1], [-0.05, 0.02, 0.2], 0.014, 0.014, STEEL);
  return mergeGeometries(parts);
}
