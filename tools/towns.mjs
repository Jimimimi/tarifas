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

const PARALIO = [[-900, 1250], [900, 1330], [2500, 1640], [2500, 2100], [-900, 1700]]; // the harbour quarter and the streets behind the beach
// Below the castle: lanes, small squares and what the earthquake of 1986 left of the old houses, from Agioi Apostoloi to Ypapanti and the market
const BELOW = [[60, -500], [290, -480], [630, -545], [670, -800], [640, -1010], [330, -1040], [120, -800]];
const ROCK = [[486, -775], [540, -795], [575, -835], [600, -870], [560, -895], [520, -880], [490, -845], [468, -800]]; // what the castle stands on
// both sides of Aristomenous and the square: banks, hotels and town houses of 1880 to 1930 between the blocks of flats
const AVENUE = [[-60, 300], [-60, -500], [260, -500], [160, 300]];

const kalamata = {
  sea: [[6000, 9500], [-5200, 9500]], // the gulf: the coast runs from west to east
  beach: true, // of pebbles and sand, without a quay
  outline: [[-1700, -1000], [-900, -1100], [-100, -1450], [900, -1450], [1500, -1100], [2100, -500], [2500, 100], [3200, 1000], [3450, 1500], [3450, 2150], [2500, 2100], [1500, 1750], [700, 1700], [700, 2150], [-900, 1900], [-1100, 1500], [-1700, 1300]],
  // Few of its houses are in OpenStreetMap: tools/houses.mjs takes the rest from Microsoft's outlines
  houses: {
    shift: [1.5, 0],
    none: [[[-150, 640], [-20, 640], [-10, 1130], [-150, 1130]], [[1080, 1130], [1300, 1130], [1300, 1350], [1080, 1350]], [[36, -299], [77, -296], [74, -277], [36, -277]]], // the locomotives of the Railway Park, the stands of the stadium, the plot of the Rex
    rows: (x, z) => (x > -350 && x < 700 && z > -1050 && z < 700) || (x > -450 && x < 1500 && z > 1050), // where houses stand wall to wall
  },
  ground(heights) {
    // the rock of the castle is steep on every side: smoothing takes eight of its metres away
    mould(heights, (x, z, h) => {
      const out = G.pointInRing(x, z, ROCK) ? 0 : Math.min(...ROCK.map((a, i) => { const b = ROCK[(i + 1) % ROCK.length], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); return Math.hypot(a[0] + u * t - x, a[1] + v * t - z); }));
      if (out < 32) return h + 8 * (1 - out / 32) ** 1.5;
    });
  },
  /** The chance of a tree every seven metres in the yards: none on the squares, more the further out. src/world/materials.js draws the earth under them. */
  gardens(x, z) {
    const d = Math.hypot(x - 150, z);
    return G.KALAMATA_PAVED.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 25) ? 0 : d < 500 ? 0.04 : d < 1100 ? 0.05 : 0.07;
  },
  roofs: 0.6,
  peaks: { Square: [22.1109, 37.0383], Castle: [22.1169, 37.0459], Station: [22.1092, 37.0377], Navarinou: [22.1200, 37.0250] },
  woods: [[[478, -782], [508, -782], [545, -800], [575, -833], [600, -870], [622, -915], [606, -922], [562, -902], [528, -884], [508, -872], [490, -850], [476, -822], [466, -795]]], // pines on the rock of the castle
  skip: null,
  old: (x, z) => G.pointInRing(x, z, BELOW),
  low: () => false,
  grand: (x, z) => G.pointInRing(x, z, AVENUE),
  rich: /Εθνική Τράπεζα|Τράπεζα της Ελλάδος|Ξενοδοχείο Ρεξ|Grand Hotel/,
  // rebuilt after the earthquake, and never high: five or six floors round the square and along the shore, three or four between them, gardens and two floors outside
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, BELOW)) return [1.9 + 0.7 * n + (r - 0.5) * 1.2, 3];
    const centre = Math.max(0, 1 - Math.hypot(x - 60, (z + 60) * 0.6) / 750), shore = G.pointInRing(x, z, PARALIO) ? 1.5 : 0;
    const out = Math.max(0, Math.min(1, (Math.abs(x - 250) - 900) / 900)); // the outskirts on both sides
    return [2.6 + Math.max(2.5 * centre, shore) + 1.2 * n - 1.3 * out + (r - 0.5) * 1.9, 7];
  },
  famous: [
    ['Κάστρο Καλαμάτας', '', 'στο Κάστρο', 'the Castle', [37.0459, 22.1169], [37.0449, 22.1171]],
    ['Ιερός Καθεδρικός Ναός Υπαπαντής του Χριστού', '', 'στην Υπαπαντή', 'Ypapanti Cathedral'],
    ['Πλατεία Αγίων Αποστόλων', '', 'στους Αγίους Αποστόλους', 'Agioi Apostoloi, in the old town'],
    ['Πλατεία Βασιλέως Γεωργίου', '', 'στην κεντρική πλατεία', 'the central square'],
    ['Αρχαιολογικό μουσείο Μεσσηνίας', 'museum', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum'],
    ['Στρατιωτικό Μουσείο Καλαμάτας', 'museum', 'στο Στρατιωτικό Μουσείο', 'the Military Museum'],
    ['Κεντρική Λαϊκή Αγορά Καλαμάτας', '', 'στην Κεντρική Αγορά', 'the Central Market'],
    ['ΚΤΕΛ - Σταθμός Υπεραστικών Λεωφορείων Νομού Μεσσηνίας', '', 'στα ΚΤΕΛ', 'the KTEL bus station'],
    ['Πνευματικό Κέντρο Καλαμάτας', '', 'στο Πνευματικό Κέντρο', 'the Cultural Centre'],
    ['Παλιό Δημαρχείο', '', 'στο παλιό Δημαρχείο', 'the old Town Hall'],
    ['Δημαρχείο Καλαμάτας', '', 'στο Δημαρχείο', 'the new City Hall'],
    ['Διεθνές Κέντρο Χορού', '', 'στο Μέγαρο Χορού', 'the Dance Megaron'],
    ['Δικαστικό Μέγαρο', '', 'στα δικαστήρια', 'the law courts'],
    ['Νομαρχία', '', 'στη Νομαρχία', 'the Prefecture'],
    ['Σιδηροδρομικό Πάρκο Καλαμάτας', '', 'στο Πάρκο του ΟΣΕ', 'the Railway Park'],
    ['Λιμάνι Καλαμάτας', '', 'στο λιμάνι', 'the port'],
    ['Μαρίνα Καλαμάτας', '', 'στη μαρίνα', 'the marina', [37.0247, 22.1062]],
    ['Ναυαρίνου', '', 'στη Ναυαρίνου, στην παραλία', 'Navarinou, on the beach', [37.0247, 22.1210]],
    ['Ιερός Ναός Αναστάσεως', '', 'στην Ανάσταση, στην παραλία', 'Anastasi church, by the beach'],
    ['Hotel Flisvos', '', 'στη Ναυαρίνου, στον Φλοίσβο', 'Navarinou, by the Flisvos', [37.0249, 22.1245]],
    ['Δημοτικό Στάδιο Καλαμάτας', 'stadium', 'στο Δημοτικό Στάδιο', 'the Municipal Stadium'],
    ['Γήπεδο Μεσσηνιακού', 'stadium', 'στο γήπεδο του Μεσσηνιακού', 'the ground of Messiniakos'],
    ['Κοιμητήριο Καλαμάτας', '', 'στο Κοιμητήριο', 'the cemetery'],
    ['Παλιό Εργοστάσιο Καρέλια', '', 'στο παλιό εργοστάσιο του Καρέλια', 'the old Karelia factory'],
    ['Πλατεία Τάσου Μηνή', '', 'στην πλατεία Τάσου Μηνή', 'Tasou Mini Square'],
    ['Αγία Τριάδα', '', 'στην Αγία Τριάδα', 'Agia Triada', [37.0418, 22.0964]],
    ['Ιερός Ναός Αναλήψεως του Κυρίου', '', 'στην Ανάληψη', 'Analipsi church'],
    ['Γιαννιτσάνικα', '', 'στα Γιαννιτσάνικα', 'Giannitsanika'],
    ['Ανατολικός Συνοικισμός', '', 'στον Ανατολικό Συνοικισμό', 'Anatolikos Synoikismos'],
  ],
};

export const TOWN = here({ athens, thessaloniki, kalamata });
