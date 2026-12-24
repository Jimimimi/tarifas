// What the map data leaves open, answered for each city by itself: where the old quarters are, how high people build and how grandly, which
// places everybody knows by name, what the ground really looks like where the height data is wrong. tools/build-map.mjs asks, once, for CITY.
import * as G from './geo.mjs';
import { here } from './cities.mjs';
import { BRIDGES, bed, river } from './kosynthos.mjs';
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
    ['Δημαρχείο Θεσσαλονίκης', '', 'στο Δημαρχείο, στο παλιό Αρσάκειο', 'the City Hall, in the old Arsakeio'],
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

// Ano Poli, the town under and behind the castle: two floors, tiled roofs, stairs down to the new town that Voulgaris drew in 1829
const ANO_POLI = [[300, 60], [430, -30], [640, -40], [820, 60], [860, 260], [760, 480], [600, 640], [420, 640], [300, 520], [205, 380], [215, 250]];
const RIO_BRIDGE = [8875307, 39904852, 87883376, 87883383, 191915344, 636195392, 780039855, 1313119851, 1313119852, 732565955, 886322114, 886822576, 886822577];
const ANTIRRIO = [108965607, 813305316, 813305317, 832526249]; // the coast on the other side of the strait
// the villages on the slopes of Panachaiko: behind the ring road only the hills are drawn
const SLOPES_PATRAS = [[5600, -4200], [4300, -4200], [4300, -2500], [3650, -600], [3500, 600], [3450, 3400], [5600, 3400]];
const above = (e) => e.geometry && !/^motorway/.test(e.tags?.highway) && e.geometry.every((p) => G.pointInRing(G.toX(p.lon), G.toZ(p.lat), SLOPES_PATRAS));
// the large buildings of the university in Rio: only "building" in the map, and blocks of flats are what that would make of them
const campus = (e) => {
  const x = e.geometry.map((p) => G.toX(p.lon)), z = e.geometry.map((p) => G.toZ(p.lat)), x0 = Math.min(...x), z0 = Math.min(...z);
  return x0 > 4450 && x0 < 5500 && z0 > -5100 && z0 < -3850 && Math.max(Math.max(...x) - x0, Math.max(...z) - z0) > 24;
};

