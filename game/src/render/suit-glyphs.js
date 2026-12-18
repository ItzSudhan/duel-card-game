// The four suit glyphs, drawn as paths so they stay crisp at any size: EMBER a flame, TIDE a wave
// orb, GROVE a leaf, STORM a lightning bolt. Shape and colour both differ, so suits never rely on text.
import { SUITS } from '../cards/suits.js';

function flamePath(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(0, 0.5 * s);
  ctx.bezierCurveTo(-0.42 * s, 0.48 * s, -0.5 * s, 0.05 * s, -0.24 * s, -0.18 * s);
  ctx.bezierCurveTo(-0.2 * s, -0.02 * s, -0.12 * s, 0.02 * s, -0.08 * s, 0.02 * s);
  ctx.bezierCurveTo(-0.16 * s, -0.22 * s, -0.04 * s, -0.4 * s, 0.06 * s, -0.52 * s);
  ctx.bezierCurveTo(0.08 * s, -0.3 * s, 0.24 * s, -0.24 * s, 0.32 * s, -0.08 * s);
  ctx.bezierCurveTo(0.52 * s, 0.22 * s, 0.38 * s, 0.5 * s, 0, 0.5 * s);
  ctx.closePath();
}

function innerFlamePath(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(0, 0.44 * s);
  ctx.bezierCurveTo(-0.22 * s, 0.42 * s, -0.24 * s, 0.18 * s, -0.08 * s, 0.04 * s);
  ctx.bezierCurveTo(-0.04 * s, 0.14 * s, 0.02 * s, 0.14 * s, 0.04 * s, -0.08 * s);
  ctx.bezierCurveTo(0.14 * s, 0.04 * s, 0.26 * s, 0.2 * s, 0.18 * s, 0.34 * s);
  ctx.bezierCurveTo(0.12 * s, 0.42 * s, 0.06 * s, 0.44 * s, 0, 0.44 * s);
  ctx.closePath();
}

function leafPath(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(-0.42 * s, 0.42 * s);
  ctx.bezierCurveTo(-0.5 * s, -0.1 * s, -0.1 * s, -0.5 * s, 0.46 * s, -0.46 * s);
  ctx.bezierCurveTo(0.5 * s, 0.1 * s, 0.1 * s, 0.5 * s, -0.42 * s, 0.42 * s);
  ctx.closePath();
}

function boltPath(ctx, s) {
  const pts = [[0.12, -0.52], [-0.34, 0.06], [-0.04, 0.06], [-0.16, 0.52], [0.36, -0.1], [0.06, -0.1], [0.22, -0.52]];
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px * s, py * s) : ctx.lineTo(px * s, py * s)));
  ctx.closePath();
}

/**
 * Draw a suit glyph centred at (x, y), `size` tall. Options: outline colour (default the suit's
 * deep colour), fill override, glow.
 */
export function drawSuitGlyph(ctx, suitId, x, y, size, options = {}) {
  const suit = SUITS[suitId];
  const fill = options.fill ?? suit.color;
  const outline = options.outline ?? suit.deep;
  const line = Math.max(1.2, size * 0.07);
  ctx.save();
  ctx.translate(x, y);
  if (options.glow) {
    ctx.shadowColor = options.glow;
    ctx.shadowBlur = size * 0.4;
  }
  ctx.lineJoin = 'round';
  ctx.lineWidth = line;
  ctx.strokeStyle = outline;
  ctx.fillStyle = fill;
  switch (suit.shape) {
    case 'flame':
      flamePath(ctx, size);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
      ctx.fillStyle = options.inner ?? '#ffd08a';
      innerFlamePath(ctx, size);
      ctx.fill();
      break;
    case 'wave': {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.46, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = options.inner ?? '#d8ecff';
      ctx.lineWidth = size * 0.09;
      ctx.lineCap = 'round';
      for (const dy of [-0.02, 0.2]) {
        ctx.beginPath();
        for (let i = 0; i <= 20; i += 1) {
          const px = -0.5 + i / 20;
          const py = dy + Math.sin(px * Math.PI * 3) * 0.06;
          if (i === 0) ctx.moveTo(px * size, py * size);
          else ctx.lineTo(px * size, py * size);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'leaf':
      leafPath(ctx, size);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
      ctx.strokeStyle = options.inner ?? '#d6ffd9';
      ctx.lineWidth = size * 0.06;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-0.3 * size, 0.3 * size);
      ctx.lineTo(0.34 * size, -0.34 * size);
      ctx.stroke();
      break;
    case 'bolt':
      boltPath(ctx, size);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
      break;
    default:
      break;
  }
  ctx.restore();
}
