// The city server: one WebSocket for each player at /city. Next to it, not in it, runs the web: `npm run city`, port 5181.
import { createServer, type IncomingMessage } from 'node:http';
import { WebSocketServer, type WebSocket } from 'ws';
import { PLAYER, closed, seal, signed } from '../lib/guard';
import { FRESH, WEB } from '../lib/city';
import { key, secret } from '../lib/keys';
import { settled } from '../lib/settings';
import { type Bought, City, type ToPlayer } from './city';
import { remember, returned, shifts } from './past';
import { Streets, streets } from './traffic';
import { SOUND } from '../src/game/wire.js';

const PORT = +(process.env.CITY_PORT || 5181), HOST = process.env.CITY_HOST || 'localhost';
const CROWD = 3000, EACH = 6; // connections, and those of one player
const EARS = 500; // of those connections, for people on the menu who only listen to the radio: the others are for players
const SHY = 10_000; // milliseconds: who has not said what they want by then may go
const RATE = 30, BURST = 60; // messages a second from one page: ten places, ten pieces of sound, and whatever is pressed
const SLOW = 128 * 1024; // bytes nobody has fetched yet: this one gets no more places until they have
const PIECE = 500; // bytes: a tenth of a second of the radio is 404
const SILENCE = 20_000;
const VOICE = Buffer.from([SOUND]);

if (!secret()) throw new Error('SESSION_SECRET is not set: the city could not tell who anybody is');
type Line = { ws: WebSocket; player: string; joined: boolean; tokens: number; heard: boolean };
let closing = false;
const lines = new Map<WebSocket, Line>(), here = new Map<string, Line>(); // every connection, and the one each player is in the city with
const ears = new Set<Line>(); // who only listens to the radio: no place in the queue, no licence, and nobody in the city knows of them
const post = (l: Line | undefined, text: string) => void (l?.ws.readyState === 1 && l.ws.send(text));

const city = new City({
  now: Date.now,
  send: (id, m) => post(here.get(id), JSON.stringify(m)),
  sound: (ids, bytes) => {
    const what = Buffer.concat([VOICE, bytes]);
    for (const id of ids) {
      const ws = here.get(id)?.ws;
      if (ws?.readyState === 1 && ws.bufferedAmount < SLOW) ws.send(what);
    }
  },
  outside: (m) => {
    const what = m instanceof Uint8Array ? Buffer.concat([VOICE, m]) : JSON.stringify(m);
    for (const { ws } of ears) if (ws.readyState === 1 && ws.bufferedAmount < SLOW) ws.send(what);
  },
  close: (id) => {
    const l = here.get(id);
    here.delete(id);
    l?.ws.close(1000);
  },
  seal: (what, id) => seal(what, `city ${id} `),
  open: (ticket, id) => signed(ticket, `city ${id} `),
  waited: (place, eta, minutes) => void (key('DATABASE_URL') && remember(place, eta, minutes).catch((e) => console.warn('[city] waited:', e.message))),
});

const traffic = new Streets(streets(), (id, m) => post(here.get(id), JSON.stringify(m)));

