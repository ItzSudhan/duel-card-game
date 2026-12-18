// Staged scenes behind ?shot=title|table|resolve|win|loss|rivals|deck|help (with &seed=N). Each plays
// the real rules forward with the autopilot from a seed, then freezes one telling frame: the same
// seed always gives the same picture, and every pixel comes from the game's own drawing code.
import { beginRound, endRound } from '../rules/turn-flow.js';
import { createMatch } from '../rules/match-state.js';
import { autopilotCommit, sharpPlanValue } from '../rival/autopilot.js';
import { bestPlay } from '../rival/play-search.js';
import { cardById } from '../cards/card-catalog.js';
import { findReactions } from '../rules/reactions.js';

const STEP = 1 / 60;

function run(screen, seconds) {
  for (let t = 0; t < seconds; t += STEP) screen.update(STEP);
}

/** Play rounds with the autopilot until `test(match)` holds at the start of a player phase. */
function fastForward(match, test, limit = 12) {
  for (let i = 0; i < limit && match.outcome === null; i += 1) {
    if (match.phase === 'player' && test(match)) return true;
    autopilotCommit(match, 'sharp');
    endRound(match);
    if (match.outcome !== null) return false;
    beginRound(match);
  }
  return false;
}

/** The cover: mid-duel, a reaction forming in YOUR STRIKE, the last card sliding in, intent shown. */
function stageTable(app, table, seed) {
  for (let s = seed; s < seed + 400; s += 1) {
    table.debug.newMatch({ seed: s, rivalId: 'cinder', playerDeck: app.settings.deck });
    const t = table.debug.t;
    let plan = null;
    const found = fastForward(t.match, (m) => {
      if (m.round < 3 || m.sides.player.life < 30) return false;
      const side = m.sides.player;
      const p = bestPlay(side.hand, side.energy, (x) => sharpPlanValue(m, x));
      const strike = p.strike.map((uid) => cardById(side.hand.find((c) => c.uid === uid).id));
      const ward = p.ward.map((uid) => cardById(side.hand.find((c) => c.uid === uid).id));
      const special = [...strike, ...ward].some((c) => ['spark', 'surge', 'moonturn'].includes(c.ability));
      if (special || strike.length < 2 || ward.length < 1 || findReactions(strike).length === 0) return false;
      if (side.hand.length - strike.length - ward.length < 2) return false;
      plan = p;
      return true;
    });
    if (!found) continue;
    t.bank.clear();
    t.banners.clear();
    t.showLife('player');
    t.showLife('rival');
    table.debug.settleLife();
    table.debug.layout();
    t.bank.settleAll();
    for (const uid of plan.ward) table.debug.tryPlace(uid, 'ward');
    for (const uid of plan.strike.slice(0, -1)) table.debug.tryPlace(uid, 'strike');
    table.debug.layout();
    t.bank.settleAll();
    t.banners.clear();
    t.particles.clear();
    table.debug.tryPlace(plan.strike[plan.strike.length - 1], 'strike');
    table.debug.setHover(1);
    run(table, 0.13);
    t.banners.hold(0.45);
    return true;
  }
  return false;
}

/** A resolve moment: rival cards flipped, combos announced, a blow landing. */
function stageResolve(app, table, seed) {
  table.debug.newMatch({ seed, rivalId: 'vesper', playerDeck: app.settings.deck });
  const t = table.debug.t;
  fastForward(t.match, (m) => m.round >= 4);
  t.bank.clear();
  t.showLife('player');
  t.showLife('rival');
  table.debug.settleLife();
  table.debug.layout();
  t.bank.settleAll();
  autopilotCommit(t.match, 'sharp');
  table.debug.layout();
  t.bank.settleAll();
  t.banners.clear();
  table.debug.endTurn();
  run(table, 2.1);
}

/** Play whole duels from `seed` until one ends with `outcome`; returns that match. */
function findOutcome(seed, rivalId, style, outcome, deck) {
  for (let s = seed; s < seed + 300; s += 1) {
    const match = createMatch({ seed: s, rivalId, playerDeck: deck });
    beginRound(match);
    let guard = 0;
    while (match.outcome === null && guard < 60) {
      guard += 1;
      autopilotCommit(match, style);
      endRound(match);
      if (match.outcome === null) beginRound(match);
    }
    if (match.outcome === outcome && match.round >= 5 && (outcome === 'loss' || match.sides.player.life >= 12)) return match;
  }
  return null;
}

export function stageShot(name, app, router, screens, seed) {
  switch (name) {
    case 'table':
      router.go('table', { seed, rivalId: 'cinder' });
      stageTable(app, screens.table, seed);
      return;
    case 'resolve':
      router.go('table', { seed, rivalId: 'vesper' });
      stageResolve(app, screens.table, seed);
      return;
    case 'win': {
      const match = findOutcome(seed, 'vesper', 'sharp', 'win', app.settings.deck);
      app.progress.note('vesper', false, 9); // an earlier loss, so the record reads 1 win · 1 loss
      router.go('results', { match });
      run(screens.results, 0.8);
      return;
    }
    case 'loss': {
      const match = findOutcome(seed, 'moll', 'reckless', 'loss', app.settings.deck);
      router.go('results', { match });
      run(screens.results, 2.5);
      return;
    }
    case 'rivals':
      // A sample record (kept in memory only in shot mode): one rival beaten, one tried.
      app.progress.note('cinder', true, 6);
      app.progress.note('vesper', false, 9);
      router.go('rivals');
      screens.rivals.pointerMove(256, 400);
      return;
    case 'deck':
      router.go('deck');
      return;
    case 'help':
      router.go('howto');
      return;
    default:
      router.go('title');
      run(screens.title, 0.5);
  }
}
