// Opens the game to phones on the same Wi-Fi: npm run phone
// Phones only give a page the microphone over https, so this makes a certificate of its own (the phone warns about it once).
// The address carries a password, because talking to passengers spends the owner's credits.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url)), dir = root + '.phone/', at = (f) => dir + f;
const ip = Object.values(networkInterfaces()).flat().find((n) => n.family === 'IPv4' && !n.internal && /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(n.address))?.address;
if (!ip) throw new Error('This computer is not on a home network');
mkdirSync(dir, { recursive: true, mode: 0o700 });
if (!existsSync(at('pass'))) writeFileSync(at('pass'), randomBytes(6).toString('hex'), { mode: 0o600 });
if (!existsSync(at(ip + '.crt'))) {
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '365', '-subj', '/CN=Tarifas', '-addext', `subjectAltName=IP:${ip}`, '-addext', 'extendedKeyUsage=serverAuth', '-keyout', at(ip + '.key'), '-out', at(ip + '.crt')], { stdio: 'ignore' });
  chmodSync(at(ip + '.key'), 0o600);
}
const pass = readFileSync(at('pass'), 'utf8');
const gate = {
  name: 'gate', enforce: 'pre',
  configureServer: (s) => void s.middlewares.use((req, res, next) => {
    const u = new URL(req.url, 'https://x');
    if (u.searchParams.get('k') === pass) {
      u.searchParams.delete('k');
      res.writeHead(302, { 'set-cookie': `cab=${pass}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=31536000`, location: u.pathname + u.search });
      return res.end();
    }
    if ((req.headers.cookie || '').split(/;\s*/).includes('cab=' + pass)) return next();
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Ανοίξτε ολόκληρη τη διεύθυνση που δείχνει ο υπολογιστής.');
  }),
};
const server = await createServer({
  root, plugins: [gate], clearScreen: false, cacheDir: 'node_modules/.vite-phone', // its own, or it would disturb npm run dev
  server: { host: ip, port: 5190, strictPort: true, hmr: false, ws: false, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.phone/**'] }, https: { key: readFileSync(at(ip + '.key')), cert: readFileSync(at(ip + '.crt')) } },
});
await server.listen();
console.log(`\n  On your phone, same Wi-Fi, open:\n\n    https://${ip}:5190/?k=${pass}\n\n  The phone will say the connection is not private: that is this computer's own certificate. Continue.\n  Then "Add to Home Screen" gives you the full screen. Ctrl+C stops it.\n`);
