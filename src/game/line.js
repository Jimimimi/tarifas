// The line to the city server (server/index.ts): one WebSocket, which calls again by itself whenever it is cut.
const CITY = location.protocol === 'https:' ? `wss://${location.host}/city` : `ws://${location.hostname}:5181/city`; // at home the city has a port of its own
const SOON = 300, LATER = 5000; // milliseconds between two tries
const REFUSED = 3; // tries without ever getting through, and we ask who we are once more

export class Line {
  /** hear(m): everything the city says, and { t: 'up' } and { t: 'down' }. bytes(b): what it sends that is not words. */
  constructor(hear, bytes) {
    this.hear = hear;
    this.bytes = bytes;
    this.on = this.up = false;
    this.tries = 0;
  }
  join() {
    if (this.on) return;
    this.on = true;
    this.tries = 0;
    this.call();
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
    const r = await fetch('talk/join', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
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
    if (!this.on) return;
    const ws = (this.ws = new WebSocket(CITY));
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => {
      this.up = true;
      this.tries = 0;
      this.say({ t: 'join', ticket: this.ticket, pass: this.pass, paid: this.paid });
      this.hear({ t: 'up' });
    };
    ws.onmessage = ({ data }) => {
      if (this.ws !== ws) return;
      if (typeof data !== 'string') return this.bytes(data);
      const m = JSON.parse(data);
      if (m.t === 'ticket') return void (this.ticket = m.ticket); // shown when we call again after the city was restarted
      if (m.t === 'out') this.stop();
      this.hear(m);
    };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      const was = this.up;
      this.up = false;
      if (was) this.hear({ t: 'down' });
      this.again();
    };
  }
  again() {
    if (!this.on) return;
    if (++this.tries % REFUSED === 0) this.known = false;
    clearTimeout(this.later);
    this.later = setTimeout(() => this.on && this.call(), Math.min(LATER, SOON * 2 ** this.tries) * (0.5 + Math.random()));
  }
}
