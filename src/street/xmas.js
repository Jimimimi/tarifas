// Christmas in the streets, from 24 December to 6 January: the tree of the main square, lights across the streets that have
// them, figures on the lamps of the wide ones, small trees on squares and bulbs on balconies. Everything stands where
// walls, lamps and trees leave room for it, so everybody sees the same.
import * as THREE from 'three';
import { here } from '../../tools/cities.mjs';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { christmas } from '../game/season.js';
import { casts } from '../world/rings.js';
import { LIGHT } from '../level.js';
import { FIR, ornaments } from './fir.js';
import { Things } from './kit.js';

const TREE = here({ athens: [46, -6], thessaloniki: [18, -27], patras: [44, 38], heraklion: [310, 118], larissa: [4, -5], volos: [59, -361], ioannina: [122, -30], chalcis: [-10, -128], serres: [38, 0], trikala: [22, -84], alexandroupoli: [-195, 466], xanthi: [-62, -6], kalamata: [9, -34], katerini: [-12, 32], agrinio: [24, -6], rhodes: [-88, -130], chania: [-34, 3], kavala: [52, -64], komotini: [30, 28], lamia: [-4, 12] }); // on the axis of the fountain, in the ring of garlands; on the axis of Aristotelous; above the upper fountain of Georgiou; on Eleftherias Square; below the clock; between the fountain and Emmanouil Pappas; in the square by the lighthouse; under the clock of Xanthi; on the promenade of Mandraki; before the market; in the middle of Parkou
const LOW = 7.7, FREE = 5.6; // nothing hangs lower than this where trolleys have their wires, at 6.6 m, and elsewhere: buses are 3.3 m
// [name, x, z, how far around there it is this street, figure, metres from one to the next]
const STREETS = here({
  athens: [
    ['Σταδίου', -300, -480, 700, 'star', 38], ['Πανεπιστημίου', -230, -560, 800, 'ship', 42], ['Μητροπόλεως', -330, 20, 420, 'bell', 34], ['Βουκουρεστίου', 230, -300, 420, 'star', 30],
    ['Καραγεώργη Σερβίας', -150, -80, 300, 'flake', 34], ['Σκουφά', 420, -560, 500, 'flake', 34], ['Τσακάλωφ', 560, -430, 400, 'star', 32], ['Πατριάρχου Ιωακείμ', 900, -330, 600, 'bell', 34], ['Κανάρη', 370, -330, 300, 'star', 34], ['Σόλωνος', 300, -560, 400, 'star', 40],
    ['Ακαδημίας', 0, -650, 900, 'flake', 46], ['Αιόλου', -600, -300, 900, 'star', 30], ['Αθηνάς', -760, -450, 700, 'star', 40], ['Πατησίων', -420, -1700, 2200, 'ship', 60], ['28ης Οκτωβρίου', -420, -1700, 2200, 'ship', 60],
    ['Φωκίωνος Νέγρη', 98, -2814, 500, 'star', 36], ['Κυψέλης', 250, -2500, 900, 'bell', 50], ['Αγίου Μελετίου', -900, -2500, 1300, 'flake', 60], ['Υμηττού', 1500, 900, 1300, 'star', 50], ['Ευφρονίου', 1500, 0, 700, 'bell', 50], ['Πανόρμου', 2400, -1700, 900, 'star', 50], ['Βεΐκου', -300, 1500, 900, 'bell', 50],
  ],
  lamia: [
    ['Καποδιστρίου', 120, -30, 700, 'star', 38], ['Όθωνος', 200, -150, 700, 'bell', 36], ['Διάκου', -160, 60, 450, 'star', 32], ['Βενιζέλου', -10, 200, 400, 'flake', 34], ['Υψηλάντου', -240, -550, 800, 'star', 38], ['Σκληβανιώτου', -260, -230, 300, 'bell', 32],
    ['Ιωάννου Μακροπούλου', -300, -400, 900, 'flake', 40], ['Λεωνίδου', 270, 160, 600, 'star', 40], ['Θερμοπυλών', 600, 260, 1100, 'ship', 50], ['Χατζοπούλου', 0, 40, 400, 'bell', 32], ['Καραγιαννοπούλου', -100, 0, 200, 'star', 30], ['Αινιάνων', -350, -150, 450, 'flake', 34],
    ['Αμφικτυόνων', 0, 850, 900, 'bell', 50], ['Κωνσταντινουπόλεως', 100, 390, 1000, 'star', 50], ['Παπαποστόλου', 1000, -90, 600, 'star', 50],
  ],
  thessaloniki: [
    ['Ιωάννη Τσιμισκή', 360, 95, 1300, 'star', 36], ['Μητροπόλεως', 300, 0, 900, 'bell', 34], ['Αγίας Σοφίας', 420, -350, 900, 'flake', 34], ['Ελευθερίου Βενιζέλου', 60, -400, 700, 'star', 36], ['Εγνατία', 300, -400, 1900, 'ship', 46],
    ['Προξένου Κορομηλά', 330, 170, 800, 'flake', 34], ['Αγίου Δημητρίου', 300, -850, 1700, 'bell', 50], ['Παύλου Μελά', 700, 400, 400, 'star', 32], ['Αλεξάνδρου Σβώλου', 880, 60, 500, 'flake', 34], ['Αλέξανδρου Σβώλου', 880, 60, 500, 'flake', 34],
    ['Καρόλου Ντηλ', 340, -120, 400, 'bell', 32], ['Βασιλέως Ηρακλείου', 200, -150, 600, 'star', 32], ['Ερμού', 200, -260, 700, 'flake', 34], ['Μητροπολίτου Ιωσήφ', 480, 80, 400, 'star', 32], ['Εθνικής Αμύνης', 1060, 200, 700, 'ship', 44], ['Βασιλίσσης Όλγας', 1250, 3200, 1900, 'star', 60],
    ['Γρηγορίου Λαμπράκη', 2250, 740, 1300, 'bell', 60], ['Δελφών', 2000, 2900, 1500, 'flake', 60], ['Μοναστηρίου', -900, -1200, 900, 'star', 60], ['Μάρκου Μπότσαρη', 1500, 2300, 900, 'bell', 50],
  ],
  patras: [
    ['Κορίνθου', 60, 10, 900, 'star', 36], ['Αγίου Ανδρέου', -120, -180, 700, 'ship', 40], ['Ερμού', 40, -100, 400, 'flake', 32], ['Κολοκοτρώνη', 150, -230, 500, 'bell', 34], ['Κανακάρη', 200, -40, 700, 'star', 40], ['Πατρέως', -100, 50, 500, 'flake', 34],
    ['Φιλοποίμενος', -150, 200, 500, 'star', 36], ['Γούναρη', -50, 300, 900, 'ship', 44], ['Ζαΐμη', 300, -250, 600, 'bell', 38], ['Αράτου', 260, -330, 500, 'flake', 38], ['Βότση', -160, 110, 400, 'star', 34], ['Δημητρίου Βότση', -160, 110, 400, 'star', 34],
    ['Τριών Ναυάρχων', -250, 480, 500, 'star', 36], ['Υψηλών Αλωνίων', 0, 590, 400, 'bell', 36], ['Καραϊσκάκη', 100, 170, 700, 'flake', 44], ['Ηρώων Πολυτεχνείου', 300, -1500, 1500, 'star', 60], ['Καλαβρύτων', 700, -700, 900, 'bell', 50],
  ],
  heraklion: [
    ['Καλοκαιρινού', -500, 130, 600, 'star', 36], ['Έβανς', 120, 430, 400, 'bell', 36], ['Αγίου Μηνά', -230, 210, 400, 'flake', 34], ['Αβέρωφ', 230, 250, 300, 'star', 34], ['Γιαμαλάκη Στυλ. κ Νικ.', -320, -80, 400, 'flake', 36],
    ['Κνωσσού Λ.', 280, 950, 700, 'star', 50], ['Δημοκρατίας', 480, 700, 900, 'ship', 48], ['Ικάρου', 1500, 0, 1800, 'star', 60], ['62 Μαρτύρων', -1300, 300, 1200, 'bell', 56], ['Πλατεία Κορνάρου', 40, 305, 200, 'star', 30],
  ],
  larissa: [
    ['Κύπρου', 60, -60, 700, 'star', 34], ['Αλέξανδρου Παπαναστασίου', -66, 250, 700, 'bell', 36], ['Αλεξάνδρου Παναγούλη', 264, 250, 900, 'flake', 36], ['Κενταύρων', -300, 0, 500, 'star', 40], ['Μανωλάκη', -200, -200, 400, 'flake', 34],
    ['31ης Αυγούστου', 420, -250, 500, 'star', 40], ['23ης Οκτωβρίου', 480, 80, 500, 'bell', 40], ['28ης Οκτωβρίου', 376, 250, 700, 'star', 42], ['Ανθίμου Γαζή', -240, 200, 600, 'flake', 40], ['Υψηλάντου', 500, 200, 600, 'bell', 44], ['Ηπείρου', -300, 470, 600, 'star', 46],
    ['Ηρώων Πολυτεχνείου', 200, 700, 1700, 'ship', 60], ['Βόλου', 1500, 560, 900, 'star', 60], ['Φαρσάλων', 500, 1200, 1100, 'bell', 60], ['Γρηγορίου Λαμπράκη', -450, -700, 700, 'flake', 50], ['Ιωαννίνων', -1700, 620, 900, 'star', 60], ['Αγιάς', 900, -400, 700, 'bell', 50],
  ],
  volos: [
    ['Δημητριάδος', 80, -10, 1100, 'star', 38], ['Ιάσονος', 0, 40, 700, 'bell', 36], ['Κωνσταντίνου Καρτάλη', 60, -150, 900, 'flake', 38], ['Γ. Καρτάλη', 0, -400, 900, 'flake', 38], ['Ελευθερίου Βενιζέλου (Ιωλκού)', 0, -300, 1000, 'star', 42], ['Γαλλίας', 500, 0, 1100, 'bell', 46],
    ['Κουμουνδούρου', 300, -50, 500, 'star', 34], ['Αντωνοπούλου', 250, -500, 500, 'flake', 34], ['Κοραή', 0, -500, 600, 'bell', 38], ['Γαμβέττα', 400, 0, 600, 'star', 38], ['Αναλήψεως', 500, -600, 900, 'star', 50], ['Πολυμέρη', 900, 500, 900, 'ship', 50], ['Μαιάνδρου', -1100, -1600, 700, 'star', 50],
  ],
  ioannina: [
    ['Γεωργίου Αβέρωφ', 230, -330, 500, 'star', 34], ['Αβέρωφ Γεωργίου', 330, -500, 400, 'star', 34], ['28ης Οκτωβρίου', -90, -220, 500, 'flake', 36], ['Ανεξαρτησίας', 220, -400, 500, 'bell', 32], ['Δωδώνης', -160, 500, 700, 'star', 46], ['Ελευθερίου Βενιζέλου', 20, -300, 400, 'star', 36],
    ['Ναπολέοντος Ζέρβα', -200, 200, 500, 'bell', 36], ['Πυρσινέλλα', -180, 130, 300, 'flake', 34], ['Κουντουριώτου', 200, -650, 400, 'ship', 40], ['Χαριλάου Τρικούπη', -330, -100, 500, 'flake', 40], ['Αρχιεπισκόπου Μακαρίου', 480, 300, 900, 'star', 54], ['21ης Φεβρουαρίου', 160, 600, 600, 'bell', 46],
    ['Κωνσταντίνου Καραμανλή', 370, -720, 300, 'star', 36], ['Διονυσίου Φιλοσόφου', 540, -330, 300, 'ship', 40], ['8ης Μεραρχίας', -1100, -1400, 900, 'star', 60], ['Γράμμου', -1700, -2100, 1200, 'bell', 60],
  ],
  chalcis: [
    ['Ελευθερίου Βενιζέλου', 250, 180, 700, 'star', 38], ['Αβάντων', 330, -350, 700, 'bell', 32], ['Φαρμακίδου', 30, -180, 300, 'flake', 32], ['Αγγελή Γοβιού', -110, 30, 300, 'star', 32], ['Ανδρέα Μιαούλη', 280, -520, 400, 'ship', 40], ['Κώτσου', -60, 150, 400, 'ship', 34],
    ['Νεοφύτου Λουκά', 450, -200, 600, 'star', 46], ['Χαϊνά Γεωργίου', 1300, -640, 900, 'bell', 50], ['Παπαναστασίου', 150, 160, 200, 'flake', 30], ['Κριεζώτου', 60, -100, 400, 'flake', 34], ['Εθνάρχου Μακαρίου', -150, -900, 900, 'ship', 50], ['Αρεθούσης', 1300, 600, 900, 'star', 60],
  ],
  serres: [
    ['Εθνικής Αντίστασης', 200, -90, 700, 'star', 38], ['Βασιλέως Βασιλείου Βουλγαροκτόνου', -160, 60, 400, 'star', 34], ['Ερμού', -200, 150, 300, 'bell', 32], ['Διονυσίου Σολωμού', 30, 100, 250, 'bell', 32], ['Λεωνίδα Παπαπαύλου', 60, -100, 600, 'flake', 36],
    ['Μεραρχίας', -480, 740, 700, 'ship', 46], ['Κύπρου', -70, -220, 400, 'flake', 34], ['Μεγάλου Αλεξάνδρου', 420, 60, 700, 'star', 46], ['Γεωργίου Παπανδρέου', 60, 270, 400, 'flake', 36], ['Ελευθερίου Βενιζέλου', -700, 350, 700, 'bell', 50], ['Νικολάου Πλαστήρα', -210, 10, 300, 'star', 34], ['Αγίας Σοφίας', 670, -330, 500, 'flake', 46],
  ],
  trikala: [
    ['28ης Οκτωβρίου', 180, -80, 700, 'star', 34], ['Βασίλη Τσιτσάνη', 100, 0, 600, 'bell', 38], ['Όθωνος', 90, 100, 500, 'flake', 34], ['Αμαλίας', -150, -10, 400, 'star', 36], ['Γαριβάλδη', 0, 250, 500, 'bell', 34],
    ['Στρατηγού Σαράφη', -350, -105, 500, 'star', 40], ['Γεωργίου Κονδύλη', 80, -230, 700, 'flake', 40], ['Καραϊσκάκη', 90, -140, 500, 'star', 30], ['21ης Αυγούστου', 80, -80, 400, 'flake', 34], ['Αβέρωφ', 360, 230, 600, 'bell', 44],
    ['Απόλλωνος', 10, 120, 400, 'flake', 28], ['Βύρωνος', -90, 70, 400, 'star', 30], ['Συγγρού', 120, 530, 600, 'ship', 46], ['Καποδιστρίου', 0, 400, 700, 'star', 44], ['Δεληγιώργη', -390, 240, 600, 'bell', 44],
  ],
  alexandroupoli: [
    ['Δημοκρατίας', -20, 165, 700, 'star', 38], ['Βασ. Αλεξάνδρου', -90, 356, 600, 'ship', 44], ['14ης Μαΐου', -120, -120, 600, 'bell', 40], ['Ελευθ. Βενιζέλου', -90, 110, 500, 'flake', 36], ['Κύπρου', 60, 310, 300, 'star', 34],
    ['Εμπορίου', 300, 60, 400, 'bell', 34], ['Παλαιολόγου', -140, 65, 500, 'flake', 38], ['Αίνου', 0, -75, 400, 'star', 36], ['Μητροπολίτου Ιωακείμ Καβύρη', -190, 85, 500, 'bell', 40], ['Εθνικής Αντιστάσεως', -250, -250, 500, 'star', 46], ['40 Εκκλησιών', 130, -18, 300, 'flake', 36],
  ],
  xanthi: [
    ['28ης Οκτωβρίου', -120, 600, 1000, 'star', 38], ['Βασιλέως Κωνσταντίνου', -30, -120, 250, 'bell', 30], ['Μιχαήλ Καραολή', 130, 240, 350, 'ship', 36], ['Βασιλίσσης Σοφίας', 40, -340, 330, 'flake', 38], ['Ελευθερίου Βενιζέλου', -200, 0, 350, 'star', 34], ['Π. Τσαλδάρη', 250, -120, 400, 'flake', 36],
    ['Ορφέως', -20, -440, 250, 'star', 28], ['40 Εκκλησιών', -350, 330, 480, 'bell', 44], ['Τσιμισκή', 130, 120, 400, 'flake', 36], ['Δημοκρίτου', 430, 650, 400, 'star', 40], ['Μιαούλη', 480, 100, 450, 'bell', 40], ['Στρατού', 780, 250, 600, 'star', 50],
    ['Λευκίππου', 350, 790, 250, 'flake', 40], ['Θεοδώρου Δούκα', 340, 1100, 350, 'bell', 50], ['Περικλέους', -500, 595, 350, 'star', 44], ['Καπνεργατών', 215, 720, 200, 'star', 36], ['Πυγμαλίωνος Χρηστίδη', -120, -440, 250, 'flake', 28], ['Σαρδέων', -780, 600, 500, 'star', 60],
  ],
  kalamata: [
    ['Αριστομένους', 20, 60, 900, 'star', 34], ['Σιδηροδρομικού Σταθμού', -70, 40, 300, 'flake', 34], ['Αναγνωσταρά', 130, -190, 500, 'flake', 40], ['Αριστοδήμου', 200, -100, 700, 'bell', 40], ['Φαρών', 290, 300, 1500, 'star', 50], ['Βασιλέως Γεωργίου', 170, 160, 500, 'bell', 40],
    ['23ης Μαρτίου', 130, -490, 400, 'star', 32], ['Υπαπαντής', 300, -550, 300, 'flake', 34], ['Μητροπολίτου Μελετίου', 500, -570, 400, 'bell', 36], ['Ναυαρίνου', 900, 1510, 1900, 'ship', 50], ['Ψαρών', -130, 1000, 800, 'star', 50], ['Αρτέμιδος', -430, 200, 1200, 'flake', 60], ['Σπάρτης', 380, -850, 700, 'bell', 50],
  ],
  katerini: [
    ['25ης Μαρτίου', 70, 130, 700, 'star', 36], ['Ειρήνης', 270, 128, 600, 'bell', 36], ['Εθνικής Αντιστάσεως', 10, -190, 600, 'star', 40], ['16ης Οκτωβρίου', -120, -54, 400, 'flake', 32], ['7ης Μεραρχίας', -800, -60, 700, 'flake', 44],
    ['Παναγή Τσαλδάρη', 85, -10, 300, 'star', 30], ['28ης Οκτωβρίου', 600, 240, 700, 'ship', 46], ['19ης Μαΐου', 100, -400, 800, 'bell', 50], ['Μεγάλου Αλεξάνδρου', -550, -30, 300, 'star', 32], ['Σβορώνου', -400, -500, 500, 'flake', 50],
  ],
  agrinio: [
    ['Χαριλάου Τρικούπη', 20, 200, 700, 'star', 36], ['Παπαστράτου', -20, -240, 420, 'bell', 32], ['Γ. Μπαϊμπά', 90, 19, 200, 'star', 32], ['Ιωάννη Στάικου', 80, -34, 320, 'flake', 34], ['Σούλου', 70, 84, 200, 'bell', 34], ['Βότση', -90, 71, 200, 'star', 34], ['Αναστασιάδη', -83, 119, 220, 'flake', 34],
    ['Παναγοπούλου', 150, 116, 420, 'star', 40], ['Δεληγιώργη', -80, 260, 300, 'bell', 40], ['Δαγκλή', -84, 230, 240, 'bell', 40], ['Σουλίου', -58, -304, 350, 'flake', 40], ['Σκαλτσοδήμου', 200, -230, 300, 'star', 40], ['Πλατεία Ειρήνης', 58, -116, 120, 'ship', 40], ['Δ. Μακρή', 10, 261, 500, 'star', 50],
    ['Ηρώων Πολυτεχνείου', -314, -539, 700, 'star', 60], ['Ελευθερίου Βενιζέλου', -29, -637, 400, 'flake', 50], ['Αγίου Κωνσταντίνου', -700, -1100, 700, 'bell', 60], ['Ι. Παπαϊωάννου', -300, 260, 400, 'star', 50],
  ],
  rhodes: [
    ['Γρηγορίου Λαμπράκη', -290, 10, 400, 'star', 32], ['Αμερικής', -300, -135, 500, 'bell', 36], ['25ης Μαρτίου', -265, -120, 400, 'flake', 34], ['Σοφοκλή Βενιζέλου', -420, -50, 400, 'star', 34], ['Εθνάρχου Μακαρίου', -330, 130, 500, 'ship', 40], ['Τάρπον Σπρίνγκς', -220, 107, 300, 'flake', 32],
    ['Αβέρωφ', -130, 116, 300, 'star', 34], ['Αλεξάνδρου Διάκου', -586, -9, 600, 'bell', 44], ['Ηρώων Πολυτεχνείου', -408, -280, 400, 'star', 40], ['Καναδά', 657, 1291, 1000, 'star', 50], ['Αυστραλίας', 990, 1120, 1200, 'ship', 60], ['Στεφάνου Καζούλη', -66, 1459, 900, 'star', 50], ['Βενετοκλέων', 334, 1241, 700, 'flake', 50], ['Κ. Α\' Παλαιολόγου', -423, 1373, 800, 'bell', 50],
  ],
  chania: [
    ['Χατζημιχάλη Γιάνναρη', -150, 5, 500, 'star', 34], ['Κυδωνίας', -388, 177, 700, 'bell', 44], ['Αποκορώνου', 127, 378, 700, 'star', 44], ['Εμμανουήλ Τζανακάκη', 200, 170, 500, 'flake', 34],
    ['Ανδρέα Παπανδρέου', 379, 145, 700, 'ship', 44], ['Νικολάου Σκουλά', -103, 569, 700, 'flake', 46], ['Μάρκου Μπότσαρη', -487, 423, 700, 'bell', 50], ['Ελευθερίου Βενιζέλου', 900, -120, 1300, 'star', 52], ['Ηρώων Πολυτεχνείου', 700, 50, 700, 'flake', 48],
    ['Κισσάμου', -1068, 503, 700, 'star', 56], ['Σελίνου', -1181, 146, 700, 'bell', 56], ['Δασκαλογιάννη', 80, -190, 500, 'bell', 34], ['Μάχης Κρήτης', 40, -260, 500, 'star', 36],
  ],
  kavala: [
    ['Ελευθερίου Βενιζέλου', -100, -40, 1100, 'star', 36], ['Ομόνοιας', -190, -300, 900, 'bell', 36], ['Αβέρωφ', -186, -69, 500, 'flake', 34], ['Κύπρου', -296, -150, 400, 'star', 32], ['Δαγκλή', -433, -118, 500, 'bell', 32],
    ['Φιλίππου', -631, -126, 500, 'flake', 36], ['Κουντουριώτου', 114, 61, 600, 'ship', 44], ['Πουλίδου', 200, 300, 600, 'star', 40], ['Ίωνος Δραγούμη', -15, -90, 300, 'star', 32], ['Φιλελλήνων', -76, -14, 300, 'flake', 32],
    ['7ης Μεραρχίας', -1384, -295, 1100, 'bell', 60], ['Χρυσοστόμου Σμύρνης', -1390, 182, 1200, 'ship', 60], ['Μιαούλη', 643, -305, 500, 'star', 50], ['Τενέδου', -1900, 1093, 1500, 'flake', 70],
  ],
  komotini: [
    ['Ορφέως', -100, -30, 500, 'star', 36], ['Βασιλέως Γεωργίου', 170, 90, 300, 'bell', 36], ['Δημοκρίτου', -450, -100, 700, 'ship', 44], ['Φιλικής Εταιρίας', -110, -200, 400, 'flake', 34], ['Στίλπωνος Κυριακίδη', -350, 270, 400, 'star', 36], ['Μακεδονίας', -450, 50, 300, 'bell', 36],
    ['Υψηλάντου', -750, 180, 500, 'star', 46], ['Γεωργίου Κονδύλη', -700, -130, 500, 'flake', 40], ['Παναγή Τσαλδάρη', -560, 500, 600, 'bell', 46], ['Ηρώων', 350, -350, 700, 'star', 46], ['Εγνατίας', 0, -520, 700, 'flake', 46],
  ],
});
const ERMOU = here({ athens: [[-84, -20], [-625, -112]], thessaloniki: [[64, -92], [206, -297]], patras: [[8, -276], [152, -132]], heraklion: [[42, -62], [116, -392]], larissa: [[70, 59], [258, 62]], volos: [[297, 53], [-457, -416]], ioannina: [[-32, 59], [-150, -28]], chalcis: [[90, -80], [480, -420]], serres: [[-24, 56], [-123, 322]], trikala: [[-26, 66], [-50, 150]], alexandroupoli: [[-165, 236], [-108, 358]], xanthi: [[-16, -140], [-2, -50]], kalamata: [[24, -106], [66, -280]], katerini: [[-45, 36], [-360, -21]], agrinio: [[-8, -60], [-20, -300]], rhodes: [[165, 575], [-165, 530]], chania: [[-243, -215], [-273, -20]], kavala: [[-75, -182], [-167, -195]], komotini: [[-142, -92], [-268, -137]], lamia: [[-28, -28], [-135, -184]] }); // for walkers, so it is not among the roads; in Thessaloniki Aristotelous above the square, in Patras Agiou Nikolaou, in Ioannina Michail Angelou, in Serres Karamanli from the square to the Government House, in Trikala Asklipiou, in Alexandroupoli Kanari, on Rhodes Sokratous, in Chania Chalidon, in Kavala Megalou Alexandrou, in Komotini Venizelou, in Lamia Riga Feraiou
const WIDE = here({ // on their lamps
  athens: { 'Βασιλίσσης Αμαλίας': 'star', 'Βασιλίσσης Σοφίας': 'flake', 'Πανεπιστημίου': 'star', 'Σταδίου': 'bell', 'Βασιλέως Γεωργίου Αʹ': 'star', 'Όθωνος': 'star', 'Συγγρού': 'star' },
  lamia: { 'Αθηνών': 'star', 'Κύπρου': 'flake', 'Στυλίδος': 'star', 'Γεωργίου Γεννηματά': 'bell' },
  thessaloniki: { 'Νίκης': 'star', 'Ιωάννη Τσιμισκή': 'bell', 'Εγνατία': 'star', 'Μεγάλου Αλεξάνδρου': 'flake', 'Στρατού': 'star', 'Τρίτης Σεπτεμβρίου': 'star' },
  patras: { 'Όθωνος-Αμαλίας': 'star', 'Γούναρη': 'bell', 'Ηρώων Πολυτεχνείου': 'star', 'Ακτή Δυμαίων': 'flake', 'Ελευθερίου Βενιζέλου': 'star' },
  heraklion: { 'Νεάρχου': 'star', 'Βενιζέλου Σοφ. Λ.': 'flake', 'Δημοκρατίας': 'star', 'Νικολάου Πλαστήρα': 'star', '62 Μαρτύρων': 'bell' },
  larissa: { 'Γεωργιάδου': 'bell', 'Διακλάδωση Λάρισας': 'star', 'Αθανασίου Λαγού': 'flake', 'Κωνσταντίνου Καραμανλή': 'star' },
  volos: { 'Αργοναυτών': 'star', 'Δημητριάδος': 'bell', 'Ιάσονος': 'star', 'Πολυμέρη': 'ship' },
  ioannina: { 'Πλατεία Ανδρέα Παπανδρέου': 'star', 'Πλατεία Πύρρου': 'star', 'Δωδώνης': 'flake', 'Διονυσίου Φιλοσόφου': 'star', 'Λεωφόρος Σταύρου Νιάρχου': 'star' },
  chalcis: { 'Ελευθερίου Βενιζέλου': 'star', 'Βουδούρη': 'ship', 'Χαϊνά Γεωργίου': 'star', 'Αρεθούσης': 'flake' },
  serres: { 'Μεραρχίας': 'star', 'Μεγάλου Αλεξάνδρου': 'flake', 'Εξοχών': 'star' },
  trikala: { 'Βασίλη Τσιτσάνη': 'star', 'Στρατηγού Σαράφη': 'star', 'Καρδίτσης': 'bell', 'Πύλης': 'flake', 'Καλαμπάκας': 'star' },
  alexandroupoli: { 'Δημοκρατίας': 'star', 'Βασ. Αλεξάνδρου': 'flake', 'Απολλωνιάδος': 'star' },
  xanthi: { '28ης Οκτωβρίου': 'bell', '40 Εκκλησιών': 'star', 'Στρατού': 'flake', 'Σαρδέων': 'star' },
  kalamata: { 'Αριστομένους': 'star', 'Ναυαρίνου': 'flake', 'Φαρών': 'bell', 'Αρτέμιδος': 'star' },
  katerini: { 'Εθνικής Αντιστάσεως': 'star', '25ης Μαρτίου': 'star', 'Ειρήνης': 'bell', '7ης Μεραρχίας': 'flake', 'Θεσσαλονίκης': 'star' },
  agrinio: { 'Εθνικής Αντιστάσεως': 'star', 'Ηρώων Πολυτεχνείου': 'flake', 'Βενιζέλου Ελευθερίου': 'star' },
  rhodes: { '7ης Μαρτίου': 'star', 'Αλεξάνδρου Παπάγου': 'bell', 'Δημοκρατίας': 'star', 'Γαλλίας': 'star', 'Ακτή Σαχτούρη': 'flake' },
  chania: { 'Χατζημιχάλη Γιάνναρη': 'star', 'Κυδωνίας': 'bell', 'Αποκορώνου': 'star', 'Ανδρέα Παπανδρέου': 'flake' },
  kavala: { 'Ερυθρού Σταυρού': 'star', 'Κουντουριώτου': 'ship' },
  komotini: { 'Ορφέως': 'star', 'Δημοκρίτου': 'flake', 'Υψηλάντου': 'star', 'Εθνάρχου Μακαρίου': 'bell', 'Βασιλέως Γεωργίου': 'star' },
});
const SQUARES = here({
  athens: [[568, -335], [-1191, -208], [-795, -139], [720, 1109], [1885, -799], [-338, -466], [-398, -1950], [-136, -2950], [280, -2806], [-610, -984], [-676, -548]],
  lamia: [[-20, -225], [-135, -225], [-195, 10], [-205, -245], [92, 360], [-611, 551], [2594, 1241], [-302, 636], [-1044, 975]],
  thessaloniki: [[480, -90], [663, 176], [200, -330], [230, -560], [-336, -355], [-41, -914], [806, -1086], [1347, -670], [2448, 3250], [1499, 3731], [838, 250]],
  patras: [[-33, -34], [-2, 561], [-60, -285], [216, -328], [-330, 390], [-354, 109], [424, 371], [206, 303], [147, 863], [642, -142], [1013, -1219]],
  heraklion: [[10, -25], [150, -100], [185, 148], [35, 300], [-180, 125], [-180, -310], [570, 320], [2280, -180]],
  larissa: [[180, 145], [600, 95], [-478, 60], [1217, -334], [490, 820], [474, -410], [1187, 1561], [-1715, 1703], [-90, 310]],
  volos: [[66, -372], [-535, -380], [-275, -433], [215, -15], [-916, -248], [640, 380], [-938, -1188], [779, -947], [1284, 577], [-395, -265]],
  ioannina: [[-40, 115], [-128, 225], [42, 120], [162, -613], [397, -559], [181, -925], [302, 888], [-353, 130], [-968, -859], [-1713, -2129], [1199, 3725]],
  chalcis: [[50, -260], [165, -215], [-130, 200], [30, -40], [-90, 340], [-120, 400]],
  serres: [[217, 100], [122, 495], [-150, 422], [-306, 554], [340, -400], [-110, 300]],
  trikala: [[34, 60], [-108, -145], [-190, 262], [-73, -395], [-24, 792], [-323, 988], [470, 1103], [-1788, 235], [370, -60]],
  alexandroupoli: [[21, 252], [168, 179], [-283, 370], [-481, -70], [-366, -65], [-125, 205]],
  xanthi: [[-68, -286], [-15, -629], [10, 340], [254, 517], [-100, 95], [401, 185], [30, -540], [-536, 1175], [401, 359], [-131, 146]],
  kalamata: [[205, -565], [440, -640], [-128, 48], [308, -227], [240, -470], [-100, 1040], [204, 1490], [560, 1514], [1279, 1500], [468, 150]],
  katerini: [[74, 172], [-407, -29], [-141, -70], [110, 135], [-594, -653], [490, 215]],
  agrinio: [[4, 150], [46, -122], [-259, -39], [-73, -210], [-7, -209], [212, 477], [32, -1192], [827, 222], [-889, -939], [524, 1759]],
  rhodes: [[175, 580], [345, 650], [60, 200], [-90, -400], [-250, -345], [-340, 230], [55, 625]],
  chania: [[-240, -255], [105, -272], [-282, 77], [-235, -140], [-565, -530], [925, 425], [582, -150], [-1070, -40]],
  kavala: [[-185, -215], [-275, -130], [150, 40], [262, 520], [-280, -430], [-420, -120], [-800, -110], [-1380, -40], [-2170, 1290], [350, -60]],
  komotini: [[95, -80], [215, 85], [-150, -180], [-874, -716], [-110, 410]],
});

