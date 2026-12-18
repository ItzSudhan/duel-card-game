// The table itself: a night sky with fixed stars, a moonlit sea-green felt with a gold rim and a
// wave pattern, painted once into a cached bitmap; only a few stars twinkle on top.
import { COLORS } from './palette.js';
import { VIEW_H, VIEW_W } from './canvas-view.js';
import { roundRect } from './text-kit.js';
import { cached } from './offscreen-cache.js';

const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: (i * 733.7) % VIEW_W,
  y: (i * 271.3) % VIEW_H,
  r: 0.6 + ((i * 37) % 10) / 9,
  phase: i * 1.7,
}));

function paintNightSky(ctx) {
  const sky = ctx.createRadialGradient(VIEW_W / 2, VIEW_H * 0.42, 60, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.75);
  sky.addColorStop(0, '#16304a');
  sky.addColorStop(1, COLORS.night);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const star of STARS) {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(star.phase);
    ctx.fillStyle = '#e9f1ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function paintTable(ctx) {
  paintNightSky(ctx);
  const x = 8;
  const y = 104;
  const w = VIEW_W - 16;
  const h = VIEW_H - 112;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 30;
  roundRect(ctx, x, y, w, h, 28);
  ctx.fillStyle = COLORS.rimDark;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, 25);
  ctx.strokeStyle = COLORS.rim;
  ctx.lineWidth = 3;
  ctx.stroke();
  roundRect(ctx, x + 10, y + 10, w - 20, h - 20, 20);
  const felt = ctx.createRadialGradient(VIEW_W / 2, 380, 40, VIEW_W / 2, 420, 720);
  felt.addColorStop(0, COLORS.feltLight);
  felt.addColorStop(0.6, COLORS.felt);
  felt.addColorStop(1, COLORS.feltEdge);
  ctx.fillStyle = felt;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(160, 220, 230, 0.06)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 16; row += 1) {
    ctx.beginPath();
    const baseY = y + 30 + row * 44;
    for (let i = 0; i <= 64; i += 1) {
      const px = x + (i / 64) * w;
      const py = baseY + Math.sin(i * 0.5 + row) * 5;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** A few stars that twinkle over the cached sky. */
function drawTwinkles(ctx, time, maxY = VIEW_H) {
  for (let i = 0; i < STARS.length; i += 9) {
    const star = STARS[i];
    if (star.y > maxY) continue;
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 1.3 + star.phase);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r + 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The night sky behind menus and results (cached; a few stars twinkle). */
export function drawNightSky(ctx, time) {
  ctx.drawImage(cached('sky', VIEW_W, VIEW_H, paintNightSky), 0, 0, VIEW_W, VIEW_H);
  drawTwinkles(ctx, time);
}

/** The felt table with its gold rim over the sky (cached). */
export function drawTable(ctx, time) {
  ctx.drawImage(cached('table', VIEW_W, VIEW_H, paintTable), 0, 0, VIEW_W, VIEW_H);
  drawTwinkles(ctx, time, 100);
}
