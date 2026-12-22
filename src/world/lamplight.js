// Night light of the streets: every lamp, kiosk and shop window near the player is splatted into one small map
// that all materials read, so walls, trees, people and cars really stand in pools of light.
import * as THREE from 'three';

const N = 256; // metres and texels across
const COLOURS = { amber: [6.6, 3.3, 1.15], white: [4.9, 4.3, 3.4] };

export class LampLight {
  constructor() {
    this.sum = new Float32Array(N * N * 4);
    this.half = new Uint16Array(N * N * 4);
    this.tex = new THREE.DataTexture(this.half, N, N, THREE.RGBAFormat, THREE.HalfFloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter;
    this.tex.needsUpdate = true;
    this.at = { value: new THREE.Vector3(1e6, 0, 0) }; // centre x, z and reference height
    this.map = { value: this.tex };
    this.version = -1;
  }

  /** Lamps of a freshly mounted chunk: [x, y, z, reach, r, g, b] in world metres. */
  static ofChunk(lamps, glows, ox, oz) {
    const out = [];
    for (let k = 0; k < lamps.length; k += 16) {
      const m = lamps, x = m[k] * 1.8 + m[k + 4] * 7.1 + m[k + 12], z = m[k + 2] * 1.8 + m[k + 6] * 7.1 + m[k + 14];
      const big = Math.hypot(m[k], m[k + 2]) > 1.1, c = big || Math.abs(Math.floor(m[k + 12] * 0.05) + Math.floor(m[k + 14] * 0.05)) % 9 === 0 ? COLOURS.white : COLOURS.amber;
      out.push(ox + x, m[k + 13], oz + z, big ? 8.8 : 7, ...c);
    }
    for (let k = 0; k < glows.length; k += 7) out.push(ox + glows[k], glows[k + 1], oz + glows[k + 2], ...glows.slice(k + 3, k + 7));
    return out;
  }

  update(x, z, chunks, version, H) {
    if (version === this.version && Math.abs(x - this.at.value.x) < 14 && Math.abs(z - this.at.value.y) < 14) return;
    this.version = version;
    const cx = Math.round(x), cz = Math.round(z), base = H(cx, cz), S = this.sum.fill(0), x0 = cx - N / 2, z0 = cz - N / 2;
    this.at.value.set(cx, cz, base);
    for (const c of chunks) {
      const L = c.d?.glows;
      if (!L) continue;
      for (let k = 0; k < L.length; k += 7) {
        const h = L[k + 3], R = h * 3.4, u = L[k] - x0 - 0.5, v = L[k + 2] - z0 - 0.5;
        if (u < -R || v < -R || u > N + R || v > N + R) continue;
        const lum = L[k + 4] * 0.4 + L[k + 5] * 0.4 + L[k + 6] * 0.2, dy = L[k + 1] - base;
        for (let j = Math.max(0, Math.ceil(v - R)); j <= Math.min(N - 1, v + R); j++)
          for (let i = Math.max(0, Math.ceil(u - R)); i <= Math.min(N - 1, u + R); i++) {
            const d2 = ((i - u) * (i - u) + (j - v) * (j - v)) / (h * h), edge = 1 - d2 / 11.56;
            if (edge <= 0) continue;
            const w = Math.min(1, edge * 1.6) / ((1 + d2) * Math.sqrt(1 + d2)), q = (j * N + i) * 4;
            S[q] += L[k + 4] * w;
            S[q + 1] += L[k + 5] * w;
            S[q + 2] += L[k + 6] * w;
            S[q + 3] += lum * w * dy;
          }
      }
    }
    for (let q = 0; q < S.length; q++) this.half[q] = THREE.DataUtils.toHalfFloat(Math.max(-60000, Math.min(60000, S[q])));
    this.tex.needsUpdate = true;
  }
}

export const LAMP_GLSL = /* glsl */ `
uniform sampler2D tLamp; uniform vec3 uLampAt; uniform float uLampOn;
float fLampK = 1.;
vec3 lampLight(vec3 wp, vec3 n){
  if (uLampOn < .01) return vec3(0.);
  vec2 q = (wp.xz - uLampAt.xy) / ${N}. + .5, e = abs(q - .5);
  float rim = smoothstep(.49, .42, max(e.x, e.y));
  if (rim <= 0.) return vec3(0.);
  const vec3 W = vec3(.4, .4, .2);
  vec4 c = texture2D(tLamp, q + n.xz * (1.5 / ${N}.));
  float lum = dot(c.rgb, W) + 1e-3, t = 2. / ${N}.;
  vec2 g = vec2(dot(texture2D(tLamp, q + vec2(t, 0.)).rgb - texture2D(tLamp, q - vec2(t, 0.)).rgb, W), dot(texture2D(tLamp, q + vec2(0., t)).rgb - texture2D(tLamp, q - vec2(0., t)).rgb, W)) / lum;
  g /= length(g) + .3;
  float h = wp.y - uLampAt.z - c.a / lum;
  // brighter towards the lantern, dying away quickly above it
  float v = h < 6.5 ? 1. + .05 * max(h, 0.) : 1.32 * exp((6.5 - h) * .34);
  float side = .16 + .62 * max(dot(n.xz, g), 0.);
  float f = n.y > 0. ? mix(side, 1. - .5 * smoothstep(5., 9., h), n.y) : mix(side, .1, -n.y);
  return c.rgb * f * v * rim * uLampOn * .3183;
}
`;
