// Frame pipeline: city -> glass and cabin on top -> bloom -> tone mapping -> grade.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { U } from './world/materials.js';
import { NEW } from './look.js';
import { ambient, AMBIENT_GLSL } from './world/ambient.js';

const FS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/** Lays the cabin over the street, with soft contact shadows where surfaces meet. */
class ComposePass extends Pass {
  constructor(view) {
    super();
    this.v = view;
    this.ao = new THREE.WebGLRenderTarget(4, 4, { format: THREE.RedFormat, depthBuffer: false });
    this.occ = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tDepth: { value: null }, inv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false,
      vertexShader: FS,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDepth; uniform mat4 inv, proj; uniform vec2 px; varying vec2 u;
        // whole texels only: reading between them makes slanted surfaces shade themselves in stripes
        vec3 at(ivec2 q){ q = clamp(q, ivec2(0), textureSize(tDepth, 0) - 1); vec4 c = inv * vec4(vec3((vec2(q) + .5) * px, texelFetch(tDepth, q, 0).r) * 2. - 1., 1.); return c.xyz / c.w; }
        void main(){
          ivec2 o = ivec2(gl_FragCoord.xy) * 2;
          if (texelFetch(tDepth, o, 0).r >= 1.) { gl_FragColor = vec4(1.); return; }
          vec3 p = at(o), r = at(o + ivec2(1, 0)) - p, l = p - at(o - ivec2(1, 0)), t = at(o + ivec2(0, 1)) - p, b = p - at(o - ivec2(0, 1));
          vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
          vec2 g = mod(floor(gl_FragCoord.xy), 4.);
          // sixteen even turns per tile, which the 4x4 blur cancels exactly
          vec2 hi = floor(g / 2.), lo = mod(g, 2.);
          float spin = (4. * mod(2. * lo.x + 3. * lo.y, 4.) + mod(2. * hi.x + 3. * hi.y, 4.)) * .3927, occ = 0.;
          for (int i = 0; i < 18; i++) {
            float k = (float(i) + .5) / 18., a = spin + float(i) * 2.39996, R = mix(.004, .15, k * k);
            vec3 v = at(o + ivec2(round(vec2(cos(a) * proj[0][0], sin(a) * proj[1][1]) * .5 * R / -p.z / px))) - p;
            float d2 = dot(v, v);
            occ += max(0., dot(v, n) * inversesqrt(d2 + 1e-7) - .1) / (1. + d2 * 70.);
          }
          gl_FragColor = vec4(clamp(1. - occ / 18. * 2.1, 0., 1.));
        }`,
    }));
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { t: { value: null }, c: { value: null }, ao: { value: null }, tDepth: { value: null }, px: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false,
      vertexShader: FS,
      fragmentShader: /* glsl */ `
        uniform sampler2D t, c, ao, tDepth; uniform vec2 px; varying vec2 u;
        float lin(float d){ return .36 / (12. - d * 11.97); }
        void main(){
          vec4 cab = texture2D(c, u);
          float z = lin(texture2D(tDepth, u).r), s = 0., w = 1e-4;
          vec2 cell = floor(u / px - .5) + .5;
          for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) {
            vec2 q = (cell + vec2(x, y) + 1.) * px;
            float k = 1. / (1e-3 + abs(lin(texture2D(tDepth, q).r) - z) / z);
            s += texture2D(ao, q).r * k; w += k;
          }
          float o = s / w;
          // light bouncing in corners keeps some warmth
          vec3 shade = mix(pow(vec3(o), vec3(1.25, 1.32, 1.38)), vec3(1.), step(.99999, texture2D(tDepth, u).r));
          gl_FragColor = vec4(min(mix(texture2D(t, u).rgb, cab.rgb * shade, cab.a), vec3(60.)), 1.);
        }`,
    }));
  }
  setSize(w, h) {
    this.ao.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
  }
  render(renderer, write) {
    const v = this.v, q = this.quad.material.uniforms, o = this.occ.material.uniforms;
    v.glass.tWorld.value = v.air.out.texture;
    renderer.setRenderTarget(v.cab);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.autoClear = false;
    renderer.render(v.cabin, v.cabinCamera);
    renderer.autoClear = true;
    renderer.setClearColor(0x000000, 1);
    o.tDepth.value = q.tDepth.value = v.cab.depthTexture;
    o.inv.value.copy(v.cabinCamera.projectionMatrixInverse);
    o.proj.value.copy(v.cabinCamera.projectionMatrix);
    o.px.value.set(1 / v.cab.width, 1 / v.cab.height);
    renderer.setRenderTarget(this.ao);
    this.occ.render(renderer);
    q.t.value = v.air.out.texture;
    q.c.value = v.cab.texture;
    q.ao.value = this.ao.texture;
    q.px.value.set(1 / this.ao.width, 1 / this.ao.height);
    renderer.setRenderTarget(write);
    this.quad.render(renderer);
  }
}

/** Darkens corners and contacts in the street image, then lays Attic haze over the distance. */
class Air {
  constructor() {
    this.ao = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.out = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.out.texture.generateMipmaps = false;
    const common = { tDepth: { value: null }, inv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() }, clip: U.clip };
    this.occ = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: common, depthTest: false, depthWrite: false, vertexShader: FS,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDepth; uniform mat4 proj; uniform vec2 px, clip; varying vec2 u;
        float lin(float d){ return clip.x * clip.y / (clip.y - d * (clip.y - clip.x)); }
        vec3 at(ivec2 q){ q = clamp(q, ivec2(0), textureSize(tDepth, 0) - 1); float z = lin(texelFetch(tDepth, q, 0).r); vec2 c = ((vec2(q) + .5) * px * 2. - 1.) / vec2(proj[0][0], proj[1][1]); return vec3(c * z, -z); }
        void main(){
          ivec2 o = ivec2(gl_FragCoord.xy) * 2;
          vec3 p = at(o);
          if (-p.z > 260.) { gl_FragColor = vec4(1., -p.z, 0., 1.); return; }
          vec3 r = at(o + ivec2(1, 0)) - p, l = p - at(o - ivec2(1, 0)), t = at(o + ivec2(0, 1)) - p, b = p - at(o - ivec2(0, 1));
          vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
          vec2 g = mod(floor(gl_FragCoord.xy), 4.), hi = floor(g / 2.), lo = mod(g, 2.);
          float spin = (4. * mod(2. * lo.x + 3. * lo.y, 4.) + mod(2. * hi.x + 3. * hi.y, 4.)) * .3927, occ = 0.;
          p += n * (-p.z) * .0012;
          for (int i = 0; i < 10; i++) {
            float k = (float(i) + .5) / 10., a = spin + float(i) * 2.39996, R = mix(.05, 2.6, k * k);
            vec2 s = vec2(cos(a) * proj[0][0], sin(a) * proj[1][1]) * .5 * R / -p.z;
            s *= min(1., .16 / max(abs(s.x), abs(s.y)));
            vec3 v = at(o + ivec2(round(s / px))) - p; float d2 = dot(v, v);
            occ += max(0., dot(v, n) * inversesqrt(d2 + 1e-5) - .12) / (1. + d2 * .55);
          }
          gl_FragColor = vec4(mix(clamp(1. - occ / 10. * 2.3, 0., 1.), 1., smoothstep(160., 260., -p.z)), -p.z, 0., 1.);
        }`,
    }));
    this.mix = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { t: { value: null }, ao: { value: null }, tDepth: { value: null }, clip: U.clip, sunV: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, air: { value: new THREE.Color() }, thick: { value: 0 }, k: { value: new THREE.Vector2() }, upV: { value: new THREE.Vector3() }, eyeY: { value: 0 } },
      depthTest: false, depthWrite: false, vertexShader: FS,
      fragmentShader: /* glsl */ `
        uniform sampler2D t, ao, tDepth; uniform vec2 clip, k; uniform vec3 sunV, sunCol, air, upV; uniform float thick; varying vec2 u;
        float lin(float d){ return clip.x * clip.y / (clip.y - d * (clip.y - clip.x)); }
        void main(){
          vec3 c = texture2D(t, u).rgb; float d = texture2D(tDepth, u).r, z = lin(d);
          ivec2 o = ivec2(gl_FragCoord.xy) / 2 , m = textureSize(ao, 0) - 1; float s = 0., w = 1e-4;
          for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) {
            vec2 q = texelFetch(ao, clamp(o + ivec2(x, y) + 1, ivec2(0), m), 0).rg;
            float e = 1. / (2e-3 + abs(q.g - z) / z); s += q.r * e; w += e;
          }
          // sunlit and glowing surfaces keep more of their light
          float lum = dot(c, vec3(.3, .55, .15)), occ = mix(s / w, 1., .55 * smoothstep(.55, 1.8, lum));
          c *= pow(vec3(occ), vec3(1.2, 1.28, 1.34));
          vec3 v = normalize(vec3((u * 2. - 1.) * k, -1.));
          float toSun = max(dot(v, sunV), 0.), up = dot(v, upV), dist = z / -v.z;
          float hazy = d >= 1. ? 0. : 1. - exp(-dist * thick * mix(1., .35, clamp(up * 4., 0., 1.)));
          vec3 glow = air + sunCol * (pow(toSun, 5.) * .16 + pow(toSun, 40.) * .22);
          c = mix(c, glow, hazy);
          // light scattered in front of everything when you look towards a low sun
          c += sunCol * pow(toSun, 9.) * .035 * (1. - hazy);
          gl_FragColor = vec4(c, 1.);
        }`,
    }));
  }
  setSize(w, h) {
    this.ao.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    this.out.setSize(w, h);
  }
  render(r, src, camera, sky) {
    const o = this.occ.material.uniforms, m = this.mix.material.uniforms;
    o.tDepth.value = m.tDepth.value = src.depthTexture;
    o.proj.value.copy(camera.projectionMatrix);
    o.px.value.set(1 / src.width, 1 / src.height);
    r.setRenderTarget(this.ao);
    this.occ.render(r);
    m.t.value = src.texture;
    m.ao.value = this.ao.texture;
    m.k.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5]);
    m.sunV.value.copy(U.sun.value).transformDirection(camera.matrixWorldInverse);
    m.upV.value.set(0, 1, 0).transformDirection(camera.matrixWorldInverse);
    m.sunCol.value.copy(sky.uniforms.sunCol.value).multiplyScalar(sky.uniforms.glow.value);
    m.air.value.copy(sky.scene.fog.color);
    m.thick.value = sky.haze;
    r.setRenderTarget(this.out);
    this.mix.render(r);
  }
}

