// Floating numbers: "-12" over a life total when a blow lands, "+3" in green for heals, popping in
// large and drifting up as they fade.
import { FONTS, font } from '../render/palette.js';
import { drawText } from '../render/text-kit.js';

export function createFloaters() {
  let list = [];
  return {
    add(x, y, text, color, size = 46, delay = 0) {
      list.push({ x, y, text, color, size, age: -delay, life: 1.6 });
    },
    update(dt) {
      for (const f of list) f.age += dt;
      list = list.filter((f) => f.age < f.life);
    },
    draw(ctx) {
      for (const f of list) {
        if (f.age < 0) continue;
        const t = f.age / f.life;
        const pop = f.age < 0.12 ? 0.5 + (f.age / 0.12) * 0.8 : 1.3 - Math.min(0.3, (f.age - 0.12) * 1.5);
        ctx.save();
        ctx.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : 1;
        ctx.translate(f.x, f.y - t * 50);
        ctx.scale(pop, pop);
        drawText(ctx, f.text, 0, 0, { font: font(900, f.size, FONTS.ui), color: f.color, align: 'center', stroke: '#14040a', strokeWidth: 6 });
        ctx.restore();
      }
    },
    /** Jump every floater forward (staged screenshots). */
    advance(seconds) {
      for (const f of list) f.age += seconds;
    },
    clear: () => {
      list = [];
    },
  };
}