export class Xmas {
  constructor(street) {
    const { g } = street, k = LIGHT ? 0.25 : street.k, few = k < 0.5;
    Object.assign(this, { st: street, ...g, k, few, reach: 150 + 170 * k, sites: null, bags: new Map(), tree: null, jobs: [], stood: [], crowns: new WeakMap() });
    this.things = new Things(g.scene, street.things.mesh.material, ornaments(few), Math.round(90 + 330 * k), g.vehicles.blobMat, g.city);
    casts(this.things.mesh, 0); // threads and bulbs: their shadow would be nothing, and cost as much as they do
    this.at = 0;
  }
  put(bag, ...a) {
    const t = this.things.put(...a);
    if (t) bag.push(t);
    return t;
  }

  update(frame, playing) {
    if (frame % 15 === 7) this.things.cull(this.car.x, this.car.z, 1);
    const on = christmas(this.clock.now);
    if (on !== this.on && !this.close(TREE[0], TREE[1], 12)) this.on = on, on ? this.raise() : this.clear();
    if (!this.on) return;
    if (this.tree) this.shine();
    for (let n = playing ? 1 : 12; n--; ) this.hang();
    if (this.version !== this.city.version) this.version = this.city.version, this.follow();
    for (const until = performance.now() + (playing ? 0.3 : 3); this.jobs.length && performance.now() < until; ) if (this.jobs[0].next().done) this.jobs.shift();
  }
  /** Is everything there that is going to be there? */
  built(x, z, r) {
    for (const u of [-r, r]) for (const v of [-r, r]) if (this.city.chunks.get(Math.floor((x + u - X0) / CHUNK) + '_' + Math.floor((z + v - Z0) / CHUNK))?.base !== 'on') return false;
    return true;
  }
  within(c, x, z) { return c.i === Math.floor((x - X0) / CHUNK) && c.j === Math.floor((z - Z0) / CHUNK); }
  close(x, z, r) { return Math.hypot(this.car.x - x, this.car.z - z) < r; }
  /** Down with what hangs. The caps of the children in kalanta.js are among the things too, and stay: they may be at somebody's window. */
  clear() {
    const { tree } = this, sites = this.sites || [];
    for (const bag of [...this.bags.values(), ...sites.map((s) => s.bag || []), ...(tree ? [tree.near, tree.away] : [])]) for (const t of bag) this.things.drop(t);
    if (tree) this.st.things.drop(tree.fir), this.light(tree.glow, false);
    for (const s of sites) this.light(s.glow, false), (s.bag = s.glow = null);
    for (const [d, x, z] of this.stood) for (let S = d.spots, k = 0; k < S.length; k += 3) if (Math.hypot(S[k] - x, S[k + 1] - z) < 0.01) S[k] = 1e6;
    Object.assign(this, { tree: null, version: -1, jobs: [], stood: [] }), this.bags.clear();
  }
  /** Light on the ground and on the walls around: a piece of the list that lamplight.js reads. */
  light(glow, on) {
    const G = this.city.dressing.glows;
    if (!glow) return;
    if (on) G.push(...glow);
    else for (let k = 0; k < G.length; k += 7) if (G[k] === glow[0] && G[k + 2] === glow[2]) { G.splice(k, 7); break; }
    this.version = ++this.city.version;
  }

