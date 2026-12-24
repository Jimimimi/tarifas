// The cities of the game. Where a city lies, how much of it there is, and where its files are: everything else that differs from one to the
// other stands where it is used, as `here({ athens: ..., thessaloniki: ... })`. docs/cities.md says what a new city needs.
// A page, a worker or a tool has one city, chosen when it starts. Another city means loading the page again. Only the city server knows all of them.
export const CITIES = {
  athens: {
    id: 'athens', el: 'Αθήνα', in: 'στην Αθήνα', the: 'η Αθήνα', of: 'της Αθήνας', real: 'στην αληθινή Αθήνα', en: 'Athens',
    lat: 37.9755, lon: 23.7348, // the middle of its world: Syntagma
    x0: -4500, z0: -6750, ncx: 39, ncz: 40, // its corner in the north-west, metres, and how many chunks there are
    map: 'map', raw: 'data/raw', // in public/, and what tools/fetch-osm.mjs downloads
    relation: 1370736, box: { s: 37.9475, w: 23.6855, n: 38.0342, e: 23.7920 }, // the municipality, and what is downloaded around it
    around: { s: 37.70, w: 23.39, n: 38.25, e: 24.08 }, peak: 1500, // for the mountains on the horizon; what is higher is a hole in the data
    start: [73, 40, /Αμαλίας/], // a shift begins on Amalias, the square to the left and Parliament to the right
    picture: { x: -5200, z: -7200, size: 11100 }, // the square that public/icons/<id>.svg shows
    lights: 0, // the number of its first group of traffic lights, so that no two cities share one
  },
  thessaloniki: {
    id: 'thessaloniki', el: 'Θεσσαλονίκη', in: 'στη Θεσσαλονίκη', the: 'η Θεσσαλονίκη', of: 'της Θεσσαλονίκης', real: 'στην αληθινή Θεσσαλονίκη', en: 'Thessaloniki',
    lat: 40.6322, lon: 22.9408, // Aristotelous Square, by the sea
    x0: -3750, z0: -2750, ncx: 33, ncz: 33,
    map: 'map-thessaloniki', raw: 'data/thessaloniki',
    relation: 1770680, box: { s: 40.5815, w: 22.8955, n: 40.6580, e: 22.9950 },
    around: { s: 40.35, w: 22.55, n: 40.92, e: 23.34 }, peak: 3000,
    start: [40, 60, /Νίκης/],
    picture: { x: -3900, z: -2850, size: 8400 },
    lights: 2500,
  },
  patras: {
    id: 'patras', el: 'Πάτρα', in: 'στην Πάτρα', the: 'η Πάτρα', of: 'της Πάτρας', real: 'στην αληθινή Πάτρα', en: 'Patras',
    lat: 38.2462, lon: 21.7351, // Georgiou I Square, in front of the Apollon theatre
    x0: -2000, z0: -7750, ncx: 30, ncz: 43, // from the new port in the south along the shore to Rio, where the bridge begins
    map: 'map-patras', raw: 'data/patras',
    relation: 2182851, box: { s: 38.213, w: 21.708, n: 38.320, e: 21.803 },
    around: { s: 37.95, w: 21.25, n: 38.65, e: 22.20 }, peak: 3000,
    start: [-10, 62, /Κορίνθου/],
    picture: { x: -3800, z: -7800, size: 11200 },
    lights: 5000,
  },
  heraklion: {
    id: 'heraklion', el: 'Ηράκλειο', in: 'στο Ηράκλειο', the: 'το Ηράκλειο', of: 'του Ηρακλείου', real: 'στο αληθινό Ηράκλειο', en: 'Heraklion',
    lat: 35.3391, lon: 25.1332, // Lions Square
    x0: -3000, z0: -1750, ncx: 29, ncz: 27, // from Ammoudara to the airport, and as far inland as Knossos
    map: 'map-heraklion', raw: 'data/heraklion',
    relation: 2187393, box: { s: 35.2941, w: 25.1002, n: 35.3549, e: 25.1799 },
    around: { s: 35.07, w: 24.80, n: 35.61, e: 25.47 }, peak: 2500, // Psiloritis, 2456 m, stands in the south-west
    start: [150, -395, /Νεάρχου/], // along the old harbour, with Koules across the water
    picture: { x: -3150, z: -2000, size: 7550 },
    lights: 7500,
  },
  larissa: {
    id: 'larissa', el: 'Λάρισα', in: 'στη Λάρισα', the: 'η Λάρισα', of: 'της Λάρισας', real: 'στην αληθινή Λάρισα', en: 'Larissa',
    lat: 39.6383, lon: 22.4160, // the central square, Michail Sapka
    x0: -2250, z0: -2000, ncx: 18, ncz: 19, // what lies inside its ring road, and the quarters just beyond
    map: 'map-larissa', raw: 'data/larissa', credit: true, // some houses are from Overture Maps, which the map in the game then has to say: docs/cities.md
    relation: 15569347, box: { s: 39.6127, w: 22.3890, n: 39.6570, e: 22.4430 },
    around: { s: 39.35, w: 22.02, n: 39.93, e: 22.81 }, peak: 3000, // Olympus and Kissavos stand at the edge of the plain
    start: [0, -52, /^Κύπρου$/], // along the top of the square
    picture: { x: -2450, z: -2050, size: 4900 },
    lights: 10000,
  },
  volos: {
    id: 'volos', el: 'Βόλος', in: 'στον Βόλο', the: 'ο Βόλος', of: 'του Βόλου', real: 'στον αληθινό Βόλο', en: 'Volos',
    lat: 39.3600, lon: 22.9470, // the promenade of Argonafton
    x0: -3250, z0: -3750, ncx: 25, ncz: 23,
    map: 'map-volos', raw: 'data/volos',
    relation: 2242283, box: { s: 39.3410, w: 22.9080, n: 39.3945, e: 22.9828 },
    around: { s: 39.08, w: 22.59, n: 39.64, e: 23.31 }, peak: 2000, // Pelion is 1,624 m, Ossa 1,978
    start: [420, 230, /Δημητριάδος/],
    picture: { x: -3350, z: -4100, size: 6500 },
    credit: true,
    lights: 12500,
  },
  ioannina: {
    id: 'ioannina', el: 'Ιωάννινα', in: 'στα Ιωάννινα', the: 'τα Ιωάννινα', of: 'των Ιωαννίνων', real: 'στα αληθινά Ιωάννινα', en: 'Ioannina',
    lat: 39.6650, lon: 20.8530, // Dimokratias Square, up the street from the lake
    x0: -4000, z0: -5000, ncx: 42, ncz: 44, // as far as the lake goes; there are streets only on its western side
    map: 'map-ioannina', raw: 'data/ioannina',
    relation: 17360570, box: { s: 39.6100, w: 20.8060, n: 39.7010, e: 20.8950 },
    around: { s: 39.38, w: 20.48, n: 39.95, e: 21.23 }, peak: 2700,
    credit: true,
    start: [176, -228, /Αβέρωφ/], // down Averof to the gate of the castle
    picture: { x: -5100, z: -3500, size: 10000 },
    lights: 15000,
  },
  chalcis: {
    id: 'chalcis', el: 'Χαλκίδα', in: 'στη Χαλκίδα', the: 'η Χαλκίδα', of: 'της Χαλκίδας', real: 'στην αληθινή Χαλκίδα', en: 'Chalcis',
    lat: 38.4635, lon: 23.5925, // behind the sea front, on the side of Euboea
    x0: -2500, z0: -2000, ncx: 21, ncz: 21, // both shores, from the lighthouse side of the town down to the high bridge
    map: 'map-chalcis', raw: 'data/chalcis',
    relation: 2215273, box: { s: 38.4200, w: 23.5550, n: 38.4920, e: 23.6450 },
    around: { s: 38.22, w: 23.20, n: 38.76, e: 24.02 }, peak: 2000,
    start: [-60, -20, /Γοβιού/],
    picture: { x: -2650, z: -2050, size: 5400 },
    lights: 17500,
    decks: true, // it has bridges with something underneath: decks.json
    credit: true,
  },
  serres: {
    id: 'serres', el: 'Σέρρες', in: 'στις Σέρρες', the: 'οι Σέρρες', of: 'των Σερρών', real: 'στις αληθινές Σέρρες', en: 'Serres',
    lat: 41.0911, lon: 23.5500, // Eleftherias Square, beside the Bezesteni
    x0: -2250, z0: -1500, ncx: 17, ncz: 15,
    map: 'map-serres', raw: 'data/serres',
    relation: 2346623, box: { s: 41.0660, w: 23.5180, n: 41.1090, e: 23.5790 },
    around: { s: 40.78, w: 23.10, n: 41.42, e: 24.02 }, peak: 2300,
    start: [40, -50, /Εθνικής Αντίστασης/],
    picture: { x: -2300, z: -1700, size: 4350 },
    lights: 20000, credit: true,
  },
  trikala: {
    id: 'trikala', el: 'Τρίκαλα', in: 'στα Τρίκαλα', the: 'τα Τρίκαλα', of: 'των Τρικάλων', real: 'στα αληθινά Τρίκαλα', en: 'Trikala',
    lat: 39.5555, lon: 21.7678, // the iron bridge over the Lithaios, between the square and Asklipiou
    x0: -2000, z0: -2250, ncx: 16, ncz: 17,
    map: 'map-trikala', raw: 'data/trikala',
    relation: 2238562, box: { s: 39.5365, w: 21.7440, n: 39.5765, e: 21.7920 },
    around: { s: 39.28, w: 21.40, n: 39.84, e: 22.13 }, peak: 2500,
    start: [-30, -30, /Τσιτσάνη|Αμαλίας/],
    picture: { x: -2050, z: -2250, size: 4200 },
    lights: 22500,
    credit: true,
  },
  alexandroupoli: {
    id: 'alexandroupoli', el: 'Αλεξανδρούπολη', in: 'στην Αλεξανδρούπολη', the: 'η Αλεξανδρούπολη', of: 'της Αλεξανδρούπολης', real: 'στην αληθινή Αλεξανδρούπολη', en: 'Alexandroupoli',
    lat: 40.8470, lon: 25.8760, // the hill of the cathedral, five streets up from the lighthouse
    x0: -6750, z0: -3000, ncx: 52, ncz: 19, // from the hospital in the west to the airport in the east
    map: 'map-alexandroupoli', raw: 'data/alexandroupoli',
    relation: 2345112, box: { s: 40.8260, w: 25.7900, n: 40.8820, e: 25.9580 },
    around: { s: 40.35, w: 25.30, n: 41.20, e: 26.45 }, peak: 1700, // Samothrace, across the water, has 1611 m
    start: [-40, 372, /Αλεξάνδρου/],
    picture: { x: -3700, z: -3300, size: 7000 },
    credit: true, lights: 25000,
  },
  xanthi: {
    id: 'xanthi', el: 'Ξάνθη', in: 'στην Ξάνθη', the: 'η Ξάνθη', of: 'της Ξάνθης', real: 'στην αληθινή Ξάνθη', en: 'Xanthi',
    lat: 41.1394, lon: 24.8880, // the central square, by the clock
    x0: -2250, z0: -2000, ncx: 20, ncz: 19,
    map: 'map-xanthi', raw: 'data/xanthi',
    relation: 14660855, box: { s: 41.1146, w: 24.8612, n: 41.1597, e: 24.9208 },
    around: { s: 40.85, w: 24.45, n: 41.45, e: 25.35 }, peak: 2400,
    start: [0, 60, /28ης Οκτωβρίου/],
    picture: { x: -2350, z: -2100, size: 4950 },
    credit: true,
    lights: 27500,
  },
  kalamata: {
    id: 'kalamata', el: 'Καλαμάτα', in: 'στην Καλαμάτα', the: 'η Καλαμάτα', of: 'της Καλαμάτας', real: 'στην αληθινή Καλαμάτα', en: 'Kalamata',
    lat: 37.0383, lon: 22.1109, // Vasileos Georgiou, the long square in the middle of Aristomenous
    x0: -1750, z0: -1500, ncx: 21, ncz: 15, // from the Nedon in the west to the hotels at the end of the beach
    map: 'map-kalamata', raw: 'data/kalamata',
    relation: 2171629, box: { s: 37.0171, w: 22.0901, n: 37.0527, e: 22.1514 }, // the municipality reaches into Taygetos: TOWN.outline draws the town alone
    around: { s: 36.80, w: 21.85, n: 37.30, e: 22.45 }, peak: 2600,
    start: [11, 149, /Αριστομένους/],
    picture: { x: -1850, z: -1950, size: 5450 },
    lights: 30000,
    credit: true,
  },
  katerini: {
    id: 'katerini', el: 'Κατερίνη', in: 'στην Κατερίνη', the: 'η Κατερίνη', of: 'της Κατερίνης', real: 'στην αληθινή Κατερίνη', en: 'Katerini',
    lat: 40.27139, lon: 22.50895, // the Statue of Liberty in Eleftherias Square
    x0: -3000, z0: -2500, ncx: 22, ncz: 19,
    map: 'map-katerini', raw: 'data/katerini',
    relation: 2249508, box: { s: 40.2511, w: 22.4736, n: 40.2939, e: 22.5384 },
    around: { s: 39.97, w: 22.12, n: 40.56, e: 22.88 }, peak: 3000, // Olympus: 2918 m
    start: [70, 130, /25ης Μαρτίου/],
    picture: { x: -2900, z: -2800, size: 5400 },
    lights: 32500,
    range: { x: -30000, z: -16000, step: 250, nx: 129, nz: 193 }, // Olympus and the Pierian mountains, in a finer grid (src/world/olympus.js)
    credit: true,
  },
  agrinio: {
    id: 'agrinio', el: 'Αγρίνιο', in: 'στο Αγρίνιο', the: 'το Αγρίνιο', of: 'του Αγρινίου', real: 'στο αληθινό Αγρίνιο', en: 'Agrinio', fair: 'όμορφο',
    lat: 38.62486, lon: 21.40934, // Dimokratias Square
    x0: -2250, z0: -2000, ncx: 18, ncz: 18,
    map: 'map-agrinio', raw: 'data/agrinio',
    relation: 1531046, box: { s: 38.5900, w: 21.3600, n: 38.6600, e: 21.4500 }, // the community; the municipality is forty times as big, and mostly mountains
    around: { s: 38.35, w: 21.05, n: 38.90, e: 21.77 }, peak: 2000, // Panaitoliko is 1,924 m
    start: [24, 190, /Τρικούπη/], // up to the fountain and the town hall
    picture: { x: -2400, z: -2150, size: 4800 },
    lights: 35000,
    credit: true,
  },
  rhodes: {
    id: 'rhodes', el: 'Ρόδος', in: 'στη Ρόδο', the: 'η Ρόδος', of: 'της Ρόδου', real: 'στην αληθινή Ρόδο', en: 'Rhodes',
    lat: 36.4487, lon: 28.2262, // Mandraki, between the New Market and the harbour
    x0: -1750, z0: -1250, ncx: 13, ncz: 14,
    map: 'map-rhodes', raw: 'data/rhodes',
    relation: 15959050, box: { s: 36.4290, w: 28.2072, n: 36.4595, e: 28.2425 }, // the municipal unit; the municipality is the whole island
    around: { s: 36.15, w: 27.85, n: 36.75, e: 28.60 }, peak: 1500,
    start: [-86, -7, /Μαρτίου/],
    picture: { x: -1900, z: -1400, size: 3800 },
    credit: true,
    lights: 37500,
  },
  chania: {
    id: 'chania', el: 'Χανιά', in: 'στα Χανιά', the: 'τα Χανιά', of: 'των Χανίων', real: 'στα αληθινά Χανιά', en: 'Chania',
    lat: 35.5140, lon: 24.0205, // the covered market, between the old town and the new
    x0: -1750, z0: -1500, ncx: 21, ncz: 12,
    map: 'map-chania', raw: 'data/chania', credit: true,
    relation: 2187320, box: { s: 35.4995, w: 23.9990, n: 35.5285, e: 24.0595 },
    around: { s: 35.20, w: 23.50, n: 35.72, e: 24.55 }, peak: 2500, // the White Mountains
    start: [0, 60, /Χατζημιχάλη Γιάνναρη/],
    picture: { x: -1850, z: -2700, size: 5500 },
    lights: 40000,
  },
  kavala: {
    id: 'kavala', el: 'Καβάλα', in: 'στην Καβάλα', the: 'η Καβάλα', of: 'της Καβάλας', real: 'στην αληθινή Καβάλα', en: 'Kavala',
    lat: 40.9362, lon: 24.4115, // the harbour front, a few steps from Eleftherias Square
    x0: -3250, z0: -1500, ncx: 23, ncz: 15,
    map: 'map-kavala', raw: 'data/kavala',
    relation: 2346651, box: { s: 40.9161, w: 24.3732, n: 40.9495, e: 24.4410 },
    around: { s: 40.60, w: 24.00, n: 41.27, e: 24.83 }, peak: 2300,
    credit: true,
    start: [40, 20, /Κουντουριώτου/],
    picture: { x: -3300, z: -2600, size: 5900 },
    lights: 42500,
  },
  komotini: {
    id: 'komotini', el: 'Κομοτηνή', in: 'στην Κομοτηνή', the: 'η Κομοτηνή', of: 'της Κομοτηνής', real: 'στην αληθινή Κομοτηνή', en: 'Komotini',
    lat: 41.1180, lon: 25.4040, // Eirinis Square
    x0: -3750, z0: -3250, ncx: 24, ncz: 18, // the town, and the campus out in the north-west
    map: 'map-komotini', raw: 'data/komotini',
    relation: 2345169, box: { s: 41.1067, w: 25.3593, n: 41.1473, e: 25.4308 },
    around: { s: 40.83, w: 25.02, n: 41.41, e: 25.79 }, peak: 2400,
    start: [-24, -87, /Ορφέως/],
    picture: { x: -3500, z: -3250, size: 5500 },
    lights: 45000,
    credit: true,
  },
  lamia: {
    id: 'lamia', el: 'Λαμία', in: 'στη Λαμία', the: 'η Λαμία', of: 'της Λαμίας', real: 'στην αληθινή Λαμία', en: 'Lamia',
    lat: 38.8996, lon: 22.4336, // Parkou Square
    x0: -2750, z0: -2500, ncx: 22, ncz: 19,
    map: 'map-lamia', raw: 'data/lamia',
    relation: 1900376, box: { s: 38.8750, w: 22.3990, n: 38.9250, e: 22.4680 },
    around: { s: 38.55, w: 21.95, n: 39.20, e: 22.95 }, peak: 2500,
    start: [25, -20, /Καποδιστρίου|Λεωνίδου/],
    picture: { x: -2750, z: -2850, size: 5500 },
    lights: 47500,
    credit: true,
  },
};
export const HOME = 'athens';
/** The id of a city, whatever somebody sent. */
export const town = (id) => (typeof id === 'string' && Object.hasOwn(CITIES, id) ? id : HOME);
export const STORE = 'tarifas-where'; // the browser keeps the last choice under this name

/** Which one: in a page by its address or what was chosen last, in a worker by its name, in a tool by CITY=... */
function chosen() {
  if (typeof document !== 'undefined') {
    const address = new URLSearchParams(location.search);
    if (address.has('bicycle')) return HOME; // the centre without cars is one of Athens only. What was chosen for the cab stays as it is
    const asked = address.get('city');
    try {
      return asked || localStorage.getItem(STORE);
    } catch {
      return asked;
    }
  }
  if (typeof self !== 'undefined' && self.name) return self.name;
  return typeof process === 'undefined' ? null : process.env?.CITY;
}
const id = chosen();
export const CITY = CITIES[Object.hasOwn(CITIES, id || '') ? id : HOME];
/** What belongs to this city, of what is given for each. */
export const here = (all) => all[CITY.id];
