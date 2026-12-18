// Deck and discard piles: a short stack of card backs (or the top discarded face) with the count
// in plain words beneath ("DECK 14", "DISCARD 6").
import { cardById } from '../cards/card-catalog.js';
import { drawBackCached, drawFaceCached } from './card-cache.js';
import { COLORS, FONTS, font } from './palette.js';
import { drawText, roundRect } from './text-kit.js';

export function drawPile(ctx, x, y, w, h, label, cards, faceUp, moonSuit) {
  const layers = Math.min(4, Math.ceil(cards.length / 4));
  if (cards.length === 0) {
    roundRect(ctx, x - w / 2, y - h / 2, w, h, 8);
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (let i = 0; i < layers; i += 1) {
    ctx.save();
    ctx.translate(x - i * 1.5, y - i * 2.5);
    const top = i === layers - 1;
    if (faceUp && top) drawFaceCached(ctx, cardById(cards[cards.length - 1].id), w, h, { moonSuit });
    else drawBackCached(ctx, w, h);
    ctx.restore();
  }
  drawText(ctx, `${label} ${cards.length}`, x, y + h / 2 + 22, { font: font(900, 15, FONTS.ui), color: COLORS.ink, align: 'center', stroke: '#041018', strokeWidth: 4 });
}
