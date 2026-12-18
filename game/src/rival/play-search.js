// Searches every legal way to split a hand between the STRIKE and WARD lanes within the energy on
// hand, and keeps the plan an evaluator scores highest. The rival and the autopilot share it.
import { cardById } from '../cards/card-catalog.js';
import { LANE_MAX } from '../core/game-config.js';

/**
 * @param {Array<{uid:string,id:string}>} hand
 * @param {number} energy
 * @param {(plan: object) => number} evaluate
 * @returns {{ strike: string[], ward: string[], value: number }}
 */
export function bestPlay(hand, energy, evaluate) {
  const cards = hand.map((inst) => ({ inst, data: cardById(inst.id) }));
  const strike = [];
  const ward = [];
  const plan = { strike: [], ward: [], moonSteps: 0, sparks: 0, kept: 0 };
  let best = { strike: [], ward: [], value: -Infinity };

  const visit = (index, budget, moonSteps, sparks) => {
    if (index === cards.length) {
      plan.strike = strike.map((c) => c.data);
      plan.ward = ward.map((c) => c.data);
      plan.moonSteps = moonSteps;
      plan.sparks = sparks;
      plan.kept = cards.length - strike.length - ward.length;
      const value = evaluate(plan);
      if (value > best.value) best = { strike: strike.map((c) => c.inst.uid), ward: ward.map((c) => c.inst.uid), value };
      return;
    }
    visit(index + 1, budget, moonSteps, sparks);
    const card = cards[index];
    if (card.data.cost > budget) return;
    const left = budget - card.data.cost + (card.data.ability === 'surge' ? 1 : 0);
    const moon = moonSteps + (card.data.ability === 'moonturn' ? 1 : 0);
    const spark = sparks + (card.data.ability === 'spark' ? 1 : 0);
    if (strike.length < LANE_MAX) {
      strike.push(card);
      visit(index + 1, left, moon, spark);
      strike.pop();
    }
    if (ward.length < LANE_MAX) {
      ward.push(card);
      visit(index + 1, left, moon, spark);
      ward.pop();
    }
  };
  visit(0, energy, 0, 0);
  return best;
}

/** The order to lay a plan down: Surge cards first, so their refunded energy pays for the rest. */
export function placementOrder(plan, hand) {
  const steps = [...plan.strike.map((uid) => ({ uid, lane: 'strike' })), ...plan.ward.map((uid) => ({ uid, lane: 'ward' }))];
  const isSurge = (uid) => {
    const inst = hand.find((c) => c.uid === uid);
    return inst !== undefined && cardById(inst.id).ability === 'surge';
  };
  return steps.sort((a, b) => Number(isSurge(b.uid)) - Number(isSurge(a.uid)));
}