/** The driver's eyes: measures how bright the street looks and how much daylight reaches the car, and lets the picture follow. */
class Eyes {
  constructor() {
    this.out = new THREE.WebGLRenderTarget(1, 1, { type: THREE.FloatType, depthBuffer: false });
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, vertexShader: FS, uniforms: { ...ambient.uniforms, t: { value: null }, at: { value: new THREE.Vector3() } },
      fragmentShader: `${AMBIENT_GLSL} uniform sampler2D t; uniform vec3 at;
        void main(){
          float s = 0., w = 0.;
          for (int y = 0; y < 5; y++) for (int x = 0; x < 9; x++) {
            vec2 q = (vec2(x, y) + .5) / vec2(9., 5.); float k = 1.2 - length(q - vec2(.5, .45));
            s += k * log(clamp(dot(textureLod(t, q, 6.).rgb, vec3(.2126, .7152, .0722)), .002, 1.6)); w += k;
          }
          ambientAt(at, vec3(0., 1., 0.));
          gl_FragColor = vec4(s / w, dot(ambientE(vec3(0., 1., 0.)), vec3(.2126, .7152, .0722)), aOpen, ambK);
        }`,
    }));
    Object.assign(this, { adapt: 1, light: 1, open: 1, n: 0, seen: null, buf: new Float32Array(4) });
  }
  look(r, src, at, dt, night) {
    if (this.n++ % 6 === 0 && !this.busy) {
      const u = this.quad.material.uniforms;
      u.t.value = src.texture;
      u.at.value.copy(at);
      r.setRenderTarget(this.out);
      this.quad.render(r);
      this.busy = true;
      r.readRenderTargetPixelsAsync(this.out, 0, 0, 1, 1, this.buf).then((b) => ((this.seen = Array.from(b)), (this.busy = false)), () => (this.busy = false));
    }
    if (!this.seen || !Number.isFinite(this.seen[0])) return;
    const want = THREE.MathUtils.clamp(Math.pow(0.25 / Math.exp(this.seen[0]), 0.8), 0.8, THREE.MathUtils.lerp(3.6, 1.6, night));
    // eyes open slowly to the dark and close quickly against the light
    this.adapt *= Math.exp(Math.log(want / this.adapt) * Math.min(1, dt * (want < this.adapt ? 3 : 1.6)));
    const k = Math.min(1, dt * 3);
    this.open += ((this.seen[3] > 0.5 ? this.seen[2] : 1) - this.open) * k;
  }
}