const patras = {
  sea: [[-12000, 6396], [-12000, -14000], [8791, -14000]], // out in the gulf: they close the line of the coast, which runs from Rio down to the south-west
  /** What is not to be built from the map data: the bridge to Rio is a model (tools/patras.mjs), and its road would be a dam across the strait. */
  drop: (e) => e.type === 'way' && (above(e) || RIO_BRIDGE.includes(e.id) || ANTIRRIO.includes(e.id) || e.id === 151797287), // and the outline of the castle, once more
  /** Slips and gaps in the map data: tags to put right. */
  mend(e) {
    if (e.id === 497957852) return { 'building:levels': '2' }; // 24 in the map, a house by the old hospital with two floors like the ones beside it
    if (e.id === 32305350 || e.id === 32305357) return { building: 'hangar' }; // the training halls beside the stadium
    if (e.tags?.building === 'yes' && e.geometry && campus(e)) return { building: 'university' };
  },
  ground() {},
  roofs: 0.6,
  peaks: { 'Georgiou I': [21.7351, 38.2462], Castle: [21.7416, 38.2449], Rio: [21.7818, 38.3105], University: [21.7885, 38.2900] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, ANO_POLI),
  low: () => false,
  /** Psilalonia is known for its tall palms, and there are more on the way to the pier. */
  tree: (x, z, r) => (round(-2, 561, 115)(x, z) && r < 0.62) || (round(-40, -305, 60)(x, z) && r < 0.5) ? PALM : undefined,
  grand: round(-40, -60, 520), // merchants of the currant years, in the streets round Georgiou and Trion Symmachon
  rich: /Τράπεζα της Ελλάδος|Εθνική Τράπεζα|Αρσάκειο|Δημαρχείο|Μέγαρο/,
  // six to eight floors in the straight streets between the harbour and the stairs, four along the coast road, houses of two and three beyond
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, ANO_POLI)) return [1.7 + 0.9 * n + (r - 0.5) * 1.2, 3];
    const along = (-x + z) * Math.SQRT1_2, up = (x + z) * Math.SQRT1_2, d = Math.hypot(along * 0.62, Math.max(0, Math.abs(up) - 60)); // the town is a strip along the shore
    return [1.9 + 4.4 * Math.max(0, 1 - d / 1500) + 1.4 * n + (r - 0.5) * 2, d < 700 ? 8 : 6];
  },
  famous: [
    ['Πλατεία Γεωργίου Α\'', '', 'στην πλατεία Γεωργίου', 'Georgiou I Square', [38.2462, 21.7351]],
    ['Δημοτικό Θέατρο Απόλλων', '', 'στο Απόλλων, στο Δημοτικό Θέατρο', 'the Apollon theatre', [38.24666, 21.73548]],
    ['Άγιος Ανδρέας', '', 'στον Άγιο Ανδρέα', 'Agios Andreas church', [38.24236, 21.72788]],
    ['Φάρος Πάτρας', '', 'στον Φάρο', 'the lighthouse', [38.24512, 21.72568]],
    ['Πλατεία Τριών Συμμάχων', '', 'στην Τριών Συμμάχων, στο λουλουδένιο ρολόι', 'Trion Symmachon, by the flower clock', [38.24883, 21.73456]],
    ['Πλατεία Υψηλών Αλωνίων', '', 'στα Ψηλαλώνια', 'Psilalonia Square', [38.24114, 21.73508]],
    ['Κάστρο', '', 'στο Κάστρο', 'the castle', [38.2449, 21.7416]],
    ['Ρωμαϊκό Ωδείο', '', 'στο Ρωμαϊκό Ωδείο', 'the Roman odeon', [38.24327, 21.73826]],
    ['Σκάλες Αγίου Νικολάου', '', 'στις σκάλες της Αγίου Νικολάου', 'the Agiou Nikolaou stairs', [38.2452, 21.7395]],
    ['Παντοκράτορας', '', 'στον Παντοκράτορα, στην Άνω Πόλη', 'Pantokrator church, in the upper town', [38.24313, 21.74033]],
    ['Ευαγγελίστρια', '', 'στην Ευαγγελίστρια', 'Evangelistria cathedral', [38.2473, 21.73616]],
    ['Πλατεία Όλγας', '', 'στην πλατεία Όλγας', 'Olgas Square', [38.2489, 21.7388]],
    ['Δημαρχείο', '', 'στο Δημαρχείο, στο παλιό Αρσάκειο', 'the City Hall, in the old Arsakeio', [38.25029, 21.74057]],
    ['Σιδηροδρομικός Σταθμός', '', 'στον Σταθμό', 'the railway station', [38.24985, 21.73512]],
    ['ΚΤΕΛ Αχαΐας', '', 'στα ΚΤΕΛ', 'the intercity buses', [38.25352, 21.73740]],
    ['Μαρίνα', '', 'στη Μαρίνα', 'the marina', [38.2608, 21.7390]],
    ['Αρχαιολογικό Μουσείο Πατρών', '', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum', [38.26327, 21.75212]],
    ['Παμπελοποννησιακό Στάδιο', '', 'στο Παμπελοποννησιακό', 'the Pampeloponnisiako stadium', [38.2218, 21.7520]],
    ['Στάδιο Παναχαϊκής', '', 'στο γήπεδο της Παναχαϊκής', 'the Panachaiki ground', [38.2618, 21.7440]],
    ['Νότιο Λιμάνι', '', 'στο νέο λιμάνι, στα πλοία για Ιταλία', 'the new port, for the ferries to Italy', [38.2274, 21.7215]],
    ['Ρωμαϊκό Υδραγωγείο', '', 'στο Ρωμαϊκό Υδραγωγείο, στην Αρόη', 'the Roman aqueduct, in Aroi', [38.24806, 21.7489]],
    ['Πλαζ', '', 'στην Πλαζ', 'the Plaz beach', [38.2790, 21.7500]],
    ['Παράρτημα', '', 'στο Παράρτημα, στην Κορίνθου', 'the Parartima, where the Polytechnic memorial is', [38.2482, 21.7387]],
    ['Πανεπιστήμιο Πατρών', '', 'στο Πανεπιστήμιο, στο Ρίο', 'the University, in Rio', [38.2883, 21.7870]],
    ['Πανεπιστημιακό Νοσοκομείο', '', 'στο Πανεπιστημιακό Νοσοκομείο, στο Ρίο', 'the University Hospital, in Rio', [38.2954, 21.7955]],
    ['Άγιος Ανδρέας νοσοκομείο', '', 'στο νοσοκομείο Άγιος Ανδρέας', 'Agios Andreas hospital', [38.2343, 21.7437]],
    ['Κάστρο Ρίου', '', 'στο Κάστρο του Ρίου, κάτω απ\' τη γέφυρα', 'Rio castle, below the bridge', [38.3111, 21.7818]],
    ['Λιμάνι Ρίου', '', 'στο Ρίο, στα φέρι μποτ', 'the Rio ferries', [38.3085, 21.7782]],
    ['Σταθμός Ρίου', '', 'στον σταθμό του Ρίου', 'Rio station', [38.2981, 21.7776]],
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
  walls: [9.2, 0, 9.2], // one hand built all of it, to one height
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

const larissa = {
  water: 'Πηνειός', level: 66.5, // the Pineios, metres above the sea. Its old bed goes through the town, the new one takes the floods round it
  limits: [[-2230, 1980], [-2230, 640], [-1330, 160], [-1290, -430], [-1030, -960], [-760, -1330], [-590, -1660], [-20, -1690], [480, -1610], [880, -1130], [1120, -1290], [1640, -1960], [1940, -1960], [1880, -900], [1880, 30], [2060, 520], [2230, 860], [2230, 1540], [1660, 1640], [1660, 2730], [-1780, 2730], [-2230, 2450]], // where the houses end: the municipality goes on for miles of cotton and wheat
  ground(heights) {
    // Frourio is as low as a hill can be and still have a castle: 17 m over the river, of which the smoothing leaves 12.
    mould(heights, (x, z, h) => {
      const r = Math.hypot(x - Math.max(-205, Math.min(-25, x)), z + 335) / 125;
      if (r < 1) return h + 5 * (1 - r) ** 2 * (1 + 2 * r);
    });
  },
  roofs: 0.7,
  peaks: { Square: [22.416, 39.6383], Frourio: [22.4152, 39.6418], Alkazar: [22.411, 39.6455], Mezourlo: [22.3915, 39.6185] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, [[-70, -195], [-20, -420], [160, -420], [230, -160], [60, -150]]), // under Frourio, where the taverns are
  low: () => false,
  grand: () => false,
  rich: /Εθνική Τράπεζα|Τράπεζα της Ελλάδος|Divani Palace|Λέσχη Αξιωματικών|Grand Hotel/,
  // flat and dense: six to eight floors round the squares, four or five as far as the ring road, one to three in the quarters the refugees built
  floors(x, z, n, r) {
    const d = Math.hypot(x - 60, z - 90);
    return [1.7 + 4.6 * Math.max(0, Math.min(1, 1.18 - d / 1500)) + 1.3 * n + (r - 0.5) * 2, d < 700 ? 8 : 6];
  },
  famous: [
    ["Α' Αρχαίο Θέατρο Λάρισας", '', 'στο Αρχαίο Θέατρο', 'the Ancient Theatre'],
    ['Μπεζεστένι', '', 'στο Φρούριο, στο Μπεζεστένι', 'Frourio hill, the Bezesteni', [39.6414, 22.4158]],
    ['Ιερός Μητροπολιτικός Ναός Αγίου Αχιλλίου', '', 'στον Άγιο Αχίλλιο', 'Agios Achillios cathedral'],
    ['Κεντρική Πλατεία', '', 'στην Κεντρική πλατεία', 'the Central Square', [39.6386, 22.416]],
    ['Πλατεία Ταχυδρομείου', '', 'στην πλατεία Ταχυδρομείου', 'Tachydromeiou Square', [39.637, 22.4181]],
    ['Αλκαζάρ', 'park', 'στο Αλκαζάρ, στο πάρκο', 'Alkazar park'],
    ['Στάδιο Αλκαζάρ', 'stadium', 'στο γήπεδο του Αλκαζάρ', 'Alcazar Stadium'],
    ['Κηποθέατρο Αλκαζάρ', '', 'στο Κηποθέατρο', 'the Alkazar garden theatre'],
    ['Μνημείο Ιπποκράτη', '', 'στο Μνημείο του Ιπποκράτη', 'the Hippocrates monument'],
    ['Μύλος του Παππά', '', 'στον Μύλο του Παππά', 'the Pappas Mill'],
    ['Λάρισα', 'station', 'στον Σιδηροδρομικό Σταθμό', 'the railway station'],
    ['Υπεραστικό ΚΤΕΛ Λάρισας', '', 'στα ΚΤΕΛ', 'the intercity bus station'],
    ['Δικαστικό Μέγαρο Λάρισας', '', 'στα δικαστήρια', 'the law courts'],
    ['Δημαρχείο Λάρισας', '', 'στο Δημαρχείο', 'the City Hall'],
    ['Περιφέρεια Θεσσαλίας', '', 'στη Νομαρχία, στην Περιφέρεια', 'the Region of Thessaly offices'],
    ['Γενικό Νοσοκομείο Λάρισας', '', 'στο Γενικό Νοσοκομείο', 'the General Hospital'],
    ['404 Γενικό Στρατιωτικό Νοσοκομείο Λάρισας', '', 'στο 404, στο Στρατιωτικό', 'the 404 Military Hospital'],
    ['Γενί Τζαμί', '', 'στο Γενί Τζαμί', 'the Yeni Mosque'],
    ["Β' Αρχαίο Θέατρο Λάρισας", '', "στο Β' Αρχαίο Θέατρο", 'the Second Ancient Theatre'],
    ['Άγιος Νικόλαος', '', 'στον Άγιο Νικόλαο', 'Agios Nikolaos church', [39.6339, 22.4149]],
    ['Άγιος Κωνσταντίνος', '', 'στον Άγιο Κωνσταντίνο', 'Agios Konstantinos church', [39.6372, 22.4249]],
    ['Άγιος Αθανάσιος', '', 'στον Άγιο Αθανάσιο', 'Agios Athanasios church', [39.6366, 22.4059]],
    ['Πλατεία Έξι Δρόμων', '', 'στους Έξι Δρόμους', 'Exi Dromoi, the six streets'],
    ['πλατεία Ηρώων Κατοχής (Α.Τ.Α.)', '', 'στην πλατεία Α.Τ.Α., στη Νέα Σμύρνη', 'ATA Square in Nea Smyrni'],
    ['Πλατεία Χαραυγής', '', 'στη Χαραυγή', 'Charavgi Square'],
    ['Πλατεία Δήμητρας Τσάτσου', '', 'στη Νεάπολη, στην πλατεία Τσάτσου', 'Tsatsou Square in Neapoli'],
    ['Δημοτική Πινακοθήκη Λάρισας – Μουσείο Γ. Ι. Κατσίγρα', '', 'στην Πινακοθήκη Κατσίγρα', 'the Katsigras Gallery'],
    ['Διαχρονικό Μουσείο Λάρισας', '', 'στο Διαχρονικό Μουσείο, στο Μεζούρλο', 'the Diachronic Museum'],
    ['AEL FC Arena', '', 'στην Αρένα της ΑΕΛ', 'the AEL Arena'],
    ['Λαογραφικό Ιστορικό Μουσείο Λάρισας', '', 'στο Λαογραφικό Μουσείο', 'the Folklore Museum'],
    ['Τελωνείο Λάρισας', '', 'στο Τελωνείο', 'the Customs House'],
    ['Πάρκο των Χρωμάτων (πρώην Χατζηχαλάρ)', '', 'στο Πάρκο των Χρωμάτων', 'the Park of Colours'],
  ],
};

// the plain between the harbour and the two torrents: a grid of 1882, built anew after the earthquakes of 1955
const GRID_VOLOS = [[-450, -230], [-650, -560], [-600, -1000], [200, -1000], [1350, -150], [1430, 640], [1120, 640], [620, 330], [330, 200], [-100, -20]];
// the same with the sea front and its promenade, down to the water
const FRONT = [[-450, -230], [-650, -560], [-600, -1000], [200, -1000], [1350, -150], [1430, 640], [1120, 640], [870, 720], [330, 370], [-160, 90], [-420, -100]];
// Palia, round the hill of the old castle: workshops and warehouses of stone, small houses
const PALIA = [[-1160, -620], [-880, -640], [-700, -330], [-880, -190], [-1150, -260]];
// the slopes of Pelion, from Anakasia to Alli Meria: houses of stone with a wooden floor on top
const SLOPES_VOLOS = [[1750, -3750], [3000, -3750], [3000, -700], [2350, -900], [1950, -1900], [1750, -2300]];
// sheds and factories: the industrial west, the harbour, the cotton mills of Nea Ionia
const WORKS = [[[-3400, -1500], [-2000, -780], [-1330, -330], [-1700, 900], [-3400, 900]], [[-1330, -200], [-560, -200], [-560, 900], [-1700, 900]], [[-2450, -1950], [-1950, -1950], [-1950, -1200], [-2450, -1200]], [[-1270, -2000], [-800, -2050], [-750, -1700], [-1130, -1560]]];
const inside = (list) => (x, z) => list.some((r) => G.pointInRing(x, z, r));

const volos = {
  sea: [[10712, 9500], [-697, 9500]], // out in the Pagasetic Gulf
  // for tools/houses/volos.mjs: OpenStreetMap has one house in fifteen here
  works: inside(WORKS),
  built: inside([FRONT]), // no grass between its houses
  clear: (x, z) => Math.hypot((x + 1352) / 95, (z + 3041) / 138) < 1, // the stands of the Panthessaliko, which volos.mjs builds
  dense: (x, z) => G.pointInRing(x, z, GRID_VOLOS) && !any(round(205, -65, 48), round(-520, -385, 75), round(-505, -330, 60), round(-275, -435, 35), round(30, -420, 45))(x, z), // not on the squares
  ground() {},
  rise: (x, z, d, front) => front + Math.min(1, Math.max(0, (x - 1450) / 450)) * d * 0.8, // Goritsa comes down to the sea, and Pelion begins behind it
  roofs: 0.45,
  peaks: { Argonafton: [22.947, 39.3592], Goritsa: [22.9759, 39.3542], 'Agioi Theodoroi': [22.9352, 39.3645], Anakasia: [22.9755, 39.3816] },
  skip: null,
  old: inside([PALIA, SLOPES_VOLOS]),
  rebuilt: inside([FRONT]), // flats since the earthquakes, and only here and there an old house
  low: () => false,
  // few of its mansions outlived 1955
  grand: () => false,
  rich: /Τράπεζα της Ελλάδος|Εξωραϊστική|Παλλάς|Αίγλη|Κέντρο Ντε Κίρικο|Δημοτικό Ωδείο/,
  // five to seven floors on the sea front and in the shopping streets, three and four behind them, one and two in the quarters of the refugees and up the hill
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, SLOPES_VOLOS) || G.pointInRing(x, z, PALIA)) return [1.8 + 0.5 * n + (r - 0.5) * 1.2, 3];
    // how far from the middle of the grid, which lies along the shore
    const u = (x * 0.86 + z * 0.51) / 1150, v = (z * 0.86 - x * 0.51 + 160) / 900, d = Math.hypot(u - 0.2, v);
    return [1.9 + 3.6 * Math.max(0, 1 - d / 1.35) + 1.1 * n + (r - 0.5) * 1.9, 7];
  },
  famous: [
    ['Κτήριο Παπαστράτου', '', 'στο Πανεπιστήμιο, στου Παπαστράτου', 'the University, in the Papastratos building'],
    ['Αγίων Κων/νου & Ελένης', '', 'στον Άγιο Κωνσταντίνο, στην παραλία', 'Agios Konstantinos church, on the seafront'],
    ['Άγιος Νικόλαος', '', 'στον Άγιο Νικόλαο, στη μητρόπολη', 'Agios Nikolaos cathedral', [39.36063, 22.94944]],
    ['Βόλος', 'station', 'στον σταθμό του τρένου', 'the railway station'],
    ['Αργώ', '', 'στην Αργώ, στην παραλία', 'the Argo, on the seafront', [39.35984, 22.94496]],
    ['Volos Port', '', 'στο λιμάνι, στα πλοία για Σποράδες', 'the port, by the boats to the Sporades', [39.35720, 22.94322], [39.36135, 22.94085]],
    ['ΚΤΕΛ - Σταθμός Υπεραστικών Λεωφορείων Νομού Μαγνησίας', '', 'στα ΚΤΕΛ', 'the bus station'],
    ['Δημοτικό Θέατρο Βαγγέλης Παπαθανασίου', '', 'στο Δημοτικό Θέατρο, στο Δημαρχείο', 'the Municipal Theatre, by the Town Hall'],
    ['Γενικό Νοσοκομείο Βόλου "Αχιλλοπούλειο"', '', 'στο Αχιλλοπούλειο, στο νοσοκομείο', 'Achillopouleio Hospital'],
    ['Αρχαιολογικό Μουσείο Βόλου', '', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum', [39.35135, 22.96030]],
    ['Πάρκο Αναύρου', '', 'στον Άναυρο, στο πάρκο', 'Anavros park'],
    ['Συγκρότημα Τσαλαπάτα', '', 'στα Παλιά, στου Τσαλαπάτα', 'the Tsalapatas brickworks, in Palia'],
    ['Ι.Ν. Αγίων Θεοδώρων', '', 'στα Παλιά, στους Αγίους Θεοδώρους', 'Agioi Theodoroi, in Palia'],
    ['Μουσείο Πόλης Βόλου', 'museum', 'στο Μουσείο της Πόλης', 'the City Museum'],
    ['Δικαστικό Μέγαρο', '', 'στα δικαστήρια', 'the law courts'],
    ['Domotel Xenia', '', 'στο Ξενία', 'the Xenia hotel', [39.35312, 22.95712]],
    ['Ciné Αχίλλειον', '', 'στο Αχίλλειον', 'the Achilleion cinema'],
    ['Εξωραϊστική Λέσχη', '', 'στην Εξωραϊστική', 'the Exoraistiki Club'],
    ['Κίτρινη Αποθήκη', '', 'στην Κίτρινη Αποθήκη', 'the Yellow Warehouse'],
    ['Πλατεία Ελευθερίας', '', 'στην πλατεία Ελευθερίας', 'Eleftherias Square'],
    ['Μεταμόρφωση του Σωτήρος', '', 'στη Μεταμόρφωση', 'Metamorfosi church'],
    ['Ανάληψη', '', 'στην Ανάληψη', 'Analipsi church', [39.36435, 22.95400]],
    ['Αγία Τριάδα', '', 'στην Αγία Τριάδα', 'Agia Triada church', [39.35205, 22.95946]],
    ['Εκθεσιακό Κέντρο Βόλου', '', 'στο Εκθεσιακό Κέντρο', 'the Exhibition Centre'],
    ['Τμήμα Πολιτικών Μηχανικών', '', 'στην Πολυτεχνική Σχολή, στο Πεδίον του Άρεως', 'the School of Engineering'],
    ['Πανθεσσαλικό Στάδιο', '', 'στο Πανθεσσαλικό Στάδιο', 'the Panthessaliko Stadium'],
    ['"Τάκης Συνετόπουλος"', 'stadium', 'στο γήπεδο στη Νέα Δημητριάδα', 'the stadium in Nea Dimitriada'],
    ['Παλιό Δημαρχείο', '', 'στη Νέα Ιωνία, στο παλιό Δημαρχείο', 'Nea Ionia, by the old Town Hall'],
    ['Ευαγγελίστρια', '', 'στην Ευαγγελίστρια, στη Νέα Ιωνία', 'Evangelistria church, in Nea Ionia'],
    ['Μουσείο Θεόφιλου (οικία Κοντού)', 'museum', 'στην Ανακασιά, στο Μουσείο Θεόφιλου', 'the Theofilos Museum, in Anakasia'],
    ['Panagia Tripa', '', 'στην Παναγία Τρύπα, κάτω από τη Γορίτσα', 'Panagia Trypa, under Goritsa hill'],
    ['Αγία Παρασκευή', '', 'στην Αγία Παρασκευή', 'Agia Paraskevi', [39.37953, 22.95979]],
    ['Πάρκο Χιλιαδούς', '', 'στη Χιλιαδού', 'Chiliadou park'],
  ],
};

