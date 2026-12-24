// Traffic signs, after the Greek highway code. Where the map has a sign it is that one; elsewhere the streets say what must stand there.
import * as G from './geo.mjs';
import { here } from './cities.mjs';

/** Kinds of sign. SPEED and BOARD say more: a number, or lines of [arrow, Greek, Latin]. */
export const STOP = 1, YIELD = 2, NO_ENTRY = 3, ONE_WAY = 4, NO_PARKING = 5, NO_STOPPING = 6, SPEED = 7, CROSSING = 8, KEEP_RIGHT = 9, BOARD = 10;

// What the boards point to: Greek, Latin, longitude, latitude, how it may be misspelt in the map
const PLACES = here({ athens: {
  centre: ['Κέντρο', 'Centre', 23.7348, 37.9757, /^(Αθήνα|Κέντρο|Σύνταγμα|Ομόνοια)$/], piraeus: ['Πειραιάς', 'Pireas', 23.6465, 37.9430, /^Πειραι[άα]ς/], lamia: ['Λαμία', 'Lamia', 23.76, 38.16, /^Λαμ[ίι]α/],
  corinth: ['Κόρινθος', 'Korinthos', 23.55, 38.03, /^Κ[όο]ρινθο/], glyfada: ['Γλυφάδα', 'Glyfada', 23.7530, 37.8650, /^(Γλυφάδα|Άλιμος)/], kifisia: ['Κηφισιά', 'Kifisia', 23.8110, 38.0740, /^Κηφισι[άα]/],
  lavrio: ['Λαύριο', 'Lavrio', 23.90, 37.99, /^Λα[ύυ]ριο/], airport: ['Αεροδρόμιο', 'Airport', 23.9440, 37.9360, /Αεροδρ|Βενιζ[έε]λος/], aigaleo: ['Αιγάλεω', 'Egaleo', 23.6810, 37.9920, /^Αιγάλ/],
  peristeri: ['Περιστέρι', 'Peristeri', 23.6910, 38.0150, /^Περιστέρι/], patisia: ['Πατήσια', 'Patissia', 23.7370, 38.0280, /^Πατήσια/], ionia: ['Ν. Ιωνία', 'N. Ionia', 23.7550, 38.0400, /Ιων[ίι]α/],
  kallithea: ['Καλλιθέα', 'Kallithea', 23.7020, 37.9560, /^Καλλιθέα/], galatsi: ['Γαλάτσι', 'Galatsi', 23.7560, 38.0160, /^Γαλάτσι/], kesariani: ['Καισαριανή', 'Kesariani', 23.7680, 37.9680, /^Καισαριανή/],
  chalandri: ['Χαλάνδρι', 'Chalandri', 23.7990, 38.0210, /^Χαλάνδρι/], rafina: ['Ραφήνα', 'Rafina', 24.0060, 38.0220, /^Ραφήνα/],
}, thessaloniki: {
  centre: ['Κέντρο', 'Centre', 22.9420, 40.6350, /^(Θεσσαλονίκη|Κέντρο)$/], athens: ['Αθήνα', 'Athina', 22.70, 40.62, /^Αθήνα/], airport: ['Αεροδρόμιο', 'Airport', 22.9720, 40.5200, /Αεροδρ/], chalkidiki: ['Ν. Μουδανιά', 'N. Moudania', 23.2800, 40.2400, /Μουδαν|Χαλκιδικ/],
  kavala: ['Καβάλα', 'Kavala', 23.40, 40.72, /^Καβάλα/], harbour: ['Λιμάνι', 'Port', 22.9270, 40.6360, /^Λιμ[άε]/], station: ['Σιδ. Σταθμός', 'Railway Station', 22.9292, 40.6451, /Σταθμός/], kalamaria: ['Καλαμαριά', 'Kalamaria', 22.9530, 40.5820, /^Καλαμαριά/],
  thermi: ['Θέρμη', 'Thermi', 23.0200, 40.5470, /^Θέρμη/], panorama: ['Πανόραμα', 'Panorama', 23.0310, 40.5880, /^Πανόραμα/], toumba: ['Τούμπα', 'Toumba', 22.9750, 40.6150, /Τούμπα/], sykies: ['Συκιές', 'Sykies', 22.9500, 40.6480, /^Συκιές/],
  evosmos: ['Εύοσμος', 'Evosmos', 22.9080, 40.6690, /^Εύοσμος/], stavroupoli: ['Σταυρούπολη', 'Stavroupoli', 22.9330, 40.6680, /^Σταυρούπ/], anopoli: ['Άνω Πόλη', 'Ano Poli', 22.9560, 40.6410, /^(Άνω Πόλη|Κάστρα)/], fair: ['ΔΕΘ', 'Int. Fair', 22.9560, 40.6280, /^ΔΕΘ/],
}, patras: {
  centre: ['Κέντρο', 'Centre', 21.7351, 38.2462, /^(Πάτρα|Κέντρο)$/], athens: ['Αθήνα', 'Athina', 21.99, 38.30, /^[ΑA]θήνα|^Κόρινθος/], pyrgos: ['Πύργος', 'Pyrgos', 21.60, 38.16, /^Πύργος/], ioannina: ['Ιωάννινα', 'Ioannina', 21.7720, 38.3330, /^(Ιωάννινα|Αγρίνιο|Αντίρριο)/],
  bridge: ['Γέφυρα Ρίου', 'Rio Bridge', 21.7760, 38.3120, /[Γγ][έε]φυρα/], rio: ['Ρίο', 'Rio', 21.7850, 38.3010, /^(Ρίο|Pio)$/], ferry: ['Ρίο - Πορθμείο', 'Rio Ferry', 21.7780, 38.3080, /Πορθμείο/], university: ['Πανεπιστήμιο', 'University', 21.7870, 38.2890, /^Πανεπιστήμιο/],
  hospital: ['Νοσοκομείο', 'Hospital', 21.7955, 38.2950, /Νοσοκομείο/], south: ['Νότιος Λιμένας', 'South Port', 21.7210, 38.2260, /Νότιος/], north: ['Λιμάνι', 'Port', 21.7310, 38.2490, /^Λιμ|Βόρειος/], station: ['Σιδ. Σταθμός', 'Railway Station', 21.7351, 38.2499, /Σταθμός/],
  castle: ['Κάστρο', 'Castle', 21.7416, 38.2449, /^Κάστρο/], eglykada: ['Εγλυκάδα', 'Eglykada', 21.7570, 38.2330, /^Εγλυκάδα/], stadium: ['Στάδιο', 'Stadium', 21.7520, 38.2218, /^(Παμπελοπ|Στάδιο)/], claus: ['Σαραβάλι', 'Saravali', 21.7620, 38.2000, /^Σαραβάλι|Κλάους/],
}, heraklion: {
  centre: ['Κέντρο', 'Centre', 25.1332, 35.3380, /^(Ηρ[άα]κλειο|ΗΡΑΚΛΕΙΟ|Κέντρο)$/], chania: ['Χανιά', 'Chania', 24.80, 35.33, /^Χανιά/], rethymno: ['Ρέθυμνο', 'Rethymno', 24.85, 35.31, /^Ρ[έε]θυμνο/], agios: ['Άγ. Νικόλαος', 'Ag. Nikolaos', 25.48, 35.31, /^Άγιος Νικόλαος/],
  airport: ['Αεροδρόμιο', 'Airport', 25.1743, 35.3364, /^[ΑA]εροδρ/], harbour: ['Λιμάνι', 'Port', 25.1425, 35.3420, /^(Λιμάνι|Ενετικό Λιμάνι)$/], knossos: ['Κνωσός', 'Knossos', 25.1614, 35.2982, /^(Κνωσ|ΚΝΩΣ)/], moires: ['Μοίρες', 'Mires', 24.90, 35.08, /^(Μο[ίι]ρες|Τυμπ[άα]κι)/],
  gazi: ['Γάζι', 'Gazi', 25.0650, 35.3270, /^(Γκάζι|Γάζι|Αμμ?ουδάρα)/], alikarnassos: ['Ν. Αλικαρνασσός', 'N. Alikarnassos', 25.1580, 35.3410, /Αλικαρνασσ/], archanes: ['Αρχάνες', 'Archanes', 25.1610, 35.2370, /^Αρχάνες/], hospital: ['Βενιζέλειο', 'Venizelio', 25.1547, 35.3060, /^Βενιζέλειο/],
}, larissa: {
  centre: ['Κέντρο', 'Centre', 22.4160, 39.6383, /^(Λάρισα|Κέντρο)$/], athens: ['Αθήνα', 'Athina', 22.52, 39.50, /^(Αθήνα|Λαμία)/], thessaloniki: ['Θεσσαλονίκη', 'Thessaloniki', 22.52, 39.80, /^(Θεσσαλονίκη|Κατερίνη)/], volos: ['Βόλος', 'Volos', 22.94, 39.36, /^Β[όο]λο/],
  trikala: ['Τρίκαλα', 'Trikala', 21.77, 39.555, /^Τρ[ίι]καλα/], karditsa: ['Καρδίτσα', 'Karditsa', 21.92, 39.365, /^Καρδ[ίι]τσα/], farsala: ['Φάρσαλα', 'Farsala', 22.385, 39.295, /^Φ[άα]ρσαλα/], elassona: ['Ελασσόνα', 'Elassona', 22.19, 39.895, /^(Ελασσ[όο]να|Τ[ύυ]ρναβο)/],
  agia: ['Αγιά', 'Agia', 22.755, 39.72, /^Αγι[άα]$/], station: ['Σιδ. Σταθμός', 'Railway Station', 22.4229, 39.6294, /Σταθμ[όο]ς/], hospital: ['Παν. Νοσοκομείο', 'Univ. Hospital', 22.385, 39.612, /Νοσοκομε/], neapoli: ['Νεάπολη', 'Neapoli', 22.396, 39.624, /^Νε[άα]πολη/],
}, volos: {
  centre: ['Κέντρο', 'Centre', 22.9470, 39.3610, /^(Βόλος|Κέντρο)$/], larissa: ['Λάρισα', 'Larisa', 22.80, 39.44, /^Λ[άα]ρισα/], athens: ['Αθήνα', 'Athina', 22.86, 39.29, /^Αθήνα/], pelion: ['Πήλιο', 'Pilio', 22.9950, 39.3860, /^(Πήλιο|Πορταρι[άα]|Μακρυν[ίι]τσα)/],
  agria: ['Αγριά', 'Agria', 23.0120, 39.3420, /^Αγρι[άα]/], ionia: ['Ν. Ιωνία', 'N. Ionia', 22.9320, 39.3750, /Ιων[ίι]α/], harbour: ['Λιμάνι', 'Port', 22.9400, 39.3600, /^Λιμ[άε]/], station: ['Σιδ. Σταθμός', 'Railway Station', 22.9369, 39.3642, /Σταθμός/],
  hospital: ['Νοσοκομείο', 'Hospital', 22.9612, 39.3527, /^Νοσοκομείο/], stadium: ['Στάδιο', 'Stadium', 22.9317, 39.3875, /Στάδιο/],
}, ioannina: {
  centre: ['Κέντρο', 'Centre', 20.8544, 39.6657, /^(Ιωάννινα|Κέντρο)$/], castle: ['Κάστρο', 'Castle', 20.8600, 39.6712, /^Κάστρο/], athens: ['Αθήνα', 'Athina', 20.8700, 39.55, /^Αθήνα/], igoumenitsa: ['Ηγουμενίτσα', 'Igoumenitsa', 20.60, 39.60, /^Ηγουμεν/], konitsa: ['Κόνιτσα', 'Konitsa', 20.74, 39.90, /^Κόνιτσα/],
  metsovo: ['Μέτσοβο', 'Metsovo', 21.10, 39.72, /^Μέτσοβο/], arta: ['Άρτα', 'Arta', 20.88, 39.40, /^Άρτα/], airport: ['Αεροδρόμιο', 'Airport', 20.8228, 39.6925, /Αεροδρ/], university: ['Πανεπιστήμιο', 'University', 20.8416, 39.6143, /^Πανεπιστήμιο/],
  hospital: ['Νοσοκομείο', 'Hospital', 20.8419, 39.6206, /Νοσοκομ/], perama: ['Πέραμα', 'Perama', 20.8457, 39.6933, /^Π[έε]ραμα/], anatoli: ['Ανατολή', 'Anatoli', 20.8640, 39.6390, /^Ανατολή/], lake: ['Μώλος', 'Molos', 20.8564, 39.6724, /^(Μώλος|Λίμνη)/],
}, chalcis: {
  centre: ['Κέντρο', 'Centre', 23.5935, 38.4640, /^(Χαλκίδα|Κέντρο)$/], athens: ['Αθήνα', 'Athina', 23.5900, 38.4000, /^Αθήνα/], thiva: ['Θήβα', 'Thiva', 23.5000, 38.4500, /^Θήβα/], drosia: ['Δροσιά', 'Drosia', 23.5480, 38.4720, /^Δροσιά/],
  kanithos: ['Κάνηθος', 'Kanithos', 23.5790, 38.4710, /^Κάνηθος/], artaki: ['Ν. Αρτάκη', 'N. Artaki', 23.6370, 38.5150, /Αρτάκη/], lampsakos: ['Ν. Λάμψακος', 'N. Lampsakos', 23.6500, 38.4330, /Λάμψακος/], eretria: ['Ερέτρια', 'Eretria', 23.7950, 38.3950, /^Ερέτρια/],
  harbour: ['Λιμάνι', 'Port', 23.5905, 38.4585, /^Λιμ[άε]/], vathy: ['Βαθύ', 'Vathi', 23.5900, 38.4150, /^Βαθύ|Αυλίδα/], station: ['Σιδ. Σταθμός', 'Railway Station', 23.5877, 38.4626, /Σταθμός/],
}, serres: {
  centre: ['Κέντρο', 'Centre', 23.5495, 41.0905, /^(Σέρρες|Κέντρο)$/], thessaloniki: ['Θεσσαλονίκη', 'Thessaloniki', 23.45, 41.03, /^Θεσσαλον[ίι]κη/], drama: ['Δράμα', 'Drama', 23.70, 41.09, /^Δράμα/], kavala: ['Καβάλα', 'Kavala', 23.68, 41.03, /^Καβάλα/],
  sofia: ['Προμαχώνας', 'Promachonas', 23.45, 41.13, /Προμαχ|Βουλγαρ/], nigrita: ['Νιγρίτα', 'Nigrita', 23.53, 41.00, /^Νιγρίτα/], lailias: ['Λαϊλιάς', 'Lailias', 23.545, 41.15, /^Λα[ϊι]λι/], station: ['Σιδ. Σταθμός', 'Railway Station', 23.5398, 41.0745, /Σταθμός/],
  hospital: ['Νοσοκομείο', 'Hospital', 23.60, 41.09, /^Νοσοκ/], university: ['ΔΙ.ΠΑ.Ε.', 'University', 23.5530, 41.0755, /^(ΔΙ|ΤΕΙ|Πανεπ)/], acropolis: ['Ακρόπολη', 'Acropolis', 23.5505, 41.0974, /^Ακρόπολη/], valley: ['Κοιλάδα', 'Ag. Anargyroi', 23.5520, 41.1010, /^(Κοιλάδα|Άγιοι Αν)/],
}, trikala: {
  centre: ['Κέντρο', 'Centre', 21.7680, 39.5562, /^(Τρίκαλα|Κέντρο)$/], meteora: ['Καλαμπάκα', 'Kalampaka', 21.6270, 39.7050, /^(Καλαμπάκα|Μετέωρα)/], larisa: ['Λάρισα', 'Larisa', 22.4190, 39.6390, /^Λάρισα/], karditsa: ['Καρδίτσα', 'Karditsa', 21.9210, 39.3650, /^Καρδίτσα/],
  pyli: ['Πύλη', 'Pyli', 21.6200, 39.4600, /^Πύλη/], arta: ['Άρτα', 'Arta', 21.3000, 39.3500, /^Άρτα/], athens: ['Αθήνα', 'Athina', 22.0500, 39.3000, /^Αθήνα/], ioannina: ['Ιωάννινα', 'Ioannina', 21.2000, 39.7600, /^Ιωάννινα/],
  station: ['Σιδ. Σταθμός', 'Railway Station', 21.7634, 39.5461, /Σταθμός/], fortress: ['Φρούριο', 'Fortress', 21.7630, 39.5582, /^(Φρούριο|Κάστρο)/], pyrgetos: ['Πυργετός', 'Pyrgetos', 21.7470, 39.5538, /^Πυργετός/],
}, alexandroupoli: {
  centre: ['Κέντρο', 'Centre', 25.8750, 40.8455, /^(Αλεξανδρούπολη|Κέντρο)$/], airport: ['Αεροδρόμιο', 'Airport', 25.9456, 40.8564, /Αεροδρ/], harbour: ['Λιμάνι', 'Port', 25.8790, 40.8430, /^Λιμ[άε]/], hospital: ['Νοσοκομείο', 'Hospital', 25.7999, 40.8604, /Νοσοκομ/],
  komotini: ['Κομοτηνή', 'Komotini', 25.70, 40.90, /^Κομοτην[ήη]/], kipoi: ['Κήποι', 'Kipi', 26.05, 40.90, /^Κήποι|Τουρκία/], orestiada: ['Ορεστιάδα', 'Orestiada', 26.05, 40.92, /^Ορεστιάδα/], makri: ['Μάκρη', 'Makri', 25.7450, 40.8490, /^Μάκρη/],
  chili: ['Ν. Χηλή', 'N. Chili', 25.8280, 40.8523, /Χηλή/], palagia: ['Παλαγία', 'Palagia', 25.8720, 40.8857, /^Παλαγία/], avantas: ['Άβαντας', 'Avantas', 25.9100, 40.9350, /^[ΆΑ]βαντ/], beach: ['Παραλία', 'Seafront', 25.8730, 40.8435, /^Παραλία/],
}, xanthi: {
  centre: ['Κέντρο', 'Centre', 24.8880, 41.1394, /^(Ξάνθη|Κέντρο)$/], kavala: ['Καβάλα', 'Kavala', 24.82, 41.11, /^Καβάλα/], komotini: ['Κομοτηνή', 'Komotini', 24.96, 41.10, /^Κομοτην/], drama: ['Σταυρούπολη', 'Stavroupoli', 24.8800, 41.1750, /^(Δράμα|Σταυρούπ)/],
  oldtown: ['Παλιά Πόλη', 'Old Town', 24.8880, 41.1440, /^Παλι[άα] Π[όο]λη/], station: ['Σιδ. Σταθμός', 'Railway Station', 24.8929, 41.1239, /Σταθμός/], campus: ['Πολυτεχνική Σχολή', 'Polytechnic School', 24.9128, 41.1440, /Πολυτεχν|Κιμμ[έε]ρια/],
  chrysa: ['Χρύσα', 'Chrysa', 24.8640, 41.1330, /^Χρύσα/], monastery: ['Ι.Μ. Αρχαγγελιωτίσσης', 'Archangeliotissa', 24.8946, 41.1483, /Αρχαγγελι/], abdera: ['Άβδηρα', 'Avdira', 24.8950, 41.0500, /^[ΆΑ]βδηρα/],
}, kalamata: {
  centre: ['Κέντρο', 'Centre', 22.1109, 37.0383, /^(Καλαμάτα|Κέντρο)$/], beach: ['Παραλία', 'Beach', 22.1210, 37.0245, /^Παραλία/], harbour: ['Λιμάνι', 'Port', 22.1105, 37.0255, /^Λιμ[άε]/], castle: ['Κάστρο', 'Castle', 22.1165, 37.0452, /^Κάστρο/],
  sparta: ['Σπάρτη', 'Sparti', 22.18, 37.075, /^Σπάρτη/], tripoli: ['Τρίπολη', 'Tripoli', 22.05, 37.10, /^Τρίπολη/], messini: ['Μεσσήνη', 'Messini', 22.0070, 37.0520, /^Μεσσήνη/], airport: ['Αεροδρόμιο', 'Airport', 22.0255, 37.0683, /Αεροδρ/],
  mani: ['Καρδαμύλη', 'Kardamyli', 22.17, 36.99, /^(Καρδαμύλη|Αρεόπολη|Μάνη)/], ktel: ['ΚΤΕΛ', 'Bus Station', 22.1143, 37.0475, /ΚΤΕΛ/],
}, katerini: {
  centre: ['Κέντρο', 'Centre', 22.5089, 40.2714, /^(Κατερίνη|Κέντρο)$/], thessaloniki: ['Θεσσαλονίκη', 'Thessaloniki', 22.60, 40.36, /^Θεσσαλον/], athens: ['Αθήνα', 'Athina', 22.56, 40.17, /^Αθήνα/], paralia: ['Παραλία', 'Paralia', 22.5970, 40.2690, /^Παραλία/],
  elassona: ['Ελασσόνα', 'Elassona', 22.40, 40.20, /^Ελασσ/], dion: ['Δίον', 'Dion', 22.4900, 40.1760, /^Δ[ίι]ον/], station: ['Σιδ. Σταθμός', 'Railway Station', 22.5313, 40.2685, /Σταθμός/], litochoro: ['Λιτόχωρο', 'Litochoro', 22.5060, 40.1030, /^Λιτ[όο]χ/],
  korinos: ['Κορινός', 'Korinos', 22.5830, 40.3130, /^Κοριν/], ganochora: ['Γανόχωρα', 'Ganochora', 22.4500, 40.2900, /^Γαν[όο]χ/],
}, agrinio: {
  centre: ['Κέντρο', 'Centre', 21.4095, 38.6245, /^(Αγρίνιο|Κέντρο)$/], messolonghi: ['Μεσολόγγι', 'Messolonghi', 21.4300, 38.4500, /^Μεσολόγγι/], antirrio: ['Αντίρριο', 'Antirrio', 21.5500, 38.4000, /^Αντίρριο/], ioannina: ['Ιωάννινα', 'Ioannina', 21.2300, 38.8000, /^Ιωάννινα/],
  amfilochia: ['Αμφιλοχία', 'Amfilochia', 21.2200, 38.7600, /^Αμφιλοχία/], karpenisi: ['Καρπενήσι', 'Karpenisi', 21.6200, 38.7000, /^Καρπενήσι/], thermo: ['Θέρμο', 'Thermo', 21.6000, 38.5700, /^Θέρμο/], kalyvia: ['Καλύβια', 'Kalyvia', 21.3500, 38.6150, /^Καλύβια/],
  angelokastro: ['Αγγελόκαστρο', 'Angelokastro', 21.3000, 38.5700, /^Αγγελόκαστρο/], constantine: ['Άγ. Κωνσταντίνος', 'Ag. Konstantinos', 21.4000, 38.6352, /Κωνσταντίνος$/], hospital: ['Νοσοκομείο', 'Hospital', 21.4360, 38.6160, /^Νοσοκομείο/], stadium: ['Στάδιο', 'Stadium', 21.3907, 38.6267, /^Στάδιο/],
}, rhodes: {
  centre: ['Κέντρο', 'Centre', 28.2245, 36.4490, /^(Ρόδος|Κέντρο|Μανδράκι)$/], harbour: ['Λιμάνι', 'Port', 28.2355, 36.4405, /^Λιμ[άε]/], airport: ['Αεροδρόμιο', 'Airport', 28.1000, 36.4080, /Αεροδρ/], ialysos: ['Ιαλυσός', 'Ialyssos', 28.1600, 36.4180, /^Ιαλυσ/],
  lindos: ['Λίνδος', 'Lindos', 28.1500, 36.2000, /^Λ[ίι]νδο/], faliraki: ['Φαληράκι', 'Faliraki', 28.2050, 36.3400, /^Φαληράκι/], kallithea: ['Καλλιθέα', 'Kallithea', 28.2300, 36.3850, /^Καλλιθέα/], akropoli: ['Ακρόπολη', 'Acropolis', 28.2110, 36.4400, /^Ακρόπολη/], aquarium: ['Ενυδρείο', 'Aquarium', 28.2207, 36.4568, /^Ενυδρείο/],
}, chania: {
  centre: ['Κέντρο', 'Centre', 24.0195, 35.5130, /^(Χανιά|Κέντρο)$/], oldtown: ['Παλιά Πόλη', 'Old Town', 24.0195, 35.5165, /^Παλι[άα] Π[όο]λη/], harbour: ['Ενετικό Λιμάνι', 'Venetian Harbour', 24.0180, 35.5170, /^(Ενετικό )?Λιμ[άε]νι$/],
  airport: ['Αεροδρόμιο', 'Airport', 24.1400, 35.5400, /Αεροδρ/], akrotiri: ['Ακρωτήρι', 'Akrotiri', 24.0900, 35.5400, /^Ακρωτ[ήη]ρι/], souda: ['Σούδα', 'Souda', 24.0700, 35.4900, /^Σο[ύυ]δα/], rethymno: ['Ρέθυμνο', 'Rethymno', 24.1500, 35.4600, /^Ρ[έε]θυμνο/],
  kissamos: ['Κίσαμος', 'Kissamos', 23.9000, 35.5050, /^Κ[ίι]σ+αμος/], omalos: ['Ομαλός', 'Omalos', 23.9500, 35.4500, /^Ομαλ[όο]ς/], halepa: ['Χαλέπα', 'Halepa', 24.0400, 35.5185, /^Χαλ[έε]πα/], neachora: ['Νέα Χώρα', 'Nea Chora', 24.0090, 35.5140, /^Ν[έε]α Χ[ώω]ρα/],
  courts: ['Δικαστήρια', 'Law Courts', 24.0307, 35.5100, /^Δικαστ/],
}, kavala: {
  centre: ['Κέντρο', 'Centre', 24.4110, 40.9369, /^(Καβάλα|Κέντρο)$/], thessaloniki: ['Θεσσαλονίκη', 'Thessaloniki', 24.33, 40.9200, /^Θεσσαλον/], xanthi: ['Ξάνθη', 'Xanthi', 24.53, 40.9600, /^Ξάνθη/], drama: ['Δράμα', 'Drama', 24.33, 40.9900, /^Δράμα/],
  harbour: ['Λιμάνι', 'Port', 24.4128, 40.9340, /^Λιμ[άε]/], panagia: ['Παναγία', 'Panagia', 24.4152, 40.9320, /^(Παναγία|Παλιά Πόλη)/], kalamitsa: ['Καλαμίτσα', 'Kalamitsa', 24.3850, 40.9215, /^Καλαμ[ίι]τσα/], perigiali: ['Περιγιάλι', 'Perigiali', 24.4310, 40.9480, /^Περιγιάλι/],
  airport: ['Αεροδρόμιο', 'Airport', 24.62, 40.9300, /Αεροδρ/], peramos: ['Ν. Πέραμος', 'N. Peramos', 24.31, 40.8500, /Π[έε]ραμο/], university: ['Πανεπιστήμιο', 'University', 24.3795, 40.9299, /^(Πανεπιστ|ΤΕΙ)/],
}, komotini: {
  centre: ['Κέντρο', 'Centre', 25.4030, 41.1185, /^(Κομοτην[ήη]|Κέντρο)/], xanthi: ['Ξάνθη', 'Xanthi', 25.10, 41.12, /^Ξάνθη/], alexandroupoli: ['Αλεξανδρούπολη', 'Alexandroupoli', 25.70, 41.08, /^Αλεξανδρούπ/], kavala: ['Καβάλα', 'Kavala', 25.10, 41.09, /^Καβάλα/],
  bulgaria: ['Βουλγαρία', 'Bulgaria', 25.42, 41.30, /^Βουλγαρία|Νυμφαία/], campus: ['Πανεπιστημιούπολη', 'University Campus', 25.3730, 41.1420, /Πανεπιστ/], station: ['Σιδ. Σταθμός', 'Railway Station', 25.3942, 41.1102, /Σταθμός/], hospital: ['Νοσοκομείο', 'Hospital', 25.4117, 41.1121, /Νοσοκ/],
  fanari: ['Φανάρι', 'Fanari', 25.20, 41.00, /^Φανάρι/], sostis: ['Σώστης', 'Sostis', 25.30, 41.10, /^Σώστη/],
}, lamia: {
  centre: ['Κέντρο', 'Centre', 22.4336, 38.8996, /^(Λαμία|Κέντρο)$/], athens: ['Αθήνα', 'Athina', 22.4600, 38.8600, /^Αθήνα/], thessaloniki: ['Θεσσαλονίκη', 'Thessaloniki', 22.5400, 38.8850, /^Θεσ+αλον[ίι]κη/], volos: ['Βόλος', 'Volos', 22.5400, 38.8900, /^Βόλος/],
  stylida: ['Στυλίδα', 'Stylida', 22.5400, 38.9000, /^Στυλίδα/], larisa: ['Λάρισα', 'Larisa', 22.3950, 38.9500, /^Λάρισ+α/], domokos: ['Δομοκός', 'Domokos', 22.4000, 38.9450, /^Δομοκός/], karpenisi: ['Καρπενήσι', 'Karpenisi', 22.3400, 38.8900, /^Καρπεν[ήη]σι/],
  amfissa: ['Άμφισσα', 'Amfissa', 22.4150, 38.8500, /^Άμφισσα/], hospital: ['Νοσοκομείο', 'Hospital', 22.4230, 38.9287, /^(Γενικό )?Νοσοκομείο/], university: ['Πανεπιστήμιο', 'University', 22.4390, 38.8745, /^(Πανεπιστήμιο|ΤΕΙ|Τ\.Ε\.Ι\.)/],
  station: ['Σιδ. Σταθμός', 'Railway Station', 22.4347, 38.8962, /Σταθμός/], roditsa: ['Ροδίτσα', 'Roditsa', 22.4635, 38.8884, /^Ροδίτσα/],
} });
for (const p of Object.values(PLACES)) p.at = [G.toX(p[2]), G.toZ(p[3])];

