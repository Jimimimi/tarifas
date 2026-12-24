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

// The town inside the Venetian walls: Topanas and the Jewish quarter behind the west quay, Kastelli on its hill, Splantzia behind the shipyards
const WALLED = [[-640, -620], [-420, -640], [-370, -430], [-262, -400], [-190, -520], [180, -500], [250, -640], [330, -620], [345, -420], [350, -110], [180, -115], [-30, -110], [-105, -100], [-290, -45], [-430, -60], [-470, -330], [-600, -480]];
// the fishermen's houses of Nea Chora, by the beach in the west
const NEA_CHORA = [[-1130, -260], [-740, -300], [-700, -60], [-1070, 110], [-1300, 90], [-1200, -90]];
// Halepa, on its slope over the sea: villas in their gardens
const HALEPA = [[1300, -520], [1500, -760], [2350, -1000], [2500, -640], [2050, -200], [1450, -260]];

const chania = {
  sea: [[-7576, -9000], [2775, -9000]], // the Cretan sea: the line of the coast runs from east to west
  shore: [35, 0.16], // Kastelli, Halepa and the graves stand high over the water
  ground(heights) {
    // the hill of Kastelli, where people have lived for five thousand years: the data smooths it away
    mould(heights, (x, z, h) => { const r = Math.hypot((x + 70) / 150, (z + 395) / 95); if (r < 1) return h + 8 * (1 - r) ** 2 * (1 + 2 * r); });
  },
  roofs: 0.45, // low houses lift the height data less than the blocks of Thessaloniki
  peaks: { Agora: [24.0205, 35.5140], Kastelli: [24.0192, 35.5178], Halepa: [24.0390, 35.5180], 'Venizelos graves': [24.0561, 35.5249] },
  skip: /^(Tomb Eleftherios Venizelos)$/, // see src/world/canea.js
  old: (x, z) => G.pointInRing(x, z, WALLED),
  quaint: (x, z) => G.pointInRing(x, z, WALLED), // nothing modern within the walls, whatever it is used for
  // narrow and tall round the outer harbour, three floors and here and there a fourth; lower in the lanes behind
  storeys: (x, z, area, r) => G.pointInRing(x, z, WALLED) && (area < 38 ? 1 + (r > 0.4) : Math.hypot(x + 300, z + 390) < 175 ? (r > 0.9 ? 4 : r > 0.22 ? 3 : 2) : r > 0.55 ? 3 : 2),
  modelled: (x, z) => x > -505 && x < -408 && z < -462, // the walls of Firkas are in canea.mjs
  low: (x, z) => Math.hypot(x - 87, z + 529) < 20 || Math.hypot(x - 11, z + 21) < 12, // the clubhouse on its pier, a kiosk by the market
  grand: () => false,
  rich: /Τράπεζα|Μέγαρο/,
  // four to six floors round the market and along Kydonias and Apokoronou, two or three everywhere else
  floors(x, z, n, r) {
    if (G.pointInRing(x, z, WALLED)) return [2.6 + (r - 0.5) * 1.4, 4];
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

export const TOWN = here({ athens, thessaloniki, chania });
