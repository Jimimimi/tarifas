// The way into the trial of Delivery. Not the real menu: the cab's own keeps its place until it is clear where this one belongs.
import './style.css';

const KEYS = [['W A S D', 'Οδήγηση, με κλίση στις στροφές'], ['1 / 2', 'Δέχεστε ή αφήνετε την παραγγελία'], ['F', 'Κοιτάτε το κινητό'], ['T', 'Διαδρομή στον χάρτη'], ['M', 'Μεγάλος χάρτης'], ['Q E', 'Ματιά στο πλάι'], ['V', 'Άλλη κάμερα'], ['H', 'Κόρνα'], ['N', 'Ραδιόφωνο']];

/** Takes the place of hud.menu. start(): off they go. */
export function menu(hud, root, start) {
  const m = document.createElement('div');
  m.className = 'rider-menu';
  m.innerHTML = `<div><small>Δοκιμή</small><h1>Φτάνω</h1>
    <p>Σκούτερ 250 κυβικών, ένα κουτί και μια εφαρμογή που δεν περιμένει. Παίρνετε το φαγητό από το μαγαζί και το πάτε ζεστό, όρθιο και στην ώρα του.</p>
    <button disabled>Φορτώνει…</button>
    <p class="keys-of">${KEYS.map(([k, t]) => `<span><kbd>${k}</kbd>${t}</span>`).join('')}</p>
    <a href="${location.pathname}">Πίσω στο ταξί</a></div>`;
  root.append(m);
  const b = m.querySelector('button');
  hud.progress = (p) => b.disabled && (b.textContent = `Φορτώνει… ${Math.round(p * 100)}%`);
  hud.ready = () => ((b.disabled = false), (b.textContent = 'Ξεκινήστε'), b.focus({ preventScroll: true }));
  b.onclick = () => (m.remove(), root.classList.add('playing', 'plain', 'riding'), start());
}
