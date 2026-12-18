// The rival's speech bubble beside its hand: a cream balloon with a tail pointing back at the rival,
// its line in italic serif. It pops in with a small overshoot when a new line arrives.
import { FONTS } from './palette.js';
import { roundRect, wrapLines } from './text-kit.js';

/** Pop-in scale for a bubble `age` seconds old: 0 → overshoot → 1 over about a quarter second. */
function popScale(age) {
  if (age >= 0.32) return 1;
  const k = Math.max(0, age) / 0.32;
  return 1 + 0.12 * Math.sin(k * Math.PI) - (1 - k) * (1 - k);
}

/**
 * @param box { x, y, w, h } the balloon; the tail leaves its left edge towards (tailX, tailY)
 * @param accent the rival's suit colour, used for the rim and the name tab
 */
export function drawSpeechBubble(ctx, box, text, age, accent, tailX, tailY) {
  if (!text) return;
  const s = popScale(age);
  if (s <= 0.02) return;
  ctx.save();
  ctx.translate(box.x, box.y + box.h / 2);
  ctx.scale(s, s);
  ctx.translate(-box.x, -(box.y + box.h / 2));

  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#fff5df';
  ctx.beginPath();
  ctx.moveTo(box.x + 2, box.y + box.h * 0.36);
  ctx.lineTo(tailX, tailY);
  ctx.lineTo(box.x + 2, box.y + box.h * 0.66);
  ctx.closePath();
  ctx.fill();
  roundRect(ctx, box.x, box.y, box.w, box.h, 16);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = accent;
  ctx.stroke();

  ctx.font = `italic 700 16px ${FONTS.title}`;
  ctx.fillStyle = '#2a1a10';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = wrapLines(ctx, `“${text}”`, box.w - 26).slice(0, 2);
  const lineH = 20;
  const top = box.y + box.h / 2 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => ctx.fillText(line, box.x + box.w / 2, top + i * lineH));
  ctx.restore();
}
