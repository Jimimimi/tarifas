// Cab or scooter: the same tabs in the menu of each. What one drives is made once, with the page, so another one is another page.
import { CITIES, CITY, HOME } from '../../tools/cities.mjs';
import './style.css';

/** Every way to get about: its place in the address, or none for the cab, its name, and what one does with it. */
export const MODES = [{ id: '', el: 'Ταξί', what: 'πελάτες' }, { id: 'delivery', el: 'Σκούτερ', what: 'φαγητό' }, { id: 'bicycle', el: 'Ποδήλατο', what: CITY.id === HOME ? 'χωρίς αυτοκίνητα' : CITIES[HOME].in }];
const ONCE = ['k', 'pay', 'code']; // in the address for one visit only
export const riding = () => new URLSearchParams(location.search).has('delivery');
/** The car-free centre: src/bicycle. There is one in Athens only, so there it is Athens whatever was chosen: see tools/cities.mjs. */
export const cycling = () => new URLSearchParams(location.search).has('bicycle');
/** The address of another one: there is only ever one of them in it. Whatever else is in ours goes along. */
export function way(id, search = location.search) {
  const q = new URLSearchParams(search);
  for (const k of [...ONCE, ...MODES.map((m) => m.id)]) q.delete(k);
  const all = [id, q.toString().replace(/=(?=&|$)/g, '')].filter(Boolean).join('&');
  return '/' + (all && '?' + all);
}
/** now: the id of the one that this menu is for. */
export const choice = (now) => `<nav class="wheels" aria-label="Με τι δουλεύετε">${MODES.map(({ id, el, what }) => (id === now ? `<span aria-current="page"><b>${el}</b>${what}</span>` : `<a href="${way(id).replace(/&/g, '&amp;')}"><b>${el}</b>${what}</a>`)).join('')}</nav>`;
