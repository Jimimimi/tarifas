// What hangs in the bus shelters: one texture with a layer for each advert that is on in /admin. Nobody waits for it: until the list is here the panels
// are blank, and when it does not come within a second and a half the game's own twelve go up. The rules are in posters.js.
import * as THREE from 'three';
import { SMALL } from '../level.js';
import { H, POSTERS, W, hang, vacant } from './posters.js';

const w = SMALL ? W / 2 : W, h = SMALL ? Math.floor(H / 2) : H, OWN = POSTERS.map((p) => p.id);
const wait = (ms) => new Promise((go) => setTimeout(go, ms));

function sheet(data, wide, high, layers) {
  const t = new THREE.DataArrayTexture(data, wide, high, layers);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  t.onUpdate = () => ((t.image.data = null), (t.onUpdate = null)); // the card has it now
  return t;
}
/** For the material: the pictures, and how many take turns, which hangs at Syntagma, which round Exarchia. */
export const adverts = { tAds: { value: sheet(new Uint8Array([226, 223, 214, 255]), 1, 1, 1) }, uAds: { value: new THREE.Vector3(1, -1, -1) } };

async function putUp(on) {
  const { layers, turns, syntagma, exarchia } = hang(on), row = w * 4, data = new Uint8Array(layers.length * row * h), c = document.createElement('canvas');
  (c.width = w), (c.height = h);
  const g = c.getContext('2d', { willReadFrequently: true });
  for (const [l, id] of layers.entries()) {
    const own = POSTERS.find((p) => p.id === id), got = own || !id ? null : await picture(id);
    await wait(0); // one picture at a time, so that the page can breathe
    g.save();
    g.scale(w / W, h / H);
    if (got) g.drawImage(got, 0, 0, W, H), got.close();
    else (own?.draw || vacant)(g);
    g.restore();
    const d = g.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y++) data.set(d.subarray(y * row, (y + 1) * row), (l * h + h - 1 - y) * row);
  }
  adverts.tAds.value.dispose();
  adverts.tAds.value = sheet(data, w, h, layers.length);
  adverts.uAds.value.set(turns, syntagma, exarchia);
}
const picture = (id) => fetch(`posters/${id}`, { signal: AbortSignal.timeout(20000) }).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((b) => createImageBitmap(b)).catch(() => null); // a blank panel then

/** Called once, when the game begins to load. */
export async function hangAdverts() {
  const asked = fetch('posters', { signal: AbortSignal.timeout(20000) }).then((r) => r.json()).then((v) => (Array.isArray(v.on) ? v.on.filter((id) => typeof id === 'string') : null)).catch(() => null);
  const soon = await Promise.race([asked, wait(1500)]);
  await putUp(soon || OWN);
  const late = !soon && (await asked);
  if (late && String(late) !== String(OWN)) await putUp(late);
}
