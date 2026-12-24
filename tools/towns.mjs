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

// the plain between the harbour and the two torrents: a grid of 1882, built anew after the earthquakes of 1955
const GRID = [[-450, -230], [-650, -560], [-600, -1000], [200, -1000], [1350, -150], [1430, 640], [1120, 640], [620, 330], [330, 200], [-100, -20]];
// the same with the sea front and its promenade, down to the water
const FRONT = [[-450, -230], [-650, -560], [-600, -1000], [200, -1000], [1350, -150], [1430, 640], [1120, 640], [870, 720], [330, 370], [-160, 90], [-420, -100]];
// Palia, round the hill of the old castle: workshops and warehouses of stone, small houses
const PALIA = [[-1160, -620], [-880, -640], [-700, -330], [-880, -190], [-1150, -260]];
// the slopes of Pelion, from Anakasia to Alli Meria: houses of stone with a wooden floor on top
const SLOPES = [[1750, -3750], [3000, -3750], [3000, -700], [2350, -900], [1950, -1900], [1750, -2300]];
// sheds and factories: the industrial west, the harbour, the cotton mills of Nea Ionia
const WORKS = [[[-3400, -1500], [-2000, -780], [-1330, -330], [-1700, 900], [-3400, 900]], [[-1330, -200], [-560, -200], [-560, 900], [-1700, 900]], [[-2450, -1950], [-1950, -1950], [-1950, -1200], [-2450, -1200]], [[-1270, -2000], [-800, -2050], [-750, -1700], [-1130, -1560]]];
const inside = (list) => (x, z) => list.some((r) => G.pointInRing(x, z, r));

const volos = {
  sea: [[10712, 9500], [-697, 9500]], // out in the Pagasetic Gulf
  // for tools/more-houses.mjs: OpenStreetMap has one house in fifteen here
  works: inside(WORKS),
  paved: inside([FRONT]), // no grass between its houses
  clear: (x, z) => Math.hypot((x + 1352) / 95, (z + 3041) / 138) < 1, // the stands of the Panthessaliko, which volos.mjs builds
  dense: (x, z) => G.pointInRing(x, z, GRID) && !any(round(205, -65, 48), round(-520, -385, 75), round(-505, -330, 60), round(-275, -435, 35), round(30, -420, 45))(x, z), // not on the squares
  ground() {},
  steep: (x) => Math.min(1, Math.max(0, (x - 1450) / 450)), // Goritsa comes down to the sea, and Pelion begins behind it
  roofs: 0.45,
  peaks: { Argonafton: [22.947, 39.3592], Goritsa: [22.9759, 39.3542], 'Agioi Theodoroi': [22.9352, 39.3645], Anakasia: [22.9755, 39.3816] },
  skip: null,
  old: inside([PALIA, SLOPES]),
  rebuilt: inside([FRONT]), // flats since the earthquakes, and only here and there an old house
  low: () => false,
  // few of its mansions outlived 1955
  grand: () => false,
  rich: /Τράπεζα της Ελλάδος|Εξωραϊστική|Παλλάς|Αίγλη|Κέντρο Ντε Κίρικο|Δημοτικό Ωδείο/,
  // five to seven floors on the sea front and in the shopping streets, three and four behind them, one and two in the quarters of the refugees and up the hill
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, SLOPES) || G.pointInRing(x, z, PALIA)) return [1.8 + 0.5 * n + (r - 0.5) * 1.2, 3];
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

export const TOWN = here({ athens, thessaloniki, volos });
