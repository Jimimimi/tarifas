// What is written over the shops. The map knows the names of some shops; for the rest there are only plain
// words and invented families here, no real firms.

const fract = (x) => x - Math.floor(x);

/** What the wall shader draws in bay k of a ground floor on the street: the same sums as pickLayer in materials.js.
    w shop window, t timber front, b big panes, s shutter, d door, nothing for a flat. */
export function bayOf(b, w, k, photo) {
  const seed = b.seed & 255, cell = ((k * 29 + seed * 17 + ((k * seed + 0.5) % 13) * 7) % 100) / 100, h = ((seed * 37 + 0.5) % 100) / 100, bld = photo && b.style === 0 && w.door ? Math.min(h, 0.7) : h;
  if (b.levels < 2 || (b.style !== 0 && b.style !== 2 && b.style !== 5)) return '';
  if (b.style === 0 && (photo ? k + 1 === w.door : k === Math.floor(h * w.n))) return 'd';
  if (b.style) return bld < 0.5 || cell < 0.4 ? 'b' : 'w';
  if (bld >= 0.76) return '';
  return cell < 0.34 ? 'w' : cell < 0.54 ? 't' : cell < 0.88 ? 's' : 'b';
}

const COLOURS = {
  green: ['#0b7f45', '#ffffff'], blue: ['#1c3f8f', '#ffffff'], sky: ['#2b7ab5', '#ffffff'], red: ['#b3202a', '#ffffff'], wine: ['#5b1524', '#f0dcc0'], orange: ['#cf5f1a', '#ffffff'],
  yellow: ['#f1c21b', '#20242a'], cream: ['#f1ead8', '#5a3a1e'], white: ['#f4f3ee', '#22252a'], rosso: ['#f8f6f0', '#b3202a'], azure: ['#f1f3f5', '#1c3f8f'], leaf: ['#f3f4ea', '#1d6b3a'],
  black: ['#1c1e21', '#f4efe2'], gold: ['#20242a', '#e6c26c'], brown: ['#4a2e1c', '#f0e3cc'], teal: ['#0d5f66', '#ffffff'], mint: ['#cfe3d8', '#14523c'], rose: ['#b44a74', '#ffffff'], grey: ['#5d6266', '#ffffff'],
};
/** How strongly a lit board glows: pale plastic less than white letters on a dark one, or nothing on it could be read. */
export const shine = (col) => (parseInt(COLOURS[col][0].slice(3, 5), 16) > 175 ? 0.42 : 1.05);

