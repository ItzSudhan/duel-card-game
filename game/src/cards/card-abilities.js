// Every card ability: its short rules text and the lane where it counts. Lane scoring and the turn
// flow look abilities up here by key, so a card's text and what it does never drift apart.

export const ABILITIES = {
  scorch: { name: 'Scorch', text: 'STRIKE: 2 damage ignores Ward.', lane: 'strike' },
  blaze: { name: 'Blaze', text: '+2 power in STRIKE.', lane: 'strike' },
  riptide: { name: 'Riptide', text: 'STRIKE: rival Ward -3.', lane: 'strike' },
  bulwark: { name: 'Bulwark', text: '+3 power in WARD.', lane: 'ward' },
  thorns: { name: 'Thorns', text: 'WARD: if rival strikes, they take 2.', lane: 'ward' },
  mend: { name: 'Mend', text: 'Heal 3 life at resolve.', lane: 'any' },
  lone: { name: 'Lone', text: '+3 if alone in its lane.', lane: 'any' },
  kinbond: { name: 'Kinbond', text: '+1 per other card of its suit in lane.', lane: 'any' },
  wild: { name: 'Wild', text: 'Counts as every suit for KIN.', lane: 'any' },
  surge: { name: 'Surge', text: 'Played: gain 1 energy. Locks in.', lane: 'any', onPlay: true },
  spark: { name: 'Spark', text: 'Played: draw 1 card. Locks in.', lane: 'any', onPlay: true },
  moonturn: { name: 'Moonturn', text: 'Played: turn the moon 1 phase. Locks in.', lane: 'any', onPlay: true },
};

/** True when a card with this ability cannot be taken back once played (its effect already happened). */
export function locksOnPlay(abilityKey) {
  return ABILITIES[abilityKey]?.onPlay === true;
}
