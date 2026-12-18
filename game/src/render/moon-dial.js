// The moon dial, Moonwake's signature: the moon in its current phase, ringed by the four suit
// glyphs in phase order, the favoured suit lit with an arrow, and its name and bonus spelled out.
import { MOON_PHASES, phaseAt } from '../rules/moon-phase.js';
import { SUITS } from '../cards/suits.js';
import { drawSuitGlyph } from './suit-glyphs.js';
import { COLORS, FONTS, font } from './palette.js';
import { drawText } from './text-kit.js';
import { cached } from './offscreen-cache.js';

/** A moon disc from the cache: lit 0 new, 1 full, +0.5 waxing (right lit), -0.5 waning (left lit). */
export function drawMoonDisc(ctx, x, y, r, lit, glow = 1) {
  const pad = r * 1.3;
  const size = (r + pad) * 2;
  const bitmap = cached(`moon|${r}|${lit}|${Math.round(glow * 10)}`, size, size, (g) => paintMoonDisc(g, r + pad, r + pad, r, lit, glow));
  ctx.drawImage(bitmap, x - r - pad, y - r - pad, size, size);
}

function paintMoonDisc(ctx, x, y, r, lit, glow) {
  ctx.save();
  ctx.shadowColor = `rgba(255, 240, 200, ${0.55 * glow})`;
  ctx.shadowBlur = r * 0.8;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#1d2740';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, '#fffbe8');
  g.addColorStop(1, '#d9c99a');
  ctx.fillStyle = g;
  if (lit === 1) {
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  } else if (lit !== 0) {
    const right = lit > 0;
    ctx.beginPath();
    ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !right);
    ctx.ellipse(x, y, r * 0.18, r, 0, Math.PI / 2, -Math.PI / 2, !right);
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r - 1, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(120, 110, 80, 0.18)';
  for (const [cx, cy, cr] of [[-0.3, -0.2, 0.16], [0.25, 0.3, 0.12], [0.1, -0.4, 0.08], [-0.15, 0.4, 0.1]]) {
    ctx.beginPath();
    ctx.arc(x + cx * r, y + cy * r, cr * r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The full dial at (x, y) with moon radius r for phase index `moon`; `pulse` 0..1 flashes a change. */
export function drawMoonDial(ctx, x, y, r, moon, time, pulse = 0) {
  const phase = phaseAt(moon);
  const ring = r + 30;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, ring + 19, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(4, 10, 22, 0.55)';
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  MOON_PHASES.forEach((p, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 2;
    const gx = x + Math.cos(angle) * ring;
    const gy = y + Math.sin(angle) * ring;
    const active = i === moon % 4;
    ctx.beginPath();
    ctx.arc(gx, gy, active ? 18 : 14, 0, Math.PI * 2);
    ctx.fillStyle = active ? SUITS[p.suit].color : 'rgba(20, 30, 50, 0.9)';
    ctx.fill();
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.strokeStyle = active ? '#fff6d8' : 'rgba(255,255,255,0.25)';
    ctx.stroke();
    drawSuitGlyph(ctx, p.suit, gx, gy, active ? 24 : 18, active ? { fill: '#fff', outline: SUITS[p.suit].deep, inner: SUITS[p.suit].color } : {});
  });

  drawMoonDisc(ctx, x, y, r, phase.lit, 1);
  if (pulse > 0) {
    ctx.beginPath();
    ctx.arc(x, y, r + 8 + (1 - pulse) * 40, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 230, 160, ${pulse})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  const suit = SUITS[phase.suit];
  drawText(ctx, phase.name, x, y + ring + 46, { font: font(800, 16, FONTS.ui), color: COLORS.ink, align: 'center' });
  drawText(ctx, `${suit.name} +2`, x - 44, y + ring + 74, { font: font(900, 24, FONTS.ui), color: suit.color, stroke: '#061018', strokeWidth: 4 });
  drawSuitGlyph(ctx, phase.suit, x - 62, y + ring + 66, 24);
  void time;
}
