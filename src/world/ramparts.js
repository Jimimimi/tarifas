// The old walls of a city as far as they still stand: rubble, in Thessaloniki with bands of brick, merlons along the top. tools/ramparts.mjs says where.
import * as THREE from 'three';
import { rnd } from '../../tools/geo.mjs';
import { here } from '../../tools/cities.mjs';
import { load } from '../files.js';
import { STONE } from './grain.js';
import { mirrored } from './round.js';

const THICK = 1.05, FOOT = 1.2, CELL = 600, MERLON = 2.4; // half of the wall, how deep it goes into the ground, what is drawn at a time, from one merlon to the next (metres)

// What they are built of: the darkest stone and the palest, how much brick runs between the courses, how high a course is and how uneven, and whether there are merlons.
// Rubble, brick and merlons are the Byzantine way. Ali Pasha's masons in Ioannina laid grey blocks, and the Venetians in Chania plain sandstone, both with an even top
// against guns; Rhodes has cut sandstone, the colour of honey. Those of Heraklion are ASHLAR: thick, leaning back, with a moulding `cordon` metres below the top.
const LOOK = {
  dark: '.50, .43, .33', light: '.70, .63, .50', brick: '1.', course: '.34', uneven: '.16', merlons: true, thick: THICK, lean: 0, cordon: 0,
  ...here({
    heraklion: { merlons: false, thick: 1.5, lean: 0.17, cordon: 1.5 },
    ioannina: { dark: '.44, .42, .37', light: '.64, .61, .54', brick: '0.', merlons: false },
    kalamata: { brick: '0.' },
    rhodes: { dark: '.50, .37, .22', light: '.77, .60, .39', brick: '0.', course: '.42', uneven: '.03' },
    chania: { dark: '.56, .45, .28', light: '.76, .64, .44', brick: '0.', merlons: false },
    lamia: { brick: '0.' },
  }),
};

const MASONRY = /* glsl */ `
  // stones in uneven courses, and every two and a half metres four courses of thin brick
  vec2 q = vWall + (texture2D(tNoise, vWall * .13).rg - .5) * ${LOOK.uneven};
  float band = smoothstep(.0, .05, .52 - abs(mod(q.y, 2.5) - 2.1));
  float course = floor(q.y / ${LOOK.course}), across = q.x / .52 + fract(sin(course * 12.99) * 437.5) * 7.;
  vec2 st = vec2(fract(across), fract(q.y / ${LOOK.course})), br = vec2(fract(q.x / .34 + .5 * mod(floor(q.y / .085), 2.)), fract(q.y / .085));
  float near = 1. - smoothstep(.04, .3, fwidth(q.y)), own = fract(sin(dot(vec2(floor(across), course), vec2(12.9898, 78.233))) * 43758.5);
  float gapS = smoothstep(.0, .11, min(st.x, 1. - st.x)) * smoothstep(.0, .15, min(st.y, 1. - st.y)), gapB = smoothstep(.0, .22, min(br.y, 1. - br.y));
  vec3 n1 = texture2D(tNoise, vWall * .031).rgb;
  vec3 stone = mix(vec3(${LOOK.dark}), vec3(${LOOK.light}), mix(.5, own, near)), brick = mix(vec3(.38, .25, .18), vec3(.50, .35, .26), fract(own * 7.3));
  vec3 wall = mix(stone * mix(1., mix(.62, 1., gapS), near), brick * mix(1., mix(.75, 1., gapB), near), band * smoothstep(.3, .45, n1.r) * vKind * ${LOOK.brick});
  // weather: dark streaks from above, grass and damp at the foot
  wall *= mix(.72, 1.12, n1.g) * mix(.8, 1., smoothstep(0., 1.4, vWall.y));
  diffuseColor.rgb = wall;`;

