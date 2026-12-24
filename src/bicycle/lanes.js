// What is painted and laid in the streets of the car-free centre: red tracks for bicycles, and dark lanes for buses and trolleys.
// Ribbons along the streets, a mesh for every piece of the city. See plan.js for which street has what.
import * as THREE from 'three';

const PIECE = 250, STEP = 2.5, JOIN = 9; // metres: of the city in one mesh, between two cuts, and before a junction in which a lane moves over to where it goes on
const SEEN = 650, LIFT = 0.022;
const ACROSS = [-1, -0.33, 0.33, 1];

/** The signs on them: a bicycle, and the word for buses. */
function signs() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  (c.width = 512), (c.height = 512);
  (g.fillStyle = '#000'), g.fillRect(0, 0, 512, 512);
  g.strokeStyle = g.fillStyle = '#fff';
  (g.lineWidth = 15), (g.lineCap = g.lineJoin = 'round');
  const ring = (x, y) => (g.beginPath(), g.arc(x, y, 50, 0, 7), g.stroke()), line = (...p) => (g.beginPath(), p.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))), g.stroke());
  ring(68, 330), ring(188, 330);
  line([68, 330], [104, 238], [172, 238], [124, 330], [68, 330]), line([124, 330], [96, 214]), line([78, 212], [114, 212]), line([188, 330], [164, 206], [192, 198]);
  g.beginPath(), g.moveTo(128, 60), g.lineTo(178, 130), g.lineTo(78, 130), g.fill(); // and which way
  (g.font = '900 104px Commissioner, Arial'), (g.textAlign = 'center'), (g.textBaseline = 'middle');
  [...'ΛΕΩΦ'].forEach((l, k) => { g.save(), g.translate(384, 66 + k * 126), g.scale(1.5, 1.15), g.fillText(l, 0, 0), g.restore(); });
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

/** Where every ribbon runs: { bus, w, at: [x, z, nx, nz, s] of its middle }. n: to the right. */
export function ribbons(nav) {
  const all = [], ends = new Map(); // node -> the ends of lanes there
  const lanes = (e) => (e.plan ? [...e.plan.bus.map((l) => ({ ...l, bus: true })), ...(e.plan.bike ? [{ ...e.plan.bike, bus: false, dir: 1 }] : [])] : []);
  for (const e of nav.edges) for (const l of lanes(e)) {
    const R = { e, ...l, join: [null, null] };
    all.push(R);
    for (const q of [0, 1]) {
      const n = q ? e.b : e.a, [x, z, dx, dz] = nav.at(e, q ? e.len : 0), out = q ? 1 : -1;
      // d: out of the street, into the junction. off: to the right of that
      (ends.get(n) || ends.set(n, []).get(n)).push({ R, q, x: x - dz * l.o, z: z + dx * l.o, dx: dx * out, dz: dz * out, way: l.dir * out });
    }
  }
  // each goes on as the one opposite, if that one thinks so too
  for (const list of ends.values()) {
    const best = list.map((a) => {
      let m = null, mw = 0.55;
      for (const b of list) {
        if (b.R.e === a.R.e || b.R.bus !== a.R.bus || (a.R.bus && a.way === b.way)) continue;
        const w = -(a.dx * b.dx + a.dz * b.dz) - Math.hypot(a.x - b.x, a.z - b.z) * 0.03;
        if (w > mw) (m = b), (mw = w);
      }
      return m;
    });
    list.forEach((a, i) => {
      const b = best[i];
      if (!b || best[list.indexOf(b)] !== a) return;
      const dx = a.dx - b.dx, dz = a.dz - b.dz, l = Math.hypot(dx, dz), s = a.q ? 1 : -1; // both see the same line across
      a.R.join[a.q] = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, nx: (-dz / l) * s, nz: (dx / l) * s, w: (a.R.w + b.R.w) / 2 };
    });
  }
  for (const R of all) {
    const { e, o, w, join } = R, trim = (n) => { const N = nav.nodes[n]; return N.deg > 2 ? Math.min(N.hw + 0.6, e.len * 0.4) : 0; };
    const from = join[0] ? 0 : trim(e.a), till = e.len - (join[1] ? 0 : trim(e.b)), n = Math.max(1, Math.ceil((till - from) / STEP));
    R.at = [];
    if (till - from < 0.5) continue;
    for (let k = 0; k <= n; k++) {
      const s = from + ((till - from) * k) / n, [x, z] = nav.at(e, s), [ax, az] = nav.at(e, Math.max(0, s - 1.2)), [bx, bz] = nav.at(e, Math.min(e.len, s + 1.2)), l = Math.hypot(bx - ax, bz - az) || 1;
      let nx = -(bz - az) / l, nz = (bx - ax) / l, px = x + nx * o, pz = z + nz * o, wide = w;
      for (const [J, d] of [[join[0], s], [join[1], e.len - s]]) if (J && d < JOIN) {
        const [ex, ez, dx, dz] = nav.at(e, J === join[0] ? 0 : e.len), t = 1 - d / Math.min(JOIN, e.len / 2 + 0.01), f = t > 0 ? t * t * (3 - 2 * t) : 0;
        (px += (J.x - (ex - dz * o)) * f), (pz += (J.z - (ez + dx * o)) * f), (wide += (J.w - wide) * f);
        if (d < 3) (nx += (J.nx - nx) * (1 - d / 3)), (nz += (J.nz - nz) * (1 - d / 3));
      }
      const m = Math.hypot(nx, nz) || 1;
      R.at.push([px, pz, nx / m, nz / m, s, wide]);
    }
  }
  return all;
}

