// What the rival says when it commits. Each temper has its own lines for each mood of its intent
// (ATTACK, GUARD, BALANCED) and for when it is winning or losing on life. The line is a second
// tell: it always agrees with the numbers in the intent ribbon, so a player learns to read both.

const LINES = {
  cinder: {
    ATTACK: ['Burn first. Pray later.', 'Your ward is kindling.', 'I only know one way: forward.'],
    GUARD: ['Fine. I will wait... briefly.', 'Even fire banks its coals.'],
    BALANCED: ['A spark for you, a spark for me.', 'Let us see who smokes first.'],
    ahead: ['Smell that? Your life burning.'],
    behind: ['Pain only makes me hotter.'],
  },
  moll: {
    ATTACK: ['The wall leans forward.', 'Roots can crush stone.'],
    GUARD: ['Hit me. I dare you.', 'Every blow feeds the thorns.', 'I have waited out storms.'],
    BALANCED: ['Patience, like moss.', 'Slow and green and certain.'],
    ahead: ['You are tiring. I am not.'],
    behind: ['Bark heals. Bark always heals.'],
  },
  vesper: {
    ATTACK: ['The moon told me your secret.', 'Watch the sky, not my hand.'],
    GUARD: ['Did you think I would show you?', 'A trick takes time to ripen.'],
    BALANCED: ['Heads, I win. Tails, the moon wins.', 'Look closer. Then look again.'],
    ahead: ['Lost already? The night is young.'],
    behind: ['Ah, a twist. I love a twist.'],
  },
};

/**
 * The rival's line for this round. Deterministic: the same round, mood and life give the same line.
 * @param match the match (its rival, sides and round)
 * @param intent from rivalIntent()
 */
export function rivalLine(match, intent) {
  const lines = LINES[match.rival.id] ?? LINES.cinder;
  const mine = match.sides.rival.life;
  const yours = match.sides.player.life;
  let pool = lines[intent.mood] ?? lines.BALANCED;
  // Every third round it talks about the life race instead, when the race is lopsided.
  if (match.round % 3 === 0 && Math.abs(mine - yours) >= 12) pool = mine > yours ? lines.ahead : lines.behind;
  return pool[(match.round * 7 + intent.strike + intent.ward) % pool.length];
}
