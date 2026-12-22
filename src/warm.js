// Gets the graphics card ready while the menu is up. Left to the first picture, shaders would freeze the page for
// many seconds on a first visit, and again whenever something new comes into sight.
const DRAWN = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite;
const breath = () => new Promise((go) => setTimeout(go));

/** worlds: [target, scene, camera] each; draw() makes one full picture, mirrors and shadows included. */
export async function warmUp(renderer, worlds, draw) {
  for (const [target, scene, camera] of worlds) {
    renderer.setRenderTarget(target);
    await renderer.compileAsync(scene, camera); // side by side, away from the page
  }
  // cards finish a shader the first time it draws: a few materials at a time, in sight or not
  const lots = new Map();
  for (const [, scene] of worlds) scene.traverse((o) => DRAWN(o) && !lots.has(o.material) && lots.set(o.material, o));
  const first = [...lots.values()];
  for (let i = 0; i < first.length; i += 2) {
    await breath();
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
}