// words | second line | colours | fronts it suits | how common | what hangs out over the pavement
const TRADES = [
  ['ΦΑΡΜΑΚΕΙΟ', 'φάρμακα · καλλυντικά', 'green green leaf', 'wb', 5, 'cross'],
  ['ΦΟΥΡΝΟΣ|ΑΡΤΟΠΟΙΕΙΟ|ΑΡΤΟΖΑΧΑΡΟΠΛΑΣΤΕΙΟ', 'ψωμί · κουλούρια · πίτες', 'brown cream yellow orange', 'wt', 6, 'loaf'],
  ['ΚΑΦΕ|CAFE|ΚΑΦΕΚΟΠΤΕΙΟ', 'καφές · σάντουιτς · χυμοί', 'black brown gold teal cream', 'wtb', 7, 'cup'],
  ['ΚΑΦΕΝΕΙΟ|ΟΥΖΕΡΙ|ΤΑΒΕΡΝΑ|ΜΕΖΕΔΟΠΩΛΕΙΟ|ΟΙΝΟΜΑΓΕΙΡΕΙΟ', 'από το 1962', 'cream azure brown wine', 't', 9, ''],
  ['ΣΟΥΒΛΑΚΙΑ|ΨΗΤΟΠΩΛΕΙΟ|ΟΒΕΛΙΣΤΗΡΙΟ', 'γύρος · καλαμάκι · πίτα', 'red yellow rosso orange', 'wt', 6, 'word'],
  ['ΨΙΛΙΚΑ|ΜΙΝΙ ΜΑΡΚΕΤ|ΠΑΝΤΟΠΩΛΕΙΟ', 'τσιγάρα · αναψυκτικά · πάγος', 'yellow blue red green', 'w', 6, 'word'],
  ['ΟΠΩΡΟΠΩΛΕΙΟ|ΦΡΟΥΤΑ – ΛΑΧΑΝΙΚΑ|ΜΑΝΑΒΙΚΟ', '', 'green leaf yellow', 'ws', 4, ''],
  ['ΚΡΕΟΠΩΛΕΙΟ|ΚΡΕΑΤΑ – ΠΟΥΛΕΡΙΚΑ', '', 'red rosso wine', 'w', 3, 'word'],
  ['ΙΧΘΥΟΠΩΛΕΙΟ', 'φρέσκα ψάρια', 'azure sky', 'w', 1, ''],
  ['ΟΠΤΙΚΑ|ΟΠΤΙΚΟΣ ΟΙΚΟΣ', 'γυαλιά · φακοί επαφής', 'azure black sky white', 'wb', 4, 'specs'],
  ['ΚΟΜΜΩΤΗΡΙΟ|ΚΟΜΜΩΣΕΙΣ', '*', 'black rose gold white', 'wtb', 5, 'word'],
  ['ΚΟΥΡΕΙΟ', '', 'white rosso blue', 'wt', 2, 'pole'],
  ['ΚΑΘΑΡΙΣΤΗΡΙΟ|ΣΤΕΓΝΟΚΑΘΑΡΙΣΤΗΡΙΟ', 'σιδέρωμα · χαλιά', 'azure sky teal', 'w', 3, ''],
  ['ΛΑΧΕΙΑ – ΠΡΟΓΝΩΣΤΙΚΑ|ΛΑΧΕΙΑ', 'κάθε Κυριακή κληρώνει', 'orange blue yellow', 'w', 4, 'word'],
  ['ΒΙΒΛΙΟΠΩΛΕΙΟ|ΒΙΒΛΙΟΧΑΡΤΟΠΩΛΕΙΟ', 'σχολικά · φωτοτυπίες', 'wine cream blue leaf', 'wt', 4, ''],
  ['ΥΠΟΔΗΜΑΤΑ|ΕΝΔΥΜΑΤΑ|ΓΥΝΑΙΚΕΙΑ|ΠΑΙΔΙΚΑ|ΕΣΩΡΟΥΧΑ', '', 'white black gold rose grey', 'wb', 8, ''],
  ['ΥΦΑΣΜΑΤΑ|ΛΕΥΚΑ ΕΙΔΗ|ΚΟΥΡΤΙΝΕΣ|ΝΥΦΙΚΑ', '', 'cream azure wine white', 'wb', 3, ''],
  ['ΚΟΣΜΗΜΑΤΑ|ΩΡΟΛΟΓΙΑ|ΧΡΥΣΟΧΟΕΙΟ', '', 'gold wine black', 'wt', 3, ''],
  ['ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ', 'γλυκά · παγωτό', 'rose cream mint brown', 'wtb', 3, 'word'],
  ['ΑΝΘΟΠΩΛΕΙΟ|ΑΝΘΗ', 'μπουκέτα · φυτά', 'leaf green mint', 'wt', 3, 'word'],
  ['ΚΙΝΗΤΑ – ΕΠΙΣΚΕΥΕΣ|ΥΠΟΛΟΓΙΣΤΕΣ', '', 'sky orange black', 'w', 3, 'word'],
  ['ΚΛΕΙΔΙΑ – ΚΛΕΙΔΑΡΙΕΣ|ΚΛΕΙΔΑΡΑΣ', '', 'yellow red blue', 'ws', 3, 'key'],
  ['ΧΡΩΜΑΤΑ – ΣΙΔΗΡΙΚΑ|ΣΙΔΗΡΙΚΑ|ΕΡΓΑΛΕΙΑ', '', 'azure yellow red', 'wst', 4, ''],
  ['ΗΛΕΚΤΡΟΛΟΓΙΚΑ|ΦΩΤΙΣΤΙΚΑ', '', 'yellow azure blue', 'wsb', 4, ''],
  ['ΥΔΡΑΥΛΙΚΑ|ΕΙΔΗ ΥΓΙΕΙΝΗΣ|ΑΛΟΥΜΙΝΙΑ|ΤΖΑΜΙΑ – ΚΑΘΡΕΠΤΕΣ', '', 'azure sky white', 'sb', 5, ''],
  ['ΣΥΝΕΡΓΕΙΟ ΑΥΤΟΚΙΝΗΤΩΝ|ΕΛΑΣΤΙΚΑ|ΑΝΤΑΛΛΑΚΤΙΚΑ|ΜΟΤΟΣΥΚΛΕΤΕΣ|ΦΑΝΟΠΟΙΕΙΟ', '', 'yellow red blue white', 's', 9, ''],
  ['ΤΑΠΕΤΣΑΡΙΕΣ|ΞΥΛΟΥΡΓΕΙΟ|ΤΥΠΟΓΡΑΦΕΙΟ|ΑΠΟΘΗΚΗ|ΧΟΝΔΡΙΚΗ', '', 'cream white grey', 's', 6, ''],
  ['ΕΠΙΠΛΑ|ΣΤΡΩΜΑΤΑ|ΧΑΛΙΑ|ΠΛΑΚΑΚΙΑ', '', 'red white black orange', 'b', 6, ''],
  ['ΦΡΟΝΤΙΣΤΗΡΙΟ|ΞΕΝΕΣ ΓΛΩΣΣΕΣ|ΣΧΟΛΗ ΟΔΗΓΩΝ', '', 'blue yellow orange sky', 'b', 5, ''],
  ['ΑΚΙΝΗΤΑ|ΑΣΦΑΛΕΙΕΣ|ΛΟΓΙΣΤΙΚΟ ΓΡΑΦΕΙΟ|ΤΑΞΙΔΙΑ', '', 'blue teal white', 'wb', 4, ''],
].map(([words, sub, cols, on, often, out]) => ({ words: words.split('|'), sub, cols: cols.split(' '), on, often, out }));

