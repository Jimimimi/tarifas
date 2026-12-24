// The menu of the bicycle, in the place of the cab's (ui/hud.js).
import '../delivery/style.css';
import './style.css';
import { choice } from '../delivery/choice.js';

const KEYS = [['W', 'Πετάλι'], ['S', 'Φρένο'], ['A D', 'Στροφή'], ['1 / 2', 'Διαλέγετε πού θα πάτε'], ['T', 'Άλλες διαδρομές, ή τέλος σε αυτή'], ['Q E', 'Ματιά στο πλάι'], ['H', 'Κουδούνι'], ['M', 'Χάρτης: ποιος δρόμος είναι τι'], ['V', 'Άλλη κάμερα']];

/** start(): off they go. */
export function menu(hud, root, start) {
  const m = document.createElement('div');
  m.className = 'rider-menu cycle-menu';
  m.innerHTML = `<div><h1>Ποδήλατο</h1>
    <p>Το κέντρο της Αθήνας χωρίς αυτοκίνητα. Ποδηλατόδρομοι, λωρίδες για λεωφορεία, και οι πεζοί παντού. Κάντε βόλτα, ή πηγαίνετε από το ένα αξιοθέατο στο άλλο.</p>
    ${choice('bicycle')}
    <button class="ride" disabled>Φορτώνει…</button>
    <details><summary>Πώς παίζεται</summary><p class="keys-of for-keys">${KEYS.map(([k, t]) => `<span><kbd>${k}</kbd>${t}</span>`).join('')}</p></details>
    <p class="law"><a href="/aporrito" target="_blank">Τι κρατάμε</a> <a href="/oroi" target="_blank">Όροι</a></p></div>`;
  root.append(m);
  const b = m.querySelector('.ride');
  hud.progress = (p) => b.disabled && (b.textContent = `Φορτώνει… ${Math.round(p * 100)}%`);
  hud.ready = () => ((b.disabled = false), (b.textContent = 'Ξεκινήστε'), b.focus({ preventScroll: true }));
  root.classList.add('plain'); // no passenger, so no microphone
  hud.plain = () => {};
  b.onclick = () => (m.remove(), root.classList.add('playing', 'riding', 'cycling'), start());
}