export class View {
  constructor(renderer, scene, camera, q) {
    Object.assign(this, { renderer, scene, camera, q });
    this.air = new Air();
    if (NEW) this.eyes = new Eyes();
    this.pair = [];
    this.rear = new THREE.WebGLRenderTarget(768, 232, { type: THREE.HalfFloatType, samples: 2 });
    this.rearCab = new THREE.WebGLRenderTarget(768, 232, { type: THREE.HalfFloatType, samples: 4 }); // seats and passenger, for the inside mirror only
    this.rearCam = new THREE.PerspectiveCamera(17, 768 / 232, 0.05, 420);
    this.rearCabCam = this.rearCam.clone();
    this.composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }));
    this.composer.addPass(new ComposePass(this));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.2, 0.5, 1.2);
    this.composer.addPass(this.bloom);
    this.grade = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, time: U.time, shake: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse; uniform float time; varying vec2 u;
        void main(){
          // film response, screen colours, then the grade, all in one go
          vec3 c = linearToOutputTexel(vec4(toneMapping(texture2D(tDiffuse, u).rgb), 1.)).rgb;
          float l = dot(c, vec3(.2126, .7152, .0722));
          c = max(mix(vec3(l), c, 1.15), 0.);
          c = mix(c, c * c * (3. - 2. * c), .62);
          // shade leans blue, light leans gold
          float m = dot(c, vec3(.2126, .7152, .0722));
          c *= mix(vec3(.985, 1., 1.02), vec3(1.03, 1.003, .95), smoothstep(.12, .75, m));
          vec2 d = u - .5;
          c *= 1. - dot(d, d) * .3;
          float n = fract(sin(dot(u * vec2(1920., 1080.) + fract(time) * 71., vec2(12.9898, 78.233))) * 43758.5453);
          c += (n - .5) * .014;
          gl_FragColor = vec4(c, 1.);
        }`,
    });
    this.composer.addPass(this.grade);
    this.frame = 0;
    this.scale = 1;
    this.slow = 0;
    this.resize();
  }

  resize() {
    const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio, this.q.pixelRatio) * this.scale;
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(pr);
    this.composer.setSize(w, h);
    this.bloom.setSize(w * pr * 0.5, h * pr * 0.5); // glow is soft anyway
    // Made afresh each time: resizing a target that owns a depth texture leaves it broken.
    const W = Math.round(w * pr), H = Math.round(h * pr);
    const target = (mips) => {
      const t = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.q.msaa, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
      if (mips) (t.texture.generateMipmaps = true), (t.texture.minFilter = THREE.LinearMipmapLinearFilter);
      return t;
    };
    for (const t of [...this.pair, this.cab]) t?.depthTexture.dispose(), t?.dispose();
    this.pair = [target(true), target(true)];
    this.current = this.pair[0];
    this.cab = target(false);
    this.air.setSize(W, H);
    for (const cam of [this.camera, this.cabinCamera]) {
      if (!cam) continue;
      cam.aspect = w / h;
      // narrow windows get a taller lens so the mirror and pillar stay in sight
      cam.fov = Math.min(80, Math.max(54, THREE.MathUtils.radToDeg(2 * Math.atan(0.74 / cam.aspect))));
      cam.updateProjectionMatrix();
    }
  }

  /** Trades resolution for smoothness, slowly enough not to be noticed. */
  adapt(ms) {
    if (document.hidden || ms > 200) return;
    const most = this.q.slow || 19.5; // phones aim for thirty pictures a second
    this.slow += ms > most ? 1 : ms < most * 0.72 ? -0.4 : -this.slow * 0.02;
    const to = this.slow > 50 ? this.scale * 0.88 : this.slow < -160 ? this.scale * 1.07 : 0;
    if (!to) return;
    this.slow = 0;
    const next = Math.min(1, Math.max(0.5, to));
    if (Math.abs(next - this.scale) > 0.01) (this.scale = next), this.resize();
  }

  render(dt, hooks) {
    const r = this.renderer;
    this.frame++;
    this.csm.lights.forEach((l, i) => {
      l.shadow.autoUpdate = false;
      l.shadow.needsUpdate = this.frame < 5 || i === 0 || this.frame % (i * 2 + 1) === i;
    });
    if (this.cabin && this.frame % 3 === 0) {
      const auto = r.shadowMap.autoUpdate;
      r.shadowMap.autoUpdate = false;
      const keep = U.prevColor.value;
      U.prevColor.value = this.black ??= new THREE.DataTexture(new Uint8Array(4), 1, 1);
      if (!this.black.version) this.black.needsUpdate = true;
      r.setRenderTarget(this.rear);
      r.clear();
      hooks.beforeRear?.();
      r.render(this.scene, this.rearCam);
      r.setRenderTarget(this.rearCab);
      r.setClearColor(0x000000, 0);
      r.render(this.cabin, this.rearCabCam);
      r.setClearColor(0x000000, 1);
      hooks.afterRear?.();
      U.prevColor.value = keep;
      r.shadowMap.autoUpdate = auto;
    }
    const prev = this.current;
    this.current = prev === this.pair[0] ? this.pair[1] : this.pair[0];
    U.prevColor.value = prev.texture;
    U.prevDepth.value = prev.depthTexture;
    r.setRenderTarget(this.current);
    r.render(this.scene, this.camera);
    this.air.render(r, this.current, this.camera, this.sky);
    U.prevVP.value.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    if (this.eyes) {
      this.eyes.look(r, this.current, this.camera.position, dt, U.night.value);
      r.toneMappingExposure = this.sky.exposure * this.eyes.adapt;
      this.sky.uniforms.dim.value = Math.pow(Math.max(1, this.eyes.adapt), -0.55); // as a camera's graduated filter would
    }
    this.composer.render(dt);
  }
}
