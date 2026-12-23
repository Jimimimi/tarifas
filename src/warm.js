// Gets the graphics card ready while the menu is up. Left to the first picture, shaders would freeze the page for
// many seconds on a first visit, and again whenever something new comes into sight.
// And everything goes to the card in small lots, each finished before the next. The first full picture used to bring
// every shape of the city at once, sixty megabytes, and a third of the iPads took their graphics back within a second of it.
import * as THREE from 'three';
import { SMALL } from './level.js';

const DRAWN = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite;
const breath = (ms) => new Promise((go) => setTimeout(go, ms));
const LOT = SMALL ? 5e6 : 24e6; // bytes

/** Until the card has done all it was told, or two seconds. */
export async function done(gl) {
  const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  for (const end = performance.now() + 2000; mark && performance.now() < end; ) {
    await breath(4);
    if (gl.isContextLost() || gl.clientWaitSync(mark, 0, 0) !== gl.TIMEOUT_EXPIRED) break;
  }
  gl.deleteSync(mark);
}

/** worlds: [target, scene, camera] each; draw() makes one full picture, mirrors and shadows included. */
export async function warmUp(renderer, worlds, draw) {
  for (const [target, scene, camera] of worlds) {
    renderer.setRenderTarget(target);
    await renderer.compileAsync(scene, camera); // side by side, away from the page
  }
  // pictures by themselves: they would come with the first thing that wears them, several at once
  for (const [, scene] of worlds) {
    const all = new Set();
    scene.traverse((o) => DRAWN(o) && [o.material].flat().forEach((m) => all.add(m)));
    for (const m of all) for (const t of pictures(renderer, m)) await give(renderer, t);
  }
  // cards finish a shader the first time it draws: a few materials at a time, in sight or not
  const lots = new Map();
  for (const [, scene] of worlds) scene.traverse((o) => DRAWN(o) && !lots.has(o.material) && lots.set(o.material, o));
  const first = [...lots.values()];
  for (let i = 0; i < first.length; i += 2) {
    await done(renderer.getContext());
    const some = new Set(first.slice(i, i + 2)), kept = [];
    for (const [, scene] of worlds) scene.traverse((o) => {
      if (!DRAWN(o)) return;
      kept.push([o, o.layers.mask, o.visible, o.frustumCulled]);
      if (some.has(o)) (o.visible = true), (o.frustumCulled = false);
      else o.layers.mask = 0;
    });
    draw();
    for (const [o, mask, visible, culled] of kept) (o.layers.mask = mask), (o.visible = visible), (o.frustumCulled = culled);
  }
  await handOver(renderer, worlds);
}

const sent = new WeakSet();
/** What a material wears that the card has not been given. */
function pictures(renderer, m) {
  const own = Object.values(m), all = Object.values(renderer.properties.get(m).uniforms || m.uniforms || {}).flatMap((u) => u.value);
  return [...own, ...all].filter((t) => t?.isTexture && !t.isRenderTargetTexture && !t.isDepthTexture && t.version > 0 && t.image?.width && !sent.has(t) && sent.add(t));
}
let owed = 0;
async function give(renderer, t) {
  renderer.initTexture(t);
  owed += t.image.width * t.image.height * (t.image.depth || 1) * 5;
  if (owed > LOT) (owed = 0), await done(renderer.getContext());
}

/** Shapes and pictures the card does not have yet, drawn where nobody sees them. */
async function handOver(renderer, worlds) {
  const given = new WeakSet(), lot = new THREE.Scene(), dot = new THREE.WebGLRenderTarget(4, 4);
  lot.matrixWorldAutoUpdate = false;
  lot.overrideMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthTest: false, depthWrite: false });
  const send = async (camera) => {
    const culled = lot.children.map((o) => o.frustumCulled), was = renderer.getRenderTarget();
    for (const o of lot.children) o.frustumCulled = false;
    renderer.setRenderTarget(dot);
    renderer.render(lot, camera);
    renderer.setRenderTarget(was);
    lot.children.forEach((o, i) => (o.frustumCulled = culled[i]));
    lot.children = [];
    await done(renderer.getContext());
  };
  for (const [, scene, camera] of worlds) {
    // the city goes on arriving meanwhile
    for (let again = 0, more = true; more && again < 8; again++) {
      const all = [];
      scene.traverseVisible((o) => (o.isMesh || o.isPoints || o.isLine) && !given.has(o) && o.layers.test(camera.layers) && all.push(o));
      more = all.length > 0;
      let bytes = 0;
      for (const o of all) {
        given.add(o);
        for (const a of [o.geometry.index, o.instanceMatrix, ...Object.values(o.geometry.attributes)]) {
          const b = a?.isInterleavedBufferAttribute ? a.data : a;
          if (b?.array && !given.has(b)) given.add(b), (bytes += b.array.byteLength);
        }
        for (const m of [o.material].flat()) for (const t of pictures(renderer, m)) await give(renderer, t);
        lot.children.push(o); // it stays where it is: this is only a list
        if (bytes > LOT) await send(camera), (bytes = 0);
      }
      if (lot.children.length) await send(camera);
    }
  }
  lot.overrideMaterial.dispose();
  dot.dispose();
}
