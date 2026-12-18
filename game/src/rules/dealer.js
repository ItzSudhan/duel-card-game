// The dealer: draws from a side's deck, reshuffles the discard pile back in when the deck runs dry,
// burns draws past the hand limit, and sweeps played lanes to the discard pile.
import { shuffleInPlace } from '../core/shuffle-rng.js';
import { HAND_MAX } from '../core/game-config.js';

/** Draw one card into the hand; returns the card drawn, or null when deck and discard are both empty. */
export function drawOne(side, rng, events) {
  if (side.deck.length === 0) {
    if (side.discard.length === 0) return null;
    side.deck = shuffleInPlace(side.discard.splice(0), rng);
    events?.push({ type: 'reshuffle', side: side.id, count: side.deck.length });
  }
  const card = side.deck.pop();
  if (side.hand.length >= HAND_MAX) {
    side.discard.push(card);
    events?.push({ type: 'burn', side: side.id, uid: card.uid });
    return null;
  }
  side.hand.push(card);
  events?.push({ type: 'draw', side: side.id, uid: card.uid });
  return card;
}

/** Draw until the hand holds `size` cards (or the cards run out). */
export function drawUpTo(side, size, rng, events) {
  let guard = 0;
  while (side.hand.length < size && guard < 20) {
    guard += 1;
    if (drawOne(side, rng, events) === null && side.deck.length === 0 && side.discard.length === 0) break;
  }
}

/** Move every card in both lanes to the discard pile. */
export function sweepLanes(side) {
  for (const lane of Object.keys(side.lanes)) {
    side.discard.push(...side.lanes[lane]);
    side.lanes[lane] = [];
  }
}

/** Every card a side owns, wherever it is: deck, hand, lanes and discard. */
export function cardCount(side) {
  return side.deck.length + side.hand.length + side.discard.length + side.lanes.strike.length + side.lanes.ward.length;
}
