// The three rivals you can duel. Each has a temper the player can learn to read: how much it
// values striking, warding, healing and combos, its life, its deck's suits and its tell line.

export const RIVALS = [
  {
    id: 'cinder',
    name: 'CINDER ABBOT',
    title: 'The Aggressor',
    difficulty: 'EASY',
    energyBonus: 0,
    blurb: 'Strikes hard and early, wards only when hurt.',
    suit: 'ember',
    life: 56,
    weights: { attack: 1.45, guard: 0.55, heal: 0.5, combo: 0.6, keep: 0.15, panic: 0.5 },
    deck: { ember: [1, 2, 3, 4, 5, 6, 7, 8, 9], storm: [1, 2, 3, 4, 5, 6, 7, 8, 9], tide: [3, 5, 7], grove: [2, 4, 6] },
  },
  {
    id: 'moll',
    name: 'WARDEN MOLL',
    title: 'The Wall',
    difficulty: 'HARD',
    energyBonus: 0,
    blurb: 'Walls up, heals, and punishes your strikes with thorns.',
    suit: 'grove',
    life: 80,
    weights: { attack: 0.95, guard: 1.3, heal: 1.1, combo: 0.6, keep: 0.25, panic: 1.0 },
    deck: { tide: [1, 2, 3, 4, 5, 6, 7, 8, 9], grove: [1, 2, 3, 4, 5, 6, 7, 8, 9], ember: [2, 4, 6], storm: [3, 4, 5] },
  },
  {
    id: 'vesper',
    name: 'VESPER GLOAM',
    title: 'The Trickster',
    difficulty: 'MEDIUM',
    energyBonus: 0,
    blurb: 'Turns the moon and hoards cards for big combos.',
    suit: 'storm',
    life: 70,
    weights: { attack: 1.1, guard: 0.9, heal: 0.7, combo: 1.6, keep: 0.45, panic: 0.8 },
    deck: { ember: [1, 3, 5, 6, 7, 8], tide: [2, 4, 5, 6, 7, 8], grove: [1, 3, 4, 5, 7, 9], storm: [2, 4, 6, 7, 8, 9] },
  },
];

export function rivalById(id) {
  return RIVALS.find((rival) => rival.id === id) ?? RIVALS[0];
}