const FAMILIES = ['Περδικούλης', 'Καλαμιδάς', 'Μερκουλάκης', 'Σταμπολίδης', 'Τσιρογιάννης', 'Ξυδάκης', 'Μπαρδάκης', 'Δρακουλίδης', 'Κουκουλάς', 'Αλεβιζάκης', 'Ροδοπούλης', 'Λαμπαδάς', 'Τρυφωνίδης', 'Καρυδάς', 'Φουντουλάκης', 'Ζαχαράκης'];
const LETTERS = 'ΓΚΔΝΠΣΑΜΕΘ', GIRLS = ['Βάσω', 'Κική', 'Μαρία', 'Ελένη', 'Σοφία', 'Τούλα', 'Ντίνα', 'Ρένα'];
export const pick = (a, q) => a[Math.min(a.length - 1, Math.floor(q * a.length))];

/** Somebody to keep shop behind a front of sort `on`; r(k) gives its own random numbers, `not` are the trades next door. */
export function trade(on, r, not) {
  const fit = TRADES.filter((t) => t.on.includes(on) && !not.includes(t));
  let q = r(1) * fit.reduce((s, t) => s + t.often, 0);
  const t = fit.find((t) => (q -= t.often) < 0) || fit[0], who = pick(FAMILIES, r(2)), a = pick(LETTERS, r(3));
  const word = pick(t.words, r(4)), firm = r(5) < 0.3 ? `Αφοί ${who.slice(0, -1)}` : r(5) < 0.45 ? `${a}. ${who} & Υιοί` : `${a}. ${who}`;
  const sub = t.sub === '*' ? pick(GIRLS, r(6)) : r(6) < 0.4 ? t.sub : r(6) < 0.85 ? firm : '';
  return { t, word, sub, col: pick(t.cols, r(7)), out: t.out };
}

