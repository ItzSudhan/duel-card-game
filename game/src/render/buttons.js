// Buttons drawn on the canvas (END TURN, menu items, results actions) and the test for whether a
// point is on one. A button is `{ x, y, w, h, label, hint }`.
import { COLORS, FONTS, font } from './palette.js';
import { drawText, roundRect } from './text-kit.js';

export function drawButton(ctx, button, options = {}) {
  const hot = options.hot ?? false;
  const disabled = options.disabled ?? false;
  const { x, y, w, h } = button;
  ctx.save();
  if (hot && !disabled) {
    ctx.shadowColor = 'rgba(255, 211, 90, 0.8)';
    ctx.shadowBlur = 20;
  }
  roundRect(ctx, x, y, w, h, Math.min(18, h / 2));
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (disabled) {
    g.addColorStop(0, '#3a414c');
    g.addColorStop(1, '#22262d');
  } else if (options.primary) {
    g.addColorStop(0, hot ? '#ffe38f' : '#ffd35a');
    g.addColorStop(1, '#c98b1c');
  } else {
    g.addColorStop(0, hot ? '#2d5f7a' : '#1d4258');
    g.addColorStop(1, '#0d2333');
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, Math.min(18, h / 2));
  ctx.lineWidth = 2;
  ctx.strokeStyle = options.primary ? '#fff1c2' : COLORS.panelEdge;
  ctx.stroke();
  const size = options.size ?? Math.min(24, h * 0.36);
  const color = disabled ? '#8a929c' : options.primary ? '#2b1a02' : COLORS.ink;
  const hasHint = Boolean(button.hint);
  drawText(ctx, button.label, x + w / 2, y + h / 2 + size * 0.36 - (hasHint ? 7 : 0), { font: font(900, size, FONTS.ui), color, align: 'center' });
  if (hasHint) drawText(ctx, button.hint, x + w / 2, y + h / 2 + size * 0.36 + 12, { font: font(700, 12, FONTS.ui), color: options.primary ? '#5a3a08' : COLORS.inkDim, align: 'center' });
}

export function hitButton(button, x, y) {
  return x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h;
}
