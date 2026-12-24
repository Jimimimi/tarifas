// What the map data leaves open, answered for each city by itself: where the old quarters are, how high people build and how grandly, which
// places everybody knows by name, what the ground really looks like where the height data is wrong. tools/build-map.mjs asks, once, for CITY.
import * as G from './geo.mjs';
import { here } from './cities.mjs';
import { PALM } from './streets.mjs';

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
const SLOPES = [[5600, -4200], [4300, -4200], [4300, -2500], [3650, -600], [3500, 600], [3450, 3400], [5600, 3400]];
const above = (e) => e.geometry && !/^motorway/.test(e.tags?.highway) && e.geometry.every((p) => G.pointInRing(G.toX(p.lon), G.toZ(p.lat), SLOPES));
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

export const TOWN = here({ athens, thessaloniki, patras });
