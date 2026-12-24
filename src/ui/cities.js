// The choice of city in a menu: CHOICE is its HTML, choosing(menu) makes it work.
import { CITIES, CITY, STORE } from '../../tools/cities.mjs';

export const CHOICE = `<div class="cities" role="group" aria-label="Πόλη">${Object.values(CITIES).map((c) => `<button data-city="${c.id}" aria-pressed="${c === CITY}">${c.el}</button>`).join('')}</div>`;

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

export const choosing = (menu) => {
  menu.querySelector('.cities').onclick = ({ target }) => target.dataset.city && target.dataset.city !== CITY.id && travel(target.dataset.city);
};
