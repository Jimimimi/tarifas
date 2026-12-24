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

// The Venetian walls from the sea in the west round to the sea in the east, as the map has their outer face: curtains, and the points of the bastions
const WALLS = [[-985, -210], [-1021, -224], [-1034, -216], [-1030, -175], [-1002, -132], [-977, -130], [-961, -148], [-875, 141], [-914, 129], [-914, 211], [-798, 274], [-777, 260], [-782, 224], [-754, 255], [-562, 455], [-606, 457], [-604, 484], [-559, 559], [-484, 608], [-464, 565], [-336, 693], [-283, 744], [-330, 755], [-319, 789], [-254, 908], [-135, 778], [-173, 757], [-1, 656], [-2, 697], [60, 686], [104, 675], [162, 605], [127, 572], [321, 449], [329, 491], [449, 456], [383, 218], [337, 198], [352, 73], [388, 102], [528, -83], [569, -83], [620, -133], [554, -178], [465, -207]];
const WITHIN = [...WALLS, [380, -420], [-380, -420]];
// the flat tops of the bastions, a storey and more over the streets behind them
const BASTIONS = [[[-1022, -214], [-985, -205], [-968, -150], [-1000, -142], [-1022, -178]], [[-905, 140], [-880, 150], [-795, 235], [-792, 262], [-905, 206]], [[-596, 466], [-560, 470], [-480, 556], [-484, 596], [-556, 550]],
  [[-318, 760], [-275, 740], [-180, 745], [-146, 778], [-253, 893]], [[4, 672], [20, 640], [118, 582], [152, 602], [100, 666], [8, 688]], [[332, 456], [440, 440], [440, 454], [334, 484]], [[545, -90], [470, -196], [556, -170], [610, -134], [566, -92]]];
// what one drives through: the town and its suburbs, the road to Knossos and the palace, but not the hills and greenhouses on both sides of it
const DRIVEN = [[-3600, -9500], [4900, -9500], [4900, 2100], [2600, 2100], [2500, 3300], [3100, 4250], [3100, 5000], [1300, 5000], [900, 4250], [-300, 3500], [-400, 3000], [-1250, 2750], [-3600, 2750]];
const by = (line, x, z) => {
  let d = 1e9;
  for (let k = 1; k < line.length; k++) {
    const [a, b] = [line[k - 1], line[k]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    d = Math.min(d, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z));
  }
  return d;
};

// The ditch outside the walls is grass and gardens, and so are the bastions; the palace of Knossos stands on bare earth
const DITCH = WALLS.slice(6, 40).flatMap((a, k, l) => {
  const b = l[k + 1], w = b && Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (!b || w < 40 || w > 260 || (a[0] === 449 && b[0] === 383)) return [];
  const n = [(-(b[1] - a[1]) / w) * 32, ((b[0] - a[0]) / w) * 32];
  return [[a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]];
});
const PALACE = [[2630, 4506], [2700, 4506], [2760, 4530], [2796, 4560], [2790, 4620], [2720, 4640], [2650, 4642], [2632, 4580]];

