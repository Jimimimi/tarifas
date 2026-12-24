// Where a small town ends: whatever lies away from all houses is grass and fields, not paving. Only for towns that ask for it (`country` in tools/towns.mjs).
import ClipperLib from 'clipper-lib';
import * as G from './geo.mjs';

const SC = 100, NEAR = 30, BACK = 17; // metres: how far around a house the ground is paved, before the outline of all of them is drawn in again
export const MEADOW = 7, FIELD = 8; // kinds of ground, next to those of build-map.mjs: grass with a tree here and there, and grass on which nothing is planted

const shift = (paths, d) => {
  const o = new ClipperLib.ClipperOffset(2, 200), out = new ClipperLib.Paths();
  o.AddPaths(paths, ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon), o.Execute(out, d * SC);
  return out;
};
/** Rings of open country, cut at the edges of the chunks. A house alone in a field gets no yard of its own. */
export function country(buildings) {
  const up = (r) => { const p = r.map(([x, z]) => ({ X: Math.round(x * SC), Y: Math.round(z * SC) })); return ClipperLib.Clipper.Area(p) < 0 ? p.reverse() : p; };
  const all = [], houses = buildings.filter((b) => b.area > 40);
  for (let i = 0; i < G.NCX; i++) for (let j = 0; j < G.NCZ; j++) {
    const [x, z, s] = [G.X0 + i * G.CHUNK, G.Z0 + j * G.CHUNK, G.CHUNK], c = new ClipperLib.Clipper(), out = new ClipperLib.Paths();
    const near = houses.filter((b) => b.cx > x - 150 && b.cx < x + s + 150 && b.cz > z - 150 && b.cz < z + s + 150), built = shift(shift(near.map((b) => up(b.rings[0])), NEAR), -BACK);
    c.AddPath(up([[x, z], [x + s, z], [x + s, z + s], [x, z + s]]), ClipperLib.PolyType.ptSubject, true), c.AddPaths(built, ClipperLib.PolyType.ptClip, true);
    c.Execute(ClipperLib.ClipType.ctDifference, out, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero);
    for (const r of out) if (ClipperLib.Clipper.Area(r) > 200 * SC * SC) all.push({ ring: r.map((p) => [p.X / SC, p.Y / SC]), kind: FIELD });
  }
  return all;
}
