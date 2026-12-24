// What is in the box, what the ride does to it, and what the people at the door say about that. No picture in here, so that it can be tried without a city.
const pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.min(Math.max(v, a), b);

// shaky: how much a jolt harms it. cools: seconds until it is lukewarm (or has melted). tip: how generous people are about it, in euros
export const FOOD = [
  { what: '2 πίτες γύρο απ’ όλα', shop: 'Το Κάρβουνο', shaky: 0.5, cools: 420, tip: 1.5 },
  { what: '4 φρέντο εσπρέσο', shop: 'Καφέ Διάλειμμα', shaky: 1.7, cools: 600, tip: 2, spilt: 'Ο ένας φρέντο έφτασε μισός.' },
  { what: 'Πίτσα οικογενειακή', shop: 'Πίτσα Βεζούβιος', shaky: 0.9, cools: 260, tip: 2.5, spilt: 'Το τυρί πήγε όλο στη μία μεριά.' },
  { what: 'Μουσακάς και χωριάτικη', shop: 'Μαγειρείο της Κυρα-Φανής', shaky: 0.8, cools: 330, tip: 2 },
  { what: 'Τούρτα γενεθλίων', shop: 'Ζαχαροπλαστείο Βανίλια', shaky: 2.6, cools: 900, tip: 6, spilt: 'Έγραφε «Χρόνια πολλά». Τώρα γράφει «Χρ λά».' },
  { what: 'Παγωτό, ένα κιλό', shop: 'Παγωτατζίδικο Χωνάκι', shaky: 0.4, cools: 190, tip: 2.5, cold: 'Ωραία σούπα το παγωτό.' },
  { what: 'Φασολάδα για δύο', shop: 'Οινομαγειρείο Το Υπόγειο', shaky: 1.9, cools: 380, tip: 2, spilt: 'Η φασολάδα είναι στη σακούλα.' },
];
const SAYS = {
  good: ['Κιόλας; Μπράβο σας!', 'Αχνίζει ακόμα. Να ’στε καλά!', 'Εσείς δεν οδηγείτε, πετάτε.'],
  late: ['Το παρήγγειλα για μεσημεριανό. Χθες.', 'Λέγατε «φτάνω» εδώ και ώρα.', 'Είχα αρχίσει να μαγειρεύω.'],
  cold: ['Κρύο είναι.', 'Θα το βάλω στον φούρνο, τι να κάνω.'],
  spilt: ['Τι έπαθε αυτό; Το παίξατε μπάλα;', 'Το κουτί στάζει.'],
};
const SMOOTH = 6; // m/s² of braking that no coffee minds

/** What a moment of riding does to an order. car: see bike.js; bump is how hard it has just gone over a kerb. */
export function harm(O, car, dt) {
  const { shaky, cools } = O.food;
  O.whole -= Math.max(0, Math.abs(car.accel) - SMOOTH) * 0.015 * shaky * dt;
  if (car.bump) O.whole -= car.bump * 0.05 * shaky;
  for (const h of car.hits) if (h.own > 1) O.whole -= Math.min(0.3, h.own * 0.03) * shaky;
  O.whole = clamp(O.whole, 0, 1);
  O.warm = clamp(O.warm - (dt / cools) * 0.55, 0, 1);
}

/** What it was worth: seconds late, stars, tip and a word. */
export function verdict(O) {
  const late = Math.max(0, -O.left), slow = clamp(late / 120, 0, 1), cold = clamp((0.62 - O.warm) / 0.4, 0, 1), spilt = clamp((0.85 - O.whole) / 0.6, 0, 1);
  const stars = clamp(Math.round((5 - slow * 2.5 - cold * 1.5 - spilt * 3) * 2) / 2, 1, 5), worst = Math.max(slow, cold, spilt);
  const tip = Math.round(O.food.tip * clamp((stars - 2) / 3, 0, 1) * (0.8 + Math.random() * 0.6) * 10) / 10;
  const kind = worst < 0.15 ? 'good' : worst === spilt ? 'spilt' : worst === cold ? 'cold' : 'late';
  return { late, stars, tip, says: O.food[kind] || pick(SAYS[kind]) };
}
