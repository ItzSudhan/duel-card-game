// Decides a finished duel: the side left standing wins; if both fall in the same round the one
// with more life left wins, and an exact tie goes to the rival (the tide takes you both).
import { isDown } from './life-tracker.js';
import { ROUND_LIMIT } from '../core/game-config.js';

/** 'win', 'loss' or null while the duel goes on. */
export function checkOutcome(match) {
  const player = match.sides.player;
  const rival = match.sides.rival;
  const playerDown = isDown(player);
  const rivalDown = isDown(rival);
  if (!playerDown && !rivalDown && match.round < ROUND_LIMIT) return null;
  if (playerDown && !rivalDown) return 'loss';
  if (rivalDown && !playerDown) return 'win';
  return player.life > rival.life ? 'win' : 'loss';
}
