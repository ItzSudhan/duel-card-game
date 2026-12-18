// The set combos inside one lane: PAIR / TRIO (same value), CHAIN (three values in a row) and KIN
// (three of one suit, Wild cards count as any). Each returns chips: a label, the bonus and its kind.

export const PAIR_BONUS = 2;
export const TRIO_BONUS = 6;
export const CHAIN_BONUS = 4;
export const KIN_BONUS = 3;

/** PAIR for each value held twice, TRIO for a value held three times. */
export function valueSets(cards) {
  const counts = new Map();
  for (const card of cards) counts.set(card.value, (counts.get(card.value) ?? 0) + 1);
  const chips = [];
  for (const [value, count] of counts) {
    if (count === 2) chips.push({ kind: 'pair', label: `PAIR ${value}s`, bonus: PAIR_BONUS });
    if (count >= 3) chips.push({ kind: 'trio', label: `TRIO ${value}s`, bonus: TRIO_BONUS });
  }
  return chips;
}

/** CHAIN when three cards hold three consecutive values (e.g. 4-5-6) in any order. */
export function sequenceChain(cards) {
  if (cards.length < 3) return [];
  const values = cards.map((card) => card.value).sort((a, b) => a - b);
  for (let i = 1; i < values.length; i += 1) if (values[i] !== values[i - 1] + 1) return [];
  return [{ kind: 'chain', label: `CHAIN ${values[0]}-${values[values.length - 1]}`, bonus: CHAIN_BONUS }];
}

/** KIN when all three cards share a suit; a Wild card counts as whichever suit makes it. */
export function suitKin(cards) {
  if (cards.length < 3) return [];
  const real = cards.filter((card) => card.ability !== 'wild');
  const suits = new Set(real.map((card) => card.suit));
  if (suits.size > 1) return [];
  const name = real.length > 0 ? real[0].suit.toUpperCase() : 'WILD';
  return [{ kind: 'kin', label: `KIN of ${name}`, bonus: KIN_BONUS }];
}
