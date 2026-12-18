// Energy: the cost budget each round. It grows by one a round from ENERGY_START to ENERGY_MAX,
// minus any SQUALL drain the rival set off last round.
import { ENERGY_MAX, ENERGY_START } from '../core/game-config.js';

export function energyForRound(round) {
  return Math.min(ENERGY_MAX, ENERGY_START + round - 1);
}

/** Refill a side's energy for the round, spending its pending drain. */
export function refillEnergy(side, round, bonus = 0) {
  side.energyMax = energyForRound(round) + bonus;
  side.energy = Math.max(0, side.energyMax - side.drain);
  side.drained = side.drain;
  side.drain = 0;
}

export function canAfford(side, cost) {
  return side.energy >= cost;
}
