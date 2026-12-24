// What the map data leaves open, answered for each city by itself: where the old quarters are, how high people build and how grandly, which
// places everybody knows by name, what the ground really looks like where the height data is wrong. tools/build-map.mjs asks, once, for CITY.
import * as G from './geo.mjs';
import { here } from './cities.mjs';

const near = (lon, lat, r) => { const x = G.toX(lon), z = G.toZ(lat); return (cx, cz) => Math.hypot(cx - x, cz - z) < r; };
const round = (x, z, r) => (cx, cz) => Math.hypot(cx - x, cz - z) < r;
const any = (...list) => (x, z) => list.some((f) => f(x, z));

/** Changes the height grid: f(x, z, h) says the new height, or nothing. */
const mould = (heights, f) => {
  for (let j = 0; j < G.HNZ; j++)
    for (let i = 0; i < G.HNX; i++) {
      const k = j * G.HNX + i, h = f(G.X0 + i * G.CELL, G.Z0 + j * G.CELL, heights[k]);
      if (h !== undefined) heights[k] = Math.round(h * 10) / 10;
    }
};

const athens = {
  extra: './osm-extra.json', // what the first download did not ask for (see fetch-osm.mjs)
  ground(heights) {
    // Lycabettus is a steep cone of 277 m; at this scale the data keeps only 237 of them.
    mould(heights, (x, z, h) => {
      const r = Math.hypot(x - 748, z + 722) / 270;
      if (r < 1) return h + 36 * (1 - r) ** 2 * (1 + 2 * r);
    });
    // The marble stadium lies level in its hollow; blurred data would run a slope through it.
    const C = [591.2, 862.6], d = [-0.5165, -0.8563], level = G.makeHeight(heights)(C[0] + d[0] * 196, C[1] + d[1] * 196);
    mould(heights, (px, pz, h) => {
      const x = px - C[0], z = pz - C[1], t = x * d[0] + z * d[1], r = Math.abs(x * d[1] - z * d[0]), out = t < 0 ? Math.hypot(t, r) : r;
      if (t > 205 || out > 60) return;
      const m = Math.min(1, (60 - out) / 14);
      return h * (1 - m) + level * m;
    });
  },
  peaks: { Syntagma: [23.7348, 37.9755], Lycabettus: [23.7437, 37.9819], Acropolis: [23.7266, 37.9715] }, // for the log
  skip: /Παρθενών|Ερέχθειο|Προπύλαια/, // custom models
  old: near(23.7305, 37.9727, 430), // Plaka: whatever is small there is an old house
  low: any(near(23.7266, 37.9715, 190), round(757, -700, 130)), // on the two rocks: one floor
  // stone-fronted hotels, banks and offices of the old centre
  grand: round(-330, -330, 640),
  rich: /Μεγάλη Βρεταννία|King George|Athens Capital|Εθνική Τράπεζα|Τράπεζα της Ελλάδος|Athens Plaza|Εμπορική/,
  /** Floors of a block of flats that nobody has counted. n: a slow noise of the neighbourhood, r: the dice of the house, both 0 to 1. */
  floors: (x, z, n, r) => [3.4 + 2.4 * Math.max(0, 1 - Math.hypot(x, z) / 4200) + 1.6 * n + (r - 0.5) * 2.6, 8],
  // Places any Athenian knows. Names are matched in the map data, so the spots are real.
  famous: [
    ['Ομόνοια', 'station', 'στην Ομόνοια', 'Omonia'],
    ['Σύνταγμα', 'station', 'στο Σύνταγμα', 'Syntagma'],
    ['Μουσείο Ακρόπολης', 'museum', 'στο Μουσείο Ακρόπολης', 'the Acropolis Museum'],
    ['Ευαγγελισμός', 'station', 'στον Ευαγγελισμό', 'Evangelismos'],
    ['Μοναστηράκι', 'station', 'στο Μοναστηράκι', 'Monastiraki'],
    ['Εθνικό Αρχαιολογικό Μουσείο', 'museum', 'στο Αρχαιολογικό Μουσείο', 'the National Archaeological Museum'],
    ['Βικτώρια', 'station', 'στην πλατεία Βικτωρίας', 'Victoria Square'],
    ['Πλατεία Αττικής', '', 'στην πλατεία Αττικής', 'Attiki Square'],
    ['Πλατεία Αμερικής', '', 'στην πλατεία Αμερικής', 'Amerikis Square'],
    ['Θησείο', 'station', 'στο Θησείο', 'Thissio'],
    ['Κεραμεικός', 'station', 'στο Γκάζι, στο μετρό του Κεραμεικού', 'Gazi, by Kerameikos metro'],
    ['Μεταξουργείο', 'station', 'στο Μεταξουργείο', 'Metaxourgio'],
    ['Πανεπιστήμιο', 'station', 'στα Προπύλαια, στο Πανεπιστήμιο', 'the University, at Propylaia'],
    ['Μέγαρο Μουσικής Αθηνών', '', 'στο Μέγαρο Μουσικής', 'the Athens Concert Hall'],
    ['Εθνική Πινακοθήκη - Μουσείο Αλέξανδρου Σούτσου', '', 'στην Εθνική Πινακοθήκη', 'the National Gallery'],
    ['Ζάππειον Μέγαρο', '', 'στο Ζάππειο', 'Zappeion'],
    ['Βουλή των Ελλήνων', '', 'στη Βουλή', 'the Parliament'],
    ['Μουσείο Μπενάκη', 'museum', 'στο Μουσείο Μπενάκη', 'the Benaki Museum'],
    ['Παναθηναϊκό Στάδιο', '', 'στο Καλλιμάρμαρο', 'the Panathenaic Stadium', [37.9683, 23.7411], [37.9696, 23.7401]],
    ['Βαρβάκειος Αγορά', '', 'στη Βαρβάκειο Αγορά', 'the Varvakios Market'],
    ['Αμπελόκηποι', 'station', 'στους Αμπελοκήπους, στο μετρό', 'Ambelokipi metro'],
    ['Νέος Κόσμος', 'station', 'στον Νέο Κόσμο, στο μετρό', 'Neos Kosmos metro'],
    ['Πανόρμου', 'station', 'στην Πανόρμου, στο μετρό', 'Panormou metro'],
    ['Άγιος Νικόλαος', 'station', 'στον Άγιο Νικόλαο, στον ηλεκτρικό', 'Agios Nikolaos station'],
    ['Κάτω Πατήσια', 'station', 'στα Κάτω Πατήσια, στον ηλεκτρικό', 'Kato Patisia station'],
    ['Σταθμός Λαρίσης', 'station', 'στον Σταθμό Λαρίσης', 'Larissa Station'],
    ['Πεδίον Άρεως', 'park', 'στο Πεδίον του Άρεως', 'Pedion tou Areos park'],
    ['Δημοτική Αγορά Κυψέλης', '', 'στη Δημοτική Αγορά Κυψέλης', 'the Kypseli Municipal Market'],
    ['Πλατεία Εξαρχείων', '', 'στην πλατεία Εξαρχείων', 'Exarchia Square', [37.9863, 23.7346]],
    ['Πλατεία Μαβίλη', '', 'στην πλατεία Μαβίλη', 'Mavili Square'],
    ['Πλατεία Βαρνάβα', '', 'στην πλατεία Βαρνάβα, στο Παγκράτι', 'Varnava Square in Pangrati'],
    ['Πλατεία Κλαυθμώνος', '', 'στην πλατεία Κλαυθμώνος', 'Klafthmonos Square'],
    ['Πλατεία Δεξαμενής', '', 'στη Δεξαμενή, στο Κολωνάκι', 'Dexameni in Kolonaki', [37.9793, 23.7434]],
  ],
};

