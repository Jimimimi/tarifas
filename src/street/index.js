// Street life: what one expects to pass on the way, and what the city does once it has heard your stories.
import { U } from '../world/materials.js';
import { CAB, Puffs, printSheet, streetMaterial, Things } from './kit.js';
import { models } from './models.js';
import { Folk } from './folk.js';
import { Dusk, Pigeons } from './flocks.js';
import { Places } from './places.js';
import { Sounds } from './sounds.js';
import { Stage } from './stage.js';
import { Wheels } from './wheels.js';
import { Trails } from './trails.js';
import { Omens } from './omens.js';
import { Closed } from './closed.js';
import { SHOUTS } from './lines.js';
import { dayAt, decked } from '../game/season.js';
import { Xmas } from './xmas.js';
import { Kalanta } from './kalanta.js';
import { Fireworks } from './fireworks.js';
import { fir } from './fir.js';
import { here } from '../../tools/cities.mjs';
export { STREET_LINES } from './lines.js';

const SHARE = { high: 1, medium: 0.75, low: 0.45, phone: 0.4, light: 0.25, least: 0.2 };
const BELLS = here({ // parish churches, near enough to hear one from anywhere in the centre
  athens: [[-330, -110], [-190, 40], [560, -420], [-900, -330], [-60, -1050], [820, 1180], [1000, -500], [-450, -1900]],
  lamia: [[-126, -288], [263, 168], [145, -289], [270, -307], [-27, -360], [-585, -246], [-508, -377], [-404, 478], [370, 814], [-542, -904], [1032, -73], [2150, -80], [-1619, 871]],
  thessaloniki: [[610, -714], [538, -56], [282, 150], [-90, -374], [823, 330], [-1057, -2160], [1057, -590], [1344, 1588], [1953, 3854], [1055, 3024], [2246, 96], [2703, 2540]],
  patras: [[93, -122], [-632, 426], [458, 340], [184, -210], [333, -848], [206, 303], [-354, 109], [147, 863], [1013, -1219], [-515, 1980], [3720, -5700]],
  heraklion: [[-205, 165], [132, -111], [-310, 398], [-480, 94], [570, 320], [2280, -180], [860, 1500], [-314, 1600], [1741, 2858], [-1141, 700]],
  larissa: [[-210, -340], [283, -223], [-90, 487], [762, 114], [-860, 193], [-17, -676], [951, -508], [38, 958], [-774, 392], [145, 1305], [1239, 1531], [-276, 1588], [-1458, 684], [1708, 474], [-525, 2174], [1259, 2929]],
  volos: [[784, 561], [200, -40], [600, -480], [-290, -440], [-1015, -502], [1073, 884], [-1150, -1500], [1106, -2169], [300, -1250], [1700, 200]],
  ioannina: [[318, -252], [98, -590], [-704, -623], [-593, -601], [214, 203], [-810, -978], [779, -662], [1246, 3662]],
  chalcis: [[176, -188], [-93, 371], [386, -103], [402, -640], [602, -638], [147, 1050], [-230, 1580], [915, 790], [-344, -608], [-1886, 337], [602, -910], [1000, -718]],
  serres: [[-5, -154], [336, -376], [500, -312], [751, -472], [-76, -481], [18, 398], [-390, 428], [649, 522], [-376, 923], [-853, 201], [357, -633]],
  trikala: [[-316, -110], [-454, -97], [-340, -280], [-310, -436], [228, 546], [240, 482], [716, -1132], [538, -1801], [-926, 464], [-1116, -593], [-293, -744]],
  alexandroupoli: [[57, -53], [268, -172], [-309, 182], [-888, 121], [-528, -551], [-824, -456], [-666, -1461], [-1399, -371], [-4139, -571], [2470, -1279]],
  xanthi: [[19, -549], [-133, 83], [399, 150], [-351, -281], [-536, 1141], [555, -994], [-486, -987], [-190, 611], [-1822, 752], [-214, -1940]],
  kalamata: [[453, -679], [198, -577], [240, -303], [241, 139], [137, 890], [-296, 1341], [1279, 1514], [-816, -156], [963, 24], [1217, -360], [650, -822], [-1294, -384], [2198, 909], [2661, 1459]],
  katerini: [[113, 92], [-607, 111], [-209, 411], [-618, -603], [806, 604], [1199, 197], [1623, 70], [-324, -1161], [-1042, -36], [-1217, 796], [433, 820], [-499, 1513], [-2360, -108]],
  agrinio: [[-93, -114], [426, -341], [387, 288], [120, 672], [-523, 316], [-708, -1118], [-44, -887], [1301, -718], [953, -1092]],
  rhodes: [[-90, -235], [-517, -392], [-626, -101], [-902, 39], [-104, 1044], [-154, 556], [545, 556], [-407, 1250], [503, 1332], [845, 1264], [224, 1503], [678, 1564], [-625, 1381]],
  chania: [[-200, -148], [160, -268], [35, -196], [892, 657], [-1070, -48], [1597, -384], [1991, -605], [-60, 780], [1055, 1165], [1915, -130]],
  kavala: [[160, 12], [-280, -409], [253, 596], [-795, -106], [-1037, -280], [563, -448], [140, -287], [-243, -197], [790, -102], [-391, -636], [-1498, -37], [-2362, 416], [-1932, 1280], [-2771, 1082], [772, -1079]],
  komotini: [[-335, -167], [-562, 362], [-733, -247], [1028, 847], [-1187, -433], [95, 239]],
});

