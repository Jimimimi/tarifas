// The cities of the game. Where a city lies, how much of it there is, and where its files are: everything else that differs from one to the
// other stands where it is used, as `here({ athens: ..., thessaloniki: ... })`. docs/cities.md says what a new city needs.
// A page, a worker or a tool has one city, chosen when it starts. Another city means loading the page again. Only the city server knows all of them.
export const CITIES = {
  athens: {
    id: 'athens', el: 'Αθήνα', in: 'στην Αθήνα', the: 'η Αθήνα', of: 'της Αθήνας', real: 'στην αληθινή Αθήνα', en: 'Athens',
    lat: 37.9755, lon: 23.7348, // the middle of its world: Syntagma
    x0: -4500, z0: -6750, ncx: 39, ncz: 40, // its corner in the north-west, metres, and how many chunks there are
    map: 'map', raw: 'data/raw', // in public/, and what tools/fetch-osm.mjs downloads
    relation: 1370736, box: { s: 37.9475, w: 23.6855, n: 38.0342, e: 23.7920 }, // the municipality, and what is downloaded around it
    around: { s: 37.70, w: 23.39, n: 38.25, e: 24.08 }, peak: 1500, // for the mountains on the horizon; what is higher is a hole in the data
    start: [73, 40, /Αμαλίας/], // a shift begins on Amalias, the square to the left and Parliament to the right
    picture: { x: -5200, z: -7200, size: 11100 }, // the square that public/icons/<id>.svg shows
    lights: 0, // the number of its first group of traffic lights, so that no two cities share one
  },
  thessaloniki: {
    id: 'thessaloniki', el: 'Θεσσαλονίκη', in: 'στη Θεσσαλονίκη', the: 'η Θεσσαλονίκη', of: 'της Θεσσαλονίκης', real: 'στην αληθινή Θεσσαλονίκη', en: 'Thessaloniki',
    lat: 40.6322, lon: 22.9408, // Aristotelous Square, by the sea
    x0: -3750, z0: -2750, ncx: 33, ncz: 33,
    map: 'map-thessaloniki', raw: 'data/thessaloniki',
    relation: 1770680, box: { s: 40.5815, w: 22.8955, n: 40.6580, e: 22.9950 },
    around: { s: 40.35, w: 22.55, n: 40.92, e: 23.34 }, peak: 3000,
    start: [40, 60, /Νίκης/],
    picture: { x: -3900, z: -2850, size: 8400 },
    lights: 2500,
  },
  patras: {
    id: 'patras', el: 'Πάτρα', in: 'στην Πάτρα', the: 'η Πάτρα', of: 'της Πάτρας', real: 'στην αληθινή Πάτρα', en: 'Patras',
    lat: 38.2462, lon: 21.7351, // Georgiou I Square, in front of the Apollon theatre
    x0: -2000, z0: -7750, ncx: 30, ncz: 43, // from the new port in the south along the shore to Rio, where the bridge begins
    map: 'map-patras', raw: 'data/patras',
    relation: 2182851, box: { s: 38.213, w: 21.708, n: 38.320, e: 21.803 },
    around: { s: 37.95, w: 21.25, n: 38.65, e: 22.20 }, peak: 3000,
    start: [-10, 62, /Κορίνθου/],
    picture: { x: -3800, z: -7800, size: 11200 },
    lights: 5000,
  },
};
export const HOME = 'athens';
/** The id of a city, whatever somebody sent. */
export const town = (id) => (typeof id === 'string' && Object.hasOwn(CITIES, id) ? id : HOME);
export const STORE = 'tarifas-where'; // the browser keeps the last choice under this name

/** Which one: in a page by its address or what was chosen last, in a worker by its name, in a tool by CITY=... */
function chosen() {
  if (typeof document !== 'undefined') {
    const asked = new URLSearchParams(location.search).get('city');
    try {
      return asked || localStorage.getItem(STORE);
    } catch {
      return asked;
    }
  }
  if (typeof self !== 'undefined' && self.name) return self.name;
  return typeof process === 'undefined' ? null : process.env?.CITY;
}
const id = chosen();
export const CITY = CITIES[Object.hasOwn(CITIES, id || '') ? id : HOME];
/** What belongs to this city, of what is given for each. */
export const here = (all) => all[CITY.id];