// Inside the walls: narrow streets, houses of two floors, tiled roofs. Beside them the streets of the bazaar, down to Kaloutsiani and the lake.
const CASTLE_IOANNINA = [[405, -590], [360, -700], [390, -900], [520, -985], [640, -1000], [760, -930], [900, -740], [930, -610], [820, -530], [650, -500], [520, -420], [440, -480]];
const BAZAAR = [[150, -640], [330, -760], [400, -590], [500, -400], [540, -120], [430, -90], [330, -330], [240, -380]];
const SOUTH = [[90, 250], [190, 250], [260, 520], [90, 520]]; // Kaloutsiani
const KALE = [[804, -758], [765, -735], [742, -728], [738, -690], [690, -655], [672, -603], [642, -588], [690, -527], [765, -525], [885, -587], [902, -617], [886, -656]];
const MOSQUE = [[560, -966], [611, -984], [661, -964], [680, -918], [682, -900], [600, -900], [572, -945]];
const toRing = (x, z, ring) => Math.min(...ring.map((a, i) => { const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); }));
const within = (...rings) => (x, z) => rings.some((r) => G.pointInRing(x, z, r));

const ioannina = {
  lake: 'Λίμνη Παμβώτιδα', level: 465, // metres above the sea, in the height data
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
  rise: (x, z, d, front) => ((x > 380 && x < 960 && z > -1040 && z < -400) || (x > 1500 && x < 2300 && z > -2000 && z < -800) ? 1.9 + d * 0.22 : front),
  roofs: 0.4,
  walls: [9.8, 2.2], // of the castle, see tools/ramparts.mjs
  peaks: { 'the clock': [20.8544, 39.6657], 'Aslan Pasha': [20.86026, 39.67365], 'Its Kale': [20.8629, 39.6704], university: [20.8416, 39.6143] },
  // no trees there: one looks at the clock, and at the mosques from the water, and Its Kale is a wide lawn
  open: [[[740, -700], [815, -735], [880, -650], [895, -615], [870, -590], [800, -565], [715, -545], [680, -575], [690, -610], [715, -640]], [[86, -84], [104, -98], [138, -94], [142, -66], [128, -50], [104, -54]], [[664, -962], [682, -916], [640, -925], [642, -958], [612, -985]], [[840, -612], [905, -625], [900, -650], [858, -652]], [[-72, 140], [-46, 140], [-44, 172], [-74, 172]]],
  meadows: (x, z) => Math.hypot(x + 40, z + 100) > 620 && !G.pointInRing(x, z, CASTLE_IOANNINA), // green between the houses, but for the middle of the town
  skip: null,
  old: within(CASTLE_IOANNINA, BAZAAR, SOUTH),
  low: () => false,
  grand: round(60, -60, 260),
  rich: /Τράπεζα της Ελλάδος|Εθνική Τράπεζα|Grand Serai|Du Lac/,
  // five and six floors round the central square, three in the streets about it, houses of one and two towards the fields
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, CASTLE_IOANNINA)) return [1.7 + (r - 0.5) * 0.9, 2];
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

// Kastro, the walled town of the Venetians and the Turks before the old bridge. Its walls are gone; churches, a mosque and some old houses are left
const KASTRO = [[-235, 130], [-120, 95], [60, 230], [110, 330], [60, 470], [-90, 520], [-215, 470], [-245, 300]];
const BRIDGE = [-276, 80]; // the middle of the old bridge

const chalcis = {
  // the strait has two shores: Euboea, which the map draws from north to south, and the mainland, from south to north
  sea: true,
  strait: [{ by: [0, -100], then: [[6000, 9500], [3000, 9500]] }, { by: [-500, 0], then: [[-5000, -9500], [3300, -9500]] }],
  rise: (x, z, d, front) => front + (Math.hypot(x + 690, (z + 195) * 1.2) < 330 ? 0.5 : Math.hypot(x - 170, z + 575) < 45 ? 0.3 : 0.1) * d, // Karababa stands right over the station and the water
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

// the slopes under Koulas and to the west of it, and Katakonozi across the stream: small houses with tiled roofs along lanes that follow the hill
const SLOPES_SERRES = [[-900, 90], [-700, -80], [-420, -190], [-330, -480], [-420, -1050], [-180, -1050], [-90, -560], [180, -540], [420, -560], [560, -500], [480, -390], [180, -330], [30, -330], [-130, -300], [-190, -110], [-330, 20], [-600, 130]];
const KATAKONOZI = [[590, -760], [780, -900], [980, -760], [960, -480], [760, -470]];
// the market between Ermou and the Government House: small shops of two floors, all built after the fire of 1913 on plots of one size
const MARKET_SERRES = [[-245, 175], [-125, 150], [-95, 235], [-165, 280], [-250, 250]];

const serres = {
  extra: './serres-extra.json', // the bed of the stream, which the map has as a line, as wide as it is
  ground() {},
  roofs: 0.35,
  peaks: { Eleftherias: [23.55, 41.0911], Koulas: [23.5505, 41.09745], Station: [23.5398, 41.0745] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, SLOPES_SERRES) || G.pointInRing(x, z, KATAKONOZI) || G.pointInRing(x, z, MARKET_SERRES),
  low: () => false,
  grand: round(-30, 60, 330),
  rich: /Εθνική Τράπεζα|Τράπεζα της Ελλάδος|Μητροπολιτικό Μέγαρο/,
  // five to seven floors along the straight streets of the plan that followed the fire, three or four further out, one or two on the hill and in the quarters of the refugees
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, SLOPES_SERRES) || G.pointInRing(x, z, KATAKONOZI)) return [1.7 + 0.9 * n + (r - 0.5) * 1.5, 3];
    if (G.pointInRing(x, z, MARKET_SERRES)) return [2.2 + (r - 0.5) * 0.8, 3];
    const d = Math.hypot((x + 90) * 0.85, z - 260);
    return [2 + 3.7 * Math.max(0, 1 - d / 1250) + 1.1 * n + (r - 0.5) * 2, 7];
  },
  famous: [
    ['Πλατεία Ελευθερίας', '', 'στην πλατεία Ελευθερίας', 'Eleftherias Square'],
    ['Μπεζεστένι Σερρών', '', 'στο Μπεζεστένι', 'the Bezesteni'],
    ['Πύργος του Ορέστη', '', 'στον Κουλά, στον Πύργο του Ορέστη', 'Koulas, by the Tower of Orestes'],
    ['Άγιοι Θεόδωροι', '', 'στους Αγίους Θεοδώρους', 'Agioi Theodoroi, the old cathedral', [41.0945, 23.5540]],
    ['Ζιντζιρλί', '', 'στο Ζιντζιρλί τζαμί', 'the Zincirli mosque', [41.08807, 23.55376]],
    ['Τζαμί Μεχμέτ Μπέη', '', 'στο τζαμί του Μεχμέτ Μπέη', 'the mosque of Mehmet Bey', [41.0914, 23.5595]],
    ['Τέμενος Κοτζά Μουσταφά', '', 'στην Άνω Καμενίκια, στο τζαμί του Μουσταφά Μπέη', 'the mosque of Mustafa Bey, in Kamenikia'],
    ['Διοικητήριο', '', 'στο Διοικητήριο', 'the Prefecture', [41.0878, 23.5477]],
    ['Πλατεία Εμπορίου', '', 'στην πλατεία Εμπορίου', 'Emporiou Square'],
    ['Κοιλάδα', '', 'στην Κοιλάδα των Αγίων Αναργύρων', 'the Agioi Anargyroi valley', [41.1000, 23.5532]],
    ['Κολυμβητήριο', '', 'στο Κολυμβητήριο, στην Κοιλάδα', 'the swimming pool, in the valley'],
    ['Άγιοι Ανάργυροι', '', 'στους Αγίους Αναργύρους', 'Agioi Anargyroi church'],
    ['Δημοτικό Στάδιο Σερρών', '', 'στο γήπεδο του Πανσερραϊκού', 'the stadium of Panserraikos'],
    ['ΚΤΕΛ - Σταθμός Υπεραστικών Λεωφορείων Νομού Σερρών', '', 'στα ΚΤΕΛ', 'the coach station'],
    ['Σέρραι', 'station', 'στον Σιδηροδρομικό Σταθμό', 'the railway station'],
    ['Δικαστικό Μέγαρο Σερρών', '', 'στα δικαστήρια', 'the law courts'],
    ['Κρόνιο', '', 'στο Κρόνιο', 'the Kronio cinema'],
    ['Αστέρια', '', 'στο θέατρο Αστέρια', 'the Asteria theatre'],
    ['Κτίριο Διοίκησης', '', 'στο ΤΕΙ, στο Διεθνές Πανεπιστήμιο', 'the university campus'],
    ['Κεντρικό Πάρκο', '', 'στο Κεντρικό Πάρκο', 'the Central Park'],
    ['Πλατεία Ομονοίας', '', 'στην Ομόνοια', 'Omonoias Square'],
    ['Πλατεία Νίκης', '', 'στην πλατεία Νίκης', 'Nikis Square'],
    ['Πλατεία Ειρήνης', '', 'στην πλατεία Ειρήνης', 'Eirinis Square'],
    ['Προφήτης Ηλίας', '', 'στον Προφήτη Ηλία', 'Profitis Ilias church'],
    ['Άγιος Παντελεήμονας', '', 'στον Άγιο Παντελεήμονα', 'Agios Panteleimonas church'],
    ['Άγιος Γεώργιος Κρυονερίτης', '', 'στον Άγιο Γεώργιο τον Κρυονερίτη', 'Agios Georgios Kryoneritis'],
  ],
};

