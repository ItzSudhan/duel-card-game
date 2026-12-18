// The duel table: owns the match and every card sprite, lays cards out each frame (hand fan, lane
// slots, rival hand and face-down lanes), handles picking, dragging and keys, announces new combos
// as you form them, and hands END TURN to the resolve sequence.
import { createMatch } from '../rules/match-state.js';
import { beginRound } from '../rules/turn-flow.js';
import { placeBlocker, placeCard, recallCard, canRecall } from '../rules/placement.js';
import { scoreSide, strikeOutcome } from '../rules/resolve-round.js';
import { favouredSuit } from '../rules/moon-phase.js';
import { rivalIntent } from '../rival/rival-intent.js';
import { rivalLine } from '../rival/rival-voice.js';
import { cardById } from '../cards/card-catalog.js';
import { SUITS } from '../cards/suits.js';
import { createSpriteBank } from '../fx/card-sprites.js';
import { createParticles } from '../fx/particles.js';
import { createFloaters } from '../fx/damage-numbers.js';
import { createBanners } from '../fx/combo-banner.js';
import { createShake } from '../fx/screen-shake.js';
import { createSequencer } from '../fx/sequencer.js';
import { dealFromPile } from '../fx/deal-animation.js';
import { LAYOUT, laneAt, laneSlot } from '../render/table-layout.js';
import { handIndexAt, handTargets } from '../render/hand-layout.js';
import { hitButton } from '../render/buttons.js';
import { COLORS } from '../render/palette.js';
import { drawTableScene, SPRITE_W } from './table-draw.js';
import { scheduleResolve } from './resolve-sequence.js';
import { drawHowToPlay } from './how-to-play.js';
import { coachNote } from '../render/coach-marks.js';

