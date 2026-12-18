// Draws cards from cached bitmaps: each face (per card, size and highlight state) and the back are
// rendered once with their shadows and glows, then stamped wherever a card appears.
import { cached } from './offscreen-cache.js';
import { drawCardFace } from './card-face.js';
import { drawCardBack } from './card-back.js';

const PAD = 26;

/** Draw a card face centred on the origin, as drawCardFace would, from the cache. */
export function drawFaceCached(ctx, card, w, h, options = {}) {
  const key = `face|${card.id}|${w}|${h}|${options.moonSuit === card.suit ? 1 : 0}|${options.selected ? 1 : 0}|${options.dim ? 1 : 0}`;
  const bitmap = cached(key, w + PAD * 2, h + PAD * 2, (g) => {
    g.translate(PAD + w / 2, PAD + h / 2);
    drawCardFace(g, card, w, h, options);
  });
  ctx.drawImage(bitmap, -w / 2 - PAD, -h / 2 - PAD, w + PAD * 2, h + PAD * 2);
}

/** Draw a card back centred on the origin from the cache. */
export function drawBackCached(ctx, w, h, options = {}) {
  const key = `back|${w}|${h}|${options.glow ?? ''}`;
  const bitmap = cached(key, w + PAD * 2, h + PAD * 2, (g) => {
    g.translate(PAD + w / 2, PAD + h / 2);
    drawCardBack(g, w, h, options);
  });
  ctx.drawImage(bitmap, -w / 2 - PAD, -h / 2 - PAD, w + PAD * 2, h + PAD * 2);
}
