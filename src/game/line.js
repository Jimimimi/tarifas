// The line to the city server (server/index.ts): one WebSocket, which calls again by itself whenever it is cut.
const CITY = location.protocol === 'https:' ? `wss://${location.host}/city` : `ws://${location.hostname}:5181/city`; // at home the city has a port of its own
const SOON = 300, LATER = 5000; // milliseconds between two tries
const SILENT = 7000; // the city says something every second. After this long without a word the line is dead, whatever the browser thinks: a phone that slept, or went from one network to another
const RINGS = 10_000; // how long a call may ring
const REFUSED = 3; // tries without ever getting through, and we ask who we are once more

export class Line {
  /** hear(m): everything the city says, and { t: 'up' } and { t: 'down' }. bytes(b): what it sends that is not words. what: 'join', or 'listen' for somebody who stays outside. */
  constructor(hear, bytes, what = 'join') {
    this.what = what;
    this.hear = hear;
    this.bytes = bytes;
    this.on = this.up = false;
    this.tries = 0;
    const look = () => this.look();
    setInterval(look, 1000);
    addEventListener('online', look);
    document.addEventListener('visibilitychange', () => document.hidden || (this.on && !this.up && !this.ws ? this.call() : look()));
  }
  /** Whether anybody is still there. Asked twice: a page that was busy loading may have words lying about that it has not read yet. */
  look() {
    if (!this.ws || performance.now() - this.heard < (this.up ? SILENT : RINGS)) return void (this.doubt = false);
    if (this.doubt) this.ended(this.ws);
    else this.doubt = true;
  }
  join() {
    if (this.on) return;
    this.on = true;
    this.tries = 0;
    this.call();
  }
  /** Something about us has changed, like a code: calls again, and asks the web first who we are. The city keeps the place meanwhile. */
  renew() {
    this.known = false;
    if (this.ws) this.ended(this.ws);
  }
  /** Hangs up for good. */
  leave() {
    this.say({ t: 'leave' });
    this.stop();
  }
  stop() {
    this.on = this.up = false;
    this.ticket = undefined;
    clearTimeout(this.later);
    const { ws } = this;
    this.ws = null;
    ws?.close();
  }
  say(m) {
    if (this.up) this.ws.send(JSON.stringify(m));
  }
  send(bytes) {
    if (this.up) this.ws.send(bytes);
  }
  /** Only the web can say who we are, whether we may talk also when everybody's conversations are used up, and whether we have paid. */
  async who() {
    const r = await fetch('talk/join', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}', signal: AbortSignal.timeout?.(RINGS) });
    if (r.status === 429) return this.stop(), this.hear({ t: 'out', why: 'crowd' });
    if (!r.ok) throw new Error('join ' + r.status);
    ({ pass: this.pass, paid: this.paid } = await r.json());
    this.known = true;
  }
  async call() {
    try {
      if (!this.known) await this.who();
    } catch (e) {
      console.warn('[city]', e.message);
      return this.again();
    }
    if (!this.on || this.ws) return;
    const ws = (this.ws = new WebSocket(CITY));
    ws.binaryType = 'arraybuffer';
    this.heard = performance.now();
    ws.onopen = () => {
      this.up = true;
      this.heard = performance.now();
      this.tries = 0;
      this.say({ t: this.what, ticket: this.ticket, pass: this.pass, paid: this.paid });
      this.hear({ t: 'up' });
    };
    ws.onmessage = ({ data }) => {
      if (this.ws !== ws) return;
      this.heard = performance.now();
      if (typeof data !== 'string') return this.bytes(data);
      const m = JSON.parse(data);
      if (m.t === 'ticket') return void (this.ticket = m.ticket); // shown when we call again after the city was restarted
      if (m.t === 'out') this.stop();
      this.hear(m);
    };
    ws.onclose = () => this.ended(ws);
  }
  ended(ws) {
    if (this.ws !== ws) return;
    const was = this.up;
    this.up = false;
    this.ws = null;
    ws.close();
    if (was) this.hear({ t: 'down' });
    this.again();
  }
  again() {
    if (!this.on) return;
    if (++this.tries % REFUSED === 0) this.known = false;
    clearTimeout(this.later);
    this.later = setTimeout(() => this.on && this.call(), Math.min(LATER, SOON * 2 ** this.tries) * (0.5 + Math.random()));
  }
}