export class Street {
  /** g: { scene, camera, mats, city, nav, traffic, people, vehicles, sky, car, sound, weather, clock } */
  constructor(g, quality = 'high') {
    this.g = g;
    this.clock = g.clock;
    this.k = SHARE[quality] ?? 1;
    this.today();
    this.t = this.frame = 0;
    this.things = new Things(g.scene, streetMaterial(g.mats, printSheet()), { ...models(g.city.lamp.head), fir: fir() }, Math.round(1100 * this.k), g.vehicles.blobMat, g.city);
    this.puffs = new Puffs(g.scene, g.sky, 150);
    this.folk = new Folk(g.scene, g.people, this.k);
    this.pigeons = new Pigeons(g.scene, g.mats, g.city, this.k);
    this.dusk = new Dusk(g.scene, this.k);
    this.sounds = new Sounds(g.sound);
    this.places = new Places(this);
    this.pigeons.onRise = (f) => this.sounds.wings(...f.homes[f.at]);
    this.wheels = new Wheels(this);
    this.places.stage = new Stage(g, this.places);
    this.omens = new Omens(this, this.places.stage, this.wheels, new Trails(g.scene, g.sky));
    this.closed = new Closed(this, quality);
    /** What the driver and the passenger have just seen, newest last: { el, en, theme, at: { x, z, time } }. */
    this.sights = [];
  }
  /** What the season brings goes by the date in Athens, and not by the visitor's. */
  today() {
    const { now } = this.clock;
    this.month = dayAt(now).m - 1; // from 0
    this.december = decked(now);
    if (this.december && this.places) this.xmas ??= new Xmas(this), this.kalanta ??= new Kalanta(this, this.xmas), this.fireworks ??= new Fireworks(this); // made before they are wanted: at midnight somebody is driving
  }
  /** Call when the driver has told a story; a little later the city proves it. Unknown themes are ignored. */
  omen(theme) { return this.omens.tell(theme); }
  /** near: 1 beside the cab, towards 0 far away. */
  shout(who, near = 1) { return !this.g.sound.listening && this.g.sound.say(...SHOUTS[who], near); }

  update(dt, playing) {
    const { car, sound, city, sky, clock } = this.g;
    this.t += dt;
    if (this.frame++ % 60 === 0) this.today();
    CAB.at.value.set(car.x, car.z, Math.cos(car.h), Math.sin(car.h));
    CAB.beam.value = U.night.value > 0.2 ? U.night.value : 0;
    this.sounds.update(dt, car);
    this.places.update(dt, playing ? 0.7 : 4);
    this.xmas?.update(this.frame, playing);
    this.kalanta?.update(dt, playing);
    this.fireworks?.update(playing);
    this.wheels.update(playing ? dt : 0);
    this.omens.update(dt, playing);
    this.omens.trails.update(dt);
    this.closed.update(playing);
    this.pigeons.update(dt, car, !!sound.h, this.t, 150);
    this.dusk.update(dt, car, sky, clock.hour, city.H.bind(city), this.month);
    if (this.frame % 2) this.folk.update(this.t, car.x, car.z, 1);
    if (this.frame % 15 === 0) this.things.cull(car.x, car.z, 1);
    if (this.frame < 4) this.warm(this.frame < 3);
    const hour = Math.floor(clock.hour);
    if (playing && hour !== this.hour && this.hour !== undefined) this.strike(hour);
    this.hour = hour;
  }
  /** Draws one empty copy of everything behind the title, so that no shader is built while somebody is driving. */
  warm(on) {
    const { pigeons, dusk, puffs, folk, things, omens: { trails } } = this;
    for (const m of [pigeons.mesh, dusk.mesh, puffs.mesh, trails.mesh, things.blob, folk.sit.p.mesh, folk.hold.p.mesh, this.fireworks?.mesh]) {
      if (!m) continue;
      if (on && m.isInstancedMesh) m.count ||= 1;
      else if (on && m.geometry.isInstancedBufferGeometry) m.geometry.instanceCount ||= 1;
      m.visible = on;
    }
    this.closed.warm(on);
    if (!on) puffs.lay(), things.cull(this.g.car.x, this.g.car.z, 1);
  }
  /** The nearest church counts the hour. Every third one: an hour is over in less than a minute. */
  strike(hour) {
    const { car } = this.g, [x, z] = [...BELLS].sort((a, b) => Math.hypot(a[0] - car.x, a[1] - car.z) - Math.hypot(b[0] - car.x, b[1] - car.z))[0];
    if (hour < 8 || hour > 22 || hour % 3) return;
    for (let k = 0; k < ((hour + 11) % 12) + 1; k++) this.sounds.bell(x, z, k * 1.5);
  }
}
