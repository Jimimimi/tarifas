// What the map says about a street beyond its shape: its trees, its bus lanes, its trolley wires.
import * as G from './geo.mjs';
import { here } from './cities.mjs';

/** Kinds of tree, as in src/world/props.js. */
export const ORANGE = 0, MULBERRY = 1, PINE = 2, CYPRESS = 3, PALM = 4, PLANE = 5, OLEANDER = 6;

// Where winters are too cold for bitter oranges and palms: what is planted instead.
export const HARDY = here({ athens: null, thessaloniki: null, komotini: { [ORANGE]: MULBERRY, [PALM]: PLANE } });

// Avenues known for their tall trees.
const TALL = here({
  athens: /^(Αθηνάς|Σταδίου|Πανεπιστημίου|Ακαδημίας|Πατησίων|Βασιλίσσης (Σοφίας|Αμαλίας|Όλγας)|Βασιλέως Κωνσταντίνου|Αλεξάνδρας)$/,
  thessaloniki: /^(Τσιμισκή|Ιωάννη Τσιμισκή|Αγγελάκη|Εθνικής Αμύνης|Βασιλίσσης Όλγας|Βασιλέως Γεωργίου|Αγίου Δημητρίου|Στρατού|Γ' Σεπτεμβρίου|Παύλου Μελά|Κωνσταντίνου Καραμανλή)$/,
  patras: /^(Γούναρη|Ηρώων Πολυτεχνείου|Ελευθερίου Βενιζέλου|Ακτή Δυμαίων|Πανεπιστημίου|Παναγιώτη Κανελλόπουλου|Έλληνος Στρατιώτου|Υψηλών Αλωνίων|Αθηνών)$/,
  heraklion: /^(Δημοκρατίας|Αβέρωφ|Κνωσσού Λ\.|Ανεμογιάννη Γ\.)$/,
  larissa: /^(Ηρώων Πολυτεχνείου|Κύπρου|Αλέξανδρου Παπαναστασίου|Γρηγορίου Λαμπράκη|Γεωργιάδου|Ιωαννίνων|Βόλου|Φαρσάλων|Μανωλάκη|Τάκη Τσιόγκα|Αεροδρομίου)$/,
  volos: /^(Δημητριάδος|Ιάσονος|Πολυμέρη|Ιωλκού|Ελευθερίου Βενιζέλου \(Ιωλκού\)|Αναλήψεως|Λαρίσης|Αθηνών|28ης Οκτωβρίου|Γρηγορίου Λαμπράκη|Κασσαβέτη)$/,
  ioannina: /^(Διονυσίου Φιλοσόφου|Λεωφόρος Σταύρου Νιάρχου|Δωδώνης|Γεωργίου Αβέρωφ|Κουντουριώτου|Μαβίλη|Ακτή Μιαούλη)$/, // the planes along the lake
  chalcis: /^(Ελευθερίου Βενιζέλου|Βενιζέλου|Λεωφόρος Χαϊνά|Χαϊνά|Αρεθούσης|Εθνικής Συμφιλιώσεως)$/,
  serres: /^(Μεραρχίας|Εθνικής Αντίστασης|Βασιλέως Βασιλείου Βουλγαροκτόνου|Ελευθερίου Βενιζέλου|Αγίας Σοφίας|Εξοχών|Κωνσταντίνου Καραμανλή)$/,
  trikala: /^(Βασίλη Τσιτσάνη|Στρατηγού Σαράφη|Όθωνος|Αμαλίας|Καρδίτσης|Πύλης|Καλαμπάκας|Λάκμωνος|Νέλσωνος Νέβιν)$/, // the planes of the Lithaios
  alexandroupoli: /^((Λεωφόρος )?Δημοκρατίας|(Λεωφόρος )?Μεγάλου Αλεξάνδρου|(Λεωφόρος )?Μάκρης|Βασ\. Αλεξάνδρου|14ης Μαΐου)$/,
  xanthi: /^(28ης Οκτωβρίου|40 Εκκλησιών|Σαρδέων|Στρατού|Μιχαήλ Καραολή|Λευκίππου|Βασιλίσσης Σοφίας)$/,
  kalamata: /^(Αριστομένους|Αρτέμιδος|Φαρών|Ψαρών)$/,
  katerini: /^(7ης Μεραρχίας|Εθνικής Αντιστάσεως|Μουσών|Δημοτικού Σταδίου)$/,
  agrinio: /^(Ηρώων Πολυτεχνείου|(Βενιζέλου Ελευθερίου|Ελευθερίου Βενιζέλου)|Εθνικής Αντιστάσεως|Πλατεία Ειρήνης|Αγίου Κωνσταντίνου|Προυσιωτίσσης|Κόκκαλη)$/,
  rhodes: /^(Δημοκρατίας|Αλεξάνδρου Παπάγου|7ης Μαρτίου|Εθνάρχου Μακαρίου|Γεωργίου Παπανικολάου|Κω|Γρηγορίου Λαμπράκη|Ρήγα Φεραίου)$/,
  chania: /^(Ελευθερίου Βενιζέλου|Κυδωνίας|Νικηφόρου Φωκά|Ανδρέα Παπανδρέου|Τζανακάκη|Δημοκρατίας|Λεωφόρος Σούδας)$/,
  kavala: /^(Εθνικής Αντιστάσεως|Ερυθρού Σταυρού|Ελευθερίου Βενιζέλου|Βενιζέλου|Ομονοίας|Αβέρωφ)$/,
  komotini: /^(Ορφέως|Δημοκρίτου|Βασιλέως Γεωργίου|Υψηλάντου|Εθνάρχου Μακαρίου|Ηρώων|Μακεδονίας|Γ\. Παπανδρέου)$/,
  lamia: /^(Λεωφόρος )?(Αθηνών|Θερμοπυλών|Λεωνίδου|Καποδιστρίου|Υψηλάντου|Καραϊσκάκη|Παπακυριαζή)$/,
});

const PALMS = here({ athens: null, thessaloniki: null, kalamata: /^(Ναυαρίνου|Κρήτης)$/ }); // along the sea

/** One street has one kind of tree: tall ones on the avenues, bitter oranges in the small streets. */
export function treeOf(name, cls, i) {
  if (PALMS?.test(name)) return PALM;
  if (TALL.test(name)) return PLANE;
  const r = G.rnd(name ? [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 32749, 7) : i, 17);
  if (cls <= 2) return r < 0.7 ? PLANE : MULBERRY;
  if (cls === 3) return r < 0.3 ? PLANE : r < 0.65 ? MULBERRY : ORANGE;
  return r < 0.08 ? PLANE : r < 0.4 ? MULBERRY : ORANGE;
}

/** A single tree that somebody has mapped. */
export function treeKind(t, r) {
  const what = [t.genus, t.species, t.taxon, t.leaf_type].join(' ');
  if (/Arecaceae|palm|Phoenix|Washingtonia/i.test(what)) return PALM;
  if (/Cupressus/i.test(what)) return CYPRESS;
  if (/Pinus|needleleaved/i.test(what)) return PINE;
  if (/Citrus/i.test(what)) return ORANGE;
  if (/Olea/i.test(what)) return MULBERRY;
  return r < 0.4 ? PLANE : r < 0.75 ? MULBERRY : ORANGE;
}

/** Bus lanes: 1 along the right-hand kerb, 2 along the left-hand one, where the buses come the other way. */
export function busLanes(t) {
  const last = (v) => /(^|\|)designated$/.test(v || '');
  const right = /^(lane|right_lane)$/.test(t['busway:right'] || t.busway || '') || last(t['bus:lanes']) || last(t['bus:lanes:forward']) || last(t['psv:lanes']) || last(t['psv:lanes:forward']);
  const left = /^(lane|opposite_lane|opposite_way)$/.test(t['busway:left'] || '') || t.busway === 'opposite_lane' || last(t['bus:lanes:backward']) || last(t['psv:lanes:backward']) || +t['lanes:bus:backward'] > 0 || +t['lanes:psv:backward'] > 0;
  return (right ? 1 : 0) + (left ? 2 : 0);
}

// ΟΑΣΑ, painted in the lane, or ΟΑΣΘ, or ΚΤΕΛ: strokes in a box one wide and one high.
const O = [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], A = [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.36, 0.78, 0.36]], S = [[1, 1, 0, 1], [0, 1, 0.55, 0.5], [0.55, 0.5, 0, 0], [0, 0, 1, 0]], TH = [...O, [0.25, 0.5, 0.75, 0.5]];
const K = [[0, 0, 0, 1], [1, 1, 0, 0.45], [0.25, 0.6, 1, 0]], T = [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], E = [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5], [0, 0, 1, 0]], L = [[0, 0, 0.5, 1], [0.5, 1, 1, 0]];
/** Its strokes in metres, across the lane (from the middle) and along it, to be read by who drives over them. */
export const LANE = (here({ chalcis: [K, T, E, L] }) || [O, A, S, here({ athens: A, thessaloniki: TH, patras: A, heraklion: A, larissa: [], volos: [], ioannina: A, serres: A, trikala: A, alexandroupoli: A, xanthi: A, kalamata: A, katerini: A, agrinio: A, rhodes: A, chania: A, kavala: A, komotini: A, lamia: A })]).flatMap((letter, k) => letter.map(([a, b, c, d]) => [(k - 1.5) * 0.66 + (a - 0.5) * 0.46, b * 2.4, (k - 1.5) * 0.66 + (c - 0.5) * 0.46, d * 2.4]));
