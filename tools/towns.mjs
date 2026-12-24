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

export const TOWN = here({ athens, thessaloniki, kavala });
