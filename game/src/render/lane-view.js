// Draws a lane: its frame tinted for STRIKE (red, sword) or WARD (blue, shield), the empty slots
// cards snap into, the lane's name and its live total, and the combo chips it has formed.
import { COLORS, FONTS, font } from './palette.js';
import { drawText, roundRect } from './text-kit.js';
import { drawSuitGlyph } from './suit-glyphs.js';
import { laneSlot } from './table-layout.js';
import { LANE_MAX } from '../core/game-config.js';

export function drawSwordIcon(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = color;
  ctx.fillRect(-s * 0.09, -s * 0.5, s * 0.18, s * 0.72);
  ctx.beginPath();
  ctx.moveTo(-s * 0.09, -s * 0.5);
  ctx.lineTo(0, -s * 0.66);
  ctx.lineTo(s * 0.09, -s * 0.5);
  ctx.fill();
  ctx.fillRect(-s * 0.3, s * 0.2, s * 0.6, s * 0.1);
  ctx.fillRect(-s * 0.06, s * 0.28, s * 0.12, s * 0.26);
  ctx.restore();
}

export function drawShieldIcon(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.5);
  ctx.lineTo(s * 0.42, -s * 0.34);
  ctx.quadraticCurveTo(s * 0.42, s * 0.24, 0, s * 0.52);
  ctx.quadraticCurveTo(-s * 0.42, s * 0.24, -s * 0.42, -s * 0.34);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

/**
 * @param box lane rectangle
 * @param options { side, lane, title, total, hidden, target (drop highlight), sub }
 */
export function drawLaneFrame(ctx, box, options) {
  const strike = options.lane === 'strike';
  const tint = strike ? COLORS.strike : COLORS.ward;
  roundRect(ctx, box.x, box.y, box.w, box.h, 14);
  ctx.fillStyle = strike ? 'rgba(80, 18, 10, 0.42)' : 'rgba(10, 34, 80, 0.42)';
  ctx.fill();
  ctx.lineWidth = options.target ? 4 : 2;
  ctx.strokeStyle = options.target ? COLORS.gold : strike ? 'rgba(255, 106, 77, 0.6)' : 'rgba(95, 178, 255, 0.6)';
  ctx.stroke();

  const card = options.side === 'player' ? { w: 104, h: 146 } : { w: 86, h: 120 };
  for (let i = 0; i < LANE_MAX; i += 1) {
    const slot = laneSlot(options.side, options.lane, i);
    roundRect(ctx, slot.x - card.w / 2, slot.y - card.h / 2, card.w, card.h, 9);
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const headY = box.y + 4;
  roundRect(ctx, box.x + 8, headY, box.w - 16, 22, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
  if (strike) drawSwordIcon(ctx, box.x + 22, headY + 11, 18, tint);
  else drawShieldIcon(ctx, box.x + 22, headY + 11, 17, tint);
  drawText(ctx, options.title, box.x + 36, headY + 17, { font: font(800, 14, FONTS.ui), color: tint });
  if (options.sub) drawText(ctx, options.sub, box.x + box.w / 2 + 34, headY + 16, { font: font(700, 12, FONTS.ui), color: COLORS.inkDim, align: 'center' });
  if (options.total !== undefined) {
    drawText(ctx, String(options.total), box.x + box.w - 16, headY + 19, {
      font: font(900, 22, FONTS.ui), color: '#fff', align: 'right', stroke: strike ? '#5a0d05' : '#082252', strokeWidth: 4,
    });
  }
}

/** Combo chips in a row starting at (x, y): reaction chips show their two suit glyphs. */
export function drawChips(ctx, chips, x, y, options = {}) {
  let cx = x;
  const scale = options.scale ?? 1;
  for (const chip of chips) {
    const label = `${chip.label} ${chip.text}`;
    ctx.save();
    ctx.font = font(900, 13 * scale, FONTS.ui);
    const tw = ctx.measureText(label).width;
    ctx.restore();
    const glyphs = chip.suits ? 34 * scale : 0;
    const w = tw + 18 * scale + glyphs;
    const h = 22 * scale;
    roundRect(ctx, cx, y, w, h, h / 2);
    ctx.fillStyle = chip.kind === 'reaction' ? 'rgba(255, 211, 90, 0.95)' : 'rgba(240, 246, 255, 0.95)';
    ctx.fill();
    let tx = cx + 9 * scale;
    if (chip.suits) {
      drawSuitGlyph(ctx, chip.suits[0], tx + 7 * scale, y + h / 2, 14 * scale);
      drawSuitGlyph(ctx, chip.suits[1], tx + 22 * scale, y + h / 2, 14 * scale);
      tx += glyphs;
    }
    drawText(ctx, label, tx, y + h * 0.72, { font: font(900, 13 * scale, FONTS.ui), color: '#1a1206' });
    cx += w + 6 * scale;
  }
  return cx - x;
}
