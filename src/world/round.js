// What stands round the player, as seen in polished things: a small picture in all six directions, drawn from the houses, the street
// and the monuments themselves, one side at a time. Where it shows sky it is left empty, and the sky's own light takes over.
import * as THREE from 'three';

const SEEN = 4, SIZE = 256; // a layer of its own, so that only what is worth mirroring is drawn again
/** Lets a mesh be seen in car paint, shop windows and puddles. */
export const mirrored = (mesh) => (mesh.layers.enable(SEEN), mesh);

const none = new THREE.CubeTexture(Array.from({ length: 6 }, () => new THREE.DataTexture(new Uint8Array(4), 1, 1)));
none.needsUpdate = true;
/** uRound: where it was taken from, and 1 once it can be used. */
export const roundU = { tRound: { value: none }, uRound: { value: new THREE.Vector4() } };

export class Round {
  constructor(scene) {
    this.scene = scene;
    this.out = new THREE.WebGLCubeRenderTarget(SIZE, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.eye = new THREE.CubeCamera(0.5, 260, this.out);
    this.eye.children.forEach((c) => c.layers.set(SEEN));
    this.n = 0;
  }
  /** One side. The caller sees to it that shadows are not drawn again. */
  render(r, at) {
    const { eye, out, scene } = this;
    if (eye.coordinateSystem !== r.coordinateSystem) (eye.coordinateSystem = r.coordinateSystem), eye.updateCoordinateSystem();
    if (this.n % 30 === 0) scene.traverseVisible((o) => o.isLight && o.layers.enable(SEEN)); // the same lamps, or every shader would be built twice
    eye.position.copy(at).y += 0.4;
    eye.updateMatrixWorld();
    const { tRound, uRound } = roundU;
    tRound.value = none; // it cannot be read while it is drawn
    uRound.value.w = 0;
    r.setClearColor(0x000000, 0);
    r.setRenderTarget(out, this.n % 6);
    r.clear();
    r.render(scene, eye.children[this.n % 6]);
    r.setClearColor(0x000000, 1);
    this.n++;
    tRound.value = out.texture;
    uRound.value.set(eye.position.x, eye.position.y, eye.position.z, this.n > 5 ? 1 : 0);
  }
}

export const ROUND_GLSL = /* glsl */ `
#define ROUND
uniform samplerCube tRound; uniform vec4 uRound;
/** What a surface at p sees in direction r: rgb, and a = how much of it is not sky. */
vec4 roundAt(vec3 p, vec3 r, float rough){
  // the houses are taken to stand some sixteen metres away on every side, so that the picture shifts as one moves along a car or a window
  vec3 o = p - uRound.xyz; float b = dot(o, r), q = b * b - dot(o, o) + 256.;
  return textureLod(tRound, dot(o, o) < 240. ? o + r * (sqrt(q) - b) : r, sqrt(rough) * 7.);
}
float roundTrust(vec3 p){ return uRound.w * smoothstep(110., 55., distance(p, uRound.xyz)); }
`;
