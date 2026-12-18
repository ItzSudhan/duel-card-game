// "LAST MOVES": the most recent log lines in a framed panel on the right of the table, coloured by
// tone (your hits green, the rival's red, combos gold, the moon pale).
import { COLORS, FONTS, font } from './palette.js';
import { drawText, wrapLines } from './text-kit.js';
import { drawPanel } from './hud-panels.js';

const TONES = { good: COLORS.good, bad: '#ff8c8c', combo: COLORS.gold, moon: '#dfe8ff', rival: '#ffb3a3', info: COLORS.inkDim };

export function drawLogPanel(ctx, box, entries, round) {
  drawPanel(ctx, box.x, box.y, box.w, box.h);
  drawText(ctx, 'LAST MOVES', box.x + 14, box.y + 26, { font: font(900, 15, FONTS.ui), color: COLORS.gold });
  drawText(ctx, `ROUND ${round}`, box.x + box.w - 14, box.y + 26, { font: font(900, 15, FONTS.ui), color: COLORS.ink, align: 'right' });
  ctx.save();
  ctx.font = font(600, 12.5, FONTS.ui);
  const lines = [];
  for (const entry of entries) {
    for (const line of wrapLines(ctx, entry.text, box.w - 30)) lines.push({ line, tone: entry.tone });
  }
  ctx.restore();
  const max = Math.floor((box.h - 46) / 17);
  const shown = lines.slice(-max);
  shown.forEach((item, i) => {
    drawText(ctx, item.line, box.x + 14, box.y + 52 + i * 17, { font: font(600, 12.5, FONTS.ui), color: TONES[item.tone] ?? COLORS.inkDim });
  });
}
