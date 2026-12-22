// The sky has squared paper: vapour trails that turn corners, drawn by a very small aeroplane.
import * as THREE from 'three';
import { U } from '../world/materials.js';

const circle = (x, y, r, n = 26) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * 6.2832) * r, y + Math.sin((i / n) * 6.2832) * r]);
// each level: strokes in a square of side 2; the plane goes from one to the next without a trail
const DRAWN = [
  [[[-1.5, -0.35], [0.25, -0.35], [0.25, 0.75], [1.2, 0.75]]],
  [0, 1].flatMap((up) => Array.from({ length: 5 }, (_, i) => { const a = -1 + i * 0.5, s = i % 2 ? -1.15 : 1.15; return up ? [[a, -s], [a, s]] : [[-s, a], [s, a]]; })),
  [[[-0.35, -1], [-0.35, 1]], [[0.35, 1], [0.35, -1]], [[1, -0.35], [-1, -0.35]], [[-1, 0.35], [1, 0.35]], circle(0, 0, 0.23), [[-0.9, 0.9], [-0.5, 0.5]], [[-0.5, 0.9], [-0.9, 0.5]], circle(0.7, 0.7, 0.2), [[0.5, -0.5], [0.9, -0.9]], [[0.9, -0.5], [0.5, -0.9]], circle(0.7, 0, 0.2)],
];

function drawing(strokes) {
  const pos = [], info = [], idx = [], way = [];
  let run = 0;
  strokes.forEach((s, n) => {
    if (n) run += Math.hypot(s[0][0] - strokes[n - 1].at(-1)[0], s[0][1] - strokes[n - 1].at(-1)[1]) * 0.6;
    way.push([run, ...s[0]]);
    for (let i = 1; i < s.length; i++) {
      const [ax, ay] = s[i - 1], [bx, by] = s[i], l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l, cuts = Math.max(1, Math.ceil(l / 0.12)), v = pos.length / 3;
      for (let k = 0; k <= cuts; k++) for (const q of [-1, 1]) pos.push(ax + ((bx - ax) * k) / cuts, ay + ((by - ay) * k) / cuts, 0), info.push(run + (l * k) / cuts, q, nx, ny);
      for (let k = 0; k < cuts; k++) idx.push(v + k * 2, v + k * 2 + 1, v + k * 2 + 2, v + k * 2 + 2, v + k * 2 + 1, v + k * 2 + 3);
      way.push([(run += l), bx, by]);
    }
  });
  // the plane: body, swept wings, tail; then its two lights
  const part = (pts, kind) => { const v = pos.length / 3; for (const [x, y] of pts) pos.push(x, y, kind), info.push(-1, 0, 0, 0); for (let i = 1; i < pts.length - 1; i++) idx.push(v, v + i, v + i + 1); };
  part([[1.3, 0], [1.1, 0.12], [-1.2, 0.09], [-1.2, -0.09], [1.1, -0.12]], 1), part([[0.35, 0], [-0.55, 1.25], [-0.8, 1.25], [-0.25, 0], [-0.8, -1.25], [-0.55, -1.25]], 1), part([[-0.85, 0], [-1.25, 0.45], [-1.4, 0.45], [-1.2, 0], [-1.4, -0.45], [-1.25, -0.45]], 1);
  for (const y of [-1, 1]) part([[-0.5, y * 1.2 - 0.3], [0, y * 1.2], [-0.5, y * 1.2 + 0.3], [-1, y * 1.2]], 2);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute('info', new THREE.Float32BufferAttribute(info, 4)), g.setIndex(idx);
  return { g, way, len: run };
}

export class Trails {
  constructor(scene, sky) {
    this.all = DRAWN.map(drawing);
    this.u = { night: U.night, tNoise: U.noise, time: U.time, horizon: sky.uniforms.horizon, sunCol: sky.uniforms.sunCol, glow: sky.uniforms.glow, cover: sky.uniforms.cover, head: { value: 0 }, fade: { value: 0 }, at: { value: new THREE.Vector4() }, size: { value: 1 } };
    this.mesh = new THREE.Mesh(this.all[0].g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: /* glsl */ `
        attribute vec4 info; uniform float head, size; uniform vec4 at; varying vec4 vI; varying float vK;
        void main(){
          vec3 p = position; float old = head - info.x;
          if (p.z > .5) { vec2 d = at.zw; p = vec3(at.xy + (d * p.x + vec2(-d.y, d.x) * p.y) * .034, 0.); vI = vec4(0., position.xy, 0.); }
          else { p.xy += info.zw * info.y * (.016 + .022 * clamp(old * .3, 0., 1.)); vI = vec4(info.x, info.y, old, 0.); }
          vK = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(p * size, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tNoise; uniform vec3 horizon, sunCol; uniform float night, time, glow, fade, cover; varying vec4 vI; varying float vK;
        void main(){
          vec3 lit = horizon * .9 + sunCol * glow * .3 + vec3(.05, .058, .08) * night;
          if (vK > 1.5) { gl_FragColor = vec4(vec3(9., 8., 7.) * step(fract(time * .9 + vI.z * .1), .12), night * fade); if (gl_FragColor.r < .1) discard; return; }
          if (vK > .5) { gl_FragColor = vec4(lit * .55, fade); return; }
          if (vI.z < .03) discard;
          float n = texture2D(tNoise, vec2(vI.x * 1.7, vI.y * .11)).r, m = texture2D(tNoise, vec2(vI.x * .31, .5)).r;
          float a = smoothstep(1., .25, abs(vI.y) + (n - .5) * 1.1 * min(1., vI.z)) * (.95 - .3 * m) * smoothstep(.03, .09, vI.z);
          gl_FragColor = vec4(lit * 1.2, a * fade * mix(.95, .75, night) * (1. - .6 * cover));
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    scene.add(this.mesh);
  }
  /** Hangs the drawing in the sky in direction h, `rise` (tangent) above the horizon. */
  start(level, x, y, z, h, rise, secs) {
    const D = 1500, m = this.mesh;
    this.now = this.all[level];
    m.geometry = this.now.g;
    m.position.set(x + Math.cos(h) * D, y + D * rise, z + Math.sin(h) * D);
    m.rotation.set(0, -h - Math.PI / 2, 0, 'YXZ');
    m.rotation.x = 0.5; // leans back like the page of a notebook
    this.u.size.value = D * 0.115;
    Object.assign(this, { secs, t: secs * 0.1, over: 0 });
    m.visible = true;
  }
  /** False once it has blown away. */
  update(dt) {
    const { now, u, mesh } = this;
    if (!mesh.visible || !now) return false;
    this.t += dt;
    const k = Math.min(1, this.t / this.secs), run = k * (now.len + 0.02), i = Math.max(1, now.way.findIndex((w) => w[0] >= run)), [ra, ax, ay] = now.way[i - 1], [rb, bx, by] = now.way[i], q = Math.min(1, (run - ra) / (rb - ra || 1)), l = Math.hypot(bx - ax, by - ay) || 1;
    u.head.value = this.t < this.secs ? run : run + (this.t - this.secs) * 0.1;
    u.at.value.set(ax + (bx - ax) * q, ay + (by - ay) * q, (bx - ax) / l, (by - ay) / l);
    if (k >= 1) u.at.value.x = 99;
    u.fade.value = Math.min(1, this.t, (this.secs + 45 - this.t) / 12);
    if (u.fade.value <= 0) mesh.visible = false;
    return mesh.visible;
  }
}
