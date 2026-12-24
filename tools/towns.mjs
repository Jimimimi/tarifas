// What the map data leaves open, answered for each city by itself: where the old quarters are, how high people build and how grandly, which
// places everybody knows by name, what the ground really looks like where the height data is wrong. tools/build-map.mjs asks, once, for CITY.
import * as G from './geo.mjs';
import { here } from './cities.mjs';
import { BRIDGES, bed, river } from './kosynthos.mjs';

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

// Below its two monasteries lies the old town, which nobody has pulled down: merchants' houses of the tobacco years, two and three floors, tiled roofs
const OLD = [[-300, -880], [130, -900], [172, -700], [170, -560], [90, -410], [-20, -290], [-105, -160], [-150, -70], [-215, -55], [-345, -150], [-480, -250], [-500, -330], [-380, -440], [-320, -560], [-270, -700]];
// Samakov, across the river: as old, but poorer and smaller
const SAMAKOV = [[215, -800], [330, -840], [560, -770], [560, -560], [340, -500], [225, -560]];

const xanthi = {
  ground(heights) {
    // The data has the river as a shallow fold. Dig its bed, as wide as a cell of the ground can show, and leave the ground up where the bridges are.
    mould(heights, (x, z, h) => {
      const [d, run] = river(x, z), wide = 30, slope = 34, floor = bed(run);
      const up = Math.max(0, ...BRIDGES.map(([bx, bz, r]) => 1 - Math.max(0, Math.hypot(x - bx, z - bz) - r) / 14));
      if (floor !== undefined && d < 60) return Math.min(h, floor + 5 * up + Math.max(0, d - 14));
      if (d < wide + slope) return h - 4.2 * Math.min(1, (wide + slope - d) / slope) * (1 - Math.min(1, up));
    });
  },
  country: true,
  count: /Παράκαμψη| - |Γέφυρα/, // hardly a house has its number in the map data: they are counted, but not on the roads out of town
  // the slopes of the gorge, where the map stops drawing the wood
  woods: [[[-1500, -2000], [-1500, -1250], [-1300, -760], [-900, -700], [-640, -640], [-400, -860], [-290, -905], [60, -935], [110, -865], [180, -700], [212, -700], [222, -805], [300, -840], [560, -800], [760, -700], [1150, -720], [1400, -1100], [1400, -2000]]],
  bare: (x, z) => river(x, z)[0] < 20, // nothing grows in the bed of the river
  roofs: 0.5, // the height data has the roofs in it: this share of them
  peaks: { Clock: [24.8874, 41.1396], 'Metropolis': [24.8882, 41.1444], Archangeliotissa: [24.8946, 41.1483], Station: [24.8929, 41.1239] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, OLD) || G.pointInRing(x, z, SAMAKOV),
  low: (x, z) => z < -920 || (x > 850 && z < 700),
  grand: round(-40, -50, 75),
  rich: /Εθνική Τράπεζα|Τράπεζα Πειραιώς|Επιμελητήριο/,
  // five to seven floors along the avenues from the squares to the ring road, four further out, one or two in the villages round it and beyond the river
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, OLD)) return [2.3 + 0.5 * n + (r - 0.5) * 1.2, 3];
    if (G.pointInRing(x, z, SAMAKOV) || x > 830 || x < -1250 || z > 1560 || z < -480) return [1.5 + 0.7 * n + (r - 0.5) * 1.3, 3];
    const along = Math.max(0, Math.min(1, z / 1350)), d = Math.hypot(x + 60 + 260 * along, z - 1350 * along);
    return [2.7 + 2.9 * Math.max(0, 1 - d / 900) + 0.9 * n + (r - 0.5) * 2.2, 7];
  },
  famous: [
    ['Ρολόι Ξάνθης', '', 'στο Ρολόι, στην κεντρική πλατεία', 'the clock tower on the central square', [41.1396, 24.8874], [41.1392, 24.8879]],
    ['Πλατεία Ελευθερίας', '', 'στην πλατεία Ελευθερίας', 'Eleftherias Square', [41.1365, 24.8880]],
    ['Πλατεία Αντίκα', '', 'στην Αντίκα, στην Παλιά Πόλη', 'Antika Square, in the Old Town'],
    ['Πλατεία Ματσίνη', '', 'στην πλατεία Ματσίνη, στην Παλιά Πόλη', 'Matsini Square, in the Old Town'],
    ['Λαογραφικό Μουσείο Ξάνθης', 'museum', 'στο Λαογραφικό Μουσείο, στην Παλιά Πόλη', 'the Folklore Museum'],
    ['Ιερός Μητροπολιτικός Ναός Τιμίου Προδρόμου', '', 'στη Μητρόπολη', 'the Metropolis, the cathedral'],
    ['Παλιό Δημαρχείο Ξάνθης', '', 'στο Παλιό Δημαρχείο', 'the old Town Hall'],
    ['Κονάκι Μουζαφέρ Μπέη', '', 'στο Κονάκι του Μουζαφέρ Μπέη', "Muzaffer Bey's Konak"],
    ['Παζάρι Ξάνθης', '', 'στο Παζάρι', 'the Saturday bazaar', [41.1411, 24.8899]],
    ['Σαμακώβ', '', 'στο Σαμακώβ', 'Samakov, across the river'],
    ['Λιμνίο', 'park', 'στο Λιμνίο, στο πάρκο του Κολυμβητηρίου', 'Limnio park, by the river Kosynthos', [41.1430, 24.8929]],
    ['Παλαιό Γήπεδο Ξάνθης', 'stadium', 'στο παλιό γήπεδο', 'the old stadium'],
    ['Προκάτ', '', 'στα Προκάτ, στην Πολυτεχνική', 'the Prokat, the old Polytechnic', [41.1423, 24.8896]],
    ['Δημοτική Αγορά Ξάνθης', '', 'στη Δημοτική Αγορά', 'the Municipal Market'],
    ['Περιφερειακή Ενότητα Ξάνθης', '', 'στο Διοικητήριο', 'the Dioikitirio'],
    ['Δικαστικό Μέγαρο Ξάνθης', '', 'στα Δικαστήρια', 'the law courts'],
    ['Πλατεία Μπαλτατζή', '', 'στην πλατεία Μπαλτατζή', 'Baltatzi Square'],
    ['Καπναποθήκες', '', 'στις Καπναποθήκες', 'the old tobacco warehouses', [41.1332, 24.8908]],
    ['ΚΤΕΛ - Σταθμός Υπεραστικών Λεωφορείων Νομού Ξάνθης', '', 'στα ΚΤΕΛ', 'the intercity bus station'],
    ['Ξάνθη', 'station', 'στον σιδηροδρομικό σταθμό', 'the railway station', [41.1239, 24.8929]],
    ['Κλειστό Αθλητικό Κέντρο Φίλιππος Αμοιρίδης', '', 'στο Κλειστό, στο Αμοιρίδης', 'the Amoiridis sports hall'],
    ['Ιερός Ναός Μεταμορφώσεως του Σωτήρος', '', 'στη Μεταμόρφωση', 'the church of the Transfiguration'],
    ['Μονή Αρχαγγελιωτίσσης', '', 'στην Παναγία την Αρχαγγελιώτισσα', 'the monastery of Archangeliotissa, above the town', [41.1483, 24.8946]],
    ['Μονή Ταξιαρχών', '', 'κάτω από τους Ταξιάρχες, στη στροφή για το μοναστήρι', 'the turning for the monastery of the Taxiarches', [41.1483, 24.8823], [41.1455, 24.8827]],
    ['Πολυτεχνική Σχολή', '', 'στην Πολυτεχνική Σχολή, στα Κιμμέρια', 'the Polytechnic School in Kimmeria', [41.1428, 24.9128]],
    ['Πάρκο Χρύσας', 'park', 'στη Χρύσα', 'Chrysa', [41.1331, 24.8660]],
    ['The Mart', '', 'στο Mart, στο εμπορικό', 'the Mart, the shopping centre'],
  ],
};

export const TOWN = here({ athens, thessaloniki, xanthi });
