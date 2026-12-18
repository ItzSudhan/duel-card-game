// Running totals for the results screen: damage dealt and taken, healing, combos and reactions
// fired, the strongest lane of the duel and how many times the moon was turned.

export function createStats() {
  return { dealt: 0, taken: 0, healed: 0, combos: 0, reactions: 0, cardsPlayed: 0, moonTurns: 0, best: { power: 0, label: '' }, comboNames: {} };
}

/** Count the chips a player lane fired and keep the best lane seen. */
export function recordPlayerLane(stats, score, laneName) {
  for (const chip of score.chips) {
    if (chip.kind === 'reaction') stats.reactions += 1;
    else stats.combos += 1;
    stats.comboNames[chip.label] = (stats.comboNames[chip.label] ?? 0) + 1;
  }
  if (score.power > stats.best.power) {
    const chip = score.chips[0];
    stats.best = { power: score.power, label: chip ? `${laneName} ${score.power} (${chip.label})` : `${laneName} ${score.power}` };
  }
}

/** The combo the player fired most, as "STEAM x3", or '' when none fired. */
export function favouriteCombo(stats) {
  let best = '';
  let count = 0;
  for (const [name, n] of Object.entries(stats.comboNames)) {
    if (n > count) {
      best = name;
      count = n;
    }
  }
  return best === '' ? '' : `${best} x${count}`;
}
