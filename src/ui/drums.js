// The number drums of an old taximeter, which the menu counts down with. Each one shows its number, and a little of the ones above and below.
const OF = [10, 10, 6, 10, 6, 10]; // how many numbers a drum has: there are no 70 minutes

/** Hours, minutes and seconds, blank until show(). */
export const DRUMS = ['ώρες', 'λεπτά', 'δεύτερα'].map((of) => `<div aria-hidden="true"><span><b><i></i></b><b><i></i></b></span><em>${of}</em></div>`).join('');
/** Turns the drums to a time. */
export function show(clock, secs) {
  const text = [secs / 3600, (secs / 60) % 60, secs % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join('');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  clock.querySelectorAll('b > i').forEach((d, i) => {
    if (d.dataset.n === text[i]) return;
    const first = !d.dataset.n;
    d.dataset.n = text[i];
    // the next number stands above, and the last two below: it starts one number lower and rolls down into place
    d.textContent = [-1, 0, 1, 2].map((k) => (+text[i] + k + OF[i]) % OF[i]).join('\n');
    if (!first && !still) d.animate([{ transform: 'translateY(-25%)' }, { transform: 'translateY(1.6%)', offset: 0.75 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.5,0,.3,1)' });
  });
}