// Varousi, the Christian quarter under the fortress: lanes, two floors, a wooden storey above a stone one
const VAROUSI = [[-345, -440], [-300, -515], [-215, -500], [-165, -400], [-150, -270], [-190, -215], [-260, -160], [-330, -170], [-385, -180], [-385, -330]];
// the market streets round Manavika: shops of one, two and three floors, wall to wall
const MARKET_TRIKALA = [[-165, -225], [-60, -245], [170, -205], [165, -100], [30, -115], [-30, -120], [-60, -50], [-160, -70]];
const spot = (x, z) => [G.toLat(z), G.toLon(x)];

const trikala = {
  ground() {},
  roofs: 0.5,
  river: { name: /Ληθαίος/, half: 11, water: 4.2, deep: 3.4, trees: 0.55 },
  squares: /^Πλατεία (Ηρώων Πολυτεχνείου|Ρήγα Φεραίου)$|^πλατεία ΟΤΕ$/, // the map has them down as parks
  // along the edges of the two squares by the bridge; the map has none of them
  planes: [[-20, -98], [-6, -102], [8, -98], [22, -95], [36, -92], [46, -84], [42, -70], [38, -56], [34, -42], [20, -40], [6, -44], [-8, -48], [-20, -52], [-18, -68], [-16, -84], [44, 54], [36, 62], [24, 66], [-6, 73], [-10, 60], [-6, 46], [20, 47]],
  tallest: 10, // floors; two houses have 12 and 17 in the map, which the town has not
  peaks: { 'the iron bridge': [21.7678, 39.5555], fortress: [21.7629, 39.5591], 'Profitis Ilias': [21.7641, 39.5644] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, VAROUSI) || G.pointInRing(x, z, MARKET_TRIKALA),
  low: (x, z) => x > -520 && x < -392 && z > -435 && z < -168, // inside the fortress
  grand: round(15, -60, 130),
  rich: /Πανελλήνιον|Εθνική Τράπεζα|Τράπεζα της Ελλάδος/,
  // five and six floors along the river and the streets behind it, two and three in the quarters, one and two at the edge of the plain
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, VAROUSI)) return [2 + (r - 0.5) * 1.3, 3];
    if (G.pointInRing(x, z, MARKET_TRIKALA)) return [2 + 0.8 * n + (r - 0.5) * 1.6, 4];
    const d = Math.hypot(x - 60, z - 60);
    return [1.6 + 3.5 * Math.max(0, 1 - d / 1150) + 0.9 * n + (r - 0.5) * 1.9, 7];
  },
  famous: [
    ['Κεντρική Γέφυρα', '', 'στη Σιδερένια Γέφυρα', 'the iron bridge', spot(-5, 4), spot(-4, -24)],
    ['Πλατεία Ηρώων Πολυτεχνείου', '', 'στην πλατεία Ηρώων Πολυτεχνείου', 'Iroon Polytechniou Square', spot(14, -70), spot(-6, -26)],
    ['Πλατεία Ρήγα Φεραίου', '', 'στην πλατεία Ρήγα Φεραίου', 'Riga Feraiou Square', spot(30, 54)],
    ['Φρούριο Τρικάλων', '', 'στο Φρούριο, στο Ρολόι', 'the Fortress and its clock tower', spot(-409, -293), spot(-400, -150)],
    ['Βαρούσι', '', 'στο Βαρούσι', 'Varousi, the old quarter', spot(-300, -370)],
    ['Κουρσούμ Τζαμί', '', 'στο Κουρσούμ Τζαμί', 'the Kursum Mosque', spot(286, 594), spot(240, 590)],
    ['Μουσείο Τσιτσάνη', 'museum', 'στο Μουσείο Τσιτσάνη', 'the Tsitsanis Museum', spot(192, 503)],
    ['Μύλος Ματσόπουλου', '', 'στον Μύλο των Ξωτικών', 'the Mill of the Elves', spot(-795, 1042)],
    ['Άγαλμα Ασκληπιού', '', 'στο άγαλμα του Ασκληπιού', 'the statue of Asklepios', spot(-80, 12), spot(-80, -30)],
    ['Ασκληπιείο Τρίκκης', '', 'στο αρχαίο Ασκληπιείο', 'the ancient Asklepieion', spot(-262, -110)],
    ['Τρίκαλα', 'station', 'στον Σιδηροδρομικό Σταθμό', 'the railway station', spot(-379, 1049)],
    ['Δημαρχείο Τρικάλων', '', 'στο Δημαρχείο', 'the Town Hall'],
    ['Δικαστικό Μέγαρο', '', 'στα δικαστήρια', 'the law courts'],
    ['Άγιος Νικόλαος (Μητρόπολη)', '', 'στη Μητρόπολη, στον Άγιο Νικόλαο', 'the cathedral, Agios Nikolaos'],
    ['Πλατεία Μακαρίου (Δεσποτικό)', '', 'στην πλατεία Δεσποτικού', 'Despotikou Square'],
    ['ΔΗΜΟΤΙΚΟ ΣΤΑΔΙΟ', '', 'στο Δημοτικό Στάδιο, στο γήπεδο του ΑΟΤ', 'the stadium of AO Trikala'],
    ['Κλειστό Γυμναστήριο Τρικάλων', '', 'στο Κλειστό Γυμναστήριο', 'the indoor arena'],
    ['Λόφος Προφήτη Ηλία', 'information', 'στον Προφήτη Ηλία', 'Profitis Ilias hill'],
    ['Πνευματικό Κέντρο Δήμου Τρικκαίων', '', 'στο Πνευματικό Κέντρο', 'the Cultural Centre'],
    ['Άγιος Νεκτάριος', '', 'στον Άγιο Νεκτάριο', 'Agios Nektarios'],
  ],
};

// the grid of streets that Russian engineers laid out in 1878, from the railway to the park and up to the cathedral
const GRID_ALEXANDROUPOLI = [[-520, 330], [-330, 480], [190, 260], [560, 60], [420, -320], [-60, -420], [-420, -260]];

// the quays with their stores and tracks, as far as the silos, and what lies between the avenue and the sea: nobody lives there
const QUAYS = [[-90, 385], [185, 235], [380, 110], [560, 60], [1110, -85], [1130, 40], [900, 260], [420, 300], [330, 700], [180, 640], [40, 520], [-90, 480]];

