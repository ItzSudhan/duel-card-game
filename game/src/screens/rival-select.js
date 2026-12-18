// CHOOSE YOUR RIVAL: the three tempers side by side, each with its emblem, difficulty, life, deck
// suits and the tell that tells you how to counter it. Click or press 1-3.
import { RIVALS } from '../rival/rival-roster.js';
import { SUITS } from '../cards/suits.js';
import { drawNightSky } from '../render/table-felt.js';
import { drawSuitGlyph } from '../render/suit-glyphs.js';
import { drawHeart } from '../render/hud-panels.js';
import { COLORS, FONTS, font } from '../render/palette.js';
import { drawText, drawWrapped, roundRect } from '../render/text-kit.js';

const COUNTERS = {
  cinder: 'Counter: read its big STRIKE and raise WARD; it rarely guards, so hit back hard.',
  moll: 'Counter: Riptide shreds its walls; Scorch and Wildfire pierce them. Mind the thorns.',
  vesper: 'Counter: watch the moon. Turn it back when its intent leans on the favoured suit.',
};

/** Your record against this rival along the card's foot, and a gold seal in its corner once beaten. */
function drawRecord(ctx, b, record, accent) {
  let label = 'NOT YET FACED';
  if (record.wins > 0) label = `BEATEN ×${record.wins} · FASTEST ${record.fastest} ROUNDS`;
  else if (record.losses > 0) label = `NOT YET BEATEN · ${record.losses} ${record.losses === 1 ? 'TRY' : 'TRIES'}`;
  const beaten = record.wins > 0;
  roundRect(ctx, b.x + 30, b.y + b.h - 44, b.w - 60, 28, 14);
  ctx.fillStyle = beaten ? 'rgba(255, 211, 90, 0.18)' : 'rgba(255, 255, 255, 0.06)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = beaten ? COLORS.gold : 'rgba(255, 255, 255, 0.18)';
  ctx.stroke();
  drawText(ctx, label, b.x + b.w / 2, b.y + b.h - 25, { font: font(800, 13, FONTS.ui), color: beaten ? COLORS.gold : COLORS.inkDim, align: 'center' });
  if (!beaten) return;
  const cx = b.x + b.w - 44;
  const cy = b.y + 44;
  ctx.save();
  ctx.beginPath();
  for (let k = 0; k < 16; k += 1) {
    const a = (k / 16) * Math.PI * 2;
    const r = k % 2 === 0 ? 26 : 21;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#3a2606';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy + 1);
  ctx.lineTo(cx - 2, cy + 8);
  ctx.lineTo(cx + 10, cy - 7);
  ctx.stroke();
  ctx.restore();
}

function box(i) {
  return { x: 80 + i * 384, y: 170, w: 352, h: 520 };
}

export function createRivalSelect(app) {
  let time = 0;
  let hot = -1;
  const pick = (i) => {
    app.sfx.click();
    app.settings.rivalId = RIVALS[i].id;
    app.go('table', { rivalId: RIVALS[i].id });
  };
  return {
    name: 'rivals',
    enter() {},
    update(dt) {
      time += dt;
    },
    draw(ctx) {
      drawNightSky(ctx, time);
      drawText(ctx, 'CHOOSE YOUR RIVAL', 640, 92, { font: font(900, 48, FONTS.title), color: '#fff4d6', align: 'center', stroke: '#1a1030', strokeWidth: 8 });
      drawText(ctx, 'Each rival has a temper you can read in its intent, and a way to beat it', 640, 132, { font: font(600, 18, FONTS.ui), color: COLORS.inkDim, align: 'center' });
      RIVALS.forEach((rival, i) => {
        const b = box(i);
        const suit = SUITS[rival.suit];
        ctx.save();
        if (hot === i) {
          ctx.shadowColor = suit.color;
          ctx.shadowBlur = 30;
        }
        roundRect(ctx, b.x, b.y, b.w, b.h, 22);
        ctx.fillStyle = 'rgba(8, 18, 34, 0.95)';
        ctx.fill();
        ctx.restore();
        roundRect(ctx, b.x, b.y, b.w, b.h, 22);
        ctx.lineWidth = hot === i ? 4 : 2;
        ctx.strokeStyle = suit.color;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(b.x + b.w / 2, b.y + 110, 74, 0, Math.PI * 2);
        ctx.fillStyle = suit.deep;
        ctx.fill();
        drawSuitGlyph(ctx, rival.suit, b.x + b.w / 2, b.y + 110, 100, { glow: suit.color });
        drawText(ctx, `${i + 1}`, b.x + 26, b.y + 40, { font: font(900, 26, FONTS.numeral), color: COLORS.inkFaint });
        drawText(ctx, rival.name, b.x + b.w / 2, b.y + 226, { font: font(900, 28, FONTS.ui), color: suit.color, align: 'center' });
        drawText(ctx, `${rival.title.toUpperCase()} · ${rival.difficulty}`, b.x + b.w / 2, b.y + 254, { font: font(800, 15, FONTS.ui), color: COLORS.ink, align: 'center' });
        drawHeart(ctx, b.x + b.w / 2 - 50, b.y + 286, 20, COLORS.life);
        drawText(ctx, `LIFE ${rival.life}`, b.x + b.w / 2 - 34, b.y + 293, { font: font(900, 20, FONTS.ui), color: '#fff3f3' });
        const suits = Object.keys(rival.deck).sort((a, c) => rival.deck[c].length - rival.deck[a].length);
        suits.forEach((s, k) => drawSuitGlyph(ctx, s, b.x + 96 + k * 54, b.y + 330, k < 2 ? 34 : 24));
        drawWrapped(ctx, rival.blurb, b.x + b.w / 2, b.y + 384, b.w - 44, 21, { font: font(600, 16, FONTS.ui), color: COLORS.ink });
        drawWrapped(ctx, COUNTERS[rival.id], b.x + b.w / 2, b.y + 436, b.w - 44, 20, { font: font(600, 14, FONTS.ui), color: COLORS.gold });
        drawRecord(ctx, b, app.progress.get(rival.id), suit.color);
      });
      drawText(ctx, 'Esc: back to title', 640, 740, { font: font(600, 14, FONTS.ui), color: COLORS.inkFaint, align: 'center' });
    },
    pointerDown(x, y) {
      for (let i = 0; i < RIVALS.length; i += 1) {
        const b = box(i);
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) pick(i);
      }
    },
    pointerMove(x, y) {
      hot = -1;
      for (let i = 0; i < RIVALS.length; i += 1) {
        const b = box(i);
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) hot = i;
      }
    },
    pointerUp() {},
    action({ action, index }) {
      if (action === 'pick' && index < RIVALS.length) pick(index);
      else if (action === 'confirm') pick(Math.max(0, hot));
      else if (action === 'back') app.go('title');
    },
  };
}