// Ano Poli, the town above Olympiados that the fire of 1917 did not reach: narrow streets, two floors, tiled roofs
const UPPER = [[60, -1270], [330, -1390], [900, -1400], [1040, -1240], [1250, -1330], [1500, -1360], [1880, -1400], [1890, -1130], [1640, -930], [1540, -680], [1400, -560], [1250, -640], [1060, -720], [820, -800], [560, -900], [330, -1010], [120, -1110]];
// the market and the harbour streets, Ladadika: old shops and stores of two and three floors
const HARBOUR = [[-420, -430], [-190, -420], [-150, -300], [-190, -230], [-400, -250]];
// between the harbour, the sea and Egnatia, built anew after the fire: big blocks to one plan, many with the arches and cornices of the twenties
const REBUILT = [[-330, -560], [130, -560], [480, -330], [900, 60], [980, 330], [700, 560], [300, 330], [-60, 60], [-280, -180]];

const thessaloniki = {
  sea: [[-337, 9500], [-7500, 9500], [-7500, -1066]], // out in the gulf: they close the line of the coast, which runs from west to east to south
  ground() {},
  roofs: 0.6, // the height data has the roofs in it: this share of them
  peaks: { Aristotelous: [22.9408, 40.6322], 'White Tower': [22.9485, 40.6264], Eptapyrgio: [22.9622, 40.6442], Kalamaria: [22.953, 40.585] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, UPPER) || G.pointInRing(x, z, HARBOUR),
  low: () => false,
  grand: (x, z) => G.pointInRing(x, z, REBUILT),
  rich: /Τράπεζα της Ελλάδος|Εθνική Τράπεζα|Mediterranean Palace|Μέγαρο|Μέγαρον|City Hotel|Capsis Bristol/,
  // high and even: seven to nine floors all over the centre and along the sea as far as Depot, four to six on the hills round it
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, UPPER)) return [2.1 + 1.1 * n + (r - 0.5) * 1.6, 4];
    if (G.pointInRing(x, z, HARBOUR)) return [2.6 + (r - 0.5) * 1.6, 4];
    // how far from the line of the shore, from the station to Depot
    const along = Math.max(0, Math.min(1, ((x + 700) * 1900 + (z + 900) * 4600) / (1900 ** 2 + 4600 ** 2))), d = Math.hypot(x + 700 - 1900 * along, (z + 900 - 4600 * along) * 0.6);
    return [4.1 + 3.6 * Math.max(0, 1 - d / 2300) + 1.3 * n + (r - 0.5) * 1.9, 9];
  },
  famous: [
    ['Λευκός Πύργος', '', 'στον Λευκό Πύργο', 'the White Tower'],
    ['Πλατεία Αριστοτέλους', '', 'στην Αριστοτέλους', 'Aristotelous Square', [40.6326, 22.9405]],
    ['Αψίδα Γαλερίου (Καμάρα)', '', 'στην Καμάρα', 'Kamara, the Arch of Galerius'],
    ['Ροτόντα', '', 'στη Ροτόντα', 'the Rotunda', [40.6333, 22.9530]],
    ['Θεσσαλονίκη', 'station', 'στον Σιδηροδρομικό Σταθμό', 'the railway station'],
    ['Ιερός Ναός Αγίου Δημητρίου', '', 'στον Άγιο Δημήτριο', 'Agios Dimitrios church'],
    ['Αγία Σοφία', '', 'στην Αγία Σοφία', 'Agia Sofia church', [40.6327, 22.9472]],
    ['Λαδάδικα', '', 'στα Λαδάδικα', 'Ladadika', [40.6354, 22.9367]],
    ['Πλατεία Ναυαρίνου', '', 'στη Ναυαρίνου', 'Navarinou Square', [40.6306, 22.9487]],
    ['Αρχαιολογικό Μουσείο Θεσσαλονίκης', 'museum', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum'],
    ['Μουσείο Βυζαντινού Πολιτισμού', 'museum', 'στο Βυζαντινό Μουσείο', 'the Museum of Byzantine Culture'],
    ['Μέγαρο Μουσικής', '', 'στο Μέγαρο Μουσικής', 'the Concert Hall'],
    ['Πύργος Αλύσεως', '', 'στα Κάστρα, στον Πύργο Τριγωνίου', 'Kastra, by the Trigonion Tower', [40.6407, 22.9601]],
    ['Επταπύργιο', '', 'στο Επταπύργιο, στο Γεντί Κουλέ', 'Eptapyrgio, the Yedi Kule', [40.6440, 22.9617]],
    ['Μονή Βλατάδων', '', 'στη Μονή Βλατάδων', 'Vlatadon Monastery', [40.6417, 22.9545]],
    ['Θέατρο Δάσους', '', 'στο Θέατρο Δάσους', 'the Forest Theatre'],
    ['Δημαρχείο Θεσσαλονίκης', '', 'στο Δημαρχείο', 'the City Hall'],
    ['Γήπεδο Χαριλάου "Κλεάνθης Βικελίδης"', 'stadium', 'στου Χαριλάου, στο γήπεδο του Άρη', 'the stadium of Aris, in Charilaou'],
    ['Γήπεδο Τούμπας', '', 'στην Τούμπα, στο γήπεδο του ΠΑΟΚ', 'the PAOK stadium, in Toumba', [40.6138, 22.9724]],
    ['Ιβανώφειο', 'stadium', 'στο Ιβανώφειο', 'the Ivanofio arena'],
    ['Μονή Λαζαριστών', '', 'στη Μονή Λαζαριστών', 'Moni Lazariston'],
    ['Μύλος', '', 'στον Μύλο', 'Mylos'],
    ['Εβραϊκό Μουσείο Θεσσαλονικής', 'museum', 'στο Εβραϊκό Μουσείο', 'the Jewish Museum'],
    ['Σπίτι του Κεμάλ Ατατούρκ', '', 'στο σπίτι του Κεμάλ', 'the Atatürk house'],
    ['Θεαγένειο Αντικαρκινικό Νοσοκομείο Θεσσαλονίκης', '', 'στο Θεαγένειο', 'Theagenio Hospital'],
    ['Casa Bianca', '', 'στην Κάζα Μπιάνκα', 'Casa Bianca'],
    ['Διοικητήριο', '', 'στο Διοικητήριο', 'Dioikitirio, the old Government House', [40.6388, 22.9422]],
    ['Νέα Ελβετία', 'station', 'στη Νέα Ελβετία, στο μετρό', 'Nea Elvetia metro'],
    ['Βούλγαρη', 'station', 'στη Βούλγαρη, στο μετρό', 'Voulgari metro'],
    ['Παπάφη', 'station', 'στην Παπάφη, στο μετρό', 'Papafi metro'],
    ['Σιντριβάνι', 'station', 'στο Σιντριβάνι', 'Sintrivani'],
    ['Δημοκρατίας', 'station', 'στο Βαρδάρη', 'Vardaris, Dimokratias Square'],
    ['Πλατεία Χαριλάου', '', 'στην πλατεία Χαριλάου', 'Charilaou Square'],
    ['Πλατεία Εμπορίου', '', 'στην πλατεία Εμπορίου', 'Emporiou Square', [40.6362, 22.9371]],
  ],
};