const alexandroupoli = {
  sand: true, // it has beaches
  pavement: [GRID_ALEXANDROUPOLI, QUAYS], // elsewhere the open ground is grass
  sea: [[8262, 9500], [-11658, 9500]], // out in the gulf: they close the line of the coast, which runs from west to east
  ground() {},
  roofs: 0.4, // the height data has the roofs in it: this share of them
  peaks: { Lighthouse: [25.875, 40.8436], Cathedral: [25.8767, 40.8475], Hospital: [25.7999, 40.8604], Airport: [25.9456, 40.8564] },
  skip: null,
  old: () => false,
  low: () => false,
  grand: () => false,
  rich: /Τράπεζα της Ελλάδος|Εθνική Τράπεζα|Astir|Egnatia|Μέγαρο/,
  // four to six floors in the old grid, highest along Dimokratias, two to four round it, houses of one or two floors in the villages
  floors(x, z, n, r) {
    const d = Math.hypot(x + 60, (z - 60) * 1.15), axis = Math.abs((x + 20) * 0.424 + (z - 165) * 0.906), high = G.pointInRing(x, z, GRID_ALEXANDROUPOLI) ? 0.9 * Math.max(0, 1 - axis / 260) : 0;
    if (G.pointInRing(x, z, QUAYS) || (z > 480 - (x + 330) * 0.42 && x < 0)) return [1, 1]; // huts, kiosks and cafes
    if (d > 2300 || z < -1500) return [1.2 + 0.7 * n + (r - 0.5) * 1.1, 2];
    return [1.7 + 2.5 * Math.max(0, 1 - d / 2300) + high + 1.1 * n + (r - 0.5) * 1.9, 7];
  },
  famous: [
    ['Φάρος Αλεξανδρούπολης', '', 'στον Φάρο', 'the Lighthouse', [40.8438, 25.8749]],
    ['Πλατεία Φάρου', '', 'στην παραλία, στην πλατεία του Φάρου', 'the Seafront, by the lighthouse', [40.8430, 25.8736]],
    ['Άγιος Νικόλαος', '', 'στον Άγιο Νικόλαο, στη Μητρόπολη', 'Agios Nikolaos, the cathedral', [40.8472, 25.8766]],
    ['Σιδηροδρομικός Σταθμός', '', 'στον Σιδηροδρομικό Σταθμό', 'the railway station', [40.8451, 25.8783]],
    ['Λιμάνι', '', 'στο λιμάνι, στο πλοίο για Σαμοθράκη', 'the Port, at the ferry for Samothrace', [40.8432, 25.8774]],
    ['ΚΤΕΛ', '', 'στα ΚΤΕΛ', 'the KTEL bus station', [40.8461, 25.8751]],
    ['Δημαρχείο', '', 'στο Δημαρχείο', 'the Town Hall', [40.8452, 25.8746]],
    ['Ζαρίφειος', '', 'στη Ζαρίφειο Ακαδημία', 'the Zarifeios Academy', [40.8432, 25.8714]],
    ['Εθνολογικό Μουσείο Θράκης', '', 'στο Εθνολογικό Μουσείο Θράκης', 'the Ethnological Museum of Thrace', [40.8483, 25.8744]],
    ['Αρχαιολογικό Μουσείο', '', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum', [40.8472, 25.8570]],
    ['Νοσοκομείο', '', 'στο Πανεπιστημιακό Νοσοκομείο', 'the University Hospital', [40.8604, 25.7998]],
    ['Αεροδρόμιο', '', 'στο αεροδρόμιο Δημόκριτος', 'Dimokritos airport', [40.8564, 25.9459]],
    ['Πάρκο Προσκόπων', '', 'στο Πάρκο Προσκόπων', 'the Scouts Park', [40.8452, 25.8637]],
    ['Γήπεδο Φώτης Κοσμάς', '', 'στο γήπεδο Φώτης Κοσμάς', 'Fotis Kosmas stadium', [40.8430, 25.8656]],
    ['Πάρκο Αλτιναλμάζη', '', 'στο πάρκο Αλτιναλμάζη', 'Altinalmazi Park', [40.8600, 25.8749]],
    ['Πάρκο Βενιζέλου', '', 'στο Πάρκο Βενιζέλου', 'Venizelou Park', [40.8476, 25.8708]],
    ['Παλιό Νοσοκομείο', '', 'στο παλιό Νοσοκομείο', 'the Old Hospital', [40.8529, 25.8697]],
    ['Άγιος Ελευθέριος', '', 'στον Άγιο Ελευθέριο', 'Agios Eleftherios church', [40.8483, 25.8794]],
    ['Άγιος Ιωσήφ', '', 'στην Καθολική Εκκλησία', 'the Catholic church', [40.8451, 25.8726]],
    ['Εμπορίου', '', 'στην Εμπορίου', 'Emporiou Street', [40.8465, 25.8796]],
    ['Νέα Χηλή', '', 'στη Νέα Χηλή', 'Nea Chili', [40.8523, 25.8281]],
    ['Μαΐστρος', '', 'στον Μαΐστρο', 'Maistros', [40.8572, 25.9060]],
    ['Απαλός', '', 'στον Απαλό', 'Apalos', [40.8572, 25.9344]],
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

const PARALIO = [[-900, 1250], [900, 1330], [2500, 1640], [2500, 2100], [-900, 1700]]; // the harbour quarter and the streets behind the beach
// Below the castle: lanes, small squares and what the earthquake of 1986 left of the old houses, from Agioi Apostoloi to Ypapanti and the market
const BELOW = [[60, -500], [290, -480], [630, -545], [670, -800], [640, -1010], [330, -1040], [120, -800]];
const ROCK = [[486, -775], [540, -795], [575, -835], [600, -870], [560, -895], [520, -880], [490, -845], [468, -800]]; // what the castle stands on
// both sides of Aristomenous and the square: banks, hotels and town houses of 1880 to 1930 between the blocks of flats
const AVENUE = [[-60, 300], [-60, -500], [260, -500], [160, 300]];

const kalamata = {
  sea: [[6000, 9500], [-5200, 9500]], // the gulf: the coast runs from west to east
  castle: 4.8, // metres: what is left of the wall round it, which the map does not call one of a city
  beach: true, // of pebbles and sand, without a quay
  outline: [[-1700, -1000], [-900, -1100], [-100, -1450], [900, -1450], [1500, -1100], [2100, -500], [2500, 100], [3200, 1000], [3450, 1500], [3450, 2150], [2500, 2100], [1500, 1750], [700, 1700], [700, 2150], [-900, 1900], [-1100, 1500], [-1700, 1300]],
  // Few of its houses are in OpenStreetMap: tools/houses/kalamata.mjs takes the rest from Microsoft's outlines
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

// Evangelika, the quarter of the refugees of 1923: a chequerboard of small houses, each in its garden
const EVANGELIKA = [[-930, -900], [-420, -760], [-330, -420], [-480, -240], [-900, -330]];
const katerini = {
  // what is built up inside the ring road: the municipality goes on for thirty kilometres, up into the mountains
  farms: true, // the map has fields, up to the last houses
  cafes: true, // shops and cafes also where only people walk
  limits: [[-2990, -970], [-2990, 300], [-2850, 480], [-2960, 710], [-2900, 1180], [-2710, 1400], [-2830, 1630], [-2800, 1950], [-2390, 2220], [-1840, 2240], [-1650, 2140], [-1490, 2240], [-760, 2240], [-420, 2100], [-230, 2240], [670, 2150], [1360, 2240], [1580, 2040], [1850, 2240], [2490, 2240], [2390, 1810], [2490, 1630], [2430, -2490], [930, -2480], [680, -2300], [200, -2490], [-150, -2320], [-420, -2490], [-1150, -2490], [-1360, -2320], [-1700, -2340], [-1850, -2490], [-2990, -2490]],
  ground() {},
  roofs: 0.4,
  peaks: { Eleftherias: [22.5090, 40.2714], Station: [22.5315, 40.2685], Park: [22.4999, 40.2711] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, EVANGELIKA) && G.rnd(Math.round(x), Math.round(z), 21) < 0.3,
  low: () => false,
  grand: () => false,
  rich: /Εθνική Τράπεζα|Τράπεζα της Ελλάδος/,
  // five to seven floors round the square, four a few streets on, and one or two in a garden at the edge
  floors(x, z, n, r) {
    const d = Math.hypot(x + 20, (z - 60) * 1.15);
    if (G.pointInRing(x, z, EVANGELIKA)) return [1.7 + 1.5 * n + (r - 0.5) * 2, 5];
    return [0.9 + 3.5 * Math.exp(-((d / 600) ** 2)) + 1.5 * Math.exp(-((d / 1500) ** 2)) + 1.1 * n + (r - 0.5) * 2, 7];
  },
  famous: [
    ['Άγαλμα της Ελευθερίας', '', 'στην πλατεία Ελευθερίας', 'Eleftherias Square'],
    ['Δημοτικός Κήπος Κατερίνης', 'park', 'στο Δημοτικό Πάρκο', 'the Municipal Park'],
    ['Κατερίνη', 'station', 'στον Σιδηροδρομικό Σταθμό', 'the railway station'],
    ['Θεία Ανάληψη', '', 'στη Θεία Ανάληψη, στη Μητρόπολη', 'the church of the Ascension'],
    ['Πλατεία Ιωνίας', '', 'στην πλατεία Ιωνίας', 'Ionias Square'],
    ['Πλατεία Ηρώων', '', 'στην πλατεία Ηρώων', 'Heroes Square', [40.2693, 22.5147]],
    ['Δημαρχείο Κατερίνης', '', 'στο Δημαρχείο', 'the Town Hall'],
    ['Δημοτική Αγορά', '', 'στη Δημοτική Αγορά', 'the Municipal Market', [40.2722, 22.5073]],
    ['Δικαστικό Μέγαρο Κατερίνης', '', 'στα δικαστήρια', 'the law courts'],
    ['Ελληνική Ευαγγελική Εκκλησία', '', 'στα Ευαγγελικά, στην εκκλησία', 'the Evangelical church, in Evangelika'],
    ['Αγία Τριάδα', '', 'στην Αγία Τριάδα, στο πάρκο', 'Agia Triada church, by the park', [40.2704, 22.5018]],
    ['Αγία Παρασκευή', '', 'στην Αγία Παρασκευή', 'Agia Paraskevi church', [40.2677, 22.5065]],
    ['Αγία Αικατερίνη', '', 'στην Αγία Αικατερίνη', 'Agia Aikaterini church', [40.2696, 22.5230]],
    ['Τίμιος Σταυρός', '', 'στον Τίμιο Σταυρό', 'Timios Stavros church'],
    ['Παντάνασσα', '', 'στην Παντάνασσα', 'Pantanassa church'],
    ['Άγιος Χαράλαμπος', '', 'στον Άγιο Χαράλαμπο', 'Agios Charalampos church'],
    ['Κολυμβητήριο', '', 'στο Κολυμβητήριο', 'the swimming pool'],
    ['Πλατεία Γενοκτονίας Ποντιακού Ελληνισμού', '', 'στο Μνημείο Ποντιακού Ελληνισμού', 'the Pontic Greek memorial'],
    ['Χατζόγλειο', '', 'στο Χατζόγλειο', 'the Chatzoglio, the old tobacco store'],
    ['Κέντρο Τεχνών «9 Μούσες»', '', 'στις Εννέα Μούσες', 'the Nine Muses arts centre'],
    ['«Φρούριο»', '', 'στο Φρούριο, στις γραμμές', 'the Fort, by the railway'],
  ],
};

// The market town of before the tobacco, between the square, the cathedral and Agios Christoforos
const MARKET_AGRINIO = [[-130, -330], [120, -420], [420, -330], [430, -60], [210, 60], [-60, 40], [-160, -120]];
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
  old: (x, z) => G.pointInRing(x, z, MARKET_AGRINIO) && G.rnd(Math.round(x), Math.round(z), 71) < 0.5, // it lost every second one to blocks of flats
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

// the walled town, along the inside of its walls: two floors of sandstone, flat roofs
export const WALLED_RHODES = [[-248, 398], [-236, 225], [-190, 280], [-30, 305], [0, 248], [108, 250], [160, 275], [138, 400], [185, 520], [260, 575], [360, 605], [500, 545], [578, 530], [560, 690], [520, 760], [440, 860], [330, 900], [200, 960], [20, 912], [-190, 905], [-250, 830], [-335, 730], [-345, 400]];
// Neochori, the town on the cape: hotels and blocks of flats of four to six floors, houses of the Italians between them
const CAPE = [[-1000, 0], [-860, -480], [-640, -640], [-560, -860], [-430, -860], [-300, -520], [-140, -400], [-60, 60], [0, 200], [-400, 200], [-640, 150]];
const at = (x, z) => [G.toLat(z), G.toLon(x)];

const rhodes = {
  sea: [[-9500, 9500], [-9500, -9500], [9500, -9500], [9500, 9500]], // round the cape: the coast runs from south-east to south-west
  ground() {},
  roofs: 0.5,
  peaks: { Mandraki: [28.2247, 36.4500], Palace: [28.2240, 36.4458], 'Monte Smith': [28.2105, 36.4400], 'Agia Anastasia': [28.2262, 36.4350] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, WALLED_RHODES),
  alike: (x, z) => G.pointInRing(x, z, WALLED_RHODES),
  low: () => false,
  grand: () => false,
  rich: /Εθνική Τράπεζα|Τράπεζα της Ελλάδος|Εμπορική|Ταχυδρομείο|Δημαρχείο|Δικαστήρια/,
  // houses with a street through them: gates and an inn that tools/rhodes.mjs builds with the way open, and a vault over a lane
  gone: new Set(['w285175767', 'w1179766908', 'w1179787901', 'w156945085', 'w136712589', 'w165571316']),
  rise: (x, z, d, front) => front + (x < -900 && z > 150 ? Math.max(0, d - 60) * 0.75 : 0), // the west side, under Monte Smith
  walls: [9.2, 0, 9.2],
  walkers: /^(Ιπποτών|Σωκράτους|Αριστοτέλους|Απελλού|Λάχητος|Μενεκλέους)$/, // the map lets residents drive here in the morning; the rest of the day they are full of people
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, WALLED_RHODES)) return [2 + (r - 0.5) * 1.2, 3];
    if (G.pointInRing(x, z, CAPE)) return [3.9 + 1.5 * n + (r - 0.5) * 2.4, 7];
    return [2.4 + 1.6 * Math.max(0, 1 - Math.hypot(x, z - 1000) / 1700) + 0.9 * n + (r - 0.5) * 1.8, 5];
  },
  famous: [
    ['Μανδράκι', '', 'στο Μανδράκι', 'Mandraki harbour', at(-85, -80)],
    ['Νέα Αγορά', '', 'στη Νέα Αγορά', 'the New Market', at(-85, 110)],
    ['Πύλη Ελευθερίας', '', 'στην Πύλη Ελευθερίας, στην Παλιά Πόλη', 'Eleftherias Gate, at the Old Town', at(115, 235)],
    ['Παλάτι του Μεγάλου Μάγιστρου', '', 'στο Παλάτι του Μεγάλου Μαγίστρου, στην Πύλη Αμπουάζ', 'the Palace of the Grand Master', at(-196, 322), at(-385, 300)],
    ['Οδός Ιπποτών', '', 'στην οδό Ιπποτών', 'the Street of the Knights', at(-80, 407), at(125, 268)],
    ['Θαλασσινή Πύλη', '', 'στη Θαλασσινή Πύλη', 'the Marine Gate', at(182, 516)],
    ['Πύλη Αγ. Αθανασίου', '', 'στην Πύλη του Αγίου Αθανασίου', "St Athanasios' Gate", at(-199, 919), at(-225, 990)],
    ['Κόκκινη Πόρτα', '', 'στην Κόκκινη Πόρτα', 'the Red Gate', at(199, 963)],
    ['Πλατεία Εβραίων Μαρτύρων', '', 'στην πλατεία Εβραίων Μαρτύρων', 'the Square of the Jewish Martyrs', at(345, 650), at(405, 590)],
    ['Κολώνα', '', 'στην Κολώνα, στο λιμάνι', 'Kolona harbour', at(230, 526)],
    ['Τουριστικό Λιμάνι', '', 'στο τουριστικό λιμάνι, στα κρουαζιερόπλοια', 'the cruise ships', at(560, 480)],
    ['Λιμάνι Ακαντιάς', '', 'στην Ακαντιά, στα πλοία', 'Akandia, the ferry port', at(900, 900)],
    ['Ευαγγελισμός', '', 'στον Ευαγγελισμό, στο Μανδράκι', 'the Evangelismos church', at(-95, -235)],
    ['Εθνικό Θέατρο Ρόδου', '', 'στο Εθνικό Θέατρο', 'the National Theatre'],
    ['Δημαρχείο Ρόδου', '', 'στο Δημαρχείο', 'the Town Hall'],
    ['Τέμενος Μουράτ Ρεϊς', '', 'στο τέμενος του Μουράτ Ρεΐς', 'the Murad Reis mosque'],
    ['Casino Rodos', '', 'στο Καζίνο, στο Ξενοδοχείο των Ρόδων', 'the Casino, the old Hotel of the Roses', at(-320, -540)],
    ['Ενυδρείο', '', 'στο Ενυδρείο', 'the Aquarium', at(-495, -900)],
    ['Μουσείο Νεοελληνικής Τέχνης του Δήμου Ρόδου', '', 'στην πλατεία Χαρίτου, στη Νέα Πινακοθήκη', 'the Museum of Modern Greek Art'],
    ['Ψαροπούλα', '', 'στην Ψαροπούλα', 'Psaropoula beach', at(-830, -330)],
    ['Ακρόπολη Ρόδου', '', 'στην Ακρόπολη, στο Μόντε Σμιθ', 'the Acropolis on Monte Smith', at(-1290, 960), at(-1290, 850)],
    ['Μόντε Σμιθ', '', 'στο Μόντε Σμιθ, στη θέα', 'the view from Monte Smith', at(-1250, 440)],
    ['Πάρκο Θέρμαι', '', 'στις Θέρμες', 'the Thermai park', at(-400, 150)],
    ['Άγιος Φραγκίσκος', '', 'στον Άγιο Φραγκίσκο', "St Francis' church", at(-104, 1044)],
    ['Άγιος Νικόλαος', '', 'στον Άγιο Νικόλαο', 'Agios Nikolaos', at(649, 1507)],
    ['Μαρίνα Ρόδου', '', 'στη Μαρίνα', 'the Marina', at(1080, 1600)],
    ['Ζέφυρος', '', 'στον Ζέφυρο', 'Zefyros beach', at(990, 1960)],
  ],
};

// The town inside the Venetian walls: Topanas and the Jewish quarter behind the west quay, Kastelli on its hill, Splantzia behind the shipyards
const WALLED_CHANIA = [[-640, -620], [-420, -640], [-370, -430], [-262, -400], [-190, -520], [180, -500], [250, -640], [330, -620], [345, -420], [350, -110], [180, -115], [-30, -110], [-105, -100], [-290, -45], [-430, -60], [-470, -330], [-600, -480]];
// the fishermen's houses of Nea Chora, by the beach in the west
const NEA_CHORA = [[-1130, -260], [-740, -300], [-700, -60], [-1070, 110], [-1300, 90], [-1200, -90]];
// Halepa, on its slope over the sea: villas in their gardens
const HALEPA = [[1300, -520], [1500, -760], [2350, -1000], [2500, -640], [2050, -200], [1450, -260]];

const chania = {
  sea: [[-7576, -9000], [2775, -9000]], // the Cretan sea: the line of the coast runs from east to west
  rise: (x, z, d, front) => front + Math.max(0, d - 35) * 0.16 - Math.max(0, d - 40) * 0.04, // Kastelli, Halepa and the graves stand high over the water
  ground(heights) {
    // the hill of Kastelli, where people have lived for five thousand years: the data smooths it away
    mould(heights, (x, z, h) => { const r = Math.hypot((x + 70) / 150, (z + 395) / 95); if (r < 1) return h + 8 * (1 - r) ** 2 * (1 + 2 * r); });
  },
  roofs: 0.45, // low houses lift the height data less than the blocks of Thessaloniki
  peaks: { Agora: [24.0205, 35.5140], Kastelli: [24.0192, 35.5178], Halepa: [24.0390, 35.5180], 'Venizelos graves': [24.0561, 35.5249] },
  skip: /^(Tomb Eleftherios Venizelos)$/, // see src/world/canea.js
  old: (x, z) => G.pointInRing(x, z, WALLED_CHANIA),
  quaint: (x, z) => G.pointInRing(x, z, WALLED_CHANIA), // nothing modern within the walls, whatever it is used for
  // narrow and tall round the outer harbour, three floors and here and there a fourth; lower in the lanes behind
  storeys: (x, z, area, r) => G.pointInRing(x, z, WALLED_CHANIA) && (area < 38 ? 1 + (r > 0.4) : Math.hypot(x + 300, z + 390) < 175 ? (r > 0.9 ? 4 : r > 0.22 ? 3 : 2) : r > 0.55 ? 3 : 2),
  modelled: (x, z) => x > -505 && x < -408 && z < -462, // the walls of Firkas are in canea.mjs
  low: (x, z) => Math.hypot(x - 87, z + 529) < 20 || Math.hypot(x - 11, z + 21) < 12, // the clubhouse on its pier, a kiosk by the market
  grand: () => false,
  rich: /Τράπεζα|Μέγαρο/,
  // four to six floors round the market and along Kydonias and Apokoronou, two or three everywhere else
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, WALLED_CHANIA)) return [2.6 + (r - 0.5) * 1.4, 4];
    if (G.pointInRing(x, z, NEA_CHORA)) return [1.7 + 1.2 * n + (r - 0.5) * 1.8, 4];
    if (G.pointInRing(x, z, HALEPA)) return [1.8 + 0.8 * n + (r - 0.5) * 1.4, 4];
    return [1.8 + 2.7 * Math.max(0, 1 - Math.hypot(x + 60, z - 230) / 1350) + 0.9 * n + (r - 0.5) * 1.7, 6];
  },
  // The quays and most lanes of the old town are for walkers: one gets as close as a cab does.
  famous: [
    ['Ενετικό Λιμάνι', '', 'στο Ενετικό Λιμάνι', 'the Venetian Harbour', [35.51640, 24.01810]],
    ['Γυαλί Τζαμισί', '', 'στο Γιαλί Τζαμί, στο λιμάνι', 'the Mosque of Küçük Hasan, on the quay'],
    ['Ενετικά Νεώρια', '', 'στα Νεώρια', 'the Venetian Shipyards'],
    ['Megalo Arsenali', '', 'στο Μεγάλο Αρσενάλι', 'the Grand Arsenal'],
    ['Δημοτική Αγορά Χανίων', '', 'στη Δημοτική Αγορά', 'the covered Market'],
    ['Φρούριο Φιρκά', '', 'στον Φιρκά, στο Ναυτικό Μουσείο', 'Firkas Fortress'],
    ['Πλατεία 1821 (Σπλάντζιας)', '', 'στη Σπλάντζια', 'Splantzia Square'],
    ['Μητρόπολη', '', 'στην Τριμάρτυρη, στη Μητρόπολη', 'Trimartyri, the Cathedral'],
    ['Πλατεία 1866', '', 'στην πλατεία 1866', '1866 Square'],
    ['Πλατεία Τάλω', '', 'στην πλατεία Τάλω, στα τείχη', 'Talos Square, by the walls'],
    ['Κήπος Χανίων', '', 'στον Δημοτικό Κήπο, στο Ρολόι', 'the Municipal Garden'],
    ['Στάδιο Χανίων', 'stadium', 'στο Εθνικό Στάδιο', 'the Stadium'],
    ['Πλατεία Ελευθερίας (Δικαστηρίων)', '', 'στα Δικαστήρια', 'the Law Courts'],
    ['Κούμ Καπί', '', 'στο Κουμ Καπί', 'Koum Kapi'],
    ['Nea Chora beach', '', 'στη Νέα Χώρα, στην παραλία', 'Nea Chora beach', [35.51370, 24.00540]],
    ['Μαρίνα Νέας Χώρας', '', 'στο λιμανάκι της Νέας Χώρας', 'the little port of Nea Chora', [35.51560, 24.00850]],
    ['Οικία - Μουσείο Ελευθερίου Βενιζέλου', '', 'στο σπίτι του Βενιζέλου, στη Χαλέπα', 'the Venizelos house, in Halepa'],
    ['Αρχαιολογικό Μουσείο Χανίων', 'museum', 'στο Αρχαιολογικό Μουσείο, στη Χαλέπα', 'the Archaeological Museum'],
    ['Ιερός Ναός Αγίας Μαρίας Μαγδαληνής', '', 'στην Αγία Μαγδαληνή, τη ρωσική εκκλησία', 'Agia Magdalini, the Russian church'],
    ['Πρώην Γαλλική Σχολή', '', 'στη Γαλλική Σχολή', 'the French School, in Halepa'],
    ['Ευαγγελίστρια', '', 'στην Ευαγγελίστρια, στη Χαλέπα', 'Evangelistria church, in Halepa'],
    ['Παραλία Χαλέπα', '', 'στα Ταμπακαριά, στη θάλασσα', 'Tabakaria, the old tanneries', [35.52000, 24.03750]],
    ['Αγία Κυριακή', '', 'στην Αγία Κυριακή, στην ακτή', 'Agia Kyriaki beach', [35.52300, 24.04650]],
    ['Τάφοι Βενιζέλων', '', 'στους Τάφους των Βενιζέλων', 'the Venizelos Graves'],
    ['Πνευματικό Κέντρο Χανίων', '', 'στο Πνευματικό Κέντρο', 'the Cultural Centre'],
    ['Αγίων Πέτρου και Παύλου', '', 'στους Αγίους Πέτρο και Παύλο', 'the church of Saints Peter and Paul'],
    ['Άγιος Λουκάς', '', 'στον Άγιο Λουκά', 'Agios Loukas'],
    ['Άη Γιάννης', '', 'στον Άγιο Ιωάννη', 'Agios Ioannis'],
    ['Λενταριανά', '', 'στα Λενταριανά', 'Lentariana'],
    ['Κουμπές', '', 'στον Κουμπέ', 'Koumbes'],
    ['Πάρκο Αμπεριάς', '', 'στην Αμπεριά', 'Amperia Park'],
    ['Πάρκο Ειρήνης και Φιλίας', '', 'στο Πάρκο Ειρήνης και Φιλίας', 'the Park of Peace and Friendship'],
    ['Δημαρχείο Χανίων', '', 'στο Δημαρχείο', 'the City Hall'],
  ],
};

