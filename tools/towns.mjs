// What the map data leaves open, answered for each city by itself: where the old quarters are, how high people build and how grandly, which
// places everybody knows by name, what the ground really looks like where the height data is wrong. tools/build-map.mjs asks, once, for CITY.
import * as G from './geo.mjs';
import { here } from './cities.mjs';
import { ORANGE, PALM, PLANE } from './streets.mjs';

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

// The market town of before the tobacco, between the square, the cathedral and Agios Christoforos
const MARKET = [[-130, -330], [120, -420], [420, -330], [430, -60], [210, 60], [-60, 40], [-160, -120]];
// The people who came from Asia Minor in 1922 got small plots on straight streets to the north-west; they are houses to this day
const REFUGEES = [[-1010, -1180], [-560, -1230], [-520, -800], [-900, -700], [-1060, -900]];

const agrinio = {
  ground() {},
  roofs: 0.4, // the height data has the roofs in it, but the houses are low and stand apart
  peaks: { Dimokratias: [21.40934, 38.62486], Station: [21.4077, 38.6218], Christoforos: [21.42429, 38.63132], Stadium: [21.3907, 38.6267] },
  skip: null,
  paved: /^Πλατεία (Δημοκρατίας|Παναγοπούλου|Χατζοπούλου|Ειρήνης|Φλέμιγκ|Ξηρομέρου)/,
  // the trees of those squares, which nobody has mapped: x, z, kind as in tools/streets.mjs. The great planes are those of Syntrivani
  trees: [
    ...[[-8, 142], [6, 145], [16, 155], [-12, 158], [18, 172], [6, 175], [-10, 168], [-240, -45], [-272, -34], [-258, -52], [38, -125], [52, -118], [44, -112], [-73, -204], [-80, -216], [-66, -217]].map(([x, z]) => [x, z, PLANE]),
    ...[[-14, 20], [-4, -9], [8, -10], [26, 19], [42, 16], [43, 4], [40, -12], [12, 23], [-7, -203], [-2, -214]].map(([x, z]) => [x, z, ORANGE]),
    ...[[22, -10], [31, 24]].map(([x, z]) => [x, z, PALM]),
  ],
  old: (x, z) => G.pointInRing(x, z, MARKET) && G.rnd(Math.round(x), Math.round(z), 71) < 0.5, // it lost every second one to blocks of flats
  low: () => false,
  grand: round(0, 40, 330),
  rich: /^(Τράπεζα της Ελλάδος|Εθνική Τράπεζα)$/,
  // four to six floors round the square, three where that ends, and then houses of one or two with a garden
  floors(x, z, n, r) {
    const d = Math.hypot(x, z * 0.9);
    if (G.pointInRing(x, z, REFUGEES)) return [1.4 + 0.8 * n + (r - 0.5) * 1.4, 4];
    return [1.4 + 2.9 * Math.exp(-((d / 560) ** 2)) + 0.9 * Math.exp(-((d / 1300) ** 2)) + 0.5 * n + (r - 0.5) * 1.9, d < 700 ? 6 : 4];
  },
  famous: [
    ['Πλατεία Δημοκρατίας', '', 'στην πλατεία Δημοκρατίας', 'Dimokratias Square', [38.6249, 21.4093]],
    ['Δημαρχείο Αγρινίου', '', 'στο Δημαρχείο', 'the Town Hall'],
    ['Καπναποθήκες Παπαστράτου', '', 'στις καπναποθήκες Παπαστράτου', 'the Papastratos tobacco warehouses', [38.6230, 21.4080]],
    ['Καπναποθήκες Παπαπέτρου', '', 'στις καπναποθήκες Παπαπέτρου', 'the Papapetrou tobacco warehouses'],
    ['Καπναποθήκες Ηλιού', '', 'στις καπναποθήκες Ηλιού', 'the Iliou tobacco warehouses'],
    ['Εντευκτήριο τρένου', '', 'στον παλιό σιδηροδρομικό σταθμό', 'the old railway station'],
    ['Δημοτικό Πάρκο Αγρινίου', '', 'στο Παπαστράτειο Πάρκο', 'Papastrateio park'],
    ['Παπαστράτειο Αρχαιολογικό Μουσείο', '', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum'],
    ['Παλιά Λαχαναγορά', '', 'στην παλιά Δημοτική Αγορά', 'the old Municipal Market'],
    ['Ζωοδόχος Πηγη (Μητρόπολη)', '', 'στη Ζωοδόχο Πηγή, στη Μητρόπολη', 'Zoodochos Pigi, the cathedral'],
    ['Αγιος Χριστόφορος Αγρινίου (Νέος)', '', 'στον Άγιο Χριστόφορο', 'Agios Christoforos church'],
    ['Αγία Τριάδα', '', 'στην Αγία Τριάδα', 'Agia Triada church'],
    ['Αγιος Γεώργιος Αγρινίου', '', 'στον Άγιο Γεώργιο', 'Agios Georgios church'],
    ['Αγιος Δημήτριος', '', 'στον Άγιο Δημήτριο', 'Agios Dimitrios church'],
    ['Αγιος Κωνσταντίνος', '', 'στον Άγιο Κωνσταντίνο', 'Agios Konstantinos church'],
    ['Πλατεία Ειρήνης', '', 'στην πλατεία Ειρήνης', 'Irinis Square'],
    ['Πλατεία Χατζοπούλου', '', 'στην πλατεία Χατζοπούλου', 'Chatzopoulou Square'],
    ['Πλατεία Παναγοπούλου (Συντριβανίου)', '', 'στο Συντριβάνι', 'Syntrivani, Panagopoulou Square'],
    ['Δημοτικό Στάδιο Αγρινίου', '', 'στο Δημοτικό Στάδιο', 'the Municipal Stadium'],
    ['Γήπεδο Παναιτωλικού', '', 'στο γήπεδο του Παναιτωλικού', 'the Panetolikos stadium', [38.6301, 21.4119]],
    ['Παλαιό Νοσοκομείο Αγρινίου', '', 'στο παλιό Νοσοκομείο', 'the old Hospital'],
    ['Δικαστήρια', '', 'στα Δικαστήρια', 'the law courts'],
    ['ΚΤΕΛ - Σταθμός Υπεραστικών Λεωφορείων Νομού Αιτωλοακαρνανίας', '', 'στο ΚΤΕΛ', 'the KTEL bus station'],
    ['Αρχοντικό Σωχωρίτη', '', 'στο αρχοντικό Σωχωρίτη', 'the Sochoriti mansion'],
    ['Πλατεία Κυπρίων Αγωνιστών', '', 'στην πλατεία Κυπρίων Αγωνιστών', 'Kyprion Agoniston Square'],
    ['Πλατεία Άρη Βελουχιώτη', '', 'στην πλατεία Βελουχιώτη', 'Velouchioti Square'],
    ['Κλειστό «Μιχάλης Κούσης»', '', 'στο κλειστό γυμναστήριο «Μιχάλης Κούσης»', 'the Michalis Kousis sports hall'],
  ],
};

export const TOWN = here({ athens, thessaloniki, agrinio });
