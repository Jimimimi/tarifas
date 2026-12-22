// What burns and what rises from it, in the cab: a thread of smoke, breathed-out clouds, flame and ember; and sparks on the road.
import * as THREE from 'three';
import { U } from '../world/materials.js';
import { sm, V } from './kit.js';

const quads = (max, names) => {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const data = names.map((n) => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(n, a);
    return a;
  });
  g.instanceCount = 1;
  return [g, data];
};
// adds light and leaves the picture's cover alone: view.js lays the cab over the street with it
const GLOW = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const show = (g, m) => ((m.frustumCulled = m.castShadow = m.receiveShadow = m.visible = false), g.add(m), m);

export class Fumes {
  /** few: for phones. */
  constructor(few) {
    this.group = new THREE.Group();
    this.light = { value: new THREE.Color() }; // what falls on the smoke
    this.warm = { value: new THREE.Vector4(0, 0, 0, 0) }; // flame or ember near it: where, how strong
    this.gap = V(); // the opening of the window, and how hard it pulls
    this.pull = 0;
    this.t = 0;
    const uniforms = { tNoise: U.noise, light: this.light, warm: this.warm, time: { value: 0 } };
    this.time = uniforms.time;

    // ---- breathed-out clouds
    this.most = few ? 9 : 18;
    this.puffs = [];
    const [pg, pd] = quads(this.most, ['at', 'how']);
    this.pd = pd;
    this.clouds = show(this.group, new THREE.Mesh(pg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms,
      vertexShader: /* glsl */ `
        attribute vec4 at, how; varying vec2 vU; varying vec3 vH; varying float vA, vW; uniform vec4 warm;
        void main(){
          // how: number, age from 0 to 1, density, turn
          vec4 v = viewMatrix * vec4(at.xyz, 1.); float c = cos(how.w), s = sin(how.w);
          v.xy += mat2(c, s, -s, c) * position.xy * at.w;
          vU = position.xy; vH = how.xyz; vA = how.z * smoothstep(.05, .16, -v.z); // thin right before the eyes
          vec3 d = at.xyz - warm.xyz; vW = warm.w / (.004 + dot(d, d));
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tNoise; uniform vec3 light; varying vec2 vU; varying vec3 vH; varying float vA, vW;
        void main(){
          float r = dot(vU, vU); if (r > 1.) discard;
          vec2 q = vU * mix(.09, .26, vH.y) + vH.x * vec2(.37, .71);
          vec2 w = texture2D(tNoise, q * .6 + vH.y * .06).rg - .5;
          float n = texture2D(tNoise, q + w * .3).g, m = texture2D(tNoise, q * 2.6 - w * .5 + .4).r;
          float a = (1. - r) * (1. - r) * smoothstep(.3 + .22 * vH.y, .92, n * .72 + m * .5 + .2 * (1. - r));
          gl_FragColor = vec4(light * (.8 + .5 * n) + vec3(1., .45, .15) * vW, a * vA);
        }`,
    })));

    // ---- the thread from the tip: strands of places left behind by it
    this.n = few ? 26 : 52;
    this.strands = few ? 1 : 2;
    this.life = 1.9;
    this.places = [];
    const verts = this.n * 2 * this.strands, tg = new THREE.BufferGeometry(), idx = [];
    this.td = [['position', 3], ['way', 3], ['how', 4]].map(([k, s]) => {
      const a = new THREE.BufferAttribute(new Float32Array(verts * s), s).setUsage(THREE.DynamicDrawUsage);
      tg.setAttribute(k, a);
      return a;
    });
    for (let s = 0; s < this.strands; s++) for (let i = 0; i < this.n - 1; i++) {
      const a = (s * this.n + i) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    tg.setIndex(idx);
    this.thread = show(this.group, new THREE.Mesh(tg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms,
      vertexShader: /* glsl */ `
        attribute vec3 way; attribute vec4 how; varying vec3 vH; varying float vA, vW; uniform vec4 warm;
        void main(){
          // how: side, length so far, half width, density
          vec4 v = viewMatrix * vec4(position, 1.); vec3 t = (viewMatrix * vec4(way, 0.)).xyz;
          vec2 s = vec2(-t.y, t.x); s /= max(length(s), 1e-4);
          v.xy += s * how.x * how.z;
          vH = how.xyz; vA = how.w * smoothstep(.04, .3, -v.z);
          vec3 d = position - warm.xyz; vW = warm.w / (.003 + dot(d, d));
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tNoise; uniform vec3 light; varying vec3 vH; varying float vA, vW;
        void main(){
          float x = vH.x, wide = smoothstep(.002, .014, vH.z);
          float n = texture2D(tNoise, vec2(x * .035 + vH.y * .21, vH.y * .55)).g, m = texture2D(tNoise, vec2(x * .11 - vH.y * .4, vH.y * 1.7)).r;
          // a sheet that rolls up at its edges: denser there, holes in between
          float a = (1. - x * x) * mix(1., (.25 + 1.3 * x * x) * smoothstep(.2, .75, n * .7 + m * .45), wide);
          gl_FragColor = vec4(light * vec3(.86, .95, 1.12) * 1.15 + vec3(1., .4, .12) * vW, a * vA);
        }`,
    })));

    // ---- fire
    const [fg, fd] = quads(8, ['at', 'how']);
    this.fd = fd;
    this.fires = [];
    this.fire = show(this.group, new THREE.Mesh(fg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, ...GLOW, uniforms,
      vertexShader: /* glsl */ `
        attribute vec4 at, how; varying vec2 vU; varying vec4 vH;
        void main(){
          // how: 1 for a flame, strength, number, lean
          vec4 v = viewMatrix * vec4(at.xyz, 1.); float h = position.y * .5 + .5;
          v.xy += how.x > .5 ? vec2(position.x * .42 + how.w * h * h, h * 2.) * at.w : position.xy * at.w;
          vU = position.xy; vH = how; gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tNoise; uniform float time; varying vec2 vU; varying vec4 vH;
        void main(){
          vec3 c; float r = length(vU);
          if (vH.x > .5) {
            float h = vU.y * .5 + .5, n = texture2D(tNoise, vec2(vU.x * .05 + vH.z, h * .16 - time * .75)).r - .5;
            float x = vU.x + n * h * .9, w = max(.93 * pow(max(h, 1e-3), .42) * pow(max(1. - h, 1e-4), .72), .01);
            float in_ = 1. - smoothstep(w * .35, w, abs(x));
            float core = (1. - smoothstep(0., .75, abs(x) / w)) * smoothstep(.1, .4, h);
            c = mix(vec3(.95, .3, .04), vec3(1., .74, .3), core) * in_ * smoothstep(.02, .3, h) * (1. + 1.5 * core) + vec3(.05, .16, .6) * in_ * (1. - smoothstep(.06, .34, h));
          } else c = vec3(1., .3, .06) * pow(max(1. - r, 0.), 3.);
          gl_FragColor = vec4(c * vH.y, 1.);
        }`,
    })));

    // ---- sparks outside, for the mirrors and whoever looks back
    const sg = new THREE.BufferGeometry();
    this.sd = new THREE.BufferAttribute(new Float32Array(14 * 4), 4).setUsage(THREE.DynamicDrawUsage);
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(14 * 3), 3));
    sg.setAttribute('at', this.sd);
    this.sparks = [];
    this.outside = new THREE.Points(sg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, ...GLOW,
      vertexShader: 'attribute vec4 at; varying float vK; void main(){ vec4 v = viewMatrix * vec4(at.xyz, 1.); vK = at.w; gl_Position = projectionMatrix * v; gl_PointSize = at.w > 0. ? clamp(70. / -v.z, 4., 14.) : 0.; }',
      fragmentShader: 'varying float vK; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(14., 4.6, .8) * vK * pow(max(1. - r, 0.), 1.6), 1.); }',
    }));
    this.outside.frustumCulled = this.outside.visible = false;
  }

  /** One piece of a breath: from where, which way. */
  puff(at, v, size = 0.012, dense = 1) {
    if (this.puffs.length >= this.most) this.puffs.shift();
    this.puffs.push({ p: at.clone(), v: v.clone(), age: 0, life: 2.3 + Math.random() * 1.1, size, dense, n: Math.random() * 9, turn: Math.random() * 6.3, spin: (Math.random() - 0.5) * 0.7 });
  }
  /** Fire for this picture only. size in metres. */
  burn(at, size, strength, flame = 0, lean = 0) {
    this.fires.push([at.x, at.y, at.z, size, flame, strength, this.t % 7, lean]);
  }
  /** A cigarette end lands on the road. */
  spill(at, v, ground) {
    this.ground = ground;
    this.sparks = [{ p: at, v, k: 1, life: 3.2 }];
  }

  /** tip: where the smoke starts, null when nothing burns; rate: how much of it. */
  update(dt, tip, rate) {
    this.t += dt;
    this.time.value = this.t % 60;
    this.breathe(dt);
    this.spin(dt, tip, rate);
    const f = this.fires, [a, b] = this.fd;
    this.fire.visible = f.length > 0;
    if (f.length) {
      f.forEach((q, i) => (a.array.set(q.slice(0, 4), i * 4), b.array.set(q.slice(4), i * 4)));
      a.needsUpdate = b.needsUpdate = true;
      this.fire.geometry.instanceCount = f.length;
      f.length = 0;
    }
    if (this.sparks.length || this.outside.visible) this.scatter(dt);
  }
  /** Air near the window goes out of it. */
  draw(p, v, dt, k) {
    const dx = this.gap.x - p.x, dy = this.gap.y - p.y, dz = this.gap.z - p.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), f = (this.pull * k * dt) / (0.12 + d) / Math.max(d, 0.05);
    v.x += dx * f, v.y += dy * f, v.z += dz * f;
    return d;
  }
  breathe(dt) {
    const [a, b] = this.pd;
    this.puffs = this.puffs.filter((q) => (q.age += dt / q.life) < 1);
    this.clouds.visible = this.puffs.length > 0;
    if (!this.puffs.length) return;
    this.puffs.forEach((q, i) => {
      const { p, v } = q;
      v.multiplyScalar(Math.exp(-dt * 1.9));
      v.y += dt * 0.035;
      if (this.draw(p, v, dt, 0.75) < 0.2 && this.pull) q.age += dt * 1.6; // out it goes
      v.x += Math.sin(this.t * 1.7 + q.n * 3 + p.y * 9) * dt * 0.09, v.y += Math.sin(this.t * 1.3 + q.n * 5 + p.z * 8) * dt * 0.07;
      p.addScaledVector(v, dt);
      if (p.y > 1.38) p.y = 1.38;
      q.size += dt * (0.085 - 0.045 * q.age) * (0.7 + v.length());
      q.turn += q.spin * dt;
      a.setXYZW(i, p.x, p.y, p.z, q.size);
      b.setXYZW(i, q.n, q.age, q.dense * sm(0, 0.05, q.age) * Math.max(0, 1 - q.age) ** 1.5, q.turn);
    });
    a.needsUpdate = b.needsUpdate = true;
    this.clouds.geometry.instanceCount = this.puffs.length;
  }
  spin(dt, tip, rate) {
    const P = this.places, every = this.life / (this.n - 2), t = this.t;
    for (const q of P) {
      const { p, v } = q, k = Math.min(1, (q.age += dt) / 0.9);
      v.y += (0.24 + 0.1 * k - v.y) * Math.min(1, dt * 5);
      // straight at first, then it curls
      const s = k * k * 0.62;
      v.x += (Math.sin(p.y * 31 - t * 3.1 + q.n) + 0.7 * Math.sin(p.y * 67 + t * 2.3)) * s * dt, v.z += (Math.cos(p.y * 27 - t * 2.7 + q.n * 1.3) + 0.7 * Math.sin(p.y * 59 - t * 1.9)) * s * dt;
      v.x *= 1 - Math.min(1, dt * 1.6), v.z *= 1 - Math.min(1, dt * 1.6);
      this.draw(p, v, dt, 0.7 * k);
      v.x -= dt * 1.1 * sm(1.08, 1.3, p.y); // along the roof to the back, not into the pillar
      p.addScaledVector(v, dt);
    }
    while (P.length && P[0].age > this.life) P.shift();
    // the newest place stays on the tip; a new one is left behind every so often
    const last = P.at(-1);
    if (tip) {
      if (last && this.held) last.p.copy(tip), (last.age = 0), last.v.set(0, 0.1, 0), (last.rate = rate);
      if (!last || !this.held || (this.next -= dt) <= 0) {
        P.push({ p: tip.clone(), v: V(0, 0.1, 0), age: 0, rate, n: t * 0.9, at: (this.run = (this.run || 0) + every * 0.3) });
        this.next = every;
      }
    }
    this.held = !!tip;
    while (P.length > this.n) P.shift();
    this.thread.visible = P.length > 1;
    if (P.length < 2) return;
    const [A, B, C] = this.td.map((a) => a.array);
    for (let s = 0; s < this.strands; s++) for (let i = 0; i < this.n; i++) {
      // unused places wait at the oldest one, unseen
      const j = Math.max(0, P.length - this.n + i), q = P[Math.max(0, i - (this.n - P.length))], u = P[Math.max(0, j - 1)].p, w = P[Math.min(P.length - 1, j + 1)].p, o = (s * this.n + i) * 2;
      const old = q.age / this.life, off = s * old * old * 0.05, dx = off * Math.sin(q.n * 7 + old * 9), dz = off * Math.cos(q.n * 6 + old * 7);
      const wide = 0.0011 + 0.0145 * old ** 1.35 * (s ? 1.35 : 1), gone = Math.hypot(w.x - u.x, w.y - u.y, w.z - u.z) / (every * 2), thin = 1 / (1 + Math.max(0, gone - 0.35) * 2.2);
      const dense = i < this.n - P.length ? 0 : q.rate * thin * (s ? 0.34 : 0.5) * (1 - old) ** 1.3 * sm(1.4, 1.22, q.p.y) * (s ? sm(0.05, 0.3, old) : 1);
      for (let k = 0; k < 2; k++) {
        const a = (o + k) * 3, c = (o + k) * 4;
        (A[a] = q.p.x + dx), (A[a + 1] = q.p.y), (A[a + 2] = q.p.z + dz);
        (B[a] = w.x - u.x), (B[a + 1] = w.y - u.y + 1e-5), (B[a + 2] = w.z - u.z);
        (C[c] = k * 2 - 1), (C[c + 1] = q.at + s * 0.37), (C[c + 2] = wide), (C[c + 3] = dense);
      }
    }
    for (const a of this.td) a.needsUpdate = true;
  }
  scatter(dt) {
    const S = this.sparks, a = this.sd;
    for (const q of [...S]) {
      q.v.y -= 9.8 * dt;
      q.p.addScaledVector(q.v, dt);
      const y = this.ground + 0.02;
      if (q.p.y < y) {
        // it breaks up where it lands
        if (q === S[0]) for (let i = 0; i < 6 && S.length < 14; i++) S.push({ p: q.p.clone(), v: V((Math.random() - 0.5) * 2.4 + q.v.x * 0.3, 0.5 + Math.random() * 1.5, (Math.random() - 0.5) * 2.4 + q.v.z * 0.3), k: 0.75, life: 0.5 + Math.random() * 0.8 });
        q.p.y = y, (q.v.y *= -0.42), (q.v.x *= 0.6), (q.v.z *= 0.6);
      }
      q.life -= dt;
    }
    this.sparks = S.filter((q) => q.life > 0);
    for (let i = 0; i < 14; i++) {
      const q = this.sparks[i];
      q ? a.setXYZW(i, q.p.x, q.p.y, q.p.z, q.k * Math.min(1, q.life * 2.5)) : a.setXYZW(i, 0, 0, 0, 0);
    }
    a.needsUpdate = true;
    this.outside.visible = this.sparks.length > 0;
  }
}