// Panagia, the old town on its rock: inside the walls, and the lanes below them as far as the aqueduct
const PANAGIA = [[215, 30], [330, -20], [420, 70], [500, 110], [610, 230], [520, 420], [420, 540], [300, 700], [150, 700], [165, 330], [120, 190]];
// where the tobacco was: stores and offices of the merchants, from the town hall up to Agios Pavlos, and the market round them
const TOBACCO = [[-560, -240], [-330, -210], [-60, -170], [60, -90], [190, 20], [300, -60], [130, -230], [-120, -330], [-330, -420], [-480, -360]];

const kavala = {
  sea: [[5031, 9500], [-3755, 9500]], // out in the gulf: they close the line of the coast, which runs from the south-west to the east
  ground() {},
  roofs: 0.4,
  /** Two shores: the front and the port are made ground, flat for some way in; Panagia and the capes stand in the sea with their rock. */
  rise(x, z, d) {
    const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const rock = Math.max(ease(115, 190, x) * ease(20, 90, z), ease(480, 620, x) * ease(-420, -250, z), ease(-1500, -1700, x) * ease(850, 1000, z) * 0.6);
    return 1.5 + (Math.max(0, d - 30) * 0.05 + Math.max(0, d - 130) * 0.3) * (1 - rock) + d * 1.2 * rock;
  },
  peaks: { harbour: [24.4115, 40.9366], castle: [24.4154, 40.9344], 'Agios Pavlos': [24.4082, 40.9399], university: [24.3795, 40.9299] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, PANAGIA),
  low: () => false,
  grand: (x, z) => G.pointInRing(x, z, TOBACCO),
  rich: /Τράπεζα της Ελλάδος|Εθνική Τράπεζα|Παλιά Δικαστήρια|Λέσχη Αξιωματικών|Παληό Γυμνάσιο|Μητρόπολη|Στέγη/,
  // six and seven floors along the front and round the municipal garden, four or five up to the ring road, two and three where refugees built after 1922
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, PANAGIA)) return [2 + (r - 0.5) * 1.4, 3];
    const front = Math.max(0, 1 - Math.hypot((x + 330) * 0.45, z + 60) / 520), west = Math.max(0, 1 - Math.hypot(x + 1350, (z + 40) * 1.6) / 620), high = Math.max(front, west * 0.75, x < -1500 && z > 100 ? 0.35 : 0);
    return [2.4 + 3.6 * high + 1.5 * n + (r - 0.5) * 1.8, 7];
  },
  famous: [
    ['Καμάρες Καβάλας', '', 'στις Καμάρες', 'the Kamares aqueduct', [40.9370, 24.4157]],
    ['Φρούριο Καβάλας', '', 'στο κάστρο', 'the castle', [40.9344, 24.4154]],
    ['Ιμαρέτ', '', 'στο Ιμαρέτ', 'the Imaret', [40.9333, 24.4138]],
    ['Το Σπίτι του Μεχμετ Αλή', '', 'στο σπίτι του Μεχμέτ Αλή, στην Παναγία', 'the house of Mehmet Ali, in Panagia'],
    ['Δημαρχείο Καβάλας', '', 'στο Δημαρχείο', 'the Town Hall'],
    ['Μεγάλη Λέσχη', '', 'στη Μεγάλη Λέσχη', 'the Megali Leschi'],
    ['Δημοτική Καπναποθήκη Καβάλας', '', 'στη Δημοτική Καπναποθήκη', 'the Municipal Tobacco Warehouse'],
    ['Μουσείο Καπνού', 'museum', 'στο Μουσείο Καπνού', 'the Tobacco Museum'],
    ['Αρχαιολογικό Μουσείο Καβάλας', 'museum', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum'],
    ['Ι. Ν. Αγίου Νικολάου', '', 'στον Άγιο Νικόλαο', 'Agios Nikolaos church'],
    ['Ιερός Ναός Αγίου Παύλου', '', 'στον Άγιο Παύλο', 'Agios Pavlos church'],
    ['Ι. Ν. Τιμίου Προδρόμου', '', 'στον Άγιο Ιωάννη', 'Agios Ioannis church'],
    ['Πλατεία Ελευθερίας', '', 'στην πλατεία Ελευθερίας', 'Eleftherias Square', [40.9368, 24.4113]],
    ['Δημοτικός Κήπος', '', 'στον Δημοτικό Κήπο', 'the Municipal Garden'],
    ['Λιμάνι', '', 'στο λιμάνι, στα καράβια για Θάσο', 'the harbour, by the boats to Thasos', [40.9341, 24.4126]],
    ['ΚΤΕΛ - Σταθμός Υπεραστικών Λεωφορείων Νομού Καβάλας', '', 'στα ΚΤΕΛ', 'the coach station'],
    ['Δημοτική Αγορά Καβάλας', '', 'στη Δημοτική Αγορά', 'the Municipal Market', [40.9379, 24.4134]],
    ['Παραλία Ραψάνης', '', 'στην παραλία της Ραψάνης', 'Rapsani beach'],
    ['Παραλία Καλαμίτσας', '', 'στην Καλαμίτσα, στην παραλία', 'Kalamitsa beach', [40.9200, 24.3835]],
    ['Περιγιάλι', '', 'στο Περιγιάλι', 'Perigiali', [40.9482, 24.4301]],
    ['Δημοτικό Στάδιο Ανθή Καραγιάννη', '', 'στο Δημοτικό Στάδιο, στο Περιγιάλι', 'the Municipal Stadium, in Perigiali'],
    ['Κεντρικό Αμφιθέατρο', '', 'στο Πανεπιστήμιο, στον Άγιο Λουκά', 'the University campus, at Agios Loukas'],
    ['Δικαστικό Μέγαρο Καβάλας, Διοικητικό Πρωτοδικείο Καβάλας', '', 'στα Δικαστήρια', 'the law courts'],
    ['Ιχθυόσκαλα Καβάλας', '', 'στην Ιχθυόσκαλα', 'the fish market'],
    ['Προφήτης Ηλίας', '', 'στον Προφήτη Ηλία', 'Profitis Ilias', [40.9419, 24.4068]],
    ['Παλιό Νοσοκομείο', '', 'στο Παλιό Νοσοκομείο', 'the Old Hospital'],
    ['Άγιος Αθανάσιος', '', 'στον Άγιο Αθανάσιο', 'Agios Athanasios', [40.9433, 24.4204]],
    ['Δεξαμενή', '', 'στη Δεξαμενή', 'Dexameni', [40.9395, 24.4002]],
    ['Βύρωνας', '', 'στον Βύρωνα', 'Vyronas', [40.9351, 24.3901]],
    ['Χίλια', '', 'στα Χίλια', 'Chilia', [40.9393, 24.3917]],
  ],
};

