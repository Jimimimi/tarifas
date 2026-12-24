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

// Inside the walls: narrow streets, houses of two floors, tiled roofs. Beside them the streets of the bazaar, down to Kaloutsiani and the lake.
const CASTLE = [[405, -590], [360, -700], [390, -900], [520, -985], [640, -1000], [760, -930], [900, -740], [930, -610], [820, -530], [650, -500], [520, -420], [440, -480]];
const BAZAAR = [[150, -640], [330, -760], [400, -590], [500, -400], [540, -120], [430, -90], [330, -330], [240, -380]];
const SOUTH = [[90, 250], [190, 250], [260, 520], [90, 520]]; // Kaloutsiani
const KALE = [[804, -758], [765, -735], [742, -728], [738, -690], [690, -655], [672, -603], [642, -588], [690, -527], [765, -525], [885, -587], [902, -617], [886, -656]];
const MOSQUE = [[560, -966], [611, -984], [661, -964], [680, -918], [682, -900], [600, -900], [572, -945]];
const toRing = (x, z, ring) => Math.min(...ring.map((a, i) => { const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); }));
const within = (...rings) => (x, z) => rings.some((r) => G.pointInRing(x, z, r));

const ioannina = {
  lake: 'Λίμνη Παμβώτιδα',
  // as far as there are fares: from the airport to the university. Out in the lake it closes the line round the castle
  edge: [[-1230, -2700], [-1900, -2600], [-2450, -3250], [-2950, -3250], [-2700, -2500], [-3050, -2250], [-2650, -1700], [-1900, -1150], [-1650, -600], [-1700, 100], [-1250, 500], [-1150, 1150], [-1000, 1500], [-1420, 2200], [-1150, 3300], [-1200, 4300], [-1750, 4700], [-1750, 6000], [-1000, 6200], [-450, 5900], [-300, 4950],
    [650, 5000], [900, 4900], [1000, 4100], [1700, 4000], [2250, 3600], [2150, 3300], [1700, 2500], [1500, 1750], [1000, 800], [720, 100], [660, -380], [960, -520], [950, -740], [800, -960], [640, -1060], [380, -1010], [100, -1300], [-650, -1300], [-1000, -1750], [-1180, -2150]],
  ground(heights) {
    // the data is too coarse for the two citadels: high level ground right behind the wall, the road along the lake at its foot
    for (const [ring, top] of [[KALE, 15], [MOSQUE, 17]])
      mould(heights, (x, z, h) => {
        const d = G.pointInRing(x, z, ring) ? toRing(x, z, ring) : -toRing(x, z, ring), t = Math.min(1, Math.max(0, (d + 14) / 34)), m = t * t * (3 - 2 * t);
        if (m > 0) return h * (1 - m) + top * m;
      });
  },
  /** The rock of the castle and the hill of the island rise straight out of the water. */
  steep: (x, z) => (x > 380 && x < 960 && z > -1040 && z < -400) || (x > 1500 && x < 2300 && z > -2000 && z < -800),
  roofs: 0.4,
  walls: [9.8, 2.2], // of the castle: how high at most, and how much less here and there
  peaks: { 'the clock': [20.8544, 39.6657], 'Aslan Pasha': [20.86026, 39.67365], 'Its Kale': [20.8629, 39.6704], university: [20.8416, 39.6143] },
  // no trees there: one looks at the clock, and at the mosques from the water, and Its Kale is a wide lawn
  open: [[[740, -700], [815, -735], [880, -650], [895, -615], [870, -590], [800, -565], [715, -545], [680, -575], [690, -610], [715, -640]], [[86, -84], [104, -98], [138, -94], [142, -66], [128, -50], [104, -54]], [[664, -962], [682, -916], [640, -925], [642, -958], [612, -985]], [[840, -612], [905, -625], [900, -650], [858, -652]], [[-72, 140], [-46, 140], [-44, 172], [-74, 172]]],
  meadows: (x, z) => Math.hypot(x + 40, z + 100) > 620 && !G.pointInRing(x, z, CASTLE), // green between the houses, but for the middle of the town
  skip: null,
  old: within(CASTLE, BAZAAR, SOUTH),
  low: () => false,
  grand: round(60, -60, 260),
  rich: /Τράπεζα της Ελλάδος|Εθνική Τράπεζα|Grand Serai|Du Lac/,
  // five and six floors round the central square, three in the streets about it, houses of one and two towards the fields
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, CASTLE)) return [1.7 + (r - 0.5) * 0.9, 2];
    if (G.pointInRing(x, z, BAZAAR)) return [2.2 + 0.8 * n + (r - 0.5) * 1.6, 4];
    const d = Math.hypot(x + 40, (z - 60) * 0.8);
    return [1.7 + 3.6 * Math.max(0, 1 - d / 1700) + 1.1 * n + (r - 0.5) * 1.8, d < 900 ? 7 : 5];
  },
  famous: [
    ['Ρολόι Ιωαννίνων', '', 'στο Ρολόι, στην κεντρική πλατεία', 'the clock tower, on the main square'],
    ['Πύλη Κάστρου', '', 'στην πύλη του Κάστρου', 'the main gate of the Castle', [39.67037, 20.85760]],
    ['Ιτς Καλέ', '', 'στο Ιτς Καλέ', 'Its Kale, the inner citadel', [39.67045, 20.86170]],
    ['Τζαμί Ασλάν Πασά', '', 'στο τζαμί του Ασλάν Πασά', 'the Aslan Pasha Mosque', [39.67365, 20.86026]],
    ['Μώλος', '', 'στον Μώλο, στα καραβάκια για το Νησί', 'the Molos, for the boats for the Island', [39.67245, 20.85640]],
    ['Σκάλα', '', 'στη Σκάλα, στην παραλίμνιο', 'Skala, on the lakefront', [39.66840, 20.85905]],
    ['Στοές Ανεξαρτησίας', '', 'στην Ανεξαρτησίας, στις στοές', 'the arcades of Anexartisias street', [39.66830, 20.85610]],
    ['Δημαρχείο', '', 'στο Δημαρχείο', 'the Town Hall', [39.66652, 20.85419]],
    ['Αρχαιολογικό Μουσείο', '', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum', [39.66480, 20.85530]],
    ['Λιθαρίτσια', '', 'στα Λιθαρίτσια', 'Litharitsia', [39.66530, 20.85620]],
    ['Πλατεία Πύρρου', '', 'στην πλατεία Πύρρου', 'Pyrros Square', [39.66356, 20.85232]],
    ['Πλατεία Πάργης', '', 'στην πλατεία Πάργης', 'Pargis Square'],
    ['Ζωσιμαία Σχολή', '', 'στη Ζωσιμαία Σχολή', 'the Zosimaia School'],
    ['Εθνικό Στάδιο Ιωαννίνων "Ζωσιμάδες"', '', 'στους Ζωσιμάδες, στο γήπεδο του ΠΑΣ', 'the Zosimades stadium, home of PAS Giannina'],
    ['Καλούτσιανη', '', 'στην Καλούτσιανη, στο τζαμί', 'Kaloutsiani, by the old mosque'],
    ['Πλατεία Ομήρου', '', 'στην πλατεία Ομήρου', 'Omirou Square'],
    ['Πάρκο Πλατείας Μαβίλη', '', 'στην πλατεία Μαβίλη', 'Mavili Square, by the lake'],
    ['Πνευματικό Κέντρο Δήμου Ιωαννιτών', '', 'στο Πνευματικό Κέντρο', 'the Municipal Cultural Centre', [39.66486, 20.85618]],
    ['ΚΤΕΛ', '', 'στα ΚΤΕΛ', 'the coach station', [39.67501, 20.84628]],
    ['Αεροδρόμιο', '', 'στο Αεροδρόμιο', 'the airport', [39.69255, 20.82278]],
    ['Νοσοκομείο Χατζηκώστα', '', 'στο Χατζηκώστα, στο νοσοκομείο', 'Hatzikosta Hospital', [39.68145, 20.82542]],
    ['Πανεπιστημιακό Νοσοκομείο', '', 'στο Πανεπιστημιακό Νοσοκομείο', 'the Teaching Hospital', [39.62055, 20.84192], [39.62177, 20.84602]],
    ['Πανεπιστημιούπολη', '', 'στο Πανεπιστήμιο', 'the University of Ioannina', [39.61636, 20.84602]],
    ["Πανηπειρωτικό Εθνικό Αθλητικό Κέντρο Ιωαννινών ''Λιμνοπούλα''", '', 'στη Λιμνοπούλα', 'the Limnopoula sports centre'],
    ['Κεντρική Πλατεία Ανθούπολης', '', 'στην Ανθούπολη', 'Anthoupoli'],
    ['Ρολόι Ανατολής', '', 'στην Ανατολή, στο ρολόι', 'Anatoli, by its little clock'],
    ['Πλατεία Ηρώων Πολυτεχνείου', '', 'στην Κιάφα', 'Kiafa'],
    ['Βοτανικός', '', 'στον Βοτανικό', 'Votanikos'],
    ['Αμπελόκηποι', '', 'στους Αμπελόκηπους', 'Ampelokipoi'],
  ],
};

export const TOWN = here({ athens, thessaloniki, ioannina });
