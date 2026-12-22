// Opens the game to phones on the same Wi-Fi: npm run dev and npm run city, and in a third window npm run phone
// Phones only give a page the microphone over https, so this makes a certificate of its own (the phone warns about it once).
// The address carries a password, because talking to passengers spends the owner's credits.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { createServer } from 'node:https';
import { connect } from 'node:net';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), dir = root + '.phone/', at = (f) => dir + f;
const GAME = +process.env.GAME_PORT || 5180, CITY = 5181, PORT = +process.env.PHONE_PORT || 5190;
if (!(await fetch(`http://localhost:${GAME}/`).then((r) => r.ok, () => false))) {
  console.log('The game is not running. Start it with npm run dev, and then this in a second window.');
  process.exit(1);
}
const ip = Object.values(networkInterfaces()).flat().find((n) => n.family === 'IPv4' && !n.internal && /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(n.address))?.address;
if (!ip) throw new Error('This computer is not on a home network');
mkdirSync(dir, { recursive: true, mode: 0o700 });
if (!existsSync(at('pass'))) writeFileSync(at('pass'), randomBytes(6).toString('hex'), { mode: 0o600 });
if (!existsSync(at(ip + '.crt'))) {
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '365', '-subj', '/CN=Tarifas', '-addext', `subjectAltName=IP:${ip}`, '-addext', 'extendedKeyUsage=serverAuth', '-keyout', at(ip + '.key'), '-out', at(ip + '.crt')], { stdio: 'ignore' });
  chmodSync(at(ip + '.key'), 0o600);
}
const pass = readFileSync(at('pass'), 'utf8'), known = (req) => (req.headers.cookie || '').split(/;\s*/).includes('cab=' + pass);
/** To the game a phone looks like this computer. */
const as = (req) => ({ ...req.headers, host: `localhost:${GAME}`, ...(req.headers.origin === `https://${ip}:${PORT}` && { origin: `http://localhost:${GAME}` }) });

const server = createServer({ key: readFileSync(at(ip + '.key')), cert: readFileSync(at(ip + '.crt')) }, (req, res) => {
  const u = new URL(req.url, 'https://x');
  if (u.searchParams.get('k') === pass) {
    u.searchParams.delete('k');
    res.writeHead(302, { 'set-cookie': `cab=${pass}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=31536000`, location: u.pathname + u.search });
    return res.end();
  }
  if (!known(req)) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('Ανοίξτε ολόκληρη τη διεύθυνση που δείχνει ο υπολογιστής.');
  }
  const on = request({ host: 'localhost', port: GAME, method: req.method, path: req.url, headers: as(req) }, (r) => (res.writeHead(r.statusCode, r.headers), r.pipe(res)));
  on.on('error', () => (res.headersSent || res.writeHead(502), res.end()));
  res.on('close', () => on.destroy()); // the driver interrupted
  req.pipe(on);
});
server.on('upgrade', (req, socket, head) => {
  if (!known(req)) return socket.destroy();
  const on = connect(req.url === '/city' ? CITY : GAME, 'localhost', () => {
    on.write(`GET ${req.url} HTTP/1.1\r\n${Object.entries(as(req)).map(([k, v]) => `${k}: ${v}\r\n`).join('')}\r\n`);
    on.write(head);
    on.pipe(socket).pipe(on);
  });
  for (const s of [on, socket]) s.on('error', () => (on.destroy(), socket.destroy()));
});
server.listen(PORT, ip, () => console.log(`\n  On your phone, same Wi-Fi, open:\n\n    https://${ip}:${PORT}/?k=${pass}\n\n  The phone will say the connection is not private: that is this computer's own certificate. Continue.\n  Then "Add to Home Screen" gives you the full screen. Ctrl+C stops it.\n`));
