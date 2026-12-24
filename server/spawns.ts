// Where a shift may start, in metres east and south of the middle of each city. All within 1.2 km, so that cabs meet, and each with a main road right there.
import { HOME } from '../tools/cities.mjs';

export type Spawn = [name: string, x: number, z: number];
export const SPAWNS: Record<string, Spawn[]> = {
  athens: [
    ['Σύνταγμα', 73, 40], ['Ζάππειο', -8, 302], ['Προπύλαια', -162, -535], ['Κλαυθμώνος', -338, -466], ['Ομόνοια', -610, -984], ['Βαρβάκειος', -676, -548],
    ['Κολωνάκι', 568, -335], ['Μουσείο Μπενάκη', 510, -53], ['Καλλιμάρμαρο', 450, 629], ['Ευαγγελισμός', 1078, -79], ['Μουσείο Ακρόπολης', -631, 756],
  ],
  thessaloniki: [
    ['Αριστοτέλους', 40, 60], ['Λευκός Πύργος', 640, 590], ['Καμάρα', 861, -16], ['Τσιμισκή', 435, 148], ['Αγία Σοφία', 470, -270], ['Βενιζέλου', 90, -520], ['Λαδάδικα', -204, -303],
    ['Άγιος Δημήτριος', 596, -684], ['Σιντριβάνι', 1110, 150], ['Βαρδάρης', -540, -950], ['Διοικητήριο', 256, -910],
  ],
  agrinio: [
    ['Πλατεία Δημοκρατίας', 28, 185], ['Καπναποθήκες Παπαστράτου', -112, 222], ['Πλατεία Ειρήνης', 58, -110], ['Παλιά Αγορά', 142, -180], ['Αγία Τριάδα', 392, 231], ['Άγιος Χριστόφορος', 369, -345],
    ['Πλατεία Χατζοπούλου', -247, -4], ['Άγιος Δημήτριος', -480, 299], ['Αρχαιολογικό Μουσείο', -22, -627], ['Παπαστράτειο Πάρκο', -108, -729], ['Άγιος Γεώργιος', 137, 689],
  ],
};
const ROOM = 40; // metres to the nearest cab

/** The place nearest to somebody else who is driving, but not on top of anybody. closed: is the street there closed, or about to be? */
export function spawn(cabs: [x: number, z: number][], chance = Math.random, town = HOME, closed: (x: number, z: number) => boolean = () => false): Spawn {
  const all = SPAWNS[town] || SPAWNS[HOME], open = all.filter(([, x, z]) => !closed(x, z));
  const near = (open.length ? open : all).map((s) => ({ s, d: Math.min(...cabs.map(([x, z]) => Math.hypot(x - s[1], z - s[2]))) })); // Infinity when nobody is driving
  const free = near.filter((n) => n.d > ROOM).sort((a, b) => a.d - b.d);
  if (!free.length) return near.sort((a, b) => b.d - a.d)[0].s;
  return cabs.length ? free[0].s : free[Math.floor(chance() * free.length)].s;
}
