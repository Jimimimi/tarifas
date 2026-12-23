// What the page says about paying, in the menu and on the black screen, and the way to Stripe's page.
const WRONG = {
  full: 'Αυτή τη στιγμή δεν χωράει κανέναν άλλο η πόλη, ούτε όποιον πληρώνει. Δοκιμάστε σε λίγο.',
  enough: 'Πολλές προσπάθειες για σήμερα. Ξαναδοκιμάστε αύριο.',
};
/** Somebody has come back from Stripe, or with the link of a pass, and it did not go well. */
export const BACK = {
  wait: 'Η πληρωμή σας δεν έχει ολοκληρωθεί ακόμη. Ανανεώστε τη σελίδα σε λίγο.',
  over: 'Οι 24 ώρες που είχατε πληρώσει πέρασαν.',
  unknown: 'Δεν βρήκαμε αυτή την πληρωμή.',
  failed: 'Δεν μπορέσαμε να δούμε την πληρωμή σας. Ανανεώστε τη σελίδα σε λίγο.',
};

export const euros = (cents) => `${cents % 100 ? (cents / 100).toFixed(2).replace('.', ',') : cents / 100} €`;
/** «σήμερα στις 23:10», «αύριο στις 9:05». Never further away than that, or almost. */
export function till(at, now = Date.now()) {
  const t = new Date(at), midnight = (d) => new Date(d).setHours(0, 0, 0, 0), days = Math.round((midnight(at) - midnight(now)) / 86400e3);
  const hour = `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`;
  return `${['σήμερα', 'αύριο'][days] || `τις ${t.toLocaleDateString('el', { day: 'numeric', month: 'long' })}`} στ${t.getHours() === 1 ? 'η' : 'ις'} ${hour}`;
}

/** Leaves for Stripe's page. If that cannot be: says why. */
export async function pay() {
  const r = await fetch('pay/start', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).catch(() => null), { url, error } = (await r?.json().catch(() => null)) || {};
  if (!url) return WRONG[error] || 'Η σελίδα πληρωμής δεν άνοιξε. Δοκιμάστε ξανά σε λίγο.';
  addEventListener('pageshow', (e) => e.persisted && location.reload()); // the browser's own way back shows this page as it was left
  location.assign(url);
  return '';
}