  // ---------------------------------------------------------------- the tree
  raise() {
    const [x, z] = TREE, y = this.city.H(x, z) + 0.1, T = this.things, far = 1500;
    this.tree = { fir: this.st.things.put('fir', x, y, z, 0, { far: 700, blob: [9.4, 9.4] }), glow: [x, y + 3.2, z, 9, 7, 5, 2.6], near: [T.put('sparks0', x, y, z, 0, { far }), T.put('sparks1', x, y, z, 0, { far })], away: [T.put('glow0', x, y, z, 0, { far }), T.put('glow1', x, y, z, 0, { far })] };
    this.light(this.tree.glow, true);
  }
  /** Its two halves take turns, and from afar the bulbs are fewer and thicker. */
  shine() {
    const near = this.close(TREE[0], TREE[1], this.few ? 90 : 160), t = this.clock.now / 1000;
    if (near !== this.tree.is) this.tree.is = near, this.tree.near.forEach((i) => i && (i.on = near)), this.tree.away.forEach((i) => i && (i.on = !near)), this.things.cull(this.car.x, this.car.z, 1);
    const now = Math.floor(t * 8);
    if (now === this.beat) return;
    this.beat = now;
    [this.tree.near, this.tree.away].forEach((l) => l.forEach((i, k) => i && ((i.lit = 0.72 + 0.4 * Math.sin(t * 1.7 + k * Math.PI)), i.on && this.things.paint(i))));
  }
  /** People walk round it and a cab bumps into it. */
  guard(c) {
    if (this.within(c, ...TREE)) this.block(c, ...TREE, 3.7);
  }
  block(c, x, z, r) { c.d && (this.st.places.spot(c, x, z, r), this.stood.push([c.d, x, z])); }

