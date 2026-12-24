// The menu of the scooter, in the place of the cab's (ui/hud.js).
import './style.css';
import { CHOICE, choosing } from '../ui/cities.js';
import { choice } from './choice.js';

const KEYS = [['W A S D', 'Οδήγηση, με κλίση στις στροφές'], ['1 / 2', 'Δέχεστε ή αφήνετε την παραγγελία'], ['F', 'Κοιτάτε το κινητό'], ['T', 'Διαδρομή στον χάρτη'], ['M', 'Μεγάλος χάρτης'], ['Q E', 'Ματιά στο πλάι'], ['V', 'Άλλη κάμερα'], ['H', 'Κόρνα'], ['N', 'Ραδιόφωνο']];

const PURSE = 'tarifas'; // written by game/fares.js
const purse = () => {
  try {
    return JSON.parse(localStorage.getItem(PURSE)) || {};
  } catch {
    return {};
  }
};
const euro = (v) => v.toFixed(2).replace('.', ',') + ' €';

/** start(): off they go. */
export function menu(hud, root, start) {
  const m = document.createElement('div'), s = purse();
  m.className = 'rider-menu';
  m.innerHTML = `<div><h1>Φτάνω</h1>
    <p>Παίρνετε το φαγητό από το μαγαζί και το πάτε ζεστό, όρθιο και στην ώρα του. Τα ταξί και τα λαχανί σκούτερ γύρω σας τα οδηγούν παίκτες.</p>
    ${s.money ? `<p class="purse">Στην τσέπη, μαζί με το ταξί: <b>${euro(s.money)}</b></p>` : ''}
    ${CHOICE}
    ${choice('delivery')}
    <button class="ride" disabled>Φορτώνει…</button>
    <details><summary>Πώς παίζεται</summary><p class="for-touch">Πατήστε το σημείωμα με τη διεύθυνση για να δείτε τη διαδρομή στο κινητό.</p><p class="keys-of for-keys">${KEYS.map(([k, t]) => `<span><kbd>${k}</kbd>${t}</span>`).join('')}</p></details>
    <p class="law"><a href="/aporrito" target="_blank">Τι κρατάμε</a> <a href="/oroi" target="_blank">Όροι</a></p></div>`;
  root.append(m);
  choosing(m);
  const b = m.querySelector('.ride');

  hud.progress = (p) => b.disabled && (b.textContent = `Φορτώνει… ${Math.round(p * 100)}%`);
  hud.ready = () => ((b.disabled = false), (b.textContent = 'Ξεκινήστε'), b.focus({ preventScroll: true }));
  // nobody talks to a box: no microphone, and nothing on screen that has to do with it
  root.classList.add('plain');
  hud.plain = () => {};
  b.onclick = () => (m.remove(), root.classList.add('playing', 'riding'), start());
}
