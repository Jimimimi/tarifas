// Cab or scooter: the same two tabs in the menu of each. What one drives is made once, with the page, so the other one is another page.
import './style.css';

const ONCE = ['k', 'pay', 'code']; // in the address for one visit only
export const riding = () => new URLSearchParams(location.search).has('delivery');
/** The address of the other one. Whatever else is in ours goes along. */
export function way(scooter, search = location.search) {
  const q = new URLSearchParams(search);
  for (const k of [...ONCE, 'delivery']) q.delete(k);
  const rest = q.toString().replace(/=(?=&|$)/g, '');
  return '/' + (scooter || rest ? '?' + [scooter && 'delivery', rest].filter(Boolean).join('&') : '');
}
export const choice = (scooter) => `<nav class="wheels" aria-label="Με τι δουλεύετε">${[['Ταξί', 'πελάτες', false], ['Σκούτερ', 'φαγητό', true]].map(([a, b, s]) => (s === scooter ? `<span aria-current="page"><b>${a}</b>${b}</span>` : `<a href="${way(s).replace(/&/g, '&amp;')}"><b>${a}</b>${b}</a>`)).join('')}</nav>`;