/** How a board is made: 0 light box, 1 letters on a dark or coloured band, 2 timber, 3 two colours side by side, 4 painted long ago. */
export const lookOf = (s, r) => (s.col === 'brown' || s.col === 'wine' ? (r(10) < 0.5 ? 2 : 1) : r(10) < 0.42 ? 0 : r(10) < 0.68 ? 1 : r(10) < 0.86 ? 3 : 4);

const SANS = '"Helvetica Neue", Arial, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
function line(g, text, x, y, size, wide, font, weight = 700) {
  g.font = `${weight} ${size}px ${font}`;
  const w = g.measureText(text).width;
  if (w > wide) g.font = `${weight} ${Math.max(size * 0.72, (size * wide) / w)}px ${font}`;
  g.fillText(text, x, y, wide);
}

/** Paints a board W by H (a pixel is as wide as it is high) at the origin. */
export function paintBoard(g, W, H, { word, sub, col, look, q = 0.5 }) {
  let [back, ink] = COLOURS[col];
  const font = look === 2 || look === 4 || q < 0.2 ? SERIF : SANS;
  if (look === 4) back = '#ddd5c2';
  g.fillStyle = back;
  g.fillRect(0, 0, W, H);
  let x0 = 0;
  if (look === 2) {
    g.fillStyle = 'rgba(0,0,0,.28)';
    for (let y = H / 4; y < H - 1; y += H / 4) g.fillRect(0, y, W, 1.5);
    g.strokeStyle = ink;
    g.lineWidth = 1.5;
    g.strokeRect(5, 5, W - 10, H - 10);
  } else if (look === 3) {
    x0 = Math.min(W * 0.24, H * 1.1);
    g.fillStyle = ink;
    g.fillRect(0, 0, x0, H);
    g.fillStyle = back;
    g.beginPath(), g.arc(x0 / 2, H / 2, H * 0.27, 0, 6.3), g.fill();
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.font = `700 ${H * 0.38}px ${SERIF}`;
    g.fillText((sub.match(/[Α-Ω]/) || word)[0], x0 / 2, H * 0.63);
  } else if (look === 0) {
    g.strokeStyle = 'rgba(60,62,64,.75)';
    g.lineWidth = 3;
    g.strokeRect(1.5, 1.5, W - 3, H - 3);
    if (q > 0.6) (g.fillStyle = ink), g.fillRect(3, H - 9, W - 6, 5);
  }
  g.fillStyle = look === 4 ? pick(['#7d2a24', '#27406f', '#2f2c28'], q) : ink;
  const mid = x0 + (W - x0) / 2, wide = W - x0 - 18;
  if (sub && W > H * 5.2 && q < 0.65) {
    // the trade on the left, the family on the right
    g.textAlign = 'left', line(g, word, x0 + 12, H * 0.68, H * 0.52, wide * 0.62, font);
    g.textAlign = 'right', line(g, sub, W - 12, H * 0.65, H * 0.3, wide * 0.32, font, 500);
  } else if (sub) {
    g.textAlign = 'center', line(g, word, mid, H * 0.57, H * 0.48, wide, font);
    line(g, sub, mid, H * 0.86, H * 0.24, wide, font, 500);
  } else g.textAlign = 'center', line(g, word, mid, H * 0.7, H * 0.58, wide, font);
  if (look !== 4) return;
  // sixty summers
  for (let k = 0; k < 14; k++) (g.fillStyle = `rgba(${k % 2 ? '221,213,194' : '120,100,76'},${0.12 + 0.02 * k})`), g.fillRect(fract(q * 7.7 + k * 0.618) * W, fract(k * 0.37 + q) * H * 0.7, 2 + (k % 3), H * (0.3 + 0.05 * k));
}

