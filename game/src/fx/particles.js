// Sparks and motes: bursts in a suit's colour when combos fire and blows land, with gravity, drag
// and fade. One pool, updated and drawn by the table and the results screens.

export function createParticles(rng = Math.random) {
  let list = [];
  return {
    /** A burst of `count` particles at (x, y). */
    burst(x, y, options = {}) {
      const count = options.count ?? 24;
      for (let i = 0; i < count; i += 1) {
        const angle = options.angle !== undefined ? options.angle + (rng() - 0.5) * (options.spread ?? 1) : rng() * Math.PI * 2;
        const speed = (options.speed ?? 260) * (0.35 + rng() * 0.65);
        list.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: (options.life ?? 0.8) * (0.6 + rng() * 0.4),
          age: 0,
          size: (options.size ?? 4) * (0.6 + rng() * 0.8),
          color: Array.isArray(options.color) ? options.color[i % options.color.length] : options.color ?? '#fff',
          gravity: options.gravity ?? 300,
          shape: options.shape ?? 'dot',
          spin: (rng() - 0.5) * 10,
          rot: rng() * 6,
        });
      }
    },
    update(dt) {
      for (const p of list) {
        p.age += dt;
        p.vy += p.gravity * dt;
        p.vx *= 1 - 1.2 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
      }
      list = list.filter((p) => p.age < p.life);
    },
    draw(ctx) {
      for (const p of list) {
        const t = 1 - p.age / p.life;
        ctx.globalAlpha = Math.max(0, Math.min(1, t * 1.5));
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
    count: () => list.length,
    clear: () => {
      list = [];
    },
  };
}
