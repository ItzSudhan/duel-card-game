// The back every hidden card shows: deep indigo, a gold frame and a crescent moon over a wave, so
// the rival's hand and face-down lanes read as cards at a glance.
import { COLORS } from './palette.js';
import { drawCrescent } from './card-face.js';
import { roundRect } from './text-kit.js';

export function drawCardBack(ctx, w, h, options = {}) {
  const k = w / 120;
  const x = -w / 2;
  const y = -h / 2;
  ctx.save();
  ctx.shadowColor = options.glow ?? 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = (options.glow ? 22 : 10) * k;
  ctx.shadowOffsetY = options.glow ? 0 : 4 * k;
  roundRect(ctx, x, y, w, h, 10 * k);
  ctx.fillStyle = COLORS.rim;
  ctx.fill();
  ctx.restore();

  roundRect(ctx, x + 5 * k, y + 5 * k, w - 10 * k, h - 10 * k, 7 * k);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2a2466');
  g.addColorStop(1, '#0d0f2e');
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(201, 163, 90, 0.35)';
  ctx.lineWidth = 1.5 * k;
  for (let i = -8; i < 12; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 16 * k, y);
    ctx.lineTo(x + i * 16 * k + h * 0.7, y + h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + i * 16 * k, y + h);
    ctx.lineTo(x + i * 16 * k + h * 0.7, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, -6 * k, 30 * k, 0, Math.PI * 2);
  ctx.fillStyle = '#121640';
  ctx.fill();
  ctx.lineWidth = 3 * k;
  ctx.strokeStyle = COLORS.rim;
  ctx.stroke();
  drawCrescent(ctx, -4 * k, -6 * k, 20 * k, COLORS.gold);
  ctx.strokeStyle = '#7fb6ff';
  ctx.lineWidth = 3 * k;
  ctx.beginPath();
  for (let i = 0; i <= 16; i += 1) {
    const px = x + 16 * k + (i / 16) * (w - 32 * k);
    const py = y + h - 34 * k + Math.sin(i * 0.9) * 4 * k;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}