const heraklion = {
  sea: [[-7500, -9500], [8500, -9500]], // out in the Cretan Sea: they close the line of the coast, which runs from east to west
  keep: DRIVEN,
  /** The walls are banks of earth with a stone face. The data shows a gentle swell where they stand. */
  ground(heights) {
    mould(heights, (x, z, h) => {
      if (!G.pointInRing(x, z, WITHIN)) return;
      if (BASTIONS.some((b) => G.pointInRing(x, z, b))) return h + 5.5;
      const d = by(WALLS, x, z);
      if (d < 26 && z > -120 && !(x > 100 && z < 420)) return h + 4.2 * Math.min(1, (26 - d) / 8);
    });
  },
  green: [...BASTIONS.map((ring) => [ring, 1]), ...DITCH.map((ring) => [ring, 1]), [PALACE, 5]],
  roofs: 0.5,
  peaks: { 'Lions Square': [25.1332, 35.3391], 'Agios Minas': [25.1309, 35.3377], Knossos: [25.1631, 35.298], Airport: [25.1746, 35.3365] },
  skip: null,
  old: any(round(-600, -60, 200), round(-420, 330, 120), round(-250, 460, 110)), // Agia Triada, and Lakkos below the walls: small houses, narrow lanes
  low: () => false,
  grand: (x, z) => by([[118, -400], [40, -60], [10, 0]], x, z) < 45, // 25th of August Street, rebuilt after 1898 to show the town at its best
  rich: /Μέγαρο|Περιφέρεια Κρήτης|Εθνική Τράπεζα|Τράπεζα της Ελλάδος/,
  // Three to five floors inside the walls, higher round Eleftherias Square and along the avenues out of town; two and three in the settlements of 1922 and by Knossos
  floors(x, z, n, r) {
    if (Math.hypot(x - 2150, z + 250) < 620) return [2 + 0.8 * n + (r - 0.5) * 1.6, 4];
    if (z > 2300) return [2 + 1 * n + (r - 0.5) * 1.8, 5];
    const centre = Math.max(0, 1 - Math.hypot(x - 230, z - 60) / 700), town = Math.max(0, 1 - Math.hypot(x, z - 500) / 2600);
    return [2.5 + 1.5 * centre + 1 * town + 1.1 * n + (r - 0.5) * 2, 7];
  },
  // Doors and squares that everybody there gives as an address
  famous: [
    ['Πλατεία Ελευθερίου Βενιζέλου', '', 'στα Λιοντάρια', 'Lions Square', [35.3392, 25.1332]],
    ['Κούλες', '', 'στον Κούλε, στο ενετικό λιμάνι', 'the Koules fortress, at the Venetian harbour', [35.3446, 25.1369], [35.3426, 25.1348]],
    ['Άγιος Μηνάς', '', 'στον Άγιο Μηνά', 'Agios Minas cathedral', [35.3376, 25.1309]],
    ['Προμαχώνας Μαρτινέγκο', '', 'στο Μαρτινέγκο, στον τάφο του Καζαντζάκη', "Kazantzakis' grave, on the Martinengo bastion", [35.3327, 25.1308]],
    ['Ανάκτορο της Κνωσού', '', 'στην Κνωσό, στο παλάτι', 'the palace of Knossos', [35.298, 25.1625], [35.2981, 25.1614]],
    ['Αρχαιολογικό Μουσείο Ηρακλείου', '', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum', [35.3391, 25.1374]],
    ['Αγορά', '', 'στην οδό 1866, στην αγορά', '1866 Street, the old market', [35.3376, 25.1333]],
    ['Πύλη του Παντοκράτορα', '', 'στη Χανιώπορτα', 'the Chania Gate', [35.337, 25.1249]],
    ['Πύλη του Ιησού', '', 'στην Καινούρια Πόρτα', 'the New Gate, Kenouria Porta', [35.3342, 25.1349]],
    ['Κομμένο Μπεντένι', '', 'στο Κομμένο Μπεντένι', 'Kommeno Bedeni', [35.3335, 25.1287]],
    ['Λιμάνι', '', 'στο λιμάνι, στα καράβια για Πειραιά', 'the port, where the ferries leave', [35.3421, 25.1423]],
    ['ΚΤΕΛ', '', 'στα ΚΤΕΛ, στο λιμάνι', 'the intercity bus station by the port', [35.3392, 25.1412]],
    ['Αεροδρόμιο', '', 'στο αεροδρόμιο, στο Νίκος Καζαντζάκης', 'the Airport', [35.3367, 25.174]],
    ['Μουσείο Φυσικής Ιστορίας Κρήτης', '', 'στο Μουσείο Φυσικής Ιστορίας', 'the Natural History Museum', [35.3419, 25.1267]],
    ['Ιστορικό Μουσείο Κρήτης', '', 'στο Ιστορικό Μουσείο', 'the Historical Museum', [35.3418, 25.1309]],
    ['Πλατεία Ελευθερίας', '', 'στην πλατεία Ελευθερίας', 'Eleftherias Square', [35.3379, 25.1365]],
    ['Πλατεία Κορνάρου', '', 'στην πλατεία Κορνάρου', 'Kornarou Square', [35.3364, 25.1335]],
    ['Ενετικά Νεώρια', '', 'στα Νεώρια, στο λιμάνι', 'the Venetian shipyards', [35.3421, 25.1352]],
    ['Ιερός Ναός του Αγίου Τίτου', '', 'στον Άγιο Τίτο', 'Agios Titos church', [35.3401, 25.1347]],
    ['Παγκρήτιο Στάδιο', '', 'στο Παγκρήτιο Στάδιο', 'the Pancretan Stadium', [35.3368, 25.1061]],
    ['Γήπεδο Θόδωρος Βαρδινογιάννης', '', 'στο Γεντί Κουλέ, στο γήπεδο του ΟΦΗ', 'the OFI stadium, Yedi Kule', [35.3379, 25.1148]],
    ['Βενιζέλειο Νοσοκομείο', '', 'στο Βενιζέλειο', 'Venizeleio Hospital', [35.3059, 25.1547]],
    ['Πανάνειο Δημοτικό Νοσοκομείο Ηρακλείου', '', 'στο Πανάνειο', 'the old Pananeio hospital', [35.3352, 25.1284]],
    ['Ελληνικό Μεσογειακό Πανεπιστήμιο', '', 'στο ΕΛΜΕΠΑ, στα παλιά ΤΕΙ', 'the Hellenic Mediterranean University', [35.3185, 25.1032]],
    ['Μεγάλο Κλειστό Ηρακλείου', '', 'στα Δύο Αοράκια, στο κλειστό', 'the Dyo Aorakia arena', [35.3266, 25.1709]],
    ['Κλειστό Γυμναστήριο Λίντο', '', 'στο Λίντο', 'the Lido arena', [35.3356, 25.1044]],
    ['Κηποθέατρο Μάνου Χατζηδάκι', '', 'στο Κηποθέατρο Χατζιδάκι', 'the Hatzidakis garden theatre', [35.3332, 25.1335]],
    ['πλατεία Αγ.Νικολάου (κεντρική)', '', 'στη Νέα Αλικαρνασσό, στην πλατεία', 'Nea Alikarnassos, the square', [35.3407, 25.1583]],
    ['Πατέλες', '', 'στις Πατέλες', 'Pateles', [35.3321, 25.1426]],
    ['Πόρος', '', 'στον Πόρο', 'Poros', [35.3367, 25.1457]],
    ['Κατσαμπάς', '', 'στον Κατσαμπά', 'Katsambas', [35.3351, 25.1509]],
    ['Μασταμπάς', '', 'στον Μασταμπά', 'Mastambas', [35.3247, 25.1297]],
    ['Ατσαλένιο', '', 'στο Ατσαλένιο', 'Atsalenio', [35.3231, 25.1367]],
    ['Άγιος Ιωάννης', '', 'στον Άγιο Ιωάννη', 'Agios Ioannis, on the way to Knossos', [35.3133, 25.1524]],
    ['Παλαιά Φορτέτσα', '', 'στη Φορτέτσα', 'Fortetsa', [35.3003, 25.1484]],
    ['Πλατεία Αναλήψεως', '', 'στην Ανάληψη', 'Analipsi Square', [35.3362, 25.1395]],
  ],
};

export const TOWN = here({ athens, thessaloniki, heraklion });
