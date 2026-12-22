// The photographed look. Open the game with ?old for the one before it.
export const NEW = typeof location !== 'undefined' && !new URLSearchParams(location.search).has('old');
