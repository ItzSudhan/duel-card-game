// Where everything sits on the 1280x800 table: the rival band at the top, both sides' STRIKE and
// WARD lanes with fixed card slots, the intent ribbon between them, the moon on the left, the log
// on the right, the player's hand along the bottom and the piles and END TURN button.
import { LANE_MAX } from '../core/game-config.js';

export const LAYOUT = {
  rivalPanel: { x: 18, y: 10, w: 400, h: 92 },
  rivalHand: { cx: 640, y: 50, w: 50, h: 70 },
  rivalVoice: { x: 800, y: 18, w: 262, h: 62 },
  rivalDeck: { x: 1110, y: 56 },
  rivalDiscard: { x: 1200, y: 56 },
  lanes: {
    rival: { strike: { x: 250, y: 112, w: 372, h: 146 }, ward: { x: 658, y: 112, w: 372, h: 146 } },
    player: { strike: { x: 250, y: 316, w: 372, h: 176 }, ward: { x: 658, y: 316, w: 372, h: 176 } },
  },
  laneCard: { rival: { w: 82, h: 115 }, player: { w: 104, h: 146 } },
  intent: { x: 250, y: 266, w: 780, h: 44 },
  moon: { x: 126, y: 214, r: 50 },
  log: { x: 1050, y: 112, w: 214, h: 376 },
  playerPanel: { x: 18, y: 500, w: 216, h: 284 },
  hand: { cx: 640, y: 668, w: 128, h: 179 },
  deck: { x: 1104, y: 578 },
  discard: { x: 1206, y: 578 },
  endTurn: { x: 1056, y: 690, w: 206, h: 76 },
  pileCard: { w: 76, h: 106 },
};

/** Centre of slot `index` in a lane, for side 'player' or 'rival'. */
export function laneSlot(side, lane, index) {
  const box = LAYOUT.lanes[side][lane];
  const card = LAYOUT.laneCard[side];
  const gap = (box.w - LANE_MAX * card.w) / (LANE_MAX + 1);
  return {
    x: box.x + gap + card.w / 2 + index * (card.w + gap),
    // Cards sit low in the lane so the header strip above them stays readable.
    y: box.y + box.h - card.h / 2 - 5,
  };
}

/** The lane box under a table point for the player, or null. */
export function laneAt(x, y) {
  for (const lane of ['strike', 'ward']) {
    const box = LAYOUT.lanes.player[lane];
    if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) return lane;
  }
  return null;
}