// The avenues that have boards, and where one gets on them
const AVENUES = here({ athens: [
  [/Συγγρού$/, 'piraeus glyfada centre'], [/^(Λεωφόρος )?Κηφισίας$/, 'kifisia lamia centre'], [/Μεσογείων$/, 'lavrio airport centre'], [/^Πειραιώς/, 'piraeus centre'], [/^(28ης Οκτωβρίου|Πατησίων)/, 'patisia centre'],
  [/Βασιλίσσης Σοφίας$/, 'kifisia lavrio centre'], [/^Λεωφόρος Αθηνών$/, 'corinth centre'], [/Κηφισού$/, 'lamia piraeus'], [/Βουλιαγμένης$/, 'glyfada centre'], [/Αλεξάνδρας$/, 'kifisia lavrio patisia centre'], [/^Αχαρνών$/, 'lamia centre'],
  [/^Λιοσίων$/, 'lamia centre'], [/^Ιερά Οδός$/, 'aigaleo corinth centre'], [/^Λένορμαν$/, 'peristeri centre'], [/Βασιλέως Κωνσταντίνου$/, 'kifisia piraeus glyfada'], [/Αμαλίας$/, 'piraeus glyfada centre'], [/Γαλατσίου$/, 'galatsi patisia'],
  [/^Αθήνα - Θεσσαλονίκη/, 'lamia piraeus'], [/Ηρακλείου$/, 'ionia centre'], [/Καλλιρρόης$/, 'piraeus kallithea'], [/Θησέως$/, 'kallithea centre'],
], lamia: [
  [/^Αθηνών$/, 'athens university centre'], [/^Αθηνών - Λαμίας$|^ΕΟ1$/, 'athens thessaloniki centre'], [/^Στυλίδος$/, 'stylida volos centre'], [/^Λαρίσης$/, 'domokos larisa centre'], [/Παράκαμψη Λαμίας$/, 'larisa karpenisi athens hospital'],
  [/^Καλυβίων$/, 'karpenisi centre'], [/^Λαμία - Γοργοπόταμος$/, 'amfissa centre'], [/^Φραντζή$/, 'amfissa karpenisi centre'], [/^Παπασιοπούλου$/, 'hospital centre'], [/^(Κύπρου|Θερμοπυλών)$/, 'athens karpenisi centre'], [/^(Καποδιστρίου|Παπαποστόλου)$/, 'stylida thessaloniki centre'],
  [/^Γεωργίου (Γεννηματά|Πλατή)$/, 'athens amfissa centre'],
], thessaloniki: [
  [/^Εγνατία$/, 'station kalamaria centre'], [/Τσιμισκή$/, 'fair kalamaria airport'], [/^Νίκης$/, 'harbour station'], [/^Μεγάλου Αλεξάνδρου$/, 'kalamaria airport centre'], [/^Βασιλίσσης Όλγας$/, 'kalamaria centre'], [/^Βασιλέως Γεωργίου$/, 'centre kalamaria'],
  [/^Αγίου Δημητρίου$/, 'anopoli station centre'], [/^Μοναστηρίου$/, 'athens evosmos station'], [/^26ης Οκτωβρίου$/, 'athens harbour centre'], [/^Λαγκαδά$|^Μίκη Θεοδωράκη$/, 'stavroupoli kavala centre'], [/Περιφερειακή/, 'kavala airport chalkidiki athens'], [/Καραμανλή$/, 'airport thermi centre'],
  [/^Παπαναστασίου$|Παπαναστασίου$/, 'airport thermi centre'], [/^Γρηγορίου Λαμπράκη$/, 'toumba fair'], [/^(Παπάφη|Κατσιμίδη)$/, 'toumba centre'], [/Νέα Μουδανιά$/, 'airport chalkidiki centre'], [/^Εθνικής Αντιστάσεως$/, 'airport kalamaria centre'], [/^(Θεμιστοκλή Σοφούλη|Πόντου)$/, 'kalamaria centre'],
  [/^Επταπυργίου$/, 'anopoli sykies centre'], [/^Γ' Σεπτεμβρίου$/, 'fair toumba'], [/^Παλαιού Σταθμού$/, 'athens centre'], [/^Βούλγαρη$/, 'airport kalamaria toumba'], [/^Ανδρέα Παπανδρέου$/, 'stavroupoli sykies centre'], [/^Γιαννιτσών$/, 'athens centre'],
], patras: [
  [/^Κορίνθου$/, 'pyrgos centre station'], [/^Κανακάρη/, 'athens rio castle'], [/^Όθωνος-Αμαλίας$/, 'north south pyrgos'], [/^Ακτή Δυμαίων$/, 'south pyrgos centre'], [/^Γούναρη$/, 'castle pyrgos centre'], [/^Ηρώων Πολυτεχνείου$/, 'rio ferry centre'],
  [/^Παναγιώτη Κανελλόπουλου$/, 'rio university athens centre'], [/^Πανεπιστημίου$/, 'university hospital athens centre'], [/^Αθηνών$/, 'athens rio centre'], [/^Ελευθερίου Βενιζέλου$/, 'pyrgos athens south centre'], [/^Περιμετρική/, 'athens pyrgos ioannina centre'],
  [/^Κορίνθου - Πατρών$/, 'athens centre'], [/^Μικρής Περιμετρικής$/, 'athens pyrgos castle'], [/^Πατρών Κλάους$/, 'claus stadium centre'], [/^Ακρωτηρίου$/, 'pyrgos centre'], [/^Γεωργίου Παπανδρέου$/, 'eglykada centre'], [/^Ιπποκράτους$/, 'hospital university athens'],
  [/^Εγνατίας$|^Σώμερσετ$|^Ποσειδώνος$/, 'ferry bridge centre'], [/^Ι[όο]ν[ίι]α Οδός$/, 'ioannina bridge rio'], [/^Εγλυκάδος$/, 'eglykada centre'],
], heraklion: [
  [/Οδικός Άξονας Κρήτης$/, 'rethymno agios knossos'], [/^Κνωσσού( Λ\.)?$/, 'knossos hospital centre'], [/^62 Μαρτύρων$/, 'rethymno gazi centre'], [/Βενιζέλου Σοφ\. Λ\.$/, 'harbour gazi centre'], [/^Νεάρχου$/, 'harbour airport centre'], [/^Ικάρου$/, 'airport alikarnassos centre'],
  [/^Εθνικής Αντιστάσεως$/, 'harbour agios centre'], [/^Μίνωος$/, 'harbour rethymno centre'], [/^Δημοκρατίας$/, 'knossos centre'], [/^Αλεξάνδρου Παπαναστασίου$/, 'knossos moires centre'], [/^Νικολάου Πλαστήρα$/, 'knossos chania centre'], [/^Αεροδρομίου$/, 'airport agios centre'], [/^Θερίσσου$/, 'moires centre'],
  [/^Κνωσσού - Πεζών$/, 'archanes knossos centre'], [/^Στέλιου Καζαντζίδη$/, 'harbour airport agios'],
], larissa: [
  [/^Ηρώων Πολυτεχνείου$/, 'volos trikala farsala thessaloniki centre'], [/^Βόλου$/, 'volos athens centre'], [/^Φαρσάλων$/, 'farsala athens centre'], [/^Καρδίτσης$/, 'karditsa hospital centre'], [/^Ιωαννίνων$/, 'trikala centre'], [/^Αθανασίου Λαγού$/, 'trikala elassona centre'],
  [/^Κίμωνος Σανδράκη$/, 'elassona trikala'], [/Ελασσόνας$/, 'elassona centre'], [/^Γρηγορίου Λαμπράκη$/, 'elassona centre'], [/Παπανδρέου/, 'elassona thessaloniki'], [/^Αεροδρομίου$/, 'thessaloniki centre'], [/^Σάκη Καράγιωργα$/, 'thessaloniki centre'], [/^Γεωργιάδου$/, 'thessaloniki trikala'],
  [/^Αγιάς$/, 'agia centre'], [/^Διακλάδωση Λάρισας$/, 'thessaloniki athens volos'], [/Καραμανλή$/, 'athens thessaloniki centre'], [/^Περιφερειακή Οδός Λάρισας$/, 'trikala karditsa athens hospital'], [/^Κύπρου$/, 'volos trikala'], [/^(Αλέξανδρου Παπαναστασίου|Αλεξάνδρου Παναγούλη)$/, 'station farsala'], [/^Ιλάρχου Σαρίμβεη$/, 'neapoli karditsa centre'],
], volos: [
  [/^Λαρίσης$/, 'larissa centre harbour'], [/^Αθηνών$/, 'athens centre harbour'], [/^Δημητριάδος$/, 'hospital agria pelion'], [/^Ιάσονος$/, 'station harbour larissa'], [/^Γρηγορίου Λαμπράκη$/, 'station larissa centre'], [/Περιφερειακή/, 'larissa agria pelion athens'],
  [/^Πολυμέρη$/, 'agria centre hospital'], [/^Βόλου - Νεοχωρίου$/, 'agria centre'], [/Ιωλκού/, 'pelion centre'], [/^Αναλήψεως$/, 'agria centre station'], [/^(Βενιζέλου|Μαιάνδρου|2ας Νοεμβρίου)$/, 'ionia stadium centre'], [/^Σταδίου$/, 'stadium centre'], [/^Παγασών$/, 'ionia harbour'],
], ioannina: [
  [/Δωδώνης$/, 'centre athens university'], [/^Γεωργίου Αβέρωφ$/, 'castle lake centre'], [/Σταύρου Νιάρχου$/, 'university hospital centre'], [/^Αρχιεπισκόπου Μακαρίου$/, 'castle anatoli centre'], [/^Γράμμου$/, 'airport konitsa centre'], [/^8ης Μεραρχίας$/, 'konitsa airport centre'],
  [/^Κωνσταντινουπόλεως$/, 'metsovo perama centre'], [/^Βορείου Ηπείρου$/, 'airport igoumenitsa centre'], [/^Κενάν Μεσσαρέ$/, 'athens hospital centre'], [/^Κουντουριώτου$/, 'lake castle konitsa'], [/^Αντίρριο - Ιωάννινα$/, 'athens arta centre'], [/^Ακτή Μιαούλη$/, 'castle anatoli'],
  [/^(Εθνικής Αντίστασης|3ης Σεπτεμβρίου)$/, 'anatoli centre'], [/^21ης Φεβρουαρίου$/, 'castle centre athens'], [/^Δομπόλη$/, 'university hospital centre'],
], chalcis: [
  [/^Ελευθερίου Βενιζέλου$/, 'centre artaki eretria'], [/^Αρεθούσης$/, 'eretria lampsakos centre'], [/^Παράκαμψη Χαλκίδας$/, 'athens eretria artaki'], [/Χαϊνά/, 'artaki centre'], [/^Ορέστη Μακρή$/, 'artaki eretria athens'], [/^Στύρων$/, 'artaki athens centre'],
  [/^Κωνσταντίνου Καραμανλή$/, 'thiva athens centre'], [/^Δροσιάς - Χαλκίδας$/, 'drosia centre'], [/^Υψηλή Γέφυρα Ευρίπου$/, 'athens centre'], [/^Βαθέος - Χαλκίδας$/, 'athens station centre'], [/^Αγγελή Γοβιού$/, 'station athens'], [/^Λιάσκα$/, 'harbour station'], [/^Κώτσου$/, 'station athens centre'],
  [/^Εθνάρχου Μακαρίου$/, 'kanithos station'], [/^Σχηματάρι - Χαλκίδα$/, 'athens vathy centre'], [/^Ληλαντίων$/, 'centre artaki'], [/^28ης Οκτωβρίου$/, 'eretria centre'],
], serres: [
  [/^Μεραρχίας$/, 'station thessaloniki centre'], [/^Ελευθερίου Βενιζέλου$/, 'thessaloniki drama centre'], [/^Εθνικής Αντίστασης$/, 'centre valley drama'], [/Μεγάλου Αλεξάνδρου$/, 'drama hospital centre'], [/^Εξοχών$/, 'valley lailias centre'],
  [/^Αγίας Σοφίας$/, 'valley drama kavala'], [/Περιφερειακή/, 'thessaloniki drama kavala sofia'], [/^Θεσσαλονίκης - Σερρών$/, 'thessaloniki sofia centre'], [/^Δημητρίου Μαρούλη$/, 'drama hospital centre'], [/^Σερρών - Νιγρίτας$/, 'nigrita centre'],
  [/^Αγίου Παντελεήμονος$/, 'acropolis lailias centre'], [/^(Θουκυδίδου|Κιλκίς|Φλωρίνης)$/, 'university kavala centre'], [/^Πολυτεχνείου$/, 'thessaloniki station centre'], [/^Διονυσίου Σολωμού$/, 'drama centre'],
], trikala: [
  [/^Καλαμπάκας$/, 'meteora ioannina centre'], [/^Καρδίτσης$/, 'karditsa athens centre'], [/^Λαρίσης$|^Λάρισας - Τρικάλων$/, 'larisa centre'], [/^Πύλης$/, 'pyli arta centre'], [/^Βασίλη Τσιτσάνη$/, 'larisa karditsa centre'], [/^Στρατηγού Σαράφη$/, 'meteora fortress centre'],
  [/^Παράκαμψη Τρικάλων$/, 'meteora ioannina larisa'], [/^Περιφερειακή Οδός Τρικάλων$/, 'meteora karditsa larisa'], [/^Ηπείρου$/, 'meteora pyrgetos centre'], [/^Συγγρού$/, 'station pyli karditsa'], [/^Γεωργίου Κονδύλη$/, 'fortress larisa centre'], [/^Μετεώρων$/, 'pyrgetos meteora centre'],
  [/^Τρικάλων - Καρδίτσας$/, 'karditsa athens centre'], [/^Σκοπέλου$/, 'station centre'], [/^Ασκληπιού$/, 'station pyli centre'],
], alexandroupoli: [
  [/^Δημοκρατίας$/, 'komotini airport centre'], [/^Βασ\. Αλεξάνδρου$/, 'harbour chili centre'], [/^14ης Μαΐου$/, 'palagia beach centre'], [/^Απολλωνιάδος$/, 'chili beach centre'], [/Περιφερειακή/, 'komotini kipoi avantas'], [/^Κομοτηνής - Αλεξανδρούπολης$/, 'komotini hospital centre'],
  [/^Αλεξανδρούπολης - Κήπων$/, 'kipoi airport centre'], [/^Καραολή και Δημητρίου$/, 'harbour airport centre'], [/^Άβαντος$/, 'avantas orestiada centre'], [/^Μάκρης$/, 'makri hospital centre'], [/^Εθνικής Αντιστάσεως$/, 'palagia centre'], [/Ιωακείμ Καβύρη$/, 'palagia beach centre'], [/Νιάρχου$/, 'hospital komotini centre'],
], xanthi: [
  [/^28ης Οκτωβρίου$/, 'kavala centre'], [/^40 Εκκλησιών$/, 'chrysa centre'], [/^Μιχαήλ Καραολή$/, 'station komotini'], [/^Δημοκρίτου$/, 'komotini centre'], [/^Σαρδέων$/, 'kavala drama centre'], [/^Στρατού$/, 'komotini campus centre'],
  [/^Βασιλίσσης Σοφίας$/, 'campus drama centre'], [/Τσαλδάρη$/, 'campus centre'], [/^Βασιλέως Κωνσταντίνου$/, 'oldtown centre'], [/^Δράμας - Ξάνθης$/, 'drama oldtown centre'], [/^Ξάνθης - Ιάσμου$/, 'campus centre'], [/^Παράκαμψη Ξάνθης$/, 'kavala komotini centre'],
  [/^Θεοδώρου Δούκα$/, 'station centre'], [/^Λευκίππου$/, 'station komotini'], [/^Καβάλας - Ξάνθης$/, 'kavala centre'], [/Ξάνθης - Κομοτηνής/, 'komotini centre'], [/^Γεωργίου Κονδύλη$/, 'station abdera centre'], [/^Περικλέους$/, 'chrysa kavala centre'],
], kalamata: [
  [/^Αρτέμιδος$/, 'castle ktel sparta harbour beach'], [/^Αθηνών$/, 'messini airport tripoli centre'], [/^Ηρώων Πολυτεχνείου$/, 'messini airport tripoli centre beach'], [/^Φαρών$/, 'harbour beach centre castle'], [/^Ναυαρίνου$/, 'harbour mani centre'],
  [/^Λακωνικής$/, 'mani centre'], [/^Σπάρτης$/, 'sparta ktel centre'], [/^Περιμετρική/, 'sparta tripoli messini mani'], [/^Βασιλέως Γεωργίου$/, 'mani centre'], [/^Λυκούργου$|^Κρήτης$/, 'harbour messini mani'], [/^Μακεδονίας$|^Πλάτωνος$/, 'messini centre'],
  [/^Νέδοντος$/, 'castle ktel centre'], [/^Ψαρών$/, 'harbour centre'], [/^Παπαφλέσσα$/, 'mani sparta centre'], [/^Ακρίτα$/, 'beach centre'],
], katerini: [
  [/Περιφερειακή/, 'thessaloniki athens paralia elassona'], [/^7ης Μεραρχίας$/, 'elassona centre'], [/^Αγίου Αντωνίου$/, 'elassona centre'], [/^28ης Οκτωβρίου$/, 'station paralia centre'], [/^Λεωνίδα Ιασωνίδη$/, 'paralia station centre'], [/^25ης Μαρτίου$/, 'athens dion centre'],
  [/^Κατερίνης - Λιμένα Λιτοχώρου$/, 'litochoro athens centre'], [/^Κατερίνης - Δίου$/, 'dion centre'], [/^Θεσσαλονίκης$|^Κατερίνης - Θεσσαλονίκης$/, 'thessaloniki korinos centre'], [/^Νικολάου Πλαστήρα$/, 'ganochora thessaloniki centre'], [/^Μουσών$/, 'thessaloniki paralia centre'],
  [/^Τάκη Τερζοπούλου$/, 'dion athens centre'], [/^Αθήνα - Θεσσαλονίκη/, 'thessaloniki athens'],
], agrinio: [
  [/^Αντιρρίου - Ιωαννίνων$/, 'antirrio ioannina centre'], [/^Αγρινίου - Καρπενησίου$/, 'karpenisi antirrio centre'], [/^(Καρπενησίου|Γεωργίου Παπανδρέου|Θεστιαίων)$/, 'karpenisi thermo centre'], [/^Αγρινίου - Θέρμου$/, 'thermo centre'], [/^Πανεπιστημίου$/, 'antirrio karpenisi centre'],
  [/^Αγίου Κωνσταντίνου$/, 'amfilochia constantine centre'], [/^Ηρώων Πολυτεχνείου$/, 'ioannina antirrio constantine'], [/^Ι\. Παπαϊωάννου$/, 'kalyvia stadium centre'], [/^Αγγελοκάστρου$|Καλύβια$/, 'kalyvia angelokastro centre'], [/^Εθνικής Αντιστάσεως$/, 'karpenisi thermo centre'],
  [/^Δ\. Μακρή$/, 'antirrio karpenisi centre'], [/^(Χαριλάου Τρικούπη|Αγίου Γεωργίου)$/, 'messolonghi antirrio centre'], [/^(Ελευθερίου Βενιζέλου|Βενιζέλου Ελευθερίου)$/, 'constantine centre'], [/^(Προυσιωτίσσης|Κόκκαλη)$/, 'karpenisi centre'], [/^(Εθνικού Σταδίου|Εθνικής Ανεξαρτησίας)$/, 'stadium ioannina centre'],
], rhodes: [
  [/^(Δημοκρατίας|Μεγ(άλου|\.) Κωνσταντίνου|Στεφάνου Καζούλη|Ρόδου - Λίνδου)$/, 'lindos faliraki centre'], [/^(7ης Μαρτίου|Γεωργίου Παπανικολάου|Κω)$/, 'aquarium harbour lindos'], [/^Εθν(\.|ικής) Αντίστασης$/, 'lindos airport centre'], [/^(Ακτή Μιαούλη|Καλύμνου)$/, 'airport ialysos aquarium'],
  [/^(Ακτή Κανάρη|Ρόδος - Ιαλυσός)$/, 'airport ialysos aquarium centre'], [/^Μιχαήλ Πετρίδη$/, 'airport centre'], [/^Ακτή (Σαχτούρη|Προμηθέως)$/, 'faliraki kallithea centre'], [/^(Αυστραλίας|Ρόδος - Καλλιθέα|Κλαυδίου Πέππερ)$/, 'kallithea faliraki harbour centre'],
], chania: [
  [/Ελευθερίου Βενιζέλου$/, 'halepa akrotiri airport centre'], [/^Κυδωνίας$/, 'kissamos omalos centre'], [/Σκαλίδη$/, 'kissamos neachora centre'], [/Γιάνναρη$/, 'oldtown halepa kissamos'], [/^Κισσάμου$/, 'kissamos omalos centre'], [/Τζανακάκη$/, 'souda rethymno centre'],
  [/^Αποκορώνου$/, 'souda rethymno centre'], [/Παπανδρέου$/, 'courts souda centre'], [/^Μάρκου Μπότσαρη$/, 'souda kissamos'], [/^Νικηφόρου Φωκά$/, 'oldtown halepa centre'], [/^Πειραιώς$/, 'oldtown harbour'], [/^(Ακτή )?Κανάρη$/, 'neachora oldtown'], [/^Λεωφόρος Σούδας$/, 'souda rethymno centre'],
], kavala: [
  [/^Ερυθρού Σταυρού$/, 'centre harbour thessaloniki'], [/Ελευθερίου Βενιζέλου$/, 'harbour xanthi centre'], [/^Κουντουριώτου$/, 'harbour panagia xanthi'], [/^Παλαιού Υδραγωγείου$/, 'xanthi airport centre'], [/^Νυρεμβέργης$/, 'xanthi perigiali centre'], [/^Καβάλας - Ξάνθης$/, 'xanthi airport centre'],
  [/^7ης Μεραρχίας$/, 'drama thessaloniki centre'], [/^Χρυσοστόμου Σμύρνης$/, 'thessaloniki kalamitsa centre'], [/^Τενέδου$/, 'kalamitsa peramos centre'], [/^Καβάλας - Νέας Περάμου$/, 'peramos kalamitsa centre'], [/^Περιμετρικός$/, 'xanthi drama centre'], [/^Αβέρωφ$/, 'centre harbour'], [/^Ομόνοιας$/, 'centre harbour xanthi'],
  [/^Σοφοκλή Βενιζέλου$/, 'university kalamitsa centre'], [/^25ης Μαρτίου$/, 'university centre'],
], komotini: [
  [/^Ορφέως$/, 'xanthi alexandroupoli bulgaria'], [/^Δημοκρίτου$/, 'xanthi bulgaria centre'], [/^Βασιλέως Γεωργίου$/, 'alexandroupoli hospital centre'], [/^Υψηλάντου$/, 'xanthi kavala centre'], [/^Εθνάρχου Μακαρίου$/, 'xanthi kavala centre'], [/^Κωνσταντίνου Σισμάνογλου$/, 'alexandroupoli hospital centre'],
  [/^Ηρώων$/, 'bulgaria centre'], [/^Εγνατίας$/, 'bulgaria campus centre'], [/^Μακεδονίας$/, 'xanthi centre'], [/^Παναγή Τσαλδάρη$/, 'station centre'], [/^Νικολάου Πλαστήρα$/, 'sostis centre'], [/^Ξάνθης$/, 'sostis campus centre'], [/^Τσάτσου$/, 'campus bulgaria'], [/Παράκαμψη Κομοτηνής$/, 'xanthi bulgaria campus'],
  [/^Εθνικής Αντιστάσεως$/, 'fanari station centre'], [/^Γ\. Παπανδρέου$/, 'campus xanthi centre'], [/^Μεραρχίας Σερρών$/, 'alexandroupoli hospital'],
] });

const along = (pts, d) => {
  for (let k = 1; ; k++) {
    const dx = pts[k][0] - pts[k - 1][0], dz = pts[k][1] - pts[k - 1][1], l = Math.hypot(dx, dz) || 1;
    if (d <= l || k === pts.length - 1) return [pts[k - 1][0] + (dx * Math.min(d, l)) / l, pts[k - 1][1] + (dz * Math.min(d, l)) / l, dx / l, dz / l];
    d -= l;
  }
};

/** Where signs are wanted: { x, z, dx, dz, s, w }. x, z is on the kerb at the right hand of the driver whom it is for, dx, dz his way, s the signs on the post from the top,
    w how much it matters (3 keeps the trees away). nose: x, z is a place in the road, and the sign belongs on the tip of the island further on.
    Also the crossings without lights that the map knows, for their stripes. */
export function signs({ els, nodes, edges, P, nearestEdge, log }) {
  const want = [], zebras = [];
  /** A post d metres from the start of a street, for who drives along it (dir 1) or the other way (-1); left: on the wrong side of the road. */
  const post = (e, d, dir, s, w, left = false) => {
    const [x, z, u, v] = along(e.pts, d), side = (left ? -1 : 1) * dir * e.hw;
    want.push({ x: x - v * side, z: z + u * side, dx: u * dir, dz: v * dir, s, w, left });
  };
  const arms = (n) => n.e.filter((e) => e.cls < 6), arrives = (e, id) => e.b === id || !e.one, leaves = (e, id) => e.a === id || !e.one;
  /** The way from a node into a street. */
  const into = (e, id) => { const p = e.a === id ? e.pts : e.pts.slice().reverse(), [x, z] = along(p, Math.min(10, e.len)), l = Math.hypot(x - p[0][0], z - p[0][1]) || 1; return [(x - p[0][0]) / l, (z - p[0][1]) / l]; };
  const count = {};
  const say = (k) => (count[k] = (count[k] || 0) + 1);

  // stop and give way, as mapped: they belong to the next junction down the street
  const told = new Map();
  for (const el of els.values()) {
    const kind = el.type === 'node' && { stop: STOP, give_way: YIELD }[el.tags?.highway];
    if (!kind) continue;
    const [x, z] = P(el), hit = nearestEdge(x, z, 3, (e) => e.cls < 6);
    if (!hit) continue;
    let { e } = hit, s = Math.hypot(hit.x - e.pts[hit.k - 1][0], hit.z - e.pts[hit.k - 1][1]);
    for (let k = 1; k < hit.k; k++) s += Math.hypot(e.pts[k][0] - e.pts[k - 1][0], e.pts[k][1] - e.pts[k - 1][1]);
    const way = el.tags.direction, dir = e.one || way === 'forward' ? 1 : way === 'backward' ? -1 : s > e.len / 2 ? 1 : -1;
    let id = dir > 0 ? e.b : e.a, far = dir > 0 ? e.len - s : s;
    for (let k = 0; k < 3 && nodes[id].deg === 2; k++) {
      const o = nodes[id].e.find((q) => q !== e && q.cls < 6);
      if (!o || !leaves(o, id)) break;
      (e = o), (id = o.a === id ? o.b : o.a), (far += o.len);
    }
    if (nodes[id].deg > 2 && far < 40 && !nodes[id].sig) told.set(e.i + (e.b === id ? '>' : '<'), kind);
  }

  nodes.forEach((n, id) => {
    if (n.deg < 3) return;
    const A = arms(n), top = Math.min(...A.map((e) => e.cls)), clear = (e) => Math.max(...A.map((o) => (o === e ? 0 : o.hw))) + 1.6;
    // a side street meets a bigger one that goes on: two arms of it here
    const through = A.filter((e) => e.cls === top).length > 1;
    for (const e of A) {
      if (e.a === e.b) continue;
      const end = e.b === id, off = clear(e) + 0.7, d = end ? e.len - off : off, dir = end ? 1 : -1;
      if (e.len < off + 3 || e.priv) continue;
      if (arrives(e, id) && !n.sig) {
        const kind = told.get(e.i + (end ? '>' : '<')) || (through && e.cls >= 3 && e.cls <= 5 && top <= e.cls - (e.cls > 4 ? 2 : 1) && top <= 3 ? (G.rnd(e.i, 91) < 0.8 ? STOP : YIELD) : 0);
        if (kind) post(e, d, dir, [[kind]], 3), say(kind === STOP ? 'stop' : 'yield');
      }
      if (!e.one || A.length < 3) continue;
      // one-way streets: no entry at the far end, seen by who comes from the other streets there; an arrow where they begin
      if (end && A.some((o) => o !== e && arrives(o, id)) && (e.cls < 4 || G.rnd(e.i, 90) < 0.75)) post(e, e.len - off + 0.4, -1, [[NO_ENTRY]], 3), say('no entry');
      if (!end && e.cls >= 3 && e.cls <= 5) {
        const [u, v] = into(e, id), goes = A.some((o) => o.one && o.b === id && o.name === e.name && (([a, b]) => a * u + b * v < -0.8)(into(o, id)));
        if (!goes || G.rnd(e.i, 92) < 0.25) post(e, off + 0.8, 1, [[ONE_WAY]], 2), say('one way');
      }
    }
    // the two sides of an avenue part or meet here: keep right of the island
    for (const e of A) {
      if (!e.one || e.b !== id || e.cls > 3 || !e.name) continue;
      const [u, v] = into(e, id);
      const twin = A.find((o) => o !== e && o.one && o.a === id && o.name === e.name && (([a, b]) => a * u + b * v > 0.75)(into(o, id)));
      if (!twin) continue;
      const [a, b] = into(twin, id), l = Math.hypot(u + a, v + b);
      want.push({ x: n.x, z: n.z, dx: (u + a) / l, dz: (v + b) / l, s: [[KEEP_RIGHT]], w: 3, nose: 30 }), say('keep right');
    }
    for (const link of A) {
      const other = link.a === id ? link.b : link.a, N = nodes[other];
      if (link.len > 30 || link.len < 7 || other < id || N.deg < 3) continue;
      const find = (m, o) => arms(nodes[m]).find((e) => e !== link && e.one && e.cls <= 2 && e.name && e.name !== link.name && e.a === m && (!o || (e.name === o.name && (([a, b], [u, v]) => a * u + b * v < -0.7)(into(e, m), into(o, id)))));
      const e = find(id), o = e && find(other, e);
      if (!o) continue;
      for (const [m, w] of [[id, e], [other, o]]) { const [u, v] = into(w, m); want.push({ x: (n.x + N.x) / 2, z: (n.z + N.z) / 2, dx: u, dz: v, s: [[KEEP_RIGHT]], w: 3, nose: 24 }), say('keep right'); }
    }
  });

  // crossings without lights
  for (const el of els.values()) {
    if (el.type !== 'node' || el.tags?.highway !== 'crossing' || !/^(marked|zebra|uncontrolled)$/.test(el.tags.crossing || '')) continue;
    const [x, z] = P(el), hit = nearestEdge(x, z, 2.5, (e) => e.cls < 5 && !e.priv);
    if (!hit || nodes[hit.e.a].sig && Math.hypot(nodes[hit.e.a].x - x, nodes[hit.e.a].z - z) < 24 || nodes[hit.e.b].sig && Math.hypot(nodes[hit.e.b].x - x, nodes[hit.e.b].z - z) < 24) continue;
    if (zebras.some((q) => Math.hypot(q.x - x, q.z - z) < 9)) continue;
    const { e } = hit;
    let s = Math.hypot(hit.x - e.pts[hit.k - 1][0], hit.z - e.pts[hit.k - 1][1]);
    for (let k = 1; k < hit.k; k++) s += Math.hypot(e.pts[k][0] - e.pts[k - 1][0], e.pts[k][1] - e.pts[k - 1][1]);
    // not in the middle of the junction it is next to
    const near = (i) => (nodes[i].deg > 2 ? Math.max(...arms(nodes[i]).map((o) => (o === e ? 0 : o.hw))) + 2 : 2);
    if (e.len < near(e.a) + near(e.b) + 1) continue;
    s = Math.max(near(e.a), Math.min(e.len - near(e.b), s));
    const [px, pz, dx, dz] = along(e.pts, s);
    zebras.push({ x: px, z: pz, dx, dz, hw: e.hw });
    post(e, Math.max(0.5, s - 2), 1, [[CROSSING]], 3), say('crossing');
    if (!e.one) post(e, Math.min(e.len - 0.5, s + 2), -1, [[CROSSING]], 3), say('crossing');
  }

  // speed limits: single signs in the map, and where a street with its own limit begins
  const limit = (e) => parseInt(e.tags.maxspeed) || 0;
  for (const el of els.values()) {
    if (el.type !== 'node' || el.tags?.traffic_sign !== 'maxspeed') continue;
    const v = parseInt(el.tags.maxspeed), [x, z] = P(el), hit = v && nearestEdge(x, z, 9, (e) => e.cls < 5);
    if (!hit) continue;
    const { e } = hit, [u, w] = [e.pts[hit.k][0] - e.pts[hit.k - 1][0], e.pts[hit.k][1] - e.pts[hit.k - 1][1]], right = (x - hit.x) * -w + (z - hit.z) * u;
    const s = e.pts.slice(1, hit.k).reduce((t, p, k) => t + Math.hypot(p[0] - e.pts[k][0], p[1] - e.pts[k][1]), Math.hypot(hit.x - e.pts[hit.k - 1][0], hit.z - e.pts[hit.k - 1][1]));
    post(e, s, e.one || (el.tags.direction ? el.tags.direction === 'forward' : right >= 0) ? 1 : -1, [[SPEED, v]], 2), say('speed');
  }
  for (const e of edges) {
    const v = limit(e);
    if (!v || e.cls > 4 || e.len < 45 || e.priv) continue;
    for (const dir of e.one ? [1] : [1, -1]) {
      const id = dir > 0 ? e.a : e.b, before = arms(nodes[id]).filter((o) => o !== e && arrives(o, id)), same = before.find((o) => o.name === e.name && limit(o) === v);
      if (same ? G.rnd(e.i, 93, dir) > (v === 50 ? 0.06 : 0.12) : v === 50 && G.rnd(e.i, 94, dir) > 0.4) continue;
      const d = Math.min(e.len * 0.45, 26);
      post(e, dir > 0 ? d : e.len - d, dir, [[SPEED, v]], 2), say('speed');
    }
  }

  // no stopping on the avenues, no parking in the shopping streets: again and again along the kerb
  for (const e of edges) {
    if (e.cls < 1 || e.cls > 4 || e.priv || e.len < 26 || e.walk < 1.25) continue;
    const t = e.tags, rule = (side) => t[`parking:${side}:restriction`] || t['parking:both:restriction'] || t[`parking:lane:${side}`] || t['parking:lane:both'] || '';
    for (const dir of [1, -1]) {
      const side = dir > 0 ? 'right' : 'left', r = rule(side), wide = e.hw * 2;
      // cars are left here: on the right in narrow one-way streets, on both sides of quiet wide ones
      const cars = dir > 0 ? e.park || (e.cls === 4 && wide >= 6.2) || (e.cls === 3 && !e.lanes && wide >= 7.6) : e.cls === 4 && wide >= 8.2;
      const kind = /no_stopping/.test(r) ? NO_STOPPING : /no_parking/.test(r) ? NO_PARKING : r || cars ? 0 : e.cls <= 2 ? (G.rnd(e.name || e.i, 95) < 0.6 ? NO_STOPPING : NO_PARKING) : G.rnd(e.name || e.i, 96, dir) < (e.cls === 3 ? 0.8 : 0.3) ? NO_PARKING : 0;
      if (!kind) continue;
      const step = e.cls <= 2 ? 105 : 80;
      for (let d = Math.min(e.len / 2, 16 + 14 * G.rnd(e.i, 97, dir)); d < e.len - 10; d += step) post(e, d, e.one ? 1 : dir, [[kind]], 1, e.one && dir < 0), say(kind === NO_STOPPING ? 'no stopping' : 'no parking');
    }
  }

  // the big blue ones
  const boards = [], avenue = (e) => AVENUES.find(([re]) => re.test(names(e)));
  const names = (e) => e.tags.name || '';
  /** What lies ahead on this avenue for somebody at x, z who heads u, v. Never a place that is not that way. */
  const ahead = (list, x, z, u, v, least) => list.split(' ').filter((k) => { const [a, b] = PLACES[k].at, d = Math.hypot(a - x, b - z); return d > 1300 && ((a - x) * u + (b - z) * v) / d > least; });
  for (const e of edges) {
    const a = avenue(e), tag = e.tags.destination;
    if ((!a && !tag) || e.cls > 2 || e.len < 24 || e.priv) continue;
    for (const dir of e.one ? [1] : [1, -1]) {
      const d = dir > 0 ? Math.max(e.len / 2, e.len - 55) : Math.min(e.len / 2, 55), [x, z, du, dv] = along(e.pts, d), u = du * dir, v = dv * dir, id = dir > 0 ? e.b : e.a;
      const said = tag && dir > 0 ? tag.split(';').map((w) => Object.keys(PLACES).find((k) => PLACES[k][4].test(w.trim()))).filter(Boolean) : [];
      const on = [...new Set(said.length ? said : a ? ahead(a[1], x, z, u, v, 0.45) : [])].slice(0, 2), lines = on.map((k) => ['u', ...PLACES[k].slice(0, 2)]);
      // the next avenue to the right
      const n = nodes[id], turn = n.sig && arms(n).find((o) => o !== e && o.cls <= 2 && leaves(o, id) && avenue(o) && avenue(o) !== a && (([p, q]) => -v * p + u * q > 0.75)(into(o, id)));
      if (turn) { const [p, q] = into(turn, id), k = ahead(avenue(turn)[1], n.x, n.z, p, q, 0.5).find((k) => !on.includes(k)); k && lines.push(['r', ...PLACES[k].slice(0, 2)]); }
      if (!lines.length) continue;
      boards.push({ e, d, dir, x, z, u, v, lines, name: names(e), good: (said.length ? 2 : 0) + (turn && lines.length > 1 ? 2 : 0) + (n.sig ? 1 : 0) + G.rnd(e.i, 98) });
    }
  }
  const set = [];
  for (const b of boards.sort((p, q) => q.good - p.good)) {
    if (set.some((o) => Math.hypot(o.x - b.x, o.z - b.z) < (o.u * b.u + o.v * b.v > 0.5 ? 420 : 25))) continue;
    set.push(b);
    post(b.e, b.d, b.dir, [[BOARD, b.lines]], 3), say('direction');
  }
  log('traffic signs wanted', want.length, JSON.stringify(count), 'zebras without lights', zebras.length);
  return { want, zebras };
}
