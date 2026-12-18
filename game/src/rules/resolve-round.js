// The clash at the end of a round: both sides' STRIKE lanes hit the other's WARD lane. Riptide
// shreds ward first, strike beyond ward goes through, pierce ignores ward, thorns bite back,
// and heals land before the damage. Pure: it reads the lanes and returns the numbers.
import { cardById } from '../cards/card-catalog.js';
import { scoreLane } from './lane-scoring.js';
import { favouredSuit } from './moon-phase.js';

export function laneCards(side, lane) {
  return side.lanes[lane].map((c) => cardById(c.id));
}

/** Both lanes of one side scored under `moonSuit`. */
export function scoreSide(side, moonSuit) {
  return {
    strike: scoreLane(laneCards(side, 'strike'), 'strike', moonSuit),
    ward: scoreLane(laneCards(side, 'ward'), 'ward', moonSuit),
  };
}

/** What `attacker` does to `defender`: ward after shred, damage through, pierce, thorns taken back. */
export function strikeOutcome(attacker, defender) {
  const ward = Math.max(0, defender.ward.power - attacker.strike.shred);
  const through = Math.max(0, attacker.strike.power - ward);
  const blocked = Math.min(attacker.strike.power, ward);
  const damage = through + attacker.strike.pierce;
  const thornsBack = attacker.strike.power > 0 ? defender.ward.thorns : 0;
  return { ward, through, blocked, pierce: attacker.strike.pierce, damage, thornsBack };
}

/** The full clash of the current lanes under the current moon. */
export function computeClash(match) {
  const moonSuit = favouredSuit(match.moon);
  const player = scoreSide(match.sides.player, moonSuit);
  const rival = scoreSide(match.sides.rival, moonSuit);
  const playerHits = strikeOutcome(player, rival);
  const rivalHits = strikeOutcome(rival, player);
  return {
    moonSuit,
    player,
    rival,
    playerHits,
    rivalHits,
    toRival: playerHits.damage + rivalHits.thornsBack,
    toPlayer: rivalHits.damage + playerHits.thornsBack,
    healPlayer: player.strike.heal + player.ward.heal,
    healRival: rival.strike.heal + rival.ward.heal,
  };
}