  // ---------------------------------------------------------------- across the street
  /** Every place where something could hang. Whether there is room is seen when its houses are there. */
  plan() {
    const { nav } = this, S = (this.sites = []), names = new Map(STREETS.map((s) => [s[0], s]));
    const add = (x, z, dx, dz, fig, gap) => { const wire = !!nav.nearest(x, z, 18, (e) => e.wire); if (!S.some((o) => Math.hypot(o.x - x, o.z - z) < gap * 0.7)) S.push({ x, z, dx, dz, fig, wire, n: S.length, bag: null }); };
    for (const e of nav.edges) {
      const s = names.get(nav.names[e.name]?.[0]);
      if (!s || !e.main || e.len < 22 || Math.hypot(e.pts[0][0] - s[1], e.pts[0][1] - s[2]) > s[3]) continue;
      const n = Math.max(1, Math.round((e.len - 14) / s[5]));
      for (let i = 0; i < n; i++) add(...nav.at(e, 7 + ((i + 0.5) / n) * (e.len - 14)), s[4], s[5]);
    }
    const [[ax, az], [bx, bz]] = ERMOU, l = Math.hypot(bx - ax, bz - az);
    for (let d = 6; d < l; d += 27) add(ax + ((bx - ax) * d) / l, az + ((bz - az) * d) / l, (bx - ax) / l, (bz - az) / l, ['star', 'bell', 'star', 'ship'][Math.floor(d / 27) % 4], 27);
  }
  /** Looks at one place: comes into reach, or falls out of it. */
  hang() {
    if (!this.sites) this.plan();
    let s, d;
    // what is far and has nothing up costs next to nothing, so a slow machine is round as soon as a fast one
    for (let n = 24; n--; ) {
      (s = this.sites[(this.at = (this.at + 1) % this.sites.length)]), (d = Math.hypot(this.car.x - s.x, this.car.z - s.z));
      if (d < this.reach ? !s.bag : s.bag && d > this.reach + 120) break;
    }
    if (s.bag && d > this.reach + 120) s.bag.forEach((t) => this.things.drop(t)), this.light(s.glow, false), (s.bag = s.glow = null);
    if (s.bag || d > this.reach) return;
    if (!this.built(s.x, s.z, 40)) return;
    // a little further along there may be room
    const q = [0, 5, -5, 10, -10][(s.tries = (s.tries ?? -1) + 1)], o = { ...s, x: s.x + s.dx * q, z: s.z + s.dz * q }, room = this.room(o);
    if (!room && s.tries < 4) return void this.at--;
    (s.bag = []), (s.tries = -1);
    if (!room) return;
    const { a, b, y, k, sides } = room, len = a + b, off = (a - b) / 2, x = o.x - s.dz * off, z = o.z + s.dx * off, h = Math.atan2(s.dz, s.dx), wide = len > 16, far = this.reach + 40;
    if (!this.put(s.bag, wide ? 'wide' : 'short', x, y, z, h, { s: [1, 1, len / (wide ? 23 : 11)], far })) return;
    this.put(s.bag, s.fig, x, y - len * 0.035 - 1.35 * k, z, h, { s: k, far: far + 60 });
    if (sides) for (const v of [-0.27, 0.27]) this.put(s.bag, 'flake', x - s.dz * len * v, y - len * 0.025 - 0.9, z + s.dx * len * v, h, { s: 0.62, far });
    if (this.k > 0.4) this.light((s.glow = [x, y - 1.5, z, 7, 2.3, 1.6, 0.8]), true);
  }
  /** From which wall to which, and how high: { a, b (metres right and left), y, k (how big the figure may be), sides (room for two more) }, or null. */
  room({ x, z, dx, dz, wire }) {
    let a = 99, b = 99, ta = 0, tb = 0;
    this.st.places.stage.walls(x, z, -dz, dx, 26, (t, top) => { if (t < a) (a = t), (ta = top); });
    this.st.places.stage.walls(x, z, dz, -dx, 26, (t, top) => { if (t < b) (b = t), (tb = top); });
    const len = a + b, k = len > 16 ? 1.45 : len < 9 ? 0.75 : 1, sag = len * 0.035, g = Math.max(this.city.H(x, z), this.city.H(x - dz * a, z + dx * a), this.city.H(x + dz * b, z - dx * b)), low = g + (wire ? LOW : FREE) + 2.4 * k + sag, y = Math.min(ta - 0.7, tb - 0.7, low + 0.8); // as low as it may: from a cab one sees little of the sky
    if (len > 36 || len < 6 || y < low) return null;
    let sides = len > 14;
    // the crowns of trees
    for (const c of this.city.around(x, z, 24)) for (const [tx, tz, top, r] of this.crown(c)) {
      const u = (tx - x) * dx + (tz - z) * dz, v = -(tx - x) * dz + (tz - z) * dx;
      if (Math.abs(u) > r + 0.4 || v > a || v < -b) continue;
      const mid = Math.abs(v - (a - b) / 2);
      if (top > y - sag - (mid < r + 1.4 * k ? 2.4 * k : 1.1)) return null;
      if (top > y - sag - 1.7 && Math.abs(mid - len * 0.27) < r + 0.8) sides = false;
    }
    return { a, b, y, k, sides };
  }
  /** Where the trees of a chunk are, how high and how wide. */
  crown(c) {
    let l = this.crowns.get(c);
    if (l) return l;
    this.crowns.set(c, (l = []));
    for (const m of c.group.children) {
      const t = m.isInstancedMesh && this.city.trees.find((k) => k.far === m.geometry);
      if (!t) continue;
      if (!t.far.boundingBox) t.far.computeBoundingBox();
      const M = m.instanceMatrix.array, { min, max } = t.far.boundingBox;
      for (let k = 0; k < M.length; k += 16) {
        const w = Math.hypot(M[k], M[k + 2]), hi = Math.hypot(M[k + 4], M[k + 5], M[k + 6]);
        l.push([M[k + 12] + c.group.position.x, M[k + 14] + c.group.position.z, M[k + 13] + max.y * hi, Math.max(max.x, -min.x, max.z, -min.z) * w * 0.85]);
      }
    }
    return l;
  }

