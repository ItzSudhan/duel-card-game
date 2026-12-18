// Headless rules test: a seeded autopilot plays many full duels against every rival and checks the
// rules hold all the way (card counts conserved, lanes legal, energy never negative, life totals
// consistent with the clash, combos firing, every match ending in a win or a loss, no stuck state).
// usage: node tests/logic-test.mjs [matchesPerRival]
import { createMatch } from '../game/src/rules/match-state.js';
import { beginRound, endRound } from '../game/src/rules/turn-flow.js';
import { cardCount } from '../game/src/rules/dealer.js';
import { autopilotCommit } from '../game/src/rival/autopilot.js';
import { RIVALS } from '../game/src/rival/rival-roster.js';
import { rivalLine } from '../game/src/rival/rival-voice.js';
import { CATALOG } from '../game/src/cards/card-catalog.js';
import { STARTER_DECK, isLegalDeck, rivalDeckIds } from '../game/src/cards/deck-builder.js';
import { scoreLane } from '../game/src/rules/lane-scoring.js';
import { HAND_MAX, LANE_MAX, ROUND_LIMIT } from '../game/src/core/game-config.js';
import { placeCard, recallCard } from '../game/src/rules/placement.js';

const perRival = Number(process.argv[2] ?? 30);
let failures = 0;
const fail = (message) => {
  failures += 1;
  if (failures <= 20) console.error('FAIL', message);
};
const check = (condition, message) => {
  if (!condition) fail(message);
};

// Catalog and decks.
check(CATALOG.length >= 30, `catalog has ${CATALOG.length} cards`);
check(new Set(CATALOG.map((c) => c.name)).size === CATALOG.length, 'card names are unique');
check(CATALOG.every((c) => c.text.length > 0 && c.cost >= 1 && c.cost <= 3), 'every card has text and a cost 1-3');
check(isLegalDeck(STARTER_DECK), 'starter deck is legal');
check(RIVALS.map((r) => r.difficulty).join(',') === 'EASY,MEDIUM,HARD', 'rivals are listed easiest first');

// Every rival has a line for every mood, every round, whether ahead or behind.
for (const rival of RIVALS) {
  for (const mood of ['ATTACK', 'GUARD', 'BALANCED']) {
    for (let round = 1; round <= 9; round += 1) {
      for (const lives of [[60, 40], [40, 60], [50, 50]]) {
        const fake = { rival, round, sides: { rival: { life: lives[0] }, player: { life: lives[1] } } };
        const line = rivalLine(fake, { mood, strike: round, ward: 2 });
        check(typeof line === 'string' && line.length > 4 && line.length < 48, `${rival.id} has a ${mood} line for round ${round}`);
      }
    }
  }
}
for (const rival of RIVALS) check(isLegalDeck(rivalDeckIds(rival)), `${rival.id} deck is legal`);

// Combo rules on hand-picked lanes.
const card = (suit, value, ability = 'lone') => ({ suit, value, ability });
const pair = scoreLane([card('ember', 4, 'x'), card('grove', 4, 'x')], 'strike', 'storm');
check(pair.chips.some((c) => c.kind === 'pair'), 'PAIR fires');
check(pair.chips.some((c) => c.label === 'WILDFIRE') && pair.pierce === 2, 'WILDFIRE pierces in STRIKE');
const chain = scoreLane([card('tide', 3, 'x'), card('tide', 5, 'x'), card('tide', 4, 'x')], 'ward', 'ember');
check(chain.chips.some((c) => c.kind === 'chain') && chain.chips.some((c) => c.kind === 'kin'), 'CHAIN and KIN fire');
check(chain.power === 3 + 4 + 5 + 4 + 3, `chain+kin power ${chain.power}`);
const moon = scoreLane([card('tide', 3, 'x')], 'strike', 'tide');
check(moon.power === 5, 'moon adds +2');
const steam = scoreLane([card('ember', 2, 'x'), card('tide', 6, 'x')], 'strike', 'grove');
check(steam.power === 11 && steam.chips[0].label === 'STEAM', 'STEAM adds +3');

