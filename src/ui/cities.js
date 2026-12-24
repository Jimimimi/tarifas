// The choice of city in a menu: CHOICE is its HTML, choosing(menu) makes it work. One line says which city it is and opens all of them.
// They come from tools/cities.mjs and nothing here knows how many there are: a new entry there is a new city here.
import { CITIES, CITY, STORE } from '../../tools/cities.mjs';

const picture = (c) => `<i style="--map:url(/icons/${c.id}.svg)"></i>`;
/** How many rows n cities take, for each number of columns that style.css has. */
const rows = (n) => [3, 5, 7].map((k) => `--r${k}:${Math.ceil(n / k)}`).join(';');

/** cities: a list like CITIES. now: the one that runs. In alphabetical order, so that one finds it among many. */
export function choice(cities, now) {
  const all = Object.values(cities).sort((a, b) => a.el.localeCompare(b.el, 'el'));
  return `<div class="cities"><button class="where" type="button" aria-haspopup="dialog" aria-label="Πόλη: ${now.el}. Αλλαγή">${picture(now)}<b>${now.el}</b><span>Αλλαγή</span></button>
    <dialog class="atlas" aria-label="Πόλη" style="--n:${all.length};${rows(all.length)}"><header><h2>Πού οδηγείτε;</h2><button class="shut-it" type="button" aria-label="Κλείσιμο">×</button></header>
    <div class="towns" role="group" aria-label="Πόλη">${all.map((c) => `<button type="button" data-city="${c.id}" aria-pressed="${c === now}"${c === now ? ' autofocus' : ''}>${picture(c)}<b>${c.el}</b></button>`).join('')}</div></dialog></div>`;
}
export const CHOICE = choice(CITIES, CITY);

/** Another city means loading the page again: it is chosen when the page starts. The rest of the address stays as it is. */
function travel(id) {
  const to = new URL(location.href);
  to.searchParams.delete('city');
  try {
    localStorage.setItem(STORE, id);
  } catch {
    to.searchParams.set('city', id);
  }
  if (to.href === location.href) location.reload();
  else location.replace(to);
}

export function choosing(menu) {
  const atlas = menu.querySelector('.atlas');
  menu.querySelector('.where').onclick = () => atlas.showModal();
  for (const t of ['keydown', 'keyup']) atlas.addEventListener(t, (k) => k.stopPropagation()); // «?» is for the game, which is behind it
  atlas.onclick = ({ target }) => {
    const id = target.closest('[data-city]')?.dataset.city;
    if (id && id !== CITY.id) {
      for (const b of atlas.querySelectorAll('[data-city]')) b.ariaPressed = b.dataset.city === id; // until the page is there
      travel(id);
    } else if (id || target === atlas || target.closest('.shut-it')) atlas.close(); // the one they are in, next to it, or the cross
  };
}
