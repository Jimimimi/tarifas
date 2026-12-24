// One career on two and on four wheels: the scooter earns the money for the cab, and both use one purse and one rating. Kept with the cab's own earnings, see game/fares.js.
export const PRICE = 60; // euros for the cab: an evening of deliveries

/** Whether they have a cab: bought, or driven before there was a scooter to begin with. */
export const owns = (s) => !!(s?.taxi || s?.done > 0);
/** What is still missing for one, in euros. */
export const short = (s) => Math.max(0, Math.round((PRICE - (s?.money || 0)) * 100) / 100);
/** Pays for the cab out of the purse. Returns whether that worked. */
export function buy(s) {
  if (owns(s) || short(s)) return false;
  s.money = Math.round((s.money - PRICE) * 100) / 100;
  return (s.taxi = true);
}