// Venetian: thick, leaning back, one face of squared pale stone up to a round moulding, a plain parapet over it and no merlons
const ASHLAR = /* glsl */ `
  vec2 q = vWall + (texture2D(tNoise, vWall * .13).rg - .5) * .05;
  float course = floor(q.y / .46), across = q.x / .92 + fract(sin(course * 12.99) * 437.5) * 7.;
  vec2 st = vec2(fract(across), fract(q.y / .46));
  float near = 1. - smoothstep(.05, .4, fwidth(q.y)), own = fract(sin(dot(vec2(floor(across), course), vec2(12.9898, 78.233))) * 43758.5);
  float gap = smoothstep(.0, .05, min(st.x, 1. - st.x)) * smoothstep(.0, .09, min(st.y, 1. - st.y));
  vec3 n1 = texture2D(tNoise, vWall * .021).rgb;
  vec3 wall = mix(vec3(.50, .42, .31), vec3(.67, .58, .43), mix(.5, own, near * .8)) * mix(1., mix(.68, 1., gap), near);
  // patched with newer stone, streaked by the rain, dark and green at the foot
  wall = mix(wall, vec3(.70, .63, .50), smoothstep(.58, .66, n1.r) * .5);
  wall *= mix(.70, 1.14, n1.g) * mix(vec3(.74, .80, .68), vec3(1.), smoothstep(-.5, 2.2, vWall.y + n1.b * 1.5));
  diffuseColor.rgb = wall * vKind;`;

