// First-duel coaching: a small gold-rimmed note with a pulsing arrow pointing at what to do next.
// It never blocks input; the table screen decides which note shows and when it goes away.
import { COLORS, FONTS, font } from './palette.js';
import { drawText, roundRect } from './text-kit.js';

function arrow(ctx, from, to, pulse) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  ctx.save();
  ctx.translate(from.x, from.y);
  ctx.rotate(angle);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -pulse * 26;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(len - 12, 0);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.moveTo(len, 0);
  ctx.lineTo(len - 16, -8);
  ctx.lineTo(len - 16, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * @param note { box, lines, from, to, step } box {x,y,w,h}; lines of text; arrow from → to; step like "1/2"
 * @param time seconds, for the pulse
 */
export function drawCoachMark(ctx, note, time) {
  const { box } = note;
  const pulse = time % 1;
  arrow(ctx, note.from, note.to, pulse);
  ctx.save();
  ctx.shadowColor = 'rgba(255, 211, 90, 0.35)';
  ctx.shadowBlur = 10 + Math.sin(time * 4) * 6;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fillStyle = 'rgba(14, 12, 28, 0.94)';
  ctx.fill();
  ctx.restore();
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  drawText(ctx, `FIRST DUEL ${note.step}`, box.x + 14, box.y + 18, { font: font(900, 11, FONTS.ui), color: COLORS.gold });
  note.lines.forEach((line, i) => {
    drawText(ctx, line, box.x + 14, box.y + 38 + i * 18, { font: font(700, 14, FONTS.ui), color: COLORS.ink });
  });
}

/** The note for this moment of the first round, or null. `placed` is how many cards you have in lanes. */
export function coachNote(placed) {
  if (placed === 0) {
    return {
      step: '1/2',
      box: { x: 360, y: 520, w: 520, h: 64 },
      lines: ['The rival has committed: its INTENT ribbon says what it will do.', 'Drag cards up into STRIKE (hits it) or WARD (blocks it).'],
      from: { x: 640, y: 520 },
      to: { x: 640, y: 492 },
    };
  }
  return {
    step: '2/2',
    box: { x: 360, y: 520, w: 520, h: 64 },
    lines: ['Spend your energy, then press END TURN (or Space).', 'Both sides reveal and the lanes clash.'],
    from: { x: 880, y: 552 },
    to: { x: 1050, y: 716 },
  };
}
