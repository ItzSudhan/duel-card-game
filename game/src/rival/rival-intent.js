// The rival's telegraph. Its lanes are face down, but its intent is announced in plain numbers:
// how hard it will strike, how much it wards and what tricks ride along, all under the current
// moon. Turn the moon and the intent changes in front of you; that is how you counter it.
import { scoreSide } from '../rules/resolve-round.js';
import { favouredSuit } from '../rules/moon-phase.js';

/** A readable summary of what the rival has committed. */
export function rivalIntent(match) {
  const side = match.sides.rival;
  const score = scoreSide(side, favouredSuit(match.moon));
  const strike = score.strike.power;
  const ward = score.ward.power;
  const extras = [];
  if (score.strike.pierce > 0) extras.push(`PIERCE ${score.strike.pierce}`);
  if (score.strike.shred > 0) extras.push(`SHRED ${score.strike.shred}`);
  if (score.ward.thorns > 0) extras.push(`THORNS ${score.ward.thorns}`);
  const heal = score.strike.heal + score.ward.heal;
  if (heal > 0) extras.push(`HEAL ${heal}`);
  let mood = 'BALANCED';
  if (strike >= ward * 2 && strike > 0) mood = 'ATTACK';
  else if (ward >= strike * 2 && ward > 0) mood = 'GUARD';
  return {
    strike,
    ward,
    extras,
    mood,
    cards: side.lanes.strike.length + side.lanes.ward.length,
    chips: [...score.strike.chips, ...score.ward.chips],
    headline: `STRIKE ${strike}  ·  WARD ${ward}`,
  };
}
