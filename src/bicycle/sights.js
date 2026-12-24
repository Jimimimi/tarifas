// Where one can ride to in the car-free centre, and the way there.

/** Name, [x, z] in metres, and what one hears on arriving. */
export const SIGHTS = [
  { el: 'Σύνταγμα', at: [76, 0], says: 'Η Βουλή απέναντι χτίστηκε για παλάτι του Όθωνα.' },
  { el: 'Ομόνοια', at: [-598, -956], says: 'Το σιντριβάνι της είναι του 2020.' },
  { el: 'Μουσείο Ακρόπολης', at: [-571, 765], says: 'Άνοιξε το 2009, στους πρόποδες του βράχου.' },
  { el: 'Μοναστηράκι', at: [-806, -66], says: 'Το όνομα το έδωσε το μοναστήρι της Παντάνασσας.' },
  { el: 'Αρχαιολογικό Μουσείο', at: [-194, -1504], says: 'Μέσα είναι και ο μηχανισμός των Αντικυθήρων.' },
  { el: 'Θησείο', at: [-1271, -140], says: 'Ο ναός στον λόφο είναι του Ηφαίστου, όχι του Θησέα.' },
  { el: 'Προπύλαια', at: [-156, -539], says: 'Πανεπιστήμιο, Ακαδημία και Βιβλιοθήκη: τα σχεδίασαν οι αδελφοί Χάνσεν.' },
  { el: 'Ζάππειο', at: [-9, 303], says: 'Πίσω από τα δέντρα του κήπου. Εκεί έγινε η ξιφασκία στους Αγώνες του 1896.' },
  { el: 'Μουσείο Μπενάκη', at: [487, -55], says: 'Ήταν το σπίτι της οικογένειας Μπενάκη.' },
  { el: 'Βαρβάκειος Αγορά', at: [-628, -539], says: 'Η μεγάλη αγορά της πόλης για κρέας και ψάρι.' },
  { el: 'Πλατεία Εξαρχείων', at: [-18, -1199], says: 'Στη γωνία στέκει η «Μπλε πολυκατοικία» του μεσοπολέμου.' },
  { el: 'Πλατεία Κλαυθμώνος', at: [-318, -438], says: 'Εδώ έκλαιγαν, λένε, οι απολυμένοι υπάλληλοι.' },
  { el: 'Δεξαμενή', at: [568, -336], says: 'Εδώ είναι η δεξαμενή του υδραγωγείου του Αδριανού.' },
];

const DEAR = [0, 1.35, 1, 1.1]; // what a metre counts in a street for walking, for bicycles, and for buses
const open = (e) => !!e.calm && e.cls < 6; // no stairs
const cost = (e) => e.len * (e.plan?.bike ? 1 : DEAR[e.calm]) * (e.cls > 4 ? 1.3 : 1);

/** The streets that hang together: from an odd end of one that does not, nobody would get anywhere. */
const joined = new WeakMap();
function net(nav) {
  if (joined.has(nav)) return joined.get(nav);
  let most = 0, best = null;
  const seen = new Set();
  for (const e of nav.edges) {
    if (!open(e) || seen.has(e)) continue;
    const all = new Set([e]);
    let sum = 0;
    for (const q of all) { // it grows while we go through it
      seen.add(q), (sum += q.len);
      for (const n of [q.a, q.b]) for (const o of nav.nodes[n].all) if (open(o)) all.add(o);
    }
    if (sum > most) (most = sum), (best = all);
  }
  joined.set(nav, best);
  return best;
}

/** The ways to one place from everywhere in the centre. Bicycles mind no one-way sign here. */
export class Ways {
  constructor(nav, [x, z]) {
    this.nav = nav;
    const hit = nav.nearest(x, z, 260, (e) => net(nav).has(e));
    this.goal = { x: hit.x, z: hit.z, e: hit.e, s: hit.s };
    this.left = new Map(); // node -> what is left from there
    this.next = new Map(); // node -> the street to take, or nothing where the goal is in the next one
    const share = cost(hit.e) / hit.e.len, todo = [[hit.s * share, hit.e.a], [(hit.e.len - hit.s) * share, hit.e.b]];
    for (const [d, n] of todo) this.left.set(n, Math.min(d, this.left.get(n) ?? Infinity));
    while (todo.length) {
      let k = 0;
      for (let i = 1; i < todo.length; i++) if (todo[i][0] < todo[k][0]) k = i;
      const [d, n] = todo[k];
      (todo[k] = todo.at(-1)), todo.pop();
      if (d > this.left.get(n)) continue;
      for (const e of nav.nodes[n].all || []) {
        if (!open(e)) continue;
        const o = e.a === n ? e.b : e.a, q = d + cost(e);
        if (q < (this.left.get(o) ?? Infinity)) this.left.set(o, q), this.next.set(o, e), todo.push([q, o]);
      }
    }
  }
  /** From a place to the goal: { pts, dist }, or null for whoever is not in the centre. */
  from(x, z) {
    const { nav, goal } = this, on = nav.nearest(x, z, 60, (e) => net(nav).has(e));
    if (!on) return null;
    const pts = [], share = cost(on.e) / on.e.len;
    let dist = 0;
    const along = (e, s0, s1) => {
      const l = Math.abs(s1 - s0), n = Math.max(1, Math.ceil(l / 10));
      for (let k = 0; k <= n; k++) pts.push(nav.at(e, s0 + ((s1 - s0) * k) / n).slice(0, 2));
      dist += l;
    };
    const a = on.s * share + this.left.get(on.e.a), b = (on.e.len - on.s) * share + this.left.get(on.e.b);
    if (on.e === goal.e && Math.abs(goal.s - on.s) * share <= Math.min(a, b)) return along(on.e, on.s, goal.s), { pts, dist };
    let n = a < b ? on.e.a : on.e.b;
    along(on.e, on.s, a < b ? 0 : on.e.len);
    for (let e; (e = this.next.get(n)); ) along(e, e.a === n ? 0 : e.len, e.a === n ? e.len : 0), (n = e.a === n ? e.b : e.a);
    along(goal.e, goal.e.a === n ? 0 : goal.e.len, goal.s);
    return { pts, dist };
  }
}
