// The churches of the city, for a driver who crosses themself at each of them (src/cab/cross.js): where it stands, how far its walls reach, and its name.
import * as G from './geo.mjs';

const BUILT = /^(church|chapel|cathedral|monastery)$/, NAMED = /(^|\s)(Άγι|Αγί|Άγ\.|Αγ\.|Αγιο|Ιερός|Ι\. ?Ν|Ι\. ?Μ|Παναγ|Κοίμησ|Ναός|Εκκλησ|Μητρόπολ|Μεταμόρφ|Ευαγγελ|Ταξιάρχ)|Church|Chapel/;
const SAME = 45; // metres: the point on the map and the building round it, or a chapel in a churchyard

/** els: the map data. P: a place on the ground. */
export function churches(els, P) {
  const all = [];
  for (const e of els.values()) {
    const t = e.tags || {};
    if (!BUILT.test(t.building) && t.amenity !== 'place_of_worship') continue;
    if (t.religion ? t.religion !== 'christian' : !BUILT.test(t.building) && !NAMED.test(t.name || '')) continue;
    if (/ruins|archaeological_site/.test(t.historic || '') || t.building === 'ruins') continue;
    const ring = e.type === 'node' ? [e] : e.geometry || (e.members || []).filter((m) => m.role !== 'inner' && m.geometry).flatMap((m) => m.geometry);
    if (!ring.length) continue;
    const p = ring.map(P), x = p.reduce((s, q) => s + q[0], 0) / p.length, z = p.reduce((s, q) => s + q[1], 0) / p.length;
    const r = e.type === 'node' ? 5 : e.type === 'way' ? Math.sqrt(Math.abs(G.ringArea(p)) / Math.PI) : Math.max(...p.map((q) => Math.hypot(q[0] - x, q[1] - z))) * 0.7;
    if (r > 60) continue; // the grounds of a monastery, not a church
    all.push([Math.round(x), Math.round(z), Math.round(r), t.name || '']);
  }
  all.sort((a, b) => b[2] - a[2]);
  return all.filter((c, i) => !all.slice(0, i).some((o) => Math.hypot(o[0] - c[0], o[1] - c[1]) < Math.max(SAME, o[2])));
}