// Kastro, the walled town of the Venetians and the Turks before the old bridge. Its walls are gone; churches, a mosque and some old houses are left
const KASTRO = [[-235, 130], [-120, 95], [60, 230], [110, 330], [60, 470], [-90, 520], [-215, 470], [-245, 300]];
const BRIDGE = [-276, 80]; // the middle of the old bridge

const chalcis = {
  // the strait has two shores: Euboea, which the map draws from north to south, and the mainland, from south to north
  sea: true,
  strait: [{ by: [0, -100], then: [[6000, 9500], [3000, 9500]] }, { by: [-500, 0], then: [[-5000, -9500], [3300, -9500]] }],
  steep: (x, z) => (Math.hypot(x + 690, (z + 195) * 1.2) < 330 ? 0.5 : Math.hypot(x - 170, z + 575) < 45 ? 0.3 : 0.1), // Karababa stands right over the station and the water
  ground() {},
  roofs: 0.6,
  /** The quays at the old bridge are higher than elsewhere, so that the current has room under it. */
  shore: (heights) => mould(heights, (x, z, h) => { const d = Math.hypot(x - BRIDGE[0], z - BRIDGE[1]); if (d < 130 && h > 0) return Math.max(h, 1.3 + 1.5 * Math.min(1, (130 - d) / 80)); }),
  amend(els) {
    const fort = els.get('w963312877'); // Karababa is on the map as an outline
    if (fort) fort.tags = { ...fort.tags, barrier: 'city_wall', height: '7.4' };
    // houses at the water whose floors nobody has counted: the cabin and the cafes at the old bridge, the harbour office, the cafe before the Red House
    for (const [id, floors] of [[545367717, 2], [549224206, 2], [563938751, 1], [266433768, 2], [766797019, 1], [558305597, 1], [831985705, 1], [832023689, 1]]) { const e = els.get('w' + id); if (e) e.tags = { ...e.tags, 'building:levels': String(floors) }; }
  },
  decks: [
    { id: 'old', name: /^Παλαιά Γέφυρα Ευρίπου/, hw: 3.8, walk: 1.7, rise: (s, L, y0, y1) => y0 + ((y1 - y0) * s) / L + 0.35 * Math.sin((Math.PI * s) / L) },
    // it climbs from both ends to 36 m over the middle of the strait
    { id: 'high', name: /^Υψηλή Γέφυρα Ευρίπου/, hw: 4.6, walk: 2, rise: (s, L, y0, y1) => { const t = s / L, flat = y0 + (y1 - y0) * t; return flat + (36 - (y0 + y1) / 2) * (1 - (2 * t - 1) ** 2); } },
  ],
  peaks: { 'old bridge': [23.5893, 38.4628], Karababa: [23.5846, 38.4652], 'high bridge, north': [23.5918, 38.4479], 'high bridge, south': [23.5898, 38.4419] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, KASTRO),
  low: (x, z) => Math.hypot(x + 690, (z + 195) * 1.9) < 150 || G.pointInRing(x, z, [[-5, -300], [85, -470], [120, -560], [128, -440], [62, -290], [52, -262]]) || Math.hypot(x + 296, z - 64) < 8, // inside the fortress, the house of the bridge, and the cafes between the promenade and the sea
  grand: () => false,
  rich: /Εθνική Τράπεζα|Παλιό Εμπορικό/,
  /** Five to seven floors behind the sea front and round the main streets, two to four further out and across the water. */
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, KASTRO)) return [2.6 + 1.6 * n + (r - 0.5) * 2, 5];
    const west = x < -300 || (x < -50 && z > 1700), d = Math.hypot(x - 230, (z + 260) * 0.85);
    if (west) return [2.3 + 1.2 * n + (r - 0.5) * 1.8, 5];
    return [2.3 + 3.4 * Math.max(0, 1 - d / 1300) + 1.1 * n + (r - 0.5) * 2, 8];
  },
  famous: [
    ['Παλιά Γέφυρα', '', 'στην Παλιά Γέφυρα', 'the old bridge', [38.4630, 23.5901]],
    ['Κόκκινο Σπίτι', '', 'στο Κόκκινο Σπίτι', 'the Red House', [38.4683, 23.5953]],
    ['Δημαρχείο Χαλκίδας', '', 'στο Δημαρχείο', 'the Town Hall', [38.4646, 23.5934]],
    ['Κάστρο Καράμπαμπα', '', 'στο κάστρο του Καράμπαμπα', 'Karababa castle', [38.4657, 23.5852]],
    ['Σιδηροδρομικός Σταθμός Χαλκίδας', '', 'στον Σιδηροδρομικό Σταθμό', 'the railway station', [38.4629, 23.5880]],
    ['Αγία Παρασκευή', '', 'στην Αγία Παρασκευή', 'Agia Paraskevi church', [38.4600, 23.5919]],
    ['Άγιος Νικόλαος', '', 'στον Άγιο Νικόλαο', 'Agios Nikolaos church', [38.4656, 23.5950]],
    ['Εμίρ Ζαδέ', '', 'στο τζαμί, στην πλατεία Πεσόντων Οπλιτών', 'the old mosque on Pesonton Opliton Square', [38.4616, 23.5911]],
    ['Αρχαιολογικό Μουσείο Αρέθουσα', '', 'στο μουσείο Αρέθουσα', 'the Arethousa Museum', [38.4572, 23.6104]],
    ['Καμάρες', '', 'στις Καμάρες', 'Kamares, the old aqueduct', [38.4611, 23.6120]],
    ['Περιφέρεια Εύβοιας', '', 'στην Περιφέρεια, στη Χαϊνά', 'the Regional Office on Chaina', [38.4698, 23.6118]],
    ['Παλιό Νοσοκομείο', '', 'στο παλιό νοσοκομείο', 'the old hospital', [38.4634, 23.6000]],
    ['Κάνηθος', '', 'στην Κάνηθο', 'Kanithos', [38.4706, 23.5792]],
    ['Εργατικό Κέντρο', '', 'στο Εργατικό Κέντρο', 'the Labour Centre', [38.4612, 23.5936]],
    ['Παναγία Λαγκαδιώτισσα', '', 'στην Παναγία Λαγκαδιώτισσα', 'Panagia Lagadiotissa church', [38.4717, 23.5994]],
    ['Δικαστήρια', '', 'στα δικαστήρια, στη Βενιζέλου', 'the law courts on Venizelou', [38.4638, 23.5923]],
    ['Υψηλή Γέφυρα', '', 'στην Υψηλή Γέφυρα', 'the foot of the high bridge', [38.4487, 23.5926]],
  ],
};

export const TOWN = here({ athens, thessaloniki, chalcis });