/** The small sign that sticks out from the wall. */
export function paintBlade(g, S, { word, col, out }) {
  const [back, ink] = COLOURS[col];
  g.fillStyle = back;
  g.fillRect(0, 0, S, S);
  g.strokeStyle = g.fillStyle = ink;
  g.lineWidth = S * 0.035;
  g.strokeRect(S * 0.05, S * 0.05, S * 0.9, S * 0.9);
  g.lineWidth = S * 0.055;
  g.textAlign = 'center';
  const ring = (x, y, a, b = a, t0 = 0, t1 = 6.3) => (g.beginPath(), g.ellipse(x * S, y * S, a * S, b * S, 0, t0, t1));
  if (out === 'cup') {
    ring(0.46, 0.4, 0.2, 0.26, 0, 3.15), g.fill(), ring(0.67, 0.48, 0.08), g.stroke();
    g.fillRect(S * 0.22, S * 0.7, S * 0.5, S * 0.05);
    for (const x of [0.38, 0.54]) g.fillRect(x * S, S * 0.2, S * 0.035, S * 0.14);
  } else if (out === 'loaf') {
    ring(0.5, 0.5, 0.34, 0.19), g.fill();
    g.strokeStyle = back;
    for (const x of [0.32, 0.46, 0.6]) g.beginPath(), g.moveTo(x * S, S * 0.6), g.lineTo((x + 0.09) * S, S * 0.38), g.stroke();
  } else if (out === 'specs') {
    ring(0.29, 0.5, 0.16), g.stroke(), ring(0.71, 0.5, 0.16), g.stroke();
    ring(0.5, 0.48, 0.06, 0.05, 3.14, 6.3), g.stroke();
  } else if (out === 'key') {
    ring(0.32, 0.36, 0.14), g.stroke();
    g.beginPath(), g.moveTo(S * 0.42, S * 0.46), g.lineTo(S * 0.76, S * 0.8), g.moveTo(S * 0.66, S * 0.7), g.lineTo(S * 0.75, S * 0.61), g.stroke();
  } else if (out === 'pole') {
    ['#b3202a', '#ffffff', '#1c3f8f', '#ffffff'].forEach((c, k) => { for (let y = k; y < 12; y += 4) (g.fillStyle = c), g.beginPath(), [[0.36, 0], [0.64, -0.12], [0.64, -0.045], [0.36, 0.075]].forEach(([x, d]) => g.lineTo(x * S, S * Math.max(0.1, Math.min(0.9, 0.1 + y * 0.075 + d)))), g.fill(); });
  } else {
    const at = word.split(/ – | /), n = Math.min(at.length, 3);
    for (let k = 0; k < n; k++) line(g, at[k], S / 2, S * (0.56 + (k - (n - 1) / 2) * 0.27), S * 0.24, S * 0.82, SANS);
  }
}

/** The cross of a pharmacy, in rings of small lamps. */
export function paintCross(g, S) {
  g.fillStyle = '#06331c';
  g.fillRect(0, 0, S, S);
  g.lineWidth = S * 0.045;
  for (const [d, c] of [[0.05, '#19e07a'], [0.13, '#0fae5c'], [0.21, '#8dffc4']]) {
    const a = 1 / 3 + d * 0.72, z = 1 - d, b = 1 - a;
    g.strokeStyle = c;
    g.beginPath();
    for (const [x, y] of [[a, d], [b, d], [b, a], [z, a], [z, b], [b, b], [b, z], [a, z], [a, b], [d, b], [d, a], [a, a]]) g.lineTo(x * S, y * S);
    g.closePath(), g.stroke();
  }
}
