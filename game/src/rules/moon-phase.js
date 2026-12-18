// The moon dial at the heart of the table. Each round the moon turns one phase and favours one
// suit: every favoured card gets +2 power. Moonturn cards spin it mid-round, changing both sides' sums.

export const MOON_BONUS = 2;

export const MOON_PHASES = [
  { id: 'new', name: 'NEW MOON', suit: 'storm', lit: 0 },
  { id: 'waxing', name: 'WAXING MOON', suit: 'grove', lit: 0.5 },
  { id: 'full', name: 'FULL MOON', suit: 'tide', lit: 1 },
  { id: 'waning', name: 'WANING MOON', suit: 'ember', lit: -0.5 },
];

export function phaseAt(index) {
  return MOON_PHASES[((index % 4) + 4) % 4];
}

export function favouredSuit(index) {
  return phaseAt(index).suit;
}

export function nextPhaseIndex(index, steps = 1) {
  return (((index + steps) % 4) + 4) % 4;
}
