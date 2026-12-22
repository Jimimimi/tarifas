// The red digits of a taximeter: seven bars each. The meter in the cab draws them on its glass, the menu counts down with them.
export const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '' };

const W = 54, H = 100, T = 6, GAP = 1.4; // of one digit: across, down, half a bar, between two bars
const flat = (y) => `M${GAP} ${y}l${T} ${-T}H${W - T - GAP}l${T} ${T}l${-T} ${T}H${T + GAP}z`;
const tall = (x, y) => `M${x} ${y + GAP}l${T} ${T}v${H / 2 - 2 * (T + GAP)}l${-T} ${T}l${-T} ${-T}v${-(H / 2 - 2 * (T + GAP))}z`;
const BARS = { a: flat(0), b: tall(W, 0), c: tall(W, H / 2), d: flat(H), e: tall(0, H / 2), f: tall(0, 0), g: flat(H / 2) };
const DIGIT = `<svg viewBox="-9 -8 82 116" aria-hidden="true"><g transform="translate(9) skewX(-6)">${Object.values(BARS).map((d) => `<path d="${d}"/>`).join('')}</g></svg>`;

/** Hours, minutes and seconds, dark until show(). */
export const CLOCK = ['ώρες', 'λεπτά', 'δεύτερα'].map((of) => `<div><span>${DIGIT}${DIGIT}</span><i>${of}</i></div>`).join('');
/** Lights the bars of a clock. */
export function show(clock, secs) {
  const text = [secs / 3600, (secs / 60) % 60, secs % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join('');
  clock.querySelectorAll('svg').forEach((d, i) => {
    if (d.dataset.n === text[i]) return;
    d.dataset.n = text[i];
    d.querySelectorAll('path').forEach((p, j) => p.classList.toggle('lit', SEG[text[i]].includes('abcdefg'[j])));
  });
}