// Komotini, in the plain of Thrace. North of the clock tower the Turkish quarters: one and two floors, tiled roofs, yards behind walls
const MAHALLE = [[-40, -270], [-90, -520], [-150, -800], [-60, -1010], [160, -1180], [480, -1190], [740, -1010], [760, -640], [640, -420], [420, -300], [200, -250]];
// and the same again to the east, on the way to Alexandroupoli
const EAST = [[620, -270], [900, -290], [1230, -200], [1390, 60], [1360, 400], [1050, 500], [720, 450], [600, 160]];
// the market streets between the two old mosques, with the shops of the tinsmiths
const MARKET_KOMOTINI = [[-190, -190], [-20, -200], [130, -160], [170, -60], [60, -20], [-150, -40], [-220, -110]];

const komotini = {
  // The municipality goes up to the Bulgarian border. This is the town, for addresses and for the map on paper.
  farms: true,
  limits: [[-1350, -1550], [-600, -1600], [-300, -1450], [300, -1350], [650, -2150], [1000, -2150], [1000, -1500], [1450, -1200], [1700, -800], [1800, -500], [2150, -100], [1700, 250], [1300, 700], [700, 900], [1100, 1250], [250, 1200], [-150, 1100], [-650, 1350], [-1000, 1250], [-1350, 500], [-1700, 100], [-1500, -200], [-1650, -800], [-2150, -1300], [-2050, -1600], [-1700, -1350]],
  ground() {},
  paved: /^Πλατεία Ειρήνης$/, // the map calls it a park
  planes: [[-34, -17], [-19, -21], [-29, -3], [-10, -16], [-19, 2], [-28, 19], [0, -11], [-9, 7], [-18, 24], [5, 3], [-8, 29], [20, -1], [11, 17], [25, 13], [16, 31], [39, 9], [45, 23], [35, 41], [50, 37], [60, 42], [69, 47], [79, 52], [89, 57], [99, 62], [90, 80], [104, 76], [118, 72]], // the big trees on that square, over the tables
  count: /^(Αδιέξοδος|Κομοτην|Παράπλευρη|Συνδετήρια|Ξάνθης - )/, // 270 numbers are mapped in the whole town: the other streets are counted, but not lanes and roads out of town
  roofs: 0.35,
  peaks: { 'Eirinis Square': [25.4040, 41.1180], Campus: [25.373, 41.143], 'railway station': [25.3942, 41.1102] },
  skip: null,
  old: (x, z) => G.pointInRing(x, z, MAHALLE) || G.pointInRing(x, z, EAST) || G.pointInRing(x, z, MARKET_KOMOTINI),
  low: any(round(-1659, -1350, 330)), // Hephaestus, outside the town
  grand: () => false,
  rich: /Εθνική Τράπεζα|Τράπεζα της Ελλάδος|Εμπορική Λέσχη/,
  // four to six floors in the middle and along the avenues, two and three towards the fields
  floors(x, z, n, r) {
    if (!G.pointInRing(x, z, this.limits)) return [1.3 + 0.8 * r, 3];
    return [2.1 + 3 * Math.max(0, 1 - Math.hypot(x + 150, (z - 120) * 1.1) / 1250) + 1.1 * n + (r - 0.5) * 1.9, 6];
  },
  famous: [
    ['Πλατεία Ειρήνης', '', 'στην πλατεία Ειρήνης', 'Eirinis Square', at(7, 22)],
    ['Ρολόι', '', 'στο Ρολόι', 'the clock tower', at(90, -97)],
    ['Γενί Τζαμί', '', 'στην παλιά αγορά, στο Γενί Τζαμί', 'the Old Market, by the Yeni Mosque', at(82, -103)],
    ['Εσκί Τζαμί', '', 'στο Εσκί Τζαμί', 'the Eski Mosque', at(-151, -208)],
    ['Ηρώο', '', 'στο Σπαθί', 'the Sword', at(188, 87)],
    ['Πάρκο Αγίας Παρασκευής', '', 'στο πάρκο της Αγίας Παρασκευής', 'Agia Paraskevi park', at(330, 120)],
    ['Βυζαντινό Φρούριο', '', 'στο Βυζαντινό Φρούριο', 'the Byzantine fortress', at(-372, -275)],
    ['Μητροπολιτικός Ναός Κοιμήσεως της Θεοτόκου', '', 'στη Μητρόπολη', 'the Cathedral', at(-298, -221)],
    ['Τσανάκλειο', '', 'στο Τσανάκλειο', 'the Tsanakleio mansion', at(-468, -153)],
    ['Ιμαρέτ', '', 'στο Ιμαρέτ', 'the Imaret', at(-162, -124)],
    ['Αρχαιολογικό Μουσείο', '', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum', at(-387, 212)],
    ['Δημαρχείο Κομοτηνής', '', 'στο Δημαρχείο', 'the Town Hall', at(228, 216)],
    ['Δικαστικό Μέγαρο', '', 'στα Δικαστήρια', 'the Courthouse', at(224, -307)],
    ['Μέγαρο Μουσικής', '', 'στο Μέγαρο Μουσικής', 'the Concert Hall', at(574, -1219)],
    ['Κομοτηνή', 'station', 'στον σιδηροδρομικό σταθμό', 'the railway station', at(-822, 873)],
    ['ΚΤΕΛ Ροδόπης', '', 'στα ΚΤΕΛ', 'the bus station', at(-113, 427)],
    ['Δημοτική Αγορά', '', 'στη Δημοτική Αγορά', 'the market hall', at(-70, -260)],
    ['Σισμανόγλειο', '', 'στο Σισμανόγλειο, στο νοσοκομείο', 'Sismanogleio Hospital', at(650, 654)],
    ['Πανεπιστημιούπολη', '', 'στην Πανεπιστημιούπολη', 'the university campus', at(-2648, -2048)],
  ],
};

// The old town: under the castle, where Agioi Theodoroi, Agios Nikolaos and Panagia Archontiki are, and as far down as the cathedral. Lanes, steps, two floors, tiled roofs
const UNDER = [[-130, -330], [-20, -290], [80, -260], [230, -240], [400, -290], [450, -420], [330, -520], [240, -500], [130, -440], [60, -450], [20, -560], [-70, -480]];

const CASTLE_LAMIA = [[111, -597], [94, -531], [84, -529], [65, -469], [84, -457], [116, -446], [150, -450], [190, -464], [216, -494], [236, -520], [203, -532], [176, -568], [149, -598]]; // inside its walls

const lamia = {
  // the old planes that give Laou its shade, and the orange trees of Eleftherias; the data has none of them
  trees: [...[[-36, -245], [-26, -243], [-13, -247], [-10, -217], [1, -237], [-1, -214], [-38, -224], [-25, -217]].map((p) => [...p, PLANE]), ...[[-158, -262], [-157, -246], [-155, -230], [-153, -214], [-151, -198], [-114, -262], [-112, -246], [-110, -230], [-108, -214], [-106, -198]].map((p) => [...p, ORANGE])],
  ground(heights) {
    // the castle stands on a flat top; the data, taken from far away, has it round. Inside the walls nothing slopes much, and the rock falls off right outside
    const wall = CASTLE_LAMIA, top = G.makeHeight(heights)(150, -530);
    mould(heights, (x, z, h) => {
      const d = Math.min(...wall.map((a, i) => { const b = wall[(i + 1) % wall.length], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); return Math.hypot(a[0] + u * t - x, a[1] + v * t - z); }));
      if (G.pointInRing(x, z, wall)) return h + (Math.max(h, top - 5) - h) * 0.7;
      if (d < 14 && h > top - 22) return h + 0.35 * Math.max(0, top - 5 - h) * (1 - d / 14);
    });
  },
  roofs: 0.5,
  walls: [9.4, 2.4, 9.2], // the castle: up to 13 m at its north-western corner
  gates: [[224.6, -503.9, 2.9], [150.3, -594.8, 3]], // x, z, half as wide: the Iron Gate to the south-east, and the one to the north-east
  counted: true, // of 10,000 houses the data has a number for 100
  peaks: { Parkou: [22.4336, 38.8996], Laou: [22.4334, 38.9017], Castle: [22.4353, 38.9044], 'Agios Loukas': [22.4270, 38.9012], station: [22.4347, 38.8962] },
  skip: null,
  // what the data has no area for: two of the squares, and the ground inside the castle
  areas: [
    [{ highway: 'pedestrian', area: 'yes', name: 'Πλατεία Πάρκου' }, [[-29, 4], [22, -3], [24, 12], [21, 38], [23, 54], [-17, 48], [-23, 42]]],
    [{ highway: 'pedestrian', area: 'yes', name: 'Πλατεία Διάκου' }, [[-211, 6], [-190, 6], [-188, 34], [-207, 34]]],
    [{ landuse: 'grass' }, CASTLE_LAMIA],
  ],
  gone: new Set(['w1332440239', 'w1332440240']), // the pergolas of the cafes on Parkou, which are no houses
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

export const TOWN = here({ athens, thessaloniki, patras, heraklion, larissa, volos, ioannina, chalcis, serres, trikala, alexandroupoli, xanthi, kalamata, katerini, agrinio, rhodes, chania, kavala, komotini, lamia });
