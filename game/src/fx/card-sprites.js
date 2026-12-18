// Every card on the table is a sprite that springs toward where the rules say it belongs: slightly
// underdamped, so cards slide in with weight, overshoot a hair and snap into their slot. A sprite
// also eases its face (0 back, 1 front) which is what makes cards flip.

const POS_K = 210;
const POS_C = 23;
const FACE_K = 140;
const FACE_C = 22;

function channel(sprite, key, velocity, target, k, c, dt) {
  const a = k * (sprite[target] - sprite[key]) - c * sprite[velocity];
  sprite[velocity] += a * dt;
  sprite[key] += sprite[velocity] * dt;
}

export function createSpriteBank() {
  const sprites = new Map();
  const bank = {
    /** The sprite for `uid`, created at `init` (or the origin) the first time. */
    ensure(uid, init = {}) {
      let sprite = sprites.get(uid);
      if (!sprite) {
        sprite = {
          uid, x: 0, y: 0, rot: 0, scale: 1, face: 0, z: 0, delay: 0,
          vx: 0, vy: 0, vr: 0, vs: 0, vf: 0,
          tx: 0, ty: 0, trot: 0, tscale: 1, tface: 0, ...init,
        };
        if (init.tx === undefined) {
          sprite.tx = sprite.x;
          sprite.ty = sprite.y;
          sprite.trot = sprite.rot;
          sprite.tscale = sprite.scale;
          sprite.tface = sprite.face;
        }
        sprites.set(uid, sprite);
      }
      return sprite;
    },
    get: (uid) => sprites.get(uid),
    has: (uid) => sprites.has(uid),
    /** Point a sprite at a new resting place. */
    aim(uid, target) {
      const sprite = bank.ensure(uid, { x: target.x, y: target.y, rot: target.rot ?? 0, scale: target.scale ?? 1, face: target.face ?? 1 });
      sprite.tx = target.x;
      sprite.ty = target.y;
      sprite.trot = target.rot ?? 0;
      sprite.tscale = target.scale ?? 1;
      if (target.face !== undefined) sprite.tface = target.face;
      if (target.z !== undefined) sprite.z = target.z;
      return sprite;
    },
    /** Jump a sprite to its target at once (staged screenshots, resets). */
    settle(uid) {
      const s = sprites.get(uid);
      if (!s) return;
      s.x = s.tx; s.y = s.ty; s.rot = s.trot; s.scale = s.tscale; s.face = s.tface;
      s.vx = s.vy = s.vr = s.vs = s.vf = 0;
      s.delay = 0;
    },
    settleAll() {
      for (const uid of sprites.keys()) bank.settle(uid);
    },
    update(dt) {
      for (const s of sprites.values()) {
        if (s.delay > 0) {
          s.delay -= dt;
          continue;
        }
        channel(s, 'x', 'vx', 'tx', POS_K, POS_C, dt);
        channel(s, 'y', 'vy', 'ty', POS_K, POS_C, dt);
        channel(s, 'rot', 'vr', 'trot', POS_K, POS_C, dt);
        channel(s, 'scale', 'vs', 'tscale', POS_K * 1.4, POS_C * 1.1, dt);
        channel(s, 'face', 'vf', 'tface', FACE_K, FACE_C, dt);
      }
    },
    /** True while some sprite is still far from rest. */
    moving() {
      for (const s of sprites.values()) {
        if (s.delay > 0 || Math.abs(s.tx - s.x) > 2 || Math.abs(s.ty - s.y) > 2 || Math.abs(s.tface - s.face) > 0.05) return true;
      }
      return false;
    },
    remove: (uid) => sprites.delete(uid),
    clear: () => sprites.clear(),
    all: () => [...sprites.values()],
  };
  return bank;
}
