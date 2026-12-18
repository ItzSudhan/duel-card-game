// The victory flourish: a fountain of real cards from your deck flung up from the bottom of the
// screen, tumbling and flipping, with confetti in the four suit colours. Defeat gets falling ash.
import { cardById } from '../cards/card-catalog.js';
import { drawBackCached, drawFaceCached } from '../render/card-cache.js';
import { flipView } from './flip-tween.js';

export function createFountain(rng) {
  let cards = [];
  let bits = [];
  return {
    /** Fling `ids` (catalog card ids) up from (x, y), and confetti in `colors`. */
    launch(ids, x, y, colors) {
      ids.forEach((id, i) => {
        const left = i % 2 === 0;
        const angle = -Math.PI / 2 + (left ? 0.32 : -0.32) + (rng() - 0.5) * 0.3;
        const speed = 900 + rng() * 260;
        cards.push({ id, x: left ? 110 + rng() * 60 : 1170 - rng() * 60, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, rot: rng() * 0.6 - 0.3, spin: (rng() - 0.5) * 3, flip: rng() * 0.3, flipSpeed: 0.15 + rng() * 0.2, age: -Math.floor(i / 2) * 0.12 });
      });
      void x;
      for (let i = 0; i < 160; i += 1) {
        const angle = -Math.PI / 2 + (rng() - 0.5) * 2.2;
        const speed = 300 + rng() * 700;
        bits.push({ x: x + (rng() - 0.5) * 500, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, rot: rng() * 6, spin: (rng() - 0.5) * 14, color: colors[i % colors.length], age: -rng() * 0.6, w: 6 + rng() * 8 });
      }
    },
    /** Grey ash drifting down for a defeat. */
    ash(width, count) {
      for (let i = 0; i < count; i += 1) {
        bits.push({ x: rng() * width, y: -20 - rng() * 600, vx: (rng() - 0.5) * 30, vy: 40 + rng() * 60, rot: rng() * 6, spin: (rng() - 0.5) * 3, color: i % 3 === 0 ? '#ff7a4a' : '#7d7f88', age: 0, w: 3 + rng() * 5, slow: true });
      }
    },
    update(dt) {
      for (const c of cards) {
        c.age += dt;
        if (c.age < 0) continue;
        c.vy += 900 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.spin * dt;
        c.flip += c.flipSpeed * dt;
      }
      for (const b of bits) {
        b.age += dt;
        if (b.age < 0) continue;
        if (!b.slow) b.vy += 500 * dt;
        b.vx *= b.slow ? 1 : 1 - 0.8 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.spin * dt;
      }
      cards = cards.filter((c) => c.y < 1100);
      bits = bits.filter((b) => b.y < 900);
    },
    /** Everything at once (cards over confetti). */
    draw(ctx) {
      this.drawConfetti(ctx);
      this.drawCards(ctx);
    },
    /** Confetti and ash only: the results screen draws these in front of its panels. */
    drawConfetti(ctx) {
      for (const b of bits) {
        if (b.age < 0) continue;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2);
        ctx.restore();
      }
    },
    /** The tumbling cards only: drawn behind the results panels so the stats stay readable. */
    drawCards(ctx) {
      for (const c of cards) {
        if (c.age < 0) continue;
        const view = flipView(0.5 + 0.5 * Math.cos(c.flip * Math.PI));
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(view.scaleX * 0.8, 0.8);
        if (view.front) drawFaceCached(ctx, cardById(c.id), 120, 168);
        else drawBackCached(ctx, 120, 168);
        ctx.restore();
      }
    },
    /** Run the fountain forward in small steps (staged screenshots). */
    advance(seconds, step = 1 / 60) {
      for (let t = 0; t < seconds; t += step) this.update(step);
    },
    clear() {
      cards = [];
      bits = [];
    },
  };
}
