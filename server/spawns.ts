// Where a shift may start, in metres east and south of Syntagma. All within 1.2 km, so that cabs meet, and each with a main road right there.
export const SPAWNS: [name: string, x: number, z: number][] = [
  ['Σύνταγμα', 73, 40], ['Ζάππειο', -8, 302], ['Προπύλαια', -162, -535], ['Κλαυθμώνος', -338, -466], ['Ομόνοια', -610, -984], ['Βαρβάκειος', -676, -548],
  ['Κολωνάκι', 568, -335], ['Μουσείο Μπενάκη', 510, -53], ['Καλλιμάρμαρο', 450, 629], ['Ευαγγελισμός', 1078, -79], ['Μουσείο Ακρόπολης', -631, 756],
];
const ROOM = 40; // metres to the nearest cab

/** The place nearest to somebody else who is driving, but not on top of anybody. */
export function spawn(cabs: [x: number, z: number][], chance = Math.random): [name: string, x: number, z: number] {
  const near = SPAWNS.map((s) => ({ s, d: Math.min(...cabs.map(([x, z]) => Math.hypot(x - s[1], z - s[2]))) })); // Infinity when nobody is driving
  const free = near.filter((n) => n.d > ROOM).sort((a, b) => a.d - b.d);
  if (!free.length) return near.sort((a, b) => b.d - a.d)[0].s;
  return cabs.length ? free[0].s : free[Math.floor(chance() * free.length)].s;
}
