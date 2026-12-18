// Life totals: heals capped at the side's starting life, damage floored at zero for display, and a
// short history so the results screen can draw how the duel swung.

export function applyHeal(side, amount) {
  const before = side.life;
  side.life = Math.min(side.maxLife, side.life + Math.max(0, amount));
  return side.life - before;
}

export function applyDamage(side, amount) {
  const dealt = Math.max(0, amount);
  side.life -= dealt;
  return dealt;
}

export function recordLife(match) {
  match.lifeHistory.push({ round: match.round, player: Math.max(0, match.sides.player.life), rival: Math.max(0, match.sides.rival.life) });
}

export function isDown(side) {
  return side.life <= 0;
}
