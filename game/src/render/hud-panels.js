// The life and energy read-outs: big plain words ("YOU · LIFE 42", "RIVAL LIFE 30"), a life bar
// that drains with a lagging ghost, and the energy gems you spend on cards.
import { COLORS, FONTS, font } from './palette.js';
import { drawText, roundRect } from './text-kit.js';

/** A heart for the life read-outs. */
export function drawHeart(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.beginPath();
  ctx.moveTo(0, 9);
  ctx.bezierCurveTo(-14, 0, -12, -12, -5, -11);
  ctx.bezierCurveTo(-2, -11, 0, -8, 0, -6);
  ctx.bezierCurveTo(0, -8, 2, -11, 5, -11);
  ctx.bezierCurveTo(12, -12, 14, 0, 0, 9);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.stroke();
  ctx.restore();
}

/** A life bar with the shown value and a lagging ghost value (for the drain effect). */
export function drawLifeBar(ctx, x, y, w, h, life, ghost, maxLife) {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = COLORS.lifeDeep;
  ctx.fill();
  const ghostW = (Math.max(0, ghost) / maxLife) * w;
  const lifeW = (Math.max(0, life) / maxLife) * w;
  if (ghostW > 0) {
    roundRect(ctx, x, y, Math.max(h, ghostW), h, h / 2);
    ctx.fillStyle = '#ffd1a0';
    ctx.fill();
  }
  if (lifeW > 0) {
    roundRect(ctx, x, y, Math.max(h, lifeW), h, h / 2);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#ff8a95');
    g.addColorStop(1, '#d92640');
    ctx.fillStyle = g;
    ctx.fill();
  }
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** Energy gems: filled for energy left, hollow for spent, `max` in all. */
export function drawEnergyGems(ctx, x, y, energy, max, size = 14) {
  const count = Math.max(max, energy);
  for (let i = 0; i < count; i += 1) {
    const gx = x + i * (size * 2 + 5);
    ctx.save();
    ctx.translate(gx, y);
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.rect(-size * 0.7, -size * 0.7, size * 1.4, size * 1.4);
    if (i < energy) {
      ctx.fillStyle = COLORS.energy;
      ctx.shadowColor = COLORS.energy;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = i < energy ? '#e6feff' : 'rgba(55, 224, 240, 0.45)';
    ctx.stroke();
    ctx.restore();
  }
}

/** The framed panel behind a HUD block. */
export function drawPanel(ctx, x, y, w, h, edge = COLORS.panelEdge) {
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = edge;
  ctx.stroke();
}

/** "LIFE 42" in big type with a heart, for either side. */
export function drawLifeNumber(ctx, x, y, life, size = 44, align = 'left') {
  const text = `LIFE ${Math.max(0, Math.round(life))}`;
  ctx.save();
  ctx.font = font(900, size, FONTS.ui);
  const width = ctx.measureText(text).width;
  ctx.restore();
  const left = align === 'left' ? x : x - width;
  drawHeart(ctx, left - size * 0.45, y - size * 0.34, size * 0.62, COLORS.life);
  drawText(ctx, text, left, y, { font: font(900, size, FONTS.ui), color: '#fff3f3', stroke: '#2a0610', strokeWidth: 5 });
}
