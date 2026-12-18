// The combo banner: when cards combine, a ribbon slams in over the lanes ("COMBO: EMBER + TIDE =
// STEAM +3"), overshoots, holds, then fades. Banners queue so a double combo reads as two beats.
import { COLORS, FONTS, font } from '../render/palette.js';
import { drawText, roundRect } from '../render/text-kit.js';
import { drawSuitGlyph } from '../render/suit-glyphs.js';

const HOLD = 1.25;

export function createBanners() {
  let queue = [];
  let current = null;
  return {
    /** Queue a banner: { title, sub, color, suits?: [a, b], y? } */
    show(banner) {
      queue.push({ ...banner, age: 0 });
    },
    update(dt) {
      if (current === null && queue.length > 0) current = queue.shift();
      if (current) {
        current.age += dt;
        if (current.age > HOLD) current = null;
      }
    },
    busy: () => current !== null || queue.length > 0,
    draw(ctx, cx, cy) {
      if (!current) return;
      const age = current.age;
      const scale = age < 0.14 ? 0.4 + (age / 0.14) * 0.75 : age < 0.26 ? 1.15 - ((age - 0.14) / 0.12) * 0.15 : 1;
      const alpha = age > HOLD - 0.25 ? (HOLD - age) / 0.25 : 1;
      const y = current.y ?? cy;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(cx, y);
      ctx.scale(scale, scale);
      ctx.font = font(900, 34, FONTS.ui);
      const titleW = ctx.measureText(current.title).width;
      const w = Math.max(420, titleW + (current.suits ? 150 : 80));
      const h = current.sub ? 86 : 64;
      ctx.shadowColor = current.color ?? COLORS.gold;
      ctx.shadowBlur = 30;
      roundRect(ctx, -w / 2, -h / 2, w, h, 18);
      ctx.fillStyle = 'rgba(12, 10, 24, 0.94)';
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 4;
      ctx.strokeStyle = current.color ?? COLORS.gold;
      ctx.stroke();
      let tx = 0;
      if (current.suits) {
        drawSuitGlyph(ctx, current.suits[0], -w / 2 + 40, -(current.sub ? 10 : 0), 40);
        drawSuitGlyph(ctx, current.suits[1], w / 2 - 40, -(current.sub ? 10 : 0), 40);
        tx = 0;
      }
      drawText(ctx, current.title, tx, current.sub ? 2 : 12, { font: font(900, 34, FONTS.ui), color: current.color ?? COLORS.gold, align: 'center', stroke: '#000', strokeWidth: 5 });
      if (current.sub) drawText(ctx, current.sub, 0, 30, { font: font(800, 16, FONTS.ui), color: COLORS.ink, align: 'center' });
      ctx.restore();
    },
    /** Jump the current banner to `age` seconds in (staged screenshots). */
    hold(age) {
      if (current === null && queue.length > 0) current = queue.shift();
      if (current) current.age = age;
    },
    clear() {
      queue = [];
      current = null;
    },
  };
}
