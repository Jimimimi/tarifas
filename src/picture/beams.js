// Sunlight in the air between here and there: seen where the sun gets through between the houses, missing where they stand in its way.
import * as THREE from 'three';
import { U } from '../world/materials.js';
import { half, LIN, pass } from './quad.js';

const FAR = 130; // metres looked along

export class Beams {
  constructor(csm, steps) {
    this.lights = csm.lights;
    this.out = half(4, 4);
    this.quad = pass({
      tDepth: { value: null }, clip: U.clip, m0: { value: null }, m1: { value: null }, m2: { value: null }, at: { value: csm.lights.map(() => new THREE.Matrix4()) },
      eye: { value: new THREE.Vector3() }, back: { value: new THREE.Matrix3() }, k: { value: new THREE.Vector2() }, turn: { value: 0 },
    }, /* glsl */ `
      precision highp sampler2DShadow; uniform sampler2D tDepth; uniform sampler2DShadow m0, m1, m2; uniform mat4 at[3]; uniform vec2 clip, k; uniform vec3 eye; uniform mat3 back; uniform float turn; varying vec2 u; ${LIN}
      float sun(vec3 p){
        vec3 c = (at[0] * vec4(p, 1.)).xyz; vec3 e = abs(c - .5); if (max(e.x, max(e.y, e.z)) < .49) return texture(m0, c);
        c = (at[1] * vec4(p, 1.)).xyz; e = abs(c - .5); if (max(e.x, max(e.y, e.z)) < .49) return texture(m1, c);
        c = (at[2] * vec4(p, 1.)).xyz; e = abs(c - .5); return max(e.x, max(e.y, e.z)) < .49 ? texture(m2, c) : 1.;
      }
      void main(){
        vec3 v = vec3((u * 2. - 1.) * k, -1.); float z = min(lin(textureLod(tDepth, u, 0.).r), 4e4), l = length(v), end = min(z * l, ${FAR}.), sum = 0.;
        if (z < .355) { gl_FragColor = vec4(0.); return; }
        vec3 d = back * v / l; float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy + turn, vec2(.06711056, .00583715))));
        // closer together near by, where the edges of a beam are sharp
        for (int i = 0; i < ${steps}; i++) { float a = float(i) / ${steps}., b = (float(i) + 1.) / ${steps}., t = mix(a * a, b * b, j); sum += sun(eye + d * end * t) * (b * b - a * a); }
        gl_FragColor = vec4(sum * end / ${FAR}., min(z, 6e4), 0., 1.);
      }`);
  }
  setSize(w, h) {
    this.out.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
  }
  render(r, depth, camera, k) {
    const u = this.quad.u;
    if (this.lights.some((l) => !l.shadow.map)) return;
    this.lights.forEach((l, i) => ((u['m' + i].value = l.shadow.map.depthTexture), u.at.value[i].copy(l.shadow.matrix)));
    u.tDepth.value = depth;
    u.eye.value.copy(camera.position);
    u.back.value.setFromMatrix4(camera.matrixWorld);
    u.k.value.copy(k);
    u.turn.value = U.turn.value;
    this.quad.draw(r, this.out);
  }
}
