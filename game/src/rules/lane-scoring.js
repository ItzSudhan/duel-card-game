// Scores one lane (STRIKE or WARD) of cards: printed values, the moon's +2, each card's ability,
// then the set combos and the element reactions. The table shows these numbers live while you
// play, and the resolve step uses the very same function, so the preview never lies.
import { MOON_BONUS } from './moon-phase.js';
import { sequenceChain, suitKin, valueSets } from './combo-rules.js';
import { findReactions } from './reactions.js';
import { LANE_STRIKE, LANE_WARD } from '../core/game-config.js';

/**
 * @param {Array<{suit:string,value:number,ability:string}>} cards the lane's cards (catalog data)
 * @param {'strike'|'ward'} lane
 * @param {string} moonSuit the suit the moon favours now
 */
export function scoreLane(cards, lane, moonSuit) {
  const result = { power: 0, pierce: 0, shred: 0, heal: 0, thorns: 0, drain: 0, draw: 0, chips: [], base: 0 };
  if (cards.length === 0) return result;
  const strike = lane === LANE_STRIKE;
  const ward = lane === LANE_WARD;

  for (const card of cards) {
    let value = card.value;
    if (card.suit === moonSuit) value += MOON_BONUS;
    switch (card.ability) {
      case 'blaze': if (strike) value += 2; break;
      case 'bulwark': if (ward) value += 3; break;
      case 'lone': if (cards.length === 1) value += 3; break;
      case 'kinbond': value += 1 * cards.filter((other) => other !== card && (other.suit === card.suit || other.ability === 'wild')).length; break;
      case 'scorch': if (strike) result.pierce += 2; break;
      case 'riptide': if (strike) result.shred += 3; break;
      case 'thorns': if (ward) result.thorns += 2; break;
      case 'mend': result.heal += 3; break;
      default: break;
    }
    result.base += value;
  }
  result.power = result.base;

  for (const chip of [...valueSets(cards), ...sequenceChain(cards), ...suitKin(cards)]) {
    result.power += chip.bonus;
    result.chips.push({ ...chip, text: `+${chip.bonus}` });
  }

  for (const reaction of findReactions(cards)) {
    const e = reaction.effect;
    let text = '';
    if (e.power) { result.power += e.power; text = `+${e.power}`; }
    if (e.strikePower && strike) { result.power += e.strikePower; text = `+${e.strikePower}`; }
    if (e.wardPower && ward) { result.power += e.wardPower; text = `+${e.wardPower}`; }
    if (e.pierce && strike) { result.pierce += e.pierce; text = `${e.pierce} PIERCE`; }
    if (e.heal) { result.heal += e.heal; text = `HEAL ${e.heal}`; }
    if (e.drain) { result.drain += e.drain; text = '-1 ENERGY'; }
    if (e.draw) { result.draw += e.draw; text = `${text} +1 CARD`.trim(); }
    result.chips.push({ kind: 'reaction', label: reaction.name, text, suits: reaction.suits, bonus: e.power ?? 0 });
  }
  return result;
}

/** Power a card adds from the moon alone: the badge drawn on favoured cards. */
export function moonBonusFor(card, moonSuit) {
  return card.suit === moonSuit ? MOON_BONUS : 0;
}
