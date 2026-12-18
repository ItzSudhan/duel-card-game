// Playing cards from hand into a lane and taking them back. A card costs its energy; Surge, Spark
// and Moonturn fire the moment they land and then lock in place, everything else can be recalled.
import { cardById } from '../cards/card-catalog.js';
import { locksOnPlay } from '../cards/card-abilities.js';
import { LANE_MAX } from '../core/game-config.js';
import { drawOne } from './dealer.js';
import { nextPhaseIndex, phaseAt } from './moon-phase.js';
import { addLog } from './match-log.js';

/** Why a card cannot go to `lane` now, or '' when it can. */
export function placeBlocker(match, sideId, uid, lane) {
  const side = match.sides[sideId];
  const card = side.hand.find((c) => c.uid === uid);
  if (!card) return 'not in hand';
  if (side.lanes[lane].length >= LANE_MAX) return 'lane full';
  if (side.energy < cardById(card.id).cost) return 'not enough energy';
  return '';
}

export function canPlace(match, sideId, uid, lane) {
  return placeBlocker(match, sideId, uid, lane) === '';
}

/** Move a card from hand to lane, pay for it and fire its on-play ability. Returns false if illegal. */
export function placeCard(match, sideId, uid, lane, events = []) {
  if (!canPlace(match, sideId, uid, lane)) return false;
  const side = match.sides[sideId];
  const index = side.hand.findIndex((c) => c.uid === uid);
  const [card] = side.hand.splice(index, 1);
  const data = cardById(card.id);
  side.lanes[lane].push(card);
  side.energy -= data.cost;
  events.push({ type: 'place', side: sideId, uid, lane });
  if (locksOnPlay(data.ability)) side.locked[uid] = true;
  if (data.ability === 'surge') {
    side.energy += 1;
    events.push({ type: 'surge', side: sideId, uid });
  } else if (data.ability === 'spark') {
    drawOne(side, match.rng, events);
  } else if (data.ability === 'moonturn') {
    match.moon = nextPhaseIndex(match.moon);
    if (sideId === 'player') match.stats.moonTurns += 1;
    events.push({ type: 'moon', side: sideId, moon: match.moon });
    addLog(match, `${sideId === 'player' ? 'You' : match.rival.name} turned the moon: ${phaseAt(match.moon).name}`, 'moon');
  }
  return true;
}

export function canRecall(match, sideId, uid) {
  const side = match.sides[sideId];
  if (side.locked[uid]) return false;
  return side.lanes.strike.some((c) => c.uid === uid) || side.lanes.ward.some((c) => c.uid === uid);
}

/** Take an unlocked card back from its lane to the hand, refunding its cost. */
export function recallCard(match, sideId, uid, events = []) {
  if (!canRecall(match, sideId, uid)) return false;
  const side = match.sides[sideId];
  for (const lane of ['strike', 'ward']) {
    const index = side.lanes[lane].findIndex((c) => c.uid === uid);
    if (index === -1) continue;
    const [card] = side.lanes[lane].splice(index, 1);
    side.hand.push(card);
    side.energy += cardById(card.id).cost;
    events.push({ type: 'recall', side: sideId, uid });
    return true;
  }
  return false;
}

/** Where a card sits for a side: 'hand', 'strike', 'ward' or null. */
export function zoneOf(side, uid) {
  if (side.hand.some((c) => c.uid === uid)) return 'hand';
  if (side.lanes.strike.some((c) => c.uid === uid)) return 'strike';
  if (side.lanes.ward.some((c) => c.uid === uid)) return 'ward';
  return null;
}
