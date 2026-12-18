// Dealing with weight: new cards leave the deck face down one after another, spin out on the way,
// and only turn face up once they land in the hand (the rival's stay face down).

export const DEAL_STAGGER = 0.09;

/**
 * Start each new card at its deck pile, face down and tilted, with a staggered delay; the sprite
 * springs to the hand target the table gives it on the next layout pass.
 */
export function dealFromPile(bank, uids, pile, startDelay = 0) {
  uids.forEach((uid, i) => {
    const sprite = bank.ensure(uid, { x: pile.x, y: pile.y, rot: -0.5, scale: 0.75, face: 0 });
    sprite.x = pile.x;
    sprite.y = pile.y;
    sprite.rot = -0.5 - i * 0.05;
    sprite.scale = 0.75;
    sprite.face = 0;
    sprite.vx = sprite.vy = sprite.vr = sprite.vs = sprite.vf = 0;
    sprite.delay = startDelay + i * DEAL_STAGGER;
  });
  return startDelay + uids.length * DEAL_STAGGER;
}

/** Send swept lane cards to a discard pile with a small stagger. */
export function sweepToPile(bank, uids, pile, startDelay = 0) {
  uids.forEach((uid, i) => {
    const sprite = bank.get(uid);
    if (!sprite) return;
    sprite.delay = startDelay + i * 0.05;
    sprite.tx = pile.x;
    sprite.ty = pile.y;
    sprite.trot = 0.2;
    sprite.tscale = 0.73;
  });
}