export class Lanes {
  constructor(scene, city, mats, nav) {
    this.mat = mats.lit('lanes', new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), (s) => {
      s.uniforms.tSigns = { value: (this.signs ??= signs()) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 lane; varying vec4 vLane; varying vec3 vWP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLane = lane; vWP = (modelMatrix * vec4(position, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D tNoise, tSigns; uniform float uWet; varying vec4 vLane; varying vec3 vWP; float lRough = .8;`)
        .replace('#include <map_fragment>', `
          // vLane: metres to the right of the middle, metres along, half its width, and what it is: 0 bicycles, 1 or -1 buses this way or that
          float u = vLane.x, s = vLane.y, edge = vLane.z - abs(u), px = fwidth(u) + .002, ps = fwidth(s) + .002; bool bus = abs(vLane.w) > .5;
          vec3 n1 = texture2D(tNoise, vWP.xz * .31).rgb, n2 = texture2D(tNoise, vWP.xz * .023).rgb;
          float grit = .84 + .2 * n1.g + .16 * n2.r, worn = smoothstep(.75, .35, n1.b * .6 + n2.g * .4), white = 0.;
          vec2 q; // where in a sign we are, in shares of it, from the top left
          if (bus) {
            diffuseColor.rgb = vec3(.058, .057, .056) * grit;
            white = smoothstep(px, -px, abs(edge - .16) - .06);
            q = vec2(u * vLane.w / 2.2 + .5, (4.4 - (mod(s * vLane.w, 46.) - 20.)) / 4.4);
            if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) white = max(white, textureGrad(tSigns, vec2(.5 + q.x * .5, 1. - q.y), dFdx(vec2(u, s)) * .23, dFdy(vec2(u, s)) * .23).r);
          } else {
            diffuseColor.rgb = vec3(.235, .058, .036) * grit;
            white = max(smoothstep(px, -px, abs(edge - .12) - .045), smoothstep(px, -px, abs(u) - .04) * smoothstep(ps, -ps, abs(mod(s, 3.) - 1.5) - .6));
            float side = u > 0. ? 1. : -1., c = vLane.z * .5;
            q = vec2((abs(u) - c) / 1.0 + .5, (1.9 - (mod(s * side, 34.) - 12.)) / 1.9);
            if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) white = max(white, textureGrad(tSigns, vec2(q.x * .5, 1. - q.y * .8), dFdx(vec2(u, s)) * .45, dFdy(vec2(u, s)) * .45).r);
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .61, .57) * grit, white * (.55 + .4 * worn));
          diffuseColor.rgb *= 1. - .42 * uWet;
          diffuseColor.a = smoothstep(-px, px, edge);
          lRough = mix(.86, .34, uWet);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = lRough;');
    });
    const { H } = city, cells = new Map();
    this.all = ribbons(nav);
    for (const R of this.all) {
      if (R.at.length < 2) continue;
      const [mx, mz] = R.at[R.at.length >> 1], i = Math.floor(mx / PIECE), j = Math.floor(mz / PIECE), key = i + '_' + j;
      if (!cells.has(key)) cells.set(key, { x: (i + 0.5) * PIECE, z: (j + 0.5) * PIECE, bus: [], bike: [] });
      cells.get(key)[R.bus ? 'bus' : 'bike'].push(R);
    }
    this.cells = [...cells.values()];
    this.up = (c) => {
      const pos = [], nor = [], lane = [], idx = [];
      for (const R of [...c.bus, ...c.bike]) R.at.forEach(([x, z, nx, nz, s, w], k) => { // bicycles last: their track goes on over a bus lane that it crosses
        const n = pos.length / 3, gx = (H(x + 1, z) - H(x - 1, z)) / 2, gz = (H(x, z + 1) - H(x, z - 1)) / 2;
        for (const a of ACROSS) {
          const u = (a * w) / 2, px = x + nx * u, pz = z + nz * u;
          pos.push(px - c.x, H(px, pz) + LIFT, pz - c.z), nor.push(-gx, 1, -gz), lane.push(u, s, w / 2, R.bus ? R.dir : 0);
        }
        if (k) for (let q = 0; q < 3; q++) idx.push(n - 4 + q, n - 3 + q, n + q, n - 3 + q, n + 1 + q, n + q);
      });
      const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
      g.setAttribute('position', f(pos, 3)), g.setAttribute('normal', f(nor, 3)), g.setAttribute('lane', f(lane, 4)), g.setIndex(idx);
      const m = new THREE.Mesh(g, this.mat);
      m.position.set(c.x, 0, c.z), (m.receiveShadow = true), (m.matrixAutoUpdate = false), m.updateMatrix();
      scene.add(m);
      return m;
    };
  }
  /** Lays what is near, one piece at a time. */
  update(x, z, most = 1) {
    for (const c of this.cells) {
      const near = Math.max(Math.abs(c.x - x), Math.abs(c.z - z)) < SEEN;
      if (near && !c.mesh && most-- > 0) c.mesh = this.up(c);
      if (c.mesh) c.mesh.visible = near;
    }
  }
}
