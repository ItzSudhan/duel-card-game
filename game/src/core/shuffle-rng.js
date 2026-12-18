// Seeded randomness for the whole duel: one small generator (mulberry32) so a seed replays the same
// shuffles, rival noise and staged screenshots, plus the Fisher-Yates shuffle the dealer uses.

/** A generator returning floats in [0, 1) from a 32-bit seed. */
export function createRng(seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    /** An integer in [0, n). */
    int: (n) => Math.floor(next() * n),
    /** One element of a non-empty array. */
    pick: (list) => list[Math.floor(next() * list.length)],
  };
}

/** Shuffle `list` in place with `rng` and return it. */
export function shuffleInPlace(list, rng) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = rng.int(i + 1);
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}