export function createTableScreen(app) {
  const t = {
    match: null,
    bank: createSpriteBank(),
    particles: createParticles(() => app.fxRandom()),
    floaters: createFloaters(),
    banners: createBanners(),
    shake: createShake(),
    seq: createSequencer(),
    sfx: app.sfx,
    revealRival: false,
    rivalFaceUp: new Set(),
    sweeping: [],
    frozen: null,
    lunges: {},
  };
  const instances = new Map();
  let hover = -1;
  let picked = null;
  let drag = null;
  let dropLane = null;
  let busy = false;
  let shownLife = { player: 0, rival: 0 };
  let ghostLife = { player: 0, rival: 0 };
  let moonPulse = 0;
  let intentPulse = 0;
  let lastIntent = null;
  let voice = { text: '', at: 0 };
  let coaching = false;
  let knownChips = new Set();
  let showHelp = false;
  let endHot = false;
  let time = 0;
  let pointer = { x: 0, y: 0 };

  function handleEvents(events) {
    const draws = { player: [], rival: [] };
    let rivalPlaced = 0;
    for (const event of events) {
      if (event.type === 'draw') draws[event.side].push(event.uid);
      if (event.type === 'moon') {
        moonPulse = 1;
        app.sfx.moon();
      }
      if (event.type === 'place' && event.side === 'rival') rivalPlaced += 1;
      if (event.type === 'place' && event.side === 'player') app.sfx.snap();
    }
    const end = dealFromPile(t.bank, draws.player, LAYOUT.deck, 0.05);
    dealFromPile(t.bank, draws.rival, { x: LAYOUT.rivalDeck.x, y: LAYOUT.rivalDeck.y }, 0.05);
    draws.player.forEach((_, i) => app.sfx.deal(i));
    if (rivalPlaced > 0) intentPulse = 1;
    return end;
  }

  function newMatch(options) {
    t.match = createMatch(options);
    instances.clear();
    for (const side of Object.values(t.match.sides)) for (const inst of side.deck) instances.set(inst.uid, inst);
    t.bank.clear();
    t.particles.clear();
    t.floaters.clear();
    t.banners.clear();
    t.seq.clear();
    t.frozen = null;
    t.revealRival = false;
    t.rivalFaceUp.clear();
    picked = null;
    drag = null;
    busy = false;
    shownLife = { player: t.match.sides.player.life, rival: t.match.sides.rival.life };
    ghostLife = { ...shownLife };
    startRound();
  }

  function startRound() {
    t.revealRival = false;
    knownChips = new Set();
    const events = beginRound(t.match);
    handleEvents(events);
    lastIntent = rivalIntent(t.match);
    voice = { text: rivalLine(t.match, lastIntent), at: time };
    busy = false;
  }

  t.freeze = (clash) => {
    t.frozen = clash;
  };
  t.showLife = (side) => {
    shownLife[side] = t.match.sides[side].life;
  };
  t.lunge = (side, lane) => {
    t.lunges[side] = { lane, age: 0 };
  };
  t.onResolved = () => {
    if (t.match.outcome !== null) {
      app.go('results', { match: t.match });
      return;
    }
    startRound();
  };

  function liveScores() {
    if (t.frozen) return { player: t.frozen.player, rival: t.frozen.rival };
    const moonSuit = favouredSuit(t.match.moon);
    return { player: scoreSide(t.match.sides.player, moonSuit), rival: scoreSide(t.match.sides.rival, moonSuit) };
  }

  function announceNewCombos() {
    const live = liveScores();
    const now = new Set();
    for (const lane of ['strike', 'ward']) {
      const chips = [...live.player[lane].chips].sort((a, b) => Number(b.kind === 'reaction') - Number(a.kind === 'reaction'));
      for (const chip of chips) {
        const key = `${lane}:${chip.label}`;
        now.add(key);
        if (!knownChips.has(key)) {
          const title = `COMBO: ${chip.label} ${chip.text}`;
          const sub = chip.suits ? `${SUITS[chip.suits[0]].name} + ${SUITS[chip.suits[1]].name} = ${chip.label}` : `in your ${lane.toUpperCase()}`;
          t.banners.show({ title, sub, color: chip.kind === 'reaction' ? COLORS.gold : '#ffffff', suits: chip.suits, y: 188 });
          const box = LAYOUT.lanes.player[lane];
          t.particles.burst(box.x + box.w / 2, box.y + box.h / 2, { color: chip.suits ? chip.suits.map((s) => SUITS[s].color) : [COLORS.gold, '#fff'], count: 36 });
          app.sfx.combo(chip.suits ? chip.suits[0] : 'storm');
        }
      }
    }
    knownChips = now;
  }

  function tryPlace(uid, lane) {
    if (busy || uid === null) return false;
    const blocker = placeBlocker(t.match, 'player', uid, lane);
    if (blocker !== '') {
      app.sfx.deny();
      t.floaters.add(640, 560, blocker.toUpperCase(), '#ffb3a3', 24);
      return false;
    }
    const events = [];
    placeCard(t.match, 'player', uid, lane, events);
    handleEvents(events);
    picked = null;
    announceNewCombos();
    return true;
  }

  function tryRecall(uid) {
    if (busy || !canRecall(t.match, 'player', uid)) return false;
    recallCard(t.match, 'player', uid);
    app.sfx.lift();
    announceNewCombos();
    return true;
  }

  function endTurn() {
    if (busy || t.match.phase !== 'player') return;
    busy = true;
    picked = null;
    lastIntent = rivalIntent(t.match);
    app.sfx.click();
    scheduleResolve(t);
  }

  function laneUids(side, lane) {
    if (t.frozen) return t.frozen.played[side][lane];
    return t.match.sides[side].lanes[lane].map((c) => c.uid);
  }

  function layout() {
    const player = t.match.sides.player;
    const rival = t.match.sides.rival;
    const pickedIndex = player.hand.findIndex((c) => c.uid === picked);
    const targets = handTargets(player.hand.length, drag ? -1 : hover, pickedIndex);
    player.hand.forEach((card, i) => {
      if (drag && drag.uid === card.uid && drag.moved) t.bank.aim(card.uid, { x: drag.x, y: drag.y, rot: 0.04, scale: 1.05, face: 1, z: 600 });
      else t.bank.aim(card.uid, { ...targets[i], face: 1 });
    });
    for (const side of ['player', 'rival']) {
      const lunge = t.lunges[side];
      for (const lane of ['strike', 'ward']) {
        laneUids(side, lane).forEach((uid, i) => {
          const slot = laneSlot(side, lane, i);
          let dy = 0;
          if (lunge && lunge.lane === lane) dy = Math.sin(Math.min(1, lunge.age / 0.35) * Math.PI) * (side === 'player' ? -60 : 60);
          const scale = (side === 'player' ? LAYOUT.laneCard.player.w : LAYOUT.laneCard.rival.w) / SPRITE_W;
          t.bank.aim(uid, { x: slot.x, y: slot.y + dy, rot: 0, scale, face: side === 'player' || t.revealRival ? 1 : 0, z: 40 + i });
          const sprite = t.bank.get(uid);
          if (dy !== 0) {
            sprite.y = slot.y + dy;
            sprite.vy = 0;
          }
        });
      }
    }
    const mid = (rival.hand.length - 1) / 2;
    rival.hand.forEach((card, i) => {
      const off = i - mid;
      t.bank.aim(card.uid, { x: LAYOUT.rivalHand.cx + off * 34, y: LAYOUT.rivalHand.y + Math.abs(off) * 2, rot: off * 0.07, scale: LAYOUT.rivalHand.w / SPRITE_W, face: 0, z: 10 + i });
    });
  }

  function handSprites() {
    return t.match.sides.player.hand.map((c) => t.bank.get(c.uid));
  }

  function laneCount() {
    const lanes = t.match.sides.player.lanes;
    return lanes.strike.length + lanes.ward.length;
  }

  function hint() {
    if (busy) return 'The round resolves…';
    if (picked) return `${cardById(t.match.sides.player.hand.find((c) => c.uid === picked)?.id ?? 'cinder-mote').name}: click a lane, or press S (strike) / D (ward)`;
    return 'Drag cards to STRIKE or WARD · click a played card to take it back';
  }

  const screen = {
    name: 'table',
    enter(params = {}) {
      // First-time players get two notes through round 1; staged screenshots never show them.
      coaching = !app.shot && app.progress.played() === 0;
      newMatch({ seed: params.seed ?? Math.floor(Math.random() * 1e9), rivalId: params.rivalId ?? app.settings.rivalId, playerDeck: app.settings.deck });
    },
    update(dt) {
      time += dt;
      t.seq.update(dt);
      layout();
      t.bank.update(dt);
      t.particles.update(dt);
      t.floaters.update(dt);
      t.banners.update(dt);
      t.shake.update(dt);
      for (const side of ['player', 'rival']) if (t.lunges[side]) {
        t.lunges[side].age += dt;
        if (t.lunges[side].age > 0.4) t.lunges[side] = null;
      }
      moonPulse = Math.max(0, moonPulse - dt * 0.8);
      intentPulse = Math.max(0, intentPulse - dt * 0.9);
      for (const side of ['player', 'rival']) {
        ghostLife[side] += (shownLife[side] - ghostLife[side]) * Math.min(1, dt * 2.2);
      }
    },
    draw(ctx) {
      const live = liveScores();
      const intent = t.frozen ? lastIntent : rivalIntent(t.match);
      const hits = strikeOutcome(live.rival, live.player);
      const mine = strikeOutcome(live.player, live.rival);
      const thornsBack = live.player.strike.power > 0 ? live.rival.ward.thorns : 0;
      drawTableScene(ctx, {
        match: t.match, bank: t.bank, time, live, intent, incoming: hits.damage + thornsBack, outgoing: mine.damage + (live.rival.strike.power > 0 ? live.player.ward.thorns : 0), blocking: hits.blocked,
        voice: voice.text, voiceAge: time - voice.at,
        coach: coaching && t.match.round === 1 && !busy && !picked && !drag?.moved && !showHelp ? coachNote(laneCount()) : null,
        shownLife, ghostLife, moonPulse, intentPulse, revealRival: t.revealRival, rivalFaceUp: t.rivalFaceUp,
        instances, picked, dropLane, busy, endHot, hint: hint(),
        handUids: new Set(t.match.sides.player.hand.map((c) => c.uid)),
        shake: t.shake, particles: t.particles, floaters: t.floaters, banners: t.banners,
      });
      if (showHelp) drawHowToPlay(ctx, time, true);
    },
    pointerDown(x, y) {
      pointer = { x, y };
      if (showHelp) {
        showHelp = false;
        return;
      }
      if (hitButton(LAYOUT.endTurn, x, y)) {
        endTurn();
        return;
      }
      if (busy) return;
      const index = handIndexAt(x, y, handSprites());
      if (index !== -1) {
        const uid = t.match.sides.player.hand[index].uid;
        drag = { uid, sx: x, sy: y, x, y, moved: false };
        return;
      }
      for (const lane of ['strike', 'ward']) {
        const cards = t.match.sides.player.lanes[lane];
        for (let i = 0; i < cards.length; i += 1) {
          const slot = laneSlot('player', lane, i);
          const card = LAYOUT.laneCard.player;
          if (Math.abs(x - slot.x) < card.w / 2 && Math.abs(y - slot.y) < card.h / 2) {
            if (!tryRecall(cards[i].uid)) app.sfx.deny();
            return;
          }
        }
      }
      const lane = laneAt(x, y);
      if (lane && picked) tryPlace(picked, lane);
    },
    pointerMove(x, y) {
      pointer = { x, y };
      endHot = hitButton(LAYOUT.endTurn, x, y);
      if (drag) {
        drag.x = x;
        drag.y = y;
        if (Math.hypot(x - drag.sx, y - drag.sy) > 8) drag.moved = true;
        dropLane = drag.moved ? laneAt(x, y) : null;
        return;
      }
      const index = t.match ? handIndexAt(x, y, handSprites()) : -1;
      if (index !== hover && index !== -1) app.sfx.lift();
      hover = index;
    },
    pointerUp(x, y) {
      if (!drag) return;
      const current = drag;
      drag = null;
      dropLane = null;
      if (current.moved) {
        const lane = laneAt(x, y);
        if (lane) tryPlace(current.uid, lane);
      } else {
        picked = picked === current.uid ? null : current.uid;
      }
    },
    action({ action, index }) {
      if (showHelp && action !== 'mute') {
        showHelp = false;
        return;
      }
      const hand = t.match.sides.player.hand;
      if (action === 'help') showHelp = true;
      else if (action === 'back') app.go('title');
      else if (action === 'restart') screen.enter({ rivalId: t.match.rival.id });
      else if (action === 'confirm') endTurn();
      else if (action === 'pick' && index < hand.length) {
        picked = picked === hand[index].uid ? null : hand[index].uid;
        app.sfx.lift();
      } else if (action === 'left' || action === 'right') {
        if (hand.length === 0) return;
        const at = hand.findIndex((c) => c.uid === picked);
        const next = at === -1 ? 0 : (at + (action === 'left' ? -1 : 1) + hand.length) % hand.length;
        picked = hand[next].uid;
      } else if ((action === 'strike' || action === 'ward') && picked) tryPlace(picked, action);
      else if (action === 'recall') {
        const side = t.match.sides.player;
        const all = [...side.lanes.strike, ...side.lanes.ward].filter((c) => canRecall(t.match, 'player', c.uid));
        if (all.length > 0) tryRecall(all[all.length - 1].uid);
      }
    },
    /** Internals for staged screenshots and the browser smoke test. */
    debug: {
      get t() { return t; },
      newMatch,
      tryPlace,
      endTurn,
      layout,
      setHover: (i) => { hover = i; },
      setPicked: (uid) => { picked = uid; },
      settleLife: () => { ghostLife = { ...shownLife }; },
      get busy() { return busy; },
      get pointer() { return pointer; },
    },
  };
  return screen;
}