// Placement and recall keep energy honest.
{
  const m = createMatch({ seed: 7, rivalId: 'cinder' });
  beginRound(m);
  const side = m.sides.player;
  const before = side.energy;
  const target = side.hand.find((c) => !['surge', 'spark', 'moonturn'].includes(CATALOG.find((k) => k.id === c.id).ability));
  if (target) {
    check(placeCard(m, 'player', target.uid, 'strike'), 'can place a card');
    check(recallCard(m, 'player', target.uid), 'can recall it');
    check(side.energy === before, 'energy refunded on recall');
  }
}

// Full matches.
const tally = {};
let rounds = 0;
let combos = 0;
for (const rival of RIVALS) {
  for (const style of ['sharp', 'reckless']) {
    const key = `${rival.id}/${style}`;
    tally[key] = { win: 0, loss: 0, rounds: 0 };
    for (let i = 0; i < perRival; i += 1) {
      const seed = 1000 + i * 7919;
      const m = createMatch({ seed, rivalId: rival.id });
      const totalP = cardCount(m.sides.player);
      const totalR = cardCount(m.sides.rival);
      let guard = 0;
      while (m.outcome === null) {
        guard += 1;
        if (guard > ROUND_LIMIT + 2) {
          fail(`${key} seed ${seed} stuck`);
          break;
        }
        beginRound(m);
        check(m.phase === 'player', 'player phase after begin');
        for (const id of ['player', 'rival']) {
          const s = m.sides[id];
          check(s.hand.length <= HAND_MAX, `${id} hand within max`);
          check(s.energy >= 0, `${id} energy not negative`);
        }
        autopilotCommit(m, style);
        for (const id of ['player', 'rival']) {
          const s = m.sides[id];
          check(s.lanes.strike.length <= LANE_MAX && s.lanes.ward.length <= LANE_MAX, `${id} lanes within max`);
          check(s.energy >= 0, `${id} energy not negative after play`);
        }
        const lifeP = m.sides.player.life;
        const lifeR = m.sides.rival.life;
        const clash = endRound(m);
        combos += clash.player.strike.chips.length + clash.player.ward.chips.length;
        check(m.sides.rival.life === Math.min(m.sides.rival.maxLife, lifeR + clash.healRival) - clash.toRival - clash.tide, `${key} rival life consistent`);
        check(m.sides.player.life === Math.min(m.sides.player.maxLife, lifeP + clash.healPlayer) - clash.toPlayer - clash.tide, `${key} player life consistent`);
        check(cardCount(m.sides.player) === totalP, `${key} player cards conserved`);
        check(cardCount(m.sides.rival) === totalR, `${key} rival cards conserved`);
        check(m.sides.player.lanes.strike.length === 0 && m.sides.rival.lanes.ward.length === 0, 'lanes swept');
      }
      check(m.outcome === 'win' || m.outcome === 'loss', `${key} seed ${seed} ended with ${m.outcome}`);
      tally[key][m.outcome] += 1;
      tally[key].rounds += m.round;
      rounds += m.round;
    }
  }
}

for (const [key, t] of Object.entries(tally)) {
  console.log(`${key.padEnd(18)} win ${String(t.win).padStart(3)}  loss ${String(t.loss).padStart(3)}  avg rounds ${(t.rounds / (t.win + t.loss)).toFixed(1)}`);
}
console.log(`rounds played ${rounds}, player combos fired ${combos}`);
check(combos > 0, 'combos fire in real matches');
check(Object.values(tally).some((t) => t.win > 0), 'some match is won');
check(Object.values(tally).some((t) => t.loss > 0), 'some match is lost');
if (failures > 0) {
  console.error(`${failures} check(s) failed`);
  process.exit(1);
}
console.log('logic test: all checks passed');
