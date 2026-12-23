// Light spilling over in the lens: a little of everything, spread wider and wider, so that only what is truly bright is seen to glow.
import * as THREE from 'three';
import { half, pass } from './quad.js';

export class Glow {
  constructor(levels = 6) {
    this.steps = Array.from({ length: levels }, () => half(4, 4));
    const src = { t: { value: null } };
    const down = (first) => pass({ ...src }, /* glsl */ `uniform sampler2D t; varying vec2 u;
      ${first ? 'vec4 calm(vec3 c){ c = min(c, vec3(40.)); return vec4(c, 1.) / (1. + max(c.r, max(c.g, c.b)) * .25); }' : 'vec4 calm(vec3 c){ return vec4(c, 1.); }'}
      void main(){
        vec2 p = 1. / vec2(textureSize(t, 0));
        #define T(x, y) textureLod(t, u + p * vec2(x, y), 0.).rgb
        vec3 a = T(-2., 2.), b = T(0., 2.), c = T(2., 2.), d = T(-2., 0.), e = T(0., 0.), f = T(2., 0.), g = T(-2., -2.), h = T(0., -2.), i = T(2., -2.);
        // each group counts for less the brighter it is, or a single wet spark would flicker as a cloud
        vec4 s = calm((T(-1., 1.) + T(1., 1.) + T(-1., -1.) + T(1., -1.)) * .25) * .5 + (calm((a + b + d + e) * .25) + calm((b + c + e + f) * .25) + calm((d + e + g + h) * .25) + calm((e + f + h + i) * .25)) * .125;
        gl_FragColor = vec4(s.rgb / s.a, 1.);
      }`);
    this.first = down(true);
    this.down = down(false);
    this.up = pass({ t: { value: null }, k: { value: 1 } }, /* glsl */ `uniform sampler2D t; uniform float k; varying vec2 u;
      void main(){
        vec2 p = 1. / vec2(textureSize(t, 0));
        #define T(x, y) textureLod(t, u + p * vec2(x, y), 0.).rgb
        gl_FragColor = vec4((T(-1., 1.) + T(1., 1.) + T(-1., -1.) + T(1., -1.) + 2. * (T(0., 1.) + T(-1., 0.) + T(1., 0.) + T(0., -1.)) + 4. * T(0., 0.)) / 16. * k, 1.);
      }`, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
    this.out = this.steps[0];
    // what the sum of all steps has to be divided by
    this.share = 1 / Array.from({ length: levels }, (_, i) => WIDER ** i).reduce((a, b) => a + b);
  }
  setSize(W, H) {
    for (const t of this.steps) t.setSize((W = Math.max(2, Math.round(W / 2))), (H = Math.max(2, Math.round(H / 2))));
  }
  render(r, src) {
    const auto = r.autoClear;
    r.autoClear = false;
    this.steps.forEach((t, i) => {
      const q = i ? this.down : this.first;
      q.u.t.value = i ? this.steps[i - 1].texture : src.texture;
      q.draw(r, t);
    });
    for (let i = this.steps.length - 1; i > 0; i--) {
      this.up.u.t.value = this.steps[i].texture;
      this.up.u.k.value = WIDER;
      this.up.draw(r, this.steps[i - 1]);
    }
    r.autoClear = auto;
  }
}
const WIDER = 0.82; // how much each wider ring counts against the one inside it
