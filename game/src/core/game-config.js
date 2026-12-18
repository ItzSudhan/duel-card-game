// The duel's numbers in one place: life, hand, energy, lane size and the rising tide that ends
// long matches. Rules modules read these; nothing here touches the page.

export const LIFE_START = 60;
/** Each round both sides draw back up to this many cards. */
export const HAND_DRAW = 6;
/** A hand never holds more than this; extra draws are burned to the discard pile. */
export const HAND_MAX = 8;
/** Cards a single lane (STRIKE or WARD) can hold. */
export const LANE_MAX = 3;
export const ENERGY_START = 2;
export const ENERGY_MAX = 5;
/** From this round on the tide rises: both sides lose 2 x (round - TIDE_RISE_ROUND + 1) life each round. */
export const TIDE_RISE_ROUND = 9;
/** A hard stop for safety; a match never gets near it. */
export const ROUND_LIMIT = 40;
export const DECK_MIN = 20;
export const DECK_MAX = 24;

export const LANE_STRIKE = 'strike';
export const LANE_WARD = 'ward';
export const LANES = [LANE_STRIKE, LANE_WARD];

export const SIDE_PLAYER = 'player';
export const SIDE_RIVAL = 'rival';

/** The other side of the table. */
export function opponentOf(side) {
  return side === SIDE_PLAYER ? SIDE_RIVAL : SIDE_PLAYER;
}
