// How high the pavement lies above the street. The same everywhere, unless a mode has streets of another kind: see bicycle/plan.js.
export const KERB = 0.14;
export let kerb = () => KERB;
/** at(x, z): metres. Before anything is built, on the page and in every worker. */
export const pave = (at) => (kerb = at);
