// The round cycle: begin (moon turns, energy refills, both sides draw, the rival commits face down
// and announces its intent), the player's placements, then end (the clash resolves, life, drains
// and extra draws apply, lanes sweep to discard, the outcome is checked).
import { HAND_DRAW, TIDE_RISE_ROUND } from '../core/game-config.js';
import { SUITS } from '../cards/suits.js';
import { drawUpTo, sweepLanes } from './dealer.js';
import { refillEnergy } from './energy.js';
import { applyDamage, applyHeal, recordLife } from './life-tracker.js';
import { addLog } from './match-log.js';
import { recordPlayerLane } from './match-stats.js';
import { nextPhaseIndex, phaseAt } from './moon-phase.js';
import { computeClash } from './resolve-round.js';
import { checkOutcome } from './win-check.js';
import { rivalCommit } from '../rival/rival-ai.js';
import { rivalIntent } from '../rival/rival-intent.js';

/** Start the next round; returns the deal and placement events for the animations. */
export function beginRound(match) {
  const events = [];
  match.round += 1;
  if (match.round > 1) {
    match.moon = nextPhaseIndex(match.moon);
    events.push({ type: 'moon', side: null, moon: match.moon });
  }
  for (const id of ['player', 'rival']) {
    const side = match.sides[id];
    side.locked = {};
    refillEnergy(side, match.round, id === 'rival' ? match.rival.energyBonus : 0);
    drawUpTo(side, HAND_DRAW + side.extraDraw, match.rng, events);
    side.extraDraw = 0;
  }
  const phase = phaseAt(match.moon);
  addLog(match, `Round ${match.round}: ${phase.name} favours ${SUITS[phase.suit].name}`, 'moon');
  events.push(...rivalCommit(match));
  const intent = rivalIntent(match);
  addLog(match, `${match.rival.name} plans STRIKE ${intent.strike}, WARD ${intent.ward}`, 'rival');
  match.phase = 'player';
  return events;
}

function laneUids(side) {
  return { strike: side.lanes.strike.map((c) => c.uid), ward: side.lanes.ward.map((c) => c.uid) };
}

/** Resolve the clash and close the round. Returns the clash with what each side lost and gained. */
export function endRound(match) {
  const clash = computeClash(match);
  const player = match.sides.player;
  const rival = match.sides.rival;
  const healedPlayer = applyHeal(player, clash.healPlayer);
  const healedRival = applyHeal(rival, clash.healRival);
  applyDamage(rival, clash.toRival);
  applyDamage(player, clash.toPlayer);
  let tide = 0;
  if (match.round >= TIDE_RISE_ROUND) {
    tide = 2 * (match.round - TIDE_RISE_ROUND + 1);
    applyDamage(player, tide);
    applyDamage(rival, tide);
  }
  rival.drain += clash.player.strike.drain + clash.player.ward.drain;
  player.drain += clash.rival.strike.drain + clash.rival.ward.drain;
  player.extraDraw += clash.player.strike.draw + clash.player.ward.draw;
  rival.extraDraw += clash.rival.strike.draw + clash.rival.ward.draw;
  match.seen.playerStrike.push(clash.player.strike.power);
  match.seen.playerWard.push(clash.player.ward.power);

  const stats = match.stats;
  stats.dealt += clash.toRival;
  stats.taken += clash.toPlayer + tide;
  stats.healed += healedPlayer;
  stats.cardsPlayed += player.lanes.strike.length + player.lanes.ward.length;
  recordPlayerLane(stats, clash.player.strike, 'STRIKE');
  recordPlayerLane(stats, clash.player.ward, 'WARD');

  for (const chip of [...clash.player.strike.chips, ...clash.player.ward.chips]) addLog(match, `You fired ${chip.label} ${chip.text}`, 'combo');
  addLog(match, `You hit for ${clash.toRival}${clash.playerHits.blocked > 0 ? ` (${clash.playerHits.blocked} warded)` : ''}`, 'good');
  addLog(match, `${match.rival.name} hit you for ${clash.toPlayer}`, 'bad');
  if (healedPlayer > 0) addLog(match, `You healed ${healedPlayer}`, 'good');
  if (tide > 0) addLog(match, `The tide rises: both lose ${tide}`, 'moon');

  const played = { player: laneUids(player), rival: laneUids(rival) };
  sweepLanes(player);
  sweepLanes(rival);
  recordLife(match);
  match.outcome = checkOutcome(match);
  match.phase = match.outcome === null ? 'between' : 'over';
  match.lastClash = { ...clash, tide, healedPlayer, healedRival, played, round: match.round };
  return match.lastClash;
}
