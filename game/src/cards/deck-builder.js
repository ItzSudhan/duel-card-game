// Builds decks: the player's starter list, each rival's list from its roster entry, a custom list
// checked against the deck rules, and the card instances (unique ids) a match shuffles.
import { CATALOG, hasCard } from './card-catalog.js';
import { DECK_MAX, DECK_MIN } from '../core/game-config.js';

/** The player's starting 24: values 2 to 7 of every suit, so pairs, chains and kin all show up. */
export const STARTER_DECK = CATALOG.filter((card) => card.value >= 2 && card.value <= 7).map((card) => card.id);

/** A rival's card ids from its `{ suit: [values] }` deck spec. */
export function rivalDeckIds(rival) {
  const ids = [];
  for (const [suit, values] of Object.entries(rival.deck)) {
    for (const value of values) {
      const card = CATALOG.find((c) => c.suit === suit && c.value === value);
      if (card) ids.push(card.id);
    }
  }
  return ids;
}

/** A deck list is legal with DECK_MIN..DECK_MAX known cards and no card twice. */
export function isLegalDeck(ids) {
  if (!Array.isArray(ids) || ids.length < DECK_MIN || ids.length > DECK_MAX) return false;
  return new Set(ids).size === ids.length && ids.every((id) => hasCard(id));
}

/** Card instances for a match: `{ uid, id }`, uids unique across both sides via the prefix. */
export function makeInstances(ids, prefix) {
  return ids.map((id, index) => ({ uid: `${prefix}${index}`, id }));
}