function player(req: IncomingMessage) {
  const jar = Object.fromEntries((req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
  return signed(jar[PLAYER], 'player');
}
/** Only our own pages. The port may differ: at home the page is on another one. */
function ours(req: IncomingMessage) {
  const from = req.headers.origin || '', host = `http://${req.headers.host}`;
  return URL.canParse(from) && URL.canParse(host) && new URL(from).hostname === new URL(host).hostname;
}

/** The web knows who is a friend or has keys of their own, and gives them a pass that says until when. */
const passes = (pass: unknown, id: string) => typeof pass === 'string' && +(signed(pass, `pass ${id} `) || 0) > Date.now();
/** And who has paid (lib/pay.ts), with which payment. */
function bought(paid: unknown, id: string): Bought | null {
  const [until, which] = ((typeof paid === 'string' && signed(paid, `paid ${id} `)) || '').split(' ');
  return +until > Date.now() && which ? { until: +until, which } : null;
}

/** /admin, by way of the web. */
function web(req: IncomingMessage) {
  const until = +(signed(req.headers.authorization, WEB) || 0), now = Date.now();
  return until > now && until <= now + FRESH + 1000;
}
const server = createServer(async (req, res) => {
  const say = (code: number, what: object = {}) => res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(what));
  if (req.url === '/city') return say(200, city.counts);
  if (!web(req)) return say(404);
  if (req.url === '/city/drivers') return say(200, { ...city.counts, drivers: city.drivers });
  if ((req.url !== '/city/out' && req.url !== '/city/till') || req.method !== 'POST') return say(404);
  try {
    let text = '';
    for await (const some of req) if ((text += some).length > 1000) return say(413), void req.destroy();
    const id = String(JSON.parse(text).id);
    if (req.url === '/city/till') return say(200, { room: city.reserve(id) });
    city.out(id, 'admin');
    say(200);
  } catch {
    say(400);
  }
});
const sockets = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false });
server.on('upgrade', (req, socket, head) => {
  socket.on('error', () => socket.destroy());
  const refuse = (why: string) => socket.end(`HTTP/1.1 ${why}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
  let id: string | null = null;
  try {
    id = player(req);
  } catch {} // a cookie that cannot be read is none
  if (req.url !== '/city') return refuse('404 Not Found');
  if (!ours(req) || !id) return refuse('403 Forbidden');
  if (closing || lines.size >= CROWD || [...lines.values()].filter((l) => l.player === id).length >= EACH) return refuse('503 Service Unavailable');
  sockets.handleUpgrade(req, socket, head, (ws) => connected(ws, id));
});

function connected(ws: WebSocket, id: string) {
  const l: Line = { ws, player: id, joined: false, tokens: BURST, heard: true };
  lines.set(ws, l);
  setTimeout(() => l.joined || ws.terminate(), SHY);
  ws.on('pong', () => (l.heard = true));
  ws.on('error', () => {});
  ws.on('close', () => {
    lines.delete(ws);
    ears.delete(l);
    if (here.get(id) !== l) return; // they are in from another page by now, or not at all
    here.delete(id);
    city.lost(id);
  });
  ws.on('message', (data, binary) => {
    l.heard = true;
    if (l.tokens-- < 1) return ws.close(1008, 'too much');
    if (binary) return void (here.get(id) === l && (data as Buffer).length <= PIECE && city.sound(id, data as Buffer));
    let m: unknown;
    try {
      m = JSON.parse(String(data));
    } catch {}
    if (Array.isArray(m)) return void (here.get(id) === l && city.at(id, m)); // where the cab is: the only thing that comes often
    const { t, ticket, pass, paid, on, licence, car, n, back, at, way, force } = (m || {}) as Record<'ticket' | 'pass' | 'paid' | 'on' | 'licence' | 'car' | 'n' | 'back' | 'at' | 'way' | 'force', unknown> & { t?: string };
    if (t === 'join' && !l.joined) {
      const other = here.get(id);
      l.joined = true;
      here.set(id, l);
      traffic.forget(id);
      if (other) post(other, JSON.stringify({ t: 'out', why: 'elsewhere' } satisfies ToPlayer)), other.ws.close(1000);
      return city.join(id, typeof ticket === 'string' ? ticket : undefined, passes(pass, id), bought(paid, id));
    }
    if (t === 'listen' && !l.joined) {
      l.joined = true;
      if (!city.settings.radio || ears.size >= EARS) return post(l, JSON.stringify(city.settings.radio ? { t: 'out', why: 'crowd' } : city.set())), ws.close(1000);
      ears.add(l);
      for (const m of [city.set(), city.speaker]) if (m) post(l, JSON.stringify(m));
      return;
    }
    if (here.get(id) !== l) return;
    if (t === 'take') city.take(id);
    else if (t === 'alive') city.alive(id);
    else if (t === 'leave') city.leave(id);
    else if (t === 'pay') city.pay(id);
    else if (t === 'radio') city.radio(id, on === true);
    else if (t === 'talk') city.talk(id);
    else if (t === 'over') city.over(id);
    else if (t === 'mute' && typeof licence === 'number') city.mute(id, licence, on === true);
    else if (t === 'hit' && typeof car === 'number') traffic.hit(id, car);
    else if (t === 'bump' && typeof licence === 'number' && typeof force === 'number') city.bump(id, licence, way, force);
    else if (t === 'walk') traffic.walk(id, at);
    else if (t === 'tail') Number.isFinite(back) && Number.isFinite(n) ? traffic.tail(id, n as number, back as number) : traffic.dismiss(id);
  });
}

// ten times a second to those who drive, once a second to those who wait
let beat = 0;
setInterval(() => {
  beat++;
  for (const l of lines.values()) l.tokens = Math.min(BURST, l.tokens + RATE / 10);
  traffic.tick(Date.now(), city.wheels());
  const now = Date.now(), text = JSON.stringify({ t: 'cabs', now, cabs: city.cabs(), trams: traffic.trams(now) });
  for (const [id, l] of here) {
    if (l.ws.readyState !== 1 || l.ws.bufferedAmount > SLOW) continue;
    if (city.people.get(id)?.state === 'drive' || beat % 10 === 0) post(l, text);
    const cars = traffic.frame(id);
    if (cars) l.ws.send(cars);
  }
}, 100);
setInterval(() => city.tick(), 1000);
setInterval(() => { // a word now and then, so that they know the line is good, and whether there still is a radio
  const text = JSON.stringify(city.set());
  for (const l of ears) if (post(l, text), !city.settings.radio) ears.delete(l), l.ws.close(1000);
}, 3000);
setInterval(() => {
  for (const l of lines.values()) {
    if (!l.heard) l.ws.terminate();
    l.heard = false;
    l.ws.ping();
  }
}, SILENCE);

// Without a database, at home, the city runs as if nobody had ever changed anything. CITY_LICENCES=1 npm run city: to try the queue alone. CITY_RADIO=1: with the radio.
const { CITY_LICENCES, CITY_RADIO } = process.env;
if (CITY_LICENCES || CITY_RADIO) city.change({ ...city.settings, licences: +CITY_LICENCES! || city.settings.licences, radio: +CITY_RADIO! || 0 });
if (key('DATABASE_URL')) {
  let last = Promise.resolve();
  const look = () => (last = last.then(async () => (city.refund(await returned()), city.change(await settled(), (await closed(null, null)) === 'all'))).catch((e) => console.warn('[city] settings:', (e as Error).message)));
  const { default: postgres } = await import('postgres');
  await look();
  const past = () => shifts().then((l) => void (city.shifts = l)).catch((e) => console.warn('[city] shifts:', e.message));
  void past();
  setInterval(past, 600_000);
  setInterval(look, 3000); // the day's conversations run out, and come back at 19:00, without anybody telling us. The menus open by the same clock: whoever presses the button must not hear that it is closed
  postgres(key('DATABASE_URL'), { max: 1 }).listen('city', look, look).catch((e) => console.warn('[city] listen:', (e as Error).message));
}

server.listen(PORT, HOST, () => console.log(`The city is open at ${HOST}:${PORT}, with ${city.settings.licences} licences.`));
for (const s of ['SIGTERM', 'SIGINT'] as const) process.on(s, () => {
  closing = true;
  for (const l of lines.values()) l.ws.close(1012); // «back in a moment»: the pages call again, with their tickets
  setTimeout(() => process.exit(0), 300);
});
