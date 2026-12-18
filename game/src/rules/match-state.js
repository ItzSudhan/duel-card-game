// Creates a fresh duel: both sides' shuffled decks, life, empty lanes, the moon's opening phase, the
// log, stats and life history. Everything a match knows lives in this one plain object.
import { createRng, shuffleInPlace } from '../core/shuffle-rng.js';
import { LIFE_START, SIDE_PLAYER, SIDE_RIVAL } from '../core/game-config.js';
import { STARTER_DECK, makeInstances, rivalDeckIds } from '../cards/deck-builder.js';
import { rivalById } from '../rival/rival-roster.js';
import { createStats } from './match-stats.js';

function createSide(id, ids, life, prefix, rng) {
  return {
    id,
    life,
    maxLife: life,
    deck: shuffleInPlace(makeInstances(ids, prefix), rng),
    hand: [],
    discard: [],
    lanes: { strike: [], ward: [] },
    energy: 0,
    energyMax: 0,
    drain: 0,
    drained: 0,
    extraDraw: 0,
    locked: {},
  };
}

/**
 * @param {{ seed: number, rivalId?: string, playerDeck?: string[], playerLife?: number }} options
 */
export function createMatch(options) {
  const rng = createRng(options.seed);
  const rival = rivalById(options.rivalId ?? 'cinder');
  const player = createSide(SIDE_PLAYER, options.playerDeck ?? STARTER_DECK, options.playerLife ?? LIFE_START, 'p', rng);
  const foe = createSide(SIDE_RIVAL, rivalDeckIds(rival), rival.life, 'r', rng);
  return {
    seed: options.seed,
    rng,
    rival,
    round: 0,
    moon: rng.int(4),
    sides: { player, rival: foe },
    phase: 'start',
    outcome: null,
    log: [],
    stats: createStats(),
    lifeHistory: [{ round: 0, player: player.life, rival: foe.life }],
    lastClash: null,
    seen: { playerStrike: [], playerWard: [] },
  };
}

/** The side object for 'player' or 'rival'. */
export function sideOf(match, id) {
  return match.sides[id];
}
