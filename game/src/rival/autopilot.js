// A player-side bot for tests and staged screenshots. The "sharp" pilot reads the rival's intent
// exactly (as a careful player does) and picks the plan with the best clash; the "reckless" one
// throws everything into STRIKE and ignores the telegraph, which is how duels get lost.
import { scoreSide, strikeOutcome } from '../rules/resolve-round.js';
import { scoreLane } from '../rules/lane-scoring.js';
import { favouredSuit, nextPhaseIndex } from '../rules/moon-phase.js';
import { placeCard } from '../rules/placement.js';
import { bestPlay, placementOrder } from './play-search.js';

/** The sharp pilot's value for one plan, given the rival's committed lanes. */
export function sharpPlanValue(match, plan) {
  const moonSuit = favouredSuit(nextPhaseIndex(match.moon, plan.moonSteps));
  const me = { strike: scoreLane(plan.strike, 'strike', moonSuit), ward: scoreLane(plan.ward, 'ward', moonSuit) };
  const foe = scoreSide(match.sides.rival, moonSuit);
  const mine = strikeOutcome(me, foe);
  const theirs = strikeOutcome(foe, me);
  const dealt = mine.damage + theirs.thornsBack;
  const taken = theirs.damage + mine.thornsBack;
  const heal = Math.min(me.strike.heal + me.ward.heal, match.sides.player.maxLife - match.sides.player.life + taken);
  let value = dealt * 1.0 - taken * 1.1 + heal * 0.6 + (me.strike.drain + me.ward.drain) * 1.5 + (me.strike.draw + me.ward.draw) + plan.sparks + plan.kept * 0.3;
  if (dealt >= match.sides.rival.life) value += 100;
  if (taken >= match.sides.player.life + heal) value -= 60;
  return value;
}

/** The reckless pilot: biggest strike it can afford, no wards, no reading. */
export function recklessPlanValue(plan) {
  return plan.ward.length > 0 ? -1 : plan.strike.reduce((sum, card) => sum + card.value, 0);
}

/** Lay down the chosen plan for the player; style is 'sharp' or 'reckless'. */
export function autopilotCommit(match, style = 'sharp') {
  const side = match.sides.player;
  const evaluate = style === 'reckless' ? recklessPlanValue : (plan) => sharpPlanValue(match, plan);
  const plan = bestPlay(side.hand, side.energy, evaluate);
  const events = [];
  for (const step of placementOrder(plan, side.hand)) placeCard(match, 'player', step.uid, step.lane, events);
  return { plan, events };
}