  // ---------------------------------------------------------------- what comes and goes with the details of a chunk
  follow() {
    const now = new Set();
    for (const c of this.city.chunks.values()) if (c.detail === 'on') {
      now.add(c.d);
      if (this.bags.has(c.d)) continue;
      const bag = [];
      this.bags.set(c.d, bag), this.guard(c), this.jobs.push(this.dress(c, c.d, bag));
    }
    for (const [d, bag] of this.bags) if (!now.has(d)) bag.gone = true, bag.forEach((t) => this.things.drop(t)), this.bags.delete(d);
  }
  *dress(c, d, bag) {
    yield* this.lamps(c, d, bag);
    for (const [x, z] of SQUARES) if (this.within(c, x, z)) yield* this.square(c, bag, x, z);
  }
  /** Figures on the poles of the avenues that are too wide for a rope, behind the lamp so that no bus can reach them. */
  *lamps(c, d, bag) {
    const { nav, city } = this, o = c.group.position;
    for (const m of d.group.children) {
      if (!m.isInstancedMesh || m.geometry !== city.lamp.metal) continue;
      const M = m.instanceMatrix.array;
      for (let k = 0, n = 0; k < M.length; k += 16) {
        yield;
        if (bag.gone) return;
        const x = M[k + 12] + o.x, z = M[k + 14] + o.z, l = Math.hypot(M[k], M[k + 2]), ax = M[k] / l, az = M[k + 2] / l;
        const e = nav.nearest(x, z, 16, (e) => e.main)?.e, fig = e && WIDE[nav.names[e.name]?.[0]];
        if (!fig || (this.few && n++ % 2)) continue;
        const px = x - ax * 0.95, pz = z - az * 0.95, y = M[k + 13] + 5.1;
        if (city.around(px, pz, 8).some((c) => this.crown(c).some(([tx, tz, top, r]) => top > y && Math.hypot(tx - px, tz - pz) < Math.min(r, 2.2)))) continue;
        this.put(bag, fig, px, y, pz, Math.atan2(az, ax) + Math.PI / 2, { s: 0.56, far: 230 });
      }
    }
  }
  /** One tree as tall as somebody, on the open part of a square. */
  *square(c, bag, ax, az) {
    const P = this.st.places;
    for (let r = 2; r < 40; r += 3) for (let a = 0; a < 6.28; a += 3 / r) {
      const x = ax + Math.cos(a) * r, z = az + Math.sin(a) * r;
      yield;
      if (bag.gone) return;
      if (!this.nav.offRoad(x, z) || this.close(x, z, 9) || !P.clear(x, z, 1.5, 2.2) || !P.paved(x, z) || !P.seen(x, z)) continue;
      this.put(bag, 'small', x, P.y(x, z), z, a, { s: 1.15, far: 170, blob: [2.3, 2.3] });
      this.block(c, x, z, 0.9);
      return;
    }
  }
  /** places.js reads the balconies of a chunk anyway and offers some of them. */
  rail(d, x, y, z, h, len) {
    const bag = this.on && this.bags.get(d);
    if (bag && len < 6) this.put(bag, 'rail', x, y, z, h, { s: [1, 1, len], far: 100 });
  }
}
