// What the map data leaves open, answered for each city by itself: where the old quarters are, how high people build and how grandly, which
// places everybody knows by name, what the ground really looks like where the height data is wrong. tools/build-map.mjs asks, once, for CITY.
import * as G from './geo.mjs';
import { here } from './cities.mjs';
import { ORANGE, PLANE } from './streets.mjs';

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

// The old town: under the castle, where Agioi Theodoroi, Agios Nikolaos and Panagia Archontiki are, and as far down as the cathedral. Lanes, steps, two floors, tiled roofs
const UNDER = [[-130, -330], [-20, -290], [80, -260], [230, -240], [400, -290], [450, -420], [330, -520], [240, -500], [130, -440], [60, -450], [20, -560], [-70, -480]];

const CASTLE = [[111, -597], [94, -531], [84, -529], [65, -469], [84, -457], [116, -446], [150, -450], [190, -464], [216, -494], [236, -520], [203, -532], [176, -568], [149, -598]]; // inside its walls

const lamia = {
  // the old planes that give Laou its shade, and the orange trees of Eleftherias; the data has none of them
  trees: [...[[-36, -245], [-26, -243], [-13, -247], [-10, -217], [1, -237], [-1, -214], [-38, -224], [-25, -217]].map((p) => [...p, PLANE]), ...[[-158, -262], [-157, -246], [-155, -230], [-153, -214], [-151, -198], [-114, -262], [-112, -246], [-110, -230], [-108, -214], [-106, -198]].map((p) => [...p, ORANGE])],
  ground(heights) {
    // the castle stands on a flat top; the data, taken from far away, has it round. Inside the walls nothing slopes much, and the rock falls off right outside
    const wall = CASTLE, top = G.makeHeight(heights)(150, -530);
    mould(heights, (x, z, h) => {
      const d = Math.min(...wall.map((a, i) => { const b = wall[(i + 1) % wall.length], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); return Math.hypot(a[0] + u * t - x, a[1] + v * t - z); }));
      if (G.pointInRing(x, z, wall)) return h + (Math.max(h, top - 5) - h) * 0.7;
      if (d < 14 && h > top - 22) return h + 0.35 * Math.max(0, top - 5 - h) * (1 - d / 14);
    });
  },
  roofs: 0.5,
  walls: 9.4, // the castle: up to 13 m at its north-western corner
  gates: [[224.6, -503.9, 2.9], [150.3, -594.8, 3]], // x, z, half as wide: the Iron Gate to the south-east, and the one to the north-east
  count: true, // of 10,000 houses the data has a number for 100
  peaks: { Parkou: [22.4336, 38.8996], Laou: [22.4334, 38.9017], Castle: [22.4353, 38.9044], 'Agios Loukas': [22.4270, 38.9012], station: [22.4347, 38.8962] },
  skip: null,
  // what the data has no area for: two of the squares, and the ground inside the castle
  areas: [
    [{ highway: 'pedestrian', area: 'yes', name: 'Πλατεία Πάρκου' }, [[-29, 4], [22, -3], [24, 12], [21, 38], [23, 54], [-17, 48], [-23, 42]]],
    [{ highway: 'pedestrian', area: 'yes', name: 'Πλατεία Διάκου' }, [[-211, 6], [-190, 6], [-188, 34], [-207, 34]]],
    [{ landuse: 'grass' }, CASTLE],
  ],
  gone: /^w(1332440239|1332440240)$/, // the pergolas of the cafes on Parkou, which are no houses
  old: (x, z) => G.pointInRing(x, z, UNDER),
  low: round(150, -530, 95), // in the castle
  grand: () => false,
  rich: /Τράπεζα της Ελλάδος|Εθνική Τράπεζα/,
  // five and six floors round the squares and down to the station, two to four on the hills and out in the plain
  floors(x, z, n, r) {
    const d = Math.hypot(x, (z + 40) * 0.85);
    return [1.8 + 3.3 * Math.max(0, 1 - d / 1100) + 1.1 * n + (r - 0.5) * 1.8, d < 700 ? 7 : 5];
  },
  famous: [
    ['Πλατεία Πάρκου', '', 'στην πλατεία Πάρκου', 'Parkou Square', [38.8994, 22.4336]],
    ['Πλατεία Λαού', '', 'στην πλατεία Λαού', 'Laou Square', [38.9017, 22.4334]],
    ['Πλατεία Διάκου', '', 'στην πλατεία Διάκου', 'Diakou Square', [38.8998, 22.4313]],
    ['Πλατεία Ελευθερίας', '', 'στην πλατεία Ελευθερίας', 'Eleftherias Square', [38.9016, 22.4320]],
    ['Κάστρο της Λαμίας', '', 'στο Κάστρο', 'the Castle', [38.9044, 22.4353]],
    ['Άγιος Λουκάς', 'neighbourhood', 'στον Άγιο Λουκά', 'Agios Loukas hill', [38.9004, 22.4276]],
    ['Λαμία', 'station', 'στον σιδηροδρομικό σταθμό', 'the railway station', [38.8962, 22.4347]],
    ['ΚΤΕΛ - Σταθμός Υπεραστικών Λεωφορείων Νομού Φθιώτιδας', '', 'στα ΚΤΕΛ', 'the intercity bus station'],
    ['Δικαστικό Μέγαρο Λαμίας', '', 'στα δικαστήρια', 'the law courts'],
    ['ΔΗΜΟΤΙΚΟ ΘΕΑΤΡΟ', '', 'στο Δημοτικό Θέατρο', 'the Municipal Theatre'],
    ['Δημοτικό Αθλητικό Κέντρο Λαμίας', '', 'στο γήπεδο του ΠΑΣ Λαμία', 'the football ground of PAS Lamia', [38.9098, 22.4310]],
    ['ΧΑΛΚΙΟΠΟΥΛΕΙΟ ΚΛΕΙΣΤΟ ΓΥΜΝΑΣΤΗΡΙΟ', '', 'στο Χαλκιοπούλειο, στο κλειστό', 'the Chalkiopouleio sports hall'],
    ['Μουσείο Εθνικής Αντίστασης', 'museum', 'στο Μουσείο Εθνικής Αντίστασης', 'the National Resistance Museum'],
    ['Άγιος Δημήτριος', '', 'στον Άγιο Δημήτριο', 'Agios Dimitrios church', [38.8981, 22.4366]],
    ['ΠΑΝΑΓΙΑ ΔΕΣΠΟΙΝΑ', '', 'στην Παναγία Δέσποινα', 'Panagia Despoina church'],
    ['ΠΑΝΑΓΙΑ ΑΡΧΟΝΤΙΚΗ', '', 'στην Παναγία Αρχοντική', 'Panagia Archontiki church'],
    ['ΑΓΙΑ ΣΟΦΙΑ', '', 'στην Αγία Σοφία', 'Agia Sofia church'],
    ['Παγκράτι', '', 'στο Παγκράτι', 'Pangrati', [38.8905, 22.4267]],
    ['Νέα Άμπλιανη', '', 'στη Νέα Άμπλιανη', 'Nea Ampliani'],
    ['Νεάπολη', '', 'στη Νεάπολη', 'Neapoli', [38.8921, 22.4136]],
    ['Καλύβια', '', 'στα Καλύβια', 'Kalyvia', [38.8897, 22.4062]],
    ['Πλατεία Ροδίτσας', '', 'στη Ροδίτσα', 'Roditsa', [38.8900, 22.4610]],
    ['Νέα Μαγνησία', '', 'στη Νέα Μαγνησία', 'Nea Magnisia', [38.9010, 22.4585]],
    ['Αφανός', '', 'στον Αφανό', 'Afanos'],
    ['Αμφιθέα', '', 'στην Αμφιθέα', 'Amfithea', [38.9141, 22.4322]],
    ['Νέα Ιωνία', '', 'στη Νέα Ιωνία', 'Nea Ionia', [38.9093, 22.4253]],
    ['Γαλανέικα', '', 'στα Γαλανέικα', 'Galaneika'],
  ],
};

export const TOWN = here({ athens, thessaloniki, lamia });
