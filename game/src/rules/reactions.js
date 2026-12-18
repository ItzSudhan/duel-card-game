// Element reactions: two different suits sharing a lane react once per pair. Each reaction has
// its own effect, so mixing suits is a real choice against stacking one suit for KIN.

export const REACTIONS = [
  { suits: ['ember', 'tide'], name: 'STEAM', text: '+3 power', effect: { power: 3 } },
  { suits: ['ember', 'grove'], name: 'WILDFIRE', text: 'STRIKE: 2 pierce / WARD: +2', effect: { pierce: 2, wardPower: 2 } },
  { suits: ['ember', 'storm'], name: 'THUNDER', text: 'STRIKE: +3 / WARD: +1', effect: { strikePower: 3, wardPower: 1 } },
  { suits: ['tide', 'grove'], name: 'BLOOM', text: 'heal 3', effect: { heal: 3 } },
  { suits: ['tide', 'storm'], name: 'SQUALL', text: 'rival -1 energy next round', effect: { drain: 1 } },
  { suits: ['grove', 'storm'], name: 'OVERGROWTH', text: '+1 power, draw 1 next round', effect: { power: 1, draw: 1 } },
];

/** The reactions the distinct suits in `cards` set off (Wild cards keep their printed suit here). */
export function findReactions(cards) {
  const present = new Set(cards.map((card) => card.suit));
  return REACTIONS.filter((reaction) => present.has(reaction.suits[0]) && present.has(reaction.suits[1]));
}
