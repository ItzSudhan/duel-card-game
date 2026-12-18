// The rival's mind. It commits its lanes first, face down, choosing by its temper's weights: expected
// damage against the ward you usually raise, damage it can block from the strikes you usually make,
// heals it needs, combos it likes and cards it keeps. Lethal and low-life panic override temper.
import { scoreLane } from '../rules/lane-scoring.js';
import { favouredSuit, nextPhaseIndex } from '../rules/moon-phase.js';
import { placeCard } from '../rules/placement.js';
import { bestPlay, placementOrder } from './play-search.js';

function average(list, fallback) {
  if (list.length === 0) return fallback;
  const recent = list.slice(-3);
  return recent.reduce((sum, v) => sum + v, 0) / recent.length;
}

/** What the rival expects from you this round, learned from your last three rounds. */
export function readPlayerHabits(match) {
  return {
    strike: average(match.seen.playerStrike, 5 + match.round),
    ward: average(match.seen.playerWard, 3),
  };
}

/** The rival's score for one plan. */
export function rivalPlanValue(match, plan, habits, noise) {
  const rival = match.rival;
  const w = rival.weights;
  const me = match.sides.rival;
  const foe = match.sides.player;
  const moonSuit = favouredSuit(nextPhaseIndex(match.moon, plan.moonSteps));
  const s = scoreLane(plan.strike, 'strike', moonSuit);
  const g = scoreLane(plan.ward, 'ward', moonSuit);
  const damage = Math.max(0, s.power - Math.max(0, habits.ward - s.shred)) + s.pierce;
  const blocked = Math.min(g.power, habits.strike);
  const missing = me.maxLife - me.life;
  const heal = Math.min(s.heal + g.heal, missing);
  const chips = s.chips.length + g.chips.length;
  let value = w.attack * damage + w.guard * blocked + w.heal * heal + w.combo * chips * 1.5;
  value += g.thorns * 0.8 + (s.drain + g.drain) * 2 + (s.draw + g.draw) * 1.2 + plan.sparks * 1.2 + w.keep * plan.kept * 1.5;
  if (damage >= foe.life) value += 40;
  if (me.life <= habits.strike * 1.4) value += w.panic * blocked;
  return value + noise();
}

/** Choose and lay down the rival's cards for this round. Returns the events of the placements. */
export function rivalCommit(match) {
  const side = match.sides.rival;
  const habits = readPlayerHabits(match);
  const noise = () => match.rng.next() * 1.2;
  const plan = bestPlay(side.hand, side.energy, (p) => rivalPlanValue(match, p, habits, noise));
  const events = [];
  for (const step of placementOrder(plan, side.hand)) placeCard(match, 'rival', step.uid, step.lane, events);
  return events;
}
