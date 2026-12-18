// Fans the player's hand along the bottom of the table: an arc with a slight tilt per card, the
// hovered card lifted, straightened and enlarged, the picked card raised with a gold glow.
import { LAYOUT } from './table-layout.js';

/**
 * Target transforms for `count` hand cards.
 * @returns {Array<{x:number,y:number,rot:number,scale:number,z:number}>}
 */
export function handTargets(count, hoverIndex = -1, pickedIndex = -1) {
  const hand = LAYOUT.hand;
  const spacing = Math.min(116, 640 / Math.max(1, count));
  const mid = (count - 1) / 2;
  const targets = [];
  for (let i = 0; i < count; i += 1) {
    const offset = i - mid;
    let x = hand.cx + offset * spacing;
    let y = hand.y + offset * offset * 3.2;
    let rot = offset * 0.055;
    let scale = 1;
    let z = 100 + i;
    if (i === pickedIndex) {
      y -= 44;
      rot = 0;
      scale = 1.06;
      z = 300;
    }
    if (i === hoverIndex) {
      y = hand.y - 58;
      rot = 0;
      scale = 1.14;
      z = 400;
    }
    if (hoverIndex !== -1 && i !== hoverIndex) x += Math.sign(i - hoverIndex) * 18;
    targets.push({ x, y, rot, scale, z });
  }
  return targets;
}

/** Which hand card a point is over, testing from the top-most card down; -1 for none. */
export function handIndexAt(px, py, sprites) {
  let best = -1;
  let bestZ = -Infinity;
  sprites.forEach((sprite, i) => {
    if (!sprite) return;
    const cos = Math.cos(-sprite.rot);
    const sin = Math.sin(-sprite.rot);
    const dx = px - sprite.x;
    const dy = py - sprite.y;
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;
    const hw = (LAYOUT.hand.w * sprite.scale) / 2;
    const hh = (LAYOUT.hand.h * sprite.scale) / 2;
    if (Math.abs(lx) <= hw && Math.abs(ly) <= hh && sprite.z > bestZ) {
      best = i;
      bestZ = sprite.z;
    }
  });
  return best;
}
