// The end-of-round beats, played out on the table after END TURN: the rival's face-down cards flip,
// each combo announces itself with a banner, your strike lands on the rival, theirs on you, heals
// glow, then both lanes sweep to the discard piles and the next round is dealt (or the duel ends).
import { SUITS } from '../cards/suits.js';
import { endRound } from '../rules/turn-flow.js';
import { LAYOUT } from '../render/table-layout.js';
import { COLORS } from '../render/palette.js';
import { sweepToPile } from '../fx/deal-animation.js';

function comboBanner(chip, owner) {
  const who = owner === 'player' ? 'COMBO' : 'RIVAL COMBO';
  if (chip.kind === 'reaction') {
    const [a, b] = chip.suits;
    return { title: `${who}: ${chip.label} ${chip.text}`, sub: `${SUITS[a].name} + ${SUITS[b].name} = ${chip.label}`, color: owner === 'player' ? COLORS.gold : COLORS.strike, suits: chip.suits };
  }
  return { title: `${who}: ${chip.label} ${chip.text}`, sub: chip.kind === 'chain' ? 'three values in a row' : chip.kind === 'kin' ? 'three of one suit' : 'matching values', color: owner === 'player' ? '#ffffff' : COLORS.strike };
}

function laneCentre(side, lane) {
  const box = LAYOUT.lanes[side][lane];
  return { x: box.x + box.w / 2, y: box.y + box.h / 2 };
}

/**
 * Schedule the resolve on table `t` (the table screen's internals). Calls `t.onResolved(clash)`
 * when the lanes are swept and the next step (new round or results) can start.
 */
export function scheduleResolve(t) {
  const { seq, sfx, banners, particles, floaters, shake, match } = t;
  t.revealRival = true;
  sfx.flip(0);
  sfx.flip(1);
  sfx.flip(2);
  let beat = 0.75;
  let clash = null;
  seq.at(0.7, () => {
    clash = endRound(match);
    t.freeze(clash);
  });
  seq.at(beat, () => {
    const chips = [
      ...clash.player.strike.chips.map((c) => ({ chip: c, owner: 'player', lane: 'strike' })),
      ...clash.player.ward.chips.map((c) => ({ chip: c, owner: 'player', lane: 'ward' })),
      ...clash.rival.strike.chips.map((c) => ({ chip: c, owner: 'rival', lane: 'strike' })),
      ...clash.rival.ward.chips.map((c) => ({ chip: c, owner: 'rival', lane: 'ward' })),
    ].slice(0, 4);
    chips.forEach((item, i) => {
      banners.show(comboBanner(item.chip, item.owner));
      seq.at(i * 0.9, () => {
        const at = laneCentre(item.owner, item.lane);
        const suit = item.chip.suits ? item.chip.suits[0] : 'storm';
        particles.burst(at.x, at.y, { color: item.chip.suits ? item.chip.suits.map((s) => SUITS[s].color) : [COLORS.gold, '#fff'], count: 40, speed: 320 });
        sfx.combo(suit, 0);
      });
    });
    const comboTime = Math.min(chips.length, 4) * 0.9;
    seq.at(comboTime + 0.1, () => {
      t.lunge('player', 'strike');
      seq.at(0.18, () => {
        const panel = LAYOUT.rivalPanel;
        if (clash.toRival > 0) {
          floaters.add(panel.x + 230, panel.y + 70, `-${clash.toRival}`, COLORS.bad, 54);
          shake.kick(4 + clash.toRival * 0.4);
          sfx.hit(clash.toRival);
          particles.burst(panel.x + 200, panel.y + 60, { color: [COLORS.life, '#ffd1a0'], count: 30 });
        } else if (clash.player.strike.power > 0) {
          floaters.add(640, 190, 'WARDED!', '#b9dcff', 34);
          sfx.block();
        }
        if (clash.healedRival > 0) floaters.add(panel.x + 300, panel.y + 40, `+${clash.healedRival}`, COLORS.good, 34, 0.2);
        t.showLife('rival');
      });
    });
    seq.at(comboTime + 0.85, () => {
      t.lunge('rival', 'strike');
      seq.at(0.18, () => {
        const panel = LAYOUT.playerPanel;
        if (clash.toPlayer > 0) {
          floaters.add(panel.x + 150, panel.y + 80, `-${clash.toPlayer}`, COLORS.bad, 58);
          shake.kick(5 + clash.toPlayer * 0.5);
          sfx.hit(clash.toPlayer);
          particles.burst(panel.x + 110, panel.y + 70, { color: [COLORS.life, '#ffd1a0'], count: 30 });
        } else if (clash.rival.strike.power > 0) {
          floaters.add(640, 420, 'WARDED!', '#b9dcff', 34);
          sfx.block();
        }
        if (clash.healedPlayer > 0) {
          floaters.add(panel.x + 170, panel.y + 40, `+${clash.healedPlayer}`, COLORS.good, 38, 0.25);
          sfx.heal();
        }
        if (clash.tide > 0) floaters.add(640, 470, `THE TIDE RISES -${clash.tide}`, '#9fd0ff', 30, 0.4);
        t.showLife('player');
      });
    });
    seq.at(comboTime + 1.9, () => {
      const p = [...clash.played.player.strike, ...clash.played.player.ward];
      const r = [...clash.played.rival.strike, ...clash.played.rival.ward];
      for (const uid of r) t.rivalFaceUp.add(uid);
      t.freeze(null);
      sweepToPile(t.bank, p, LAYOUT.discard, 0);
      sweepToPile(t.bank, r, { x: LAYOUT.rivalDiscard.x, y: LAYOUT.rivalDiscard.y - 8 }, 0);
      t.sweeping = [...p, ...r];
      sfx.deal(0);
      seq.at(0.75, () => {
        for (const uid of t.sweeping) t.bank.remove(uid);
        t.sweeping = [];
        t.rivalFaceUp.clear();
        t.onResolved(clash);
      });
    });
  });
}