export async function addRamparts(scene, city, mats) {
  const { thick, lean, cordon } = LOOK;
  const lines = await load('map/ramparts.json', 'json'), cells = new Map(), H = city.H;
  const mat = mats.lit('ramparts', new THREE.MeshStandardMaterial({ roughness: 0.95 }), (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 wall; varying vec2 vWall; varying float vKind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWall = wall.xy; vKind = wall.z;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tNoise; uniform float uNight; varying vec2 vWall; varying float vKind;')
      .replace('#include <color_fragment>', LOOK.cordon ? ASHLAR : MASONRY)
      // lamps in the grass light it from below
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .72, .4) * uNight * .75 * exp(-max(vWall.y, 0.) * .22);');
  }, { relief: [STONE, 1.6, 0.6, 0.2] });
  for (const [dm, ...flat] of lines) {
    const pts = [], h = dm / 10;
    for (let k = 0; k < flat.length; k += 2) pts.push([flat[k] / 10, flat[k + 1] / 10]);
    const key = Math.floor(pts[0][0] / CELL) + '_' + Math.floor(pts[0][1] / CELL), C = cells.get(key) || cells.set(key, { p: [], n: [], w: [], i: [] }).get(key);
    const quad = (q, n, w) => { const k = C.p.length / 3; q.forEach((v, i) => (C.p.push(...v), C.n.push(...n), C.w.push(...w[i]))); C.i.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    // sideways at every corner, so that the pieces meet
    const dirs = pts.slice(1).map((b, i) => { const a = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; });
    const side = pts.map((_, i) => { const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(i, dirs.length - 1)], x = -(a[1] + b[1]), z = a[0] + b[0], l = Math.hypot(x, z) || 1, k = Math.min(1.6, 2 / l); return [(x / l) * k, (z / l) * k]; });
    const ground = pts.map(([x, z]) => H(x, z)), top = ground.map((_, i) => (Math.min(...ground.slice(Math.max(0, i - 1), i + 2)) + ground[i]) / 2 + h);
    let u = rnd(flat[0], flat[1], 3) * 50;
    dirs.forEach(([dx, dz, l], i) => {
      const at = (k, o, y) => [pts[k][0] + side[k][0] * o, y, pts[k][1] + side[k][1] * o], a = i, b = i + 1;
      for (const s of [1, -1]) {
        const [p, q] = s > 0 ? [a, b] : [b, a], up = p === a ? u : u + l, uq = p === a ? u + l : u;
        const foot = (k) => s * (thick + lean * (top[k] - ground[k] + FOOT));
        quad([at(p, foot(p), ground[p] - FOOT), at(q, foot(q), ground[q] - FOOT), at(q, s * thick, top[q]), at(p, s * thick, top[p])], [-dz * s, lean, dx * s], [[up, -FOOT, 1], [uq, -FOOT, 1], [uq, top[q] - ground[q], 1], [up, top[p] - ground[p], 1]]);
        if (!cordon) continue;
        // the moulding: a strip that stands out, lit from above and dark below
        const out = s * (thick + lean * cordon + 0.24), back = s * thick, y = (k, d) => top[k] - cordon + d, w = (k, v, lit) => [k === p ? up : uq, h - cordon + v, lit];
        quad([at(p, out, y(p, -0.32)), at(q, out, y(q, -0.32)), at(q, out, y(q, 0)), at(p, out, y(p, 0))], [-dz * s, 0, dx * s], [w(p, 0.05, 1.12), w(q, 0.05, 1.12), w(q, 0.4, 1.12), w(p, 0.4, 1.12)]);
        quad([at(p, out, y(p, 0)), at(q, out, y(q, 0)), at(q, back, y(q, 0.02)), at(p, back, y(p, 0.02))], [0, 1, 0], [w(p, 0, 1), w(q, 0, 1), w(q, 0.3, 1), w(p, 0.3, 1)]);
        quad([at(p, back, y(p, -0.5)), at(q, back, y(q, -0.5)), at(q, out, y(q, -0.32)), at(p, out, y(p, -0.32))], [-dz * s * 0.3, -1, dx * s * 0.3], [w(p, 0, 0.6), w(q, 0, 0.6), w(q, 0.3, 0.6), w(p, 0.3, 0.6)]);
      }
      quad([at(a, thick, top[a]), at(b, thick, top[b]), at(b, -thick, top[b]), at(a, -thick, top[a])], [0, 1, 0], [[u, 0.3, +!!cordon], [u + l, 0.3, +!!cordon], [u + l, 2, +!!cordon], [u, 2, +!!cordon]]);
      for (const [k, s] of [[0, -1], [dirs.length, 1]]) if ((s < 0 && !i) || (s > 0 && i === dirs.length - 1)) quad([at(k, s * (thick + lean * h), ground[k] - FOOT), at(k, -s * (thick + lean * h), ground[k] - FOOT), at(k, -s * thick, top[k]), at(k, s * thick, top[k])].reverse(), [dx * s, 0, dz * s], [[0, h, 1], [2, h, 1], [2, -FOOT, 1], [0, -FOOT, 1]]);
      // merlons on the side of the enemy; time has taken some
      for (let m = Math.ceil(u / MERLON) * MERLON; m + 1.3 < u + l; m += MERLON) {
        if (!LOOK.merlons || rnd(Math.round(m), dm, 7) > 0.72 || h < 5) continue;
        const t0 = (m - u) / l, t1 = (m + 1.3 - u) / l, hi = 0.75 + 0.4 * rnd(Math.round(m), dm, 8), P = (t, o, y) => [pts[a][0] + (pts[b][0] - pts[a][0]) * t + (side[a][0] * (1 - t) + side[b][0] * t) * o, top[a] + (top[b] - top[a]) * t + y, pts[a][1] + (pts[b][1] - pts[a][1]) * t + (side[a][1] * (1 - t) + side[b][1] * t) * o];
        const [o0, o1] = [THICK - 0.55, THICK], w = [[0, 0, 0], [1.3, 0, 0], [1.3, hi, 0], [0, hi, 0]].map(([x, y, k]) => [m + x, h + y, k]);
        quad([P(t0, o1, 0), P(t1, o1, 0), P(t1, o1, hi), P(t0, o1, hi)], [-dz, 0, dx], w), quad([P(t1, o0, 0), P(t0, o0, 0), P(t0, o0, hi), P(t1, o0, hi)], [dz, 0, -dx], w);
        quad([P(t0, o1, hi), P(t1, o1, hi), P(t1, o0, hi), P(t0, o0, hi)], [0, 1, 0], w), quad([P(t0, o0, 0), P(t0, o1, 0), P(t0, o1, hi), P(t0, o0, hi)], [-dx, 0, -dz], w), quad([P(t1, o1, 0), P(t1, o0, 0), P(t1, o0, hi), P(t1, o1, hi)], [dx, 0, dz], w);
      }
      u += l;
    });
  }
  for (const C of cells.values()) {
    const g = new THREE.BufferGeometry();
    // whatever way round the corners came: the front is where the normal points
    for (let k = 0; k < C.i.length; k += 3) {
      const [a, b, c] = [C.i[k] * 3, C.i[k + 1] * 3, C.i[k + 2] * 3], e = [0, 1, 2].map((q) => C.p[b + q] - C.p[a + q]), f = [0, 1, 2].map((q) => C.p[c + q] - C.p[a + q]);
      if ((e[1] * f[2] - e[2] * f[1]) * C.n[a] + (e[2] * f[0] - e[0] * f[2]) * C.n[a + 1] + (e[0] * f[1] - e[1] * f[0]) * C.n[a + 2] < 0) [C.i[k + 1], C.i[k + 2]] = [C.i[k + 2], C.i[k + 1]];
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(C.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(C.n, 3));
    g.setAttribute('wall', new THREE.Float32BufferAttribute(C.w, 3));
    g.setIndex(C.i);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = m.receiveShadow = true;
    m.name = 'ramparts';
    scene.add(mirrored(m));
  }
}
