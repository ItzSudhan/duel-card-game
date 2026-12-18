// Keeps the player's custom deck between visits in localStorage, falling back to the starter deck
// when storage is off or the saved list is no longer legal.
import { STARTER_DECK, isLegalDeck } from './deck-builder.js';

const KEY = 'moonwake.deck.v1';

export function loadDeck() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
    if (isLegalDeck(saved)) return saved;
  } catch {
    // Storage can be blocked; the starter deck is used.
  }
  return [...STARTER_DECK];
}

export function saveDeck(ids) {
  if (!isLegalDeck(ids)) return false;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // The deck then lasts this visit only.
  }
  return true;
}
