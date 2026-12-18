// Draws a card's face, centred on the current origin: suit-coloured frame, a big value numeral, the
// cost gem, the suit glyph large in the art window, the name and the rules text. Sized for reading
// at thumbnail scale: the numeral, gem and glyph are the biggest things on it.
import { SUITS } from '../cards/suits.js';
import { COLORS, FONTS, font } from './palette.js';
import { drawSuitGlyph } from './suit-glyphs.js';
import { drawText, drawWrapped, roundRect } from './text-kit.js';

export const CARD_W = 120;
export const CARD_H = 168;

/** The energy cost gem: a faceted cyan hexagon with the number in it. */
export function drawCostGem(ctx, x, y, r, cost) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(x, y - r, x, y + r);
  g.addColorStop(0, '#9ff6ff');
  g.addColorStop(0.5, COLORS.energy);
  g.addColorStop(1, '#0b7f91');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.16);
  ctx.strokeStyle = COLORS.energyDeep;
  ctx.stroke();
  ctx.restore();
  drawText(ctx, String(cost), x, y + r * 0.42, { font: font(900, r * 1.25, FONTS.numeral), color: '#05313a', align: 'center' });
}

/** A small crescent used for the moon's +2 badge. */
export function drawCrescent(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65, false);
  ctx.arc(x + r * 0.45, y - r * 0.05, r * 0.82, Math.PI * 1.55, Math.PI * 0.45, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * @param card catalog card data
 * @param options { moonSuit, selected, dim, glow, bonus }
 */
export function drawCardFace(ctx, card, w, h, options = {}) {
  const k = w / CARD_W;
  const suit = SUITS[card.suit];
  const x = -w / 2;
  const y = -h / 2;
  const favoured = options.moonSuit === card.suit;

  ctx.save();
  ctx.shadowColor = options.selected ? 'rgba(255, 211, 90, 0.95)' : favoured ? 'rgba(255, 230, 150, 0.7)' : 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = (options.selected ? 26 : favoured ? 18 : 12) * k;
  ctx.shadowOffsetY = options.selected ? 0 : 5 * k;
  roundRect(ctx, x, y, w, h, 10 * k);
  ctx.fillStyle = suit.color;
  ctx.fill();
  ctx.restore();

  // Parchment body.
  roundRect(ctx, x + 5 * k, y + 5 * k, w - 10 * k, h - 10 * k, 7 * k);
  const body = ctx.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, COLORS.parchment);
  body.addColorStop(1, COLORS.parchmentShade);
  ctx.fillStyle = body;
  ctx.fill();

  // Art window with the big glyph.
  const ax = x + 10 * k;
  const ay = y + 46 * k;
  const aw = w - 20 * k;
  const ah = 64 * k;
  roundRect(ctx, ax, ay, aw, ah, 6 * k);
  const art = ctx.createRadialGradient(0, ay + ah / 2, 2 * k, 0, ay + ah / 2, aw * 0.7);
  art.addColorStop(0, suit.pale);
  art.addColorStop(1, suit.color);
  ctx.fillStyle = art;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2 * k;
  for (let i = -6; i <= 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, ay + ah / 2);
    ctx.lineTo(Math.cos(i * 0.5) * aw, ay + ah / 2 + Math.sin(i * 0.5) * aw);
    ctx.stroke();
  }
  ctx.restore();
  drawSuitGlyph(ctx, card.suit, 0, ay + ah / 2 + 1 * k, 54 * k, { glow: 'rgba(255,255,255,0.6)' });

  // Value numeral, top left, with a small glyph under it.
  drawText(ctx, String(card.value), x + 23 * k, y + 41 * k, {
    font: font(900, 40 * k, FONTS.numeral), color: suit.deep, align: 'center', stroke: '#fffaf0', strokeWidth: 3 * k,
  });
  drawSuitGlyph(ctx, card.suit, x + 50 * k, y + 24 * k, 17 * k);

  // Cost gem, top right.
  drawCostGem(ctx, x + w - 22 * k, y + 24 * k, 15 * k, card.cost);

  // Name and rules text.
  drawText(ctx, card.name.toUpperCase(), 0, y + 125 * k, {
    font: font(800, 11 * k, FONTS.condensed), color: suit.deep, align: 'center', maxWidth: w - 16 * k,
  });
  drawWrapped(ctx, card.text, 0, y + 139 * k, w - 18 * k, 10.5 * k, { font: font(600, 9.2 * k, FONTS.ui), color: '#3b3226', maxLines: 2 });

  if (favoured) {
    const bx = 0;
    const by = ay + 2 * k;
    roundRect(ctx, bx - 20 * k, by - 9 * k, 40 * k, 17 * k, 8 * k);
    ctx.fillStyle = 'rgba(14, 22, 40, 0.92)';
    ctx.fill();
    drawCrescent(ctx, bx - 9 * k, by, 6 * k, COLORS.gold);
    drawText(ctx, '+2', bx + 6 * k, by + 5 * k, { font: font(900, 13 * k, FONTS.ui), color: COLORS.gold, align: 'center' });
  }
  if (options.dim) {
    roundRect(ctx, x, y, w, h, 10 * k);
    ctx.fillStyle = 'rgba(5, 10, 20, 0.5)';
    ctx.fill();
  }
  if (options.selected) {
    roundRect(ctx, x - 2 * k, y - 2 * k, w + 4 * k, h + 4 * k, 11 * k);
    ctx.lineWidth = 3 * k;
    ctx.strokeStyle = COLORS.gold;
    ctx.stroke();
  }
}
