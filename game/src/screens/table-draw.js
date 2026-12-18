// Paints the duel table from a snapshot of the table screen: felt, rival band, lanes with live totals
// and chips, the intent ribbon, the moon dial, the log, piles, the player's panel, then every card
// sprite in depth order and the effects on top.
import { cardById } from '../cards/card-catalog.js';
import { SUITS } from '../cards/suits.js';
import { favouredSuit } from '../rules/moon-phase.js';
import { drawTable } from '../render/table-felt.js';
import { LAYOUT } from '../render/table-layout.js';
import { drawChips, drawLaneFrame } from '../render/lane-view.js';
import { drawIntentBanner } from '../render/intent-banner.js';
import { drawSpeechBubble } from '../render/speech-bubble.js';
import { drawCoachMark } from '../render/coach-marks.js';
import { drawMoonDial } from '../render/moon-dial.js';
import { drawLogPanel } from '../render/log-panel.js';
import { drawPile } from '../render/pile-view.js';
import { drawEnergyGems, drawLifeBar, drawLifeNumber, drawPanel } from '../render/hud-panels.js';
import { drawButton } from '../render/buttons.js';
import { drawBackCached, drawFaceCached } from '../render/card-cache.js';
import { drawSuitGlyph } from '../render/suit-glyphs.js';
import { COLORS, FONTS, font } from '../render/palette.js';
import { drawText, roundRect } from '../render/text-kit.js';
import { flipView } from '../fx/flip-tween.js';
import { recentLog } from '../rules/match-log.js';

export const SPRITE_W = 128;
export const SPRITE_H = 179;

function drawRivalBand(ctx, view) {
  const { match, shownLife, ghostLife } = view;
  const rival = match.rival;
  const side = match.sides.rival;
  const box = LAYOUT.rivalPanel;
  drawPanel(ctx, box.x, box.y, box.w, box.h, 'rgba(255, 106, 77, 0.6)');
  const ex = box.x + 46;
  const ey = box.y + box.h / 2;
  ctx.beginPath();
  ctx.arc(ex, ey, 34, 0, Math.PI * 2);
  ctx.fillStyle = SUITS[rival.suit].deep;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = SUITS[rival.suit].color;
  ctx.stroke();
  drawSuitGlyph(ctx, rival.suit, ex, ey, 44, { glow: SUITS[rival.suit].color });
  drawText(ctx, `RIVAL · ${rival.name}`, box.x + 92, box.y + 26, { font: font(900, 16, FONTS.ui), color: '#ffb3a3' });
  drawText(ctx, rival.difficulty, box.x + box.w - 14, box.y + 26, { font: font(900, 12, FONTS.ui), color: COLORS.gold, align: 'right' });
  drawLifeNumber(ctx, box.x + 112, box.y + 66, shownLife.rival, 34);
  drawLifeBar(ctx, box.x + 92, box.y + 76, box.w - 108, 9, shownLife.rival, ghostLife.rival, side.maxLife);
  drawText(ctx, `ENERGY ${side.energyMax}`, box.x + box.w - 14, box.y + 62, { font: font(900, 15, FONTS.ui), color: COLORS.energy, align: 'right' });

  const hand = LAYOUT.rivalHand;
  drawText(ctx, `HAND ${side.hand.length}`, hand.cx - side.hand.length * 17 - 34, hand.y + 6, { font: font(900, 15, FONTS.ui), color: COLORS.ink, align: 'right' });
  const fanRight = hand.cx + Math.max(0, side.hand.length - 1) * 17 + hand.w / 2;
  // The bubble sits just right of the fan, so its tail stays short however many cards the rival holds.
  drawSpeechBubble(ctx, { ...LAYOUT.rivalVoice, x: fanRight + 22 }, view.voice, view.voiceAge, SUITS[rival.suit].color, fanRight + 6, hand.y);
  drawPile(ctx, LAYOUT.rivalDeck.x, LAYOUT.rivalDeck.y - 8, 44, 62, 'DECK', side.deck, false);
  drawPile(ctx, LAYOUT.rivalDiscard.x, LAYOUT.rivalDiscard.y - 8, 44, 62, 'DISCARD', side.discard, true, favouredSuit(match.moon));
}

function drawPlayerPanel(ctx, view) {
  const { match, shownLife, ghostLife } = view;
  const side = match.sides.player;
  const box = LAYOUT.playerPanel;
  drawPanel(ctx, box.x, box.y, box.w, box.h, 'rgba(125, 255, 156, 0.5)');
  drawText(ctx, 'YOU', box.x + 16, box.y + 30, { font: font(900, 22, FONTS.ui), color: COLORS.good });
  drawText(ctx, `HAND ${side.hand.length}`, box.x + box.w - 16, box.y + 30, { font: font(800, 14, FONTS.ui), color: COLORS.inkDim, align: 'right' });
  drawLifeNumber(ctx, box.x + 46, box.y + 82, shownLife.player, 40);
  drawLifeBar(ctx, box.x + 16, box.y + 98, box.w - 32, 12, shownLife.player, ghostLife.player, side.maxLife);
  drawText(ctx, `ENERGY ${side.energy}/${side.energyMax}`, box.x + 16, box.y + 146, { font: font(900, 20, FONTS.ui), color: COLORS.energy });
  drawEnergyGems(ctx, box.x + 28, box.y + 174, side.energy, side.energyMax, 11);
  if (side.drained > 0) drawText(ctx, `SQUALL: -${side.drained} energy`, box.x + 16, box.y + 206, { font: font(700, 12, FONTS.ui), color: '#9fd0ff' });
  drawText(ctx, '1-9 pick · S strike · D ward', box.x + 16, box.y + 236, { font: font(600, 12, FONTS.ui), color: COLORS.inkFaint });
  drawText(ctx, 'SPACE end turn · H help · M sound', box.x + 16, box.y + 254, { font: font(600, 12, FONTS.ui), color: COLORS.inkFaint });
}

function drawSprite(ctx, sprite, card, faceUp, moonSuit, options) {
  const view = flipView(sprite.face);
  ctx.save();
  ctx.translate(sprite.x, sprite.y - view.lift * 40 * sprite.scale);
  ctx.rotate(sprite.rot);
  ctx.scale(sprite.scale * view.scaleX, sprite.scale * (1 + view.lift));
  if (view.front && faceUp) drawFaceCached(ctx, card, SPRITE_W, SPRITE_H, { moonSuit, ...options });
  else drawBackCached(ctx, SPRITE_W, SPRITE_H);
  ctx.restore();
}

/** Draw the whole table. `view` is the table screen's snapshot. */
export function drawTableScene(ctx, view) {
  const { match, bank, time, live } = view;
  const moonSuit = favouredSuit(match.moon);
  const shake = view.shake.offset();
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawTable(ctx, time);
  drawRivalBand(ctx, view);

  const lanes = LAYOUT.lanes;
  const rivalRevealed = view.revealRival;
  drawLaneFrame(ctx, lanes.rival.strike, { side: 'rival', lane: 'strike', title: 'RIVAL STRIKE', total: rivalRevealed ? live.rival.strike.power : undefined, sub: rivalRevealed ? '' : 'face down' });
  drawLaneFrame(ctx, lanes.rival.ward, { side: 'rival', lane: 'ward', title: 'RIVAL WARD', total: rivalRevealed ? live.rival.ward.power : undefined, sub: rivalRevealed ? '' : 'face down' });
  const dealSub = live.player.strike.power > 0 || view.outgoing > 0 ? `HITS FOR ${view.outgoing}` : 'drop cards here';
  const wardSub = live.player.ward.power > 0 ? `BLOCKS ${view.blocking}` : 'drop cards here';
  drawLaneFrame(ctx, lanes.player.strike, { side: 'player', lane: 'strike', title: 'YOUR STRIKE', total: live.player.strike.power, target: view.dropLane === 'strike', sub: dealSub, subColor: '#ffd1c4' });
  drawLaneFrame(ctx, lanes.player.ward, { side: 'player', lane: 'ward', title: 'YOUR WARD', total: live.player.ward.power, target: view.dropLane === 'ward', sub: wardSub, subColor: '#cfe6ff' });
  drawChips(ctx, live.player.strike.chips, lanes.player.strike.x + 6, lanes.player.strike.y + lanes.player.strike.h + 5, { scale: 0.92 });
  drawChips(ctx, live.player.ward.chips, lanes.player.ward.x + 6, lanes.player.ward.y + lanes.player.ward.h + 5, { scale: 0.92 });

  drawIntentBanner(ctx, LAYOUT.intent, match.rival.name, view.intent, view.incoming, view.intentPulse);
  drawMoonDial(ctx, LAYOUT.moon.x, LAYOUT.moon.y, LAYOUT.moon.r, match.moon, time, view.moonPulse);
  drawText(ctx, `ROUND ${match.round}`, LAYOUT.moon.x, 470, { font: font(900, 26, FONTS.ui), color: COLORS.ink, align: 'center', stroke: '#041018', strokeWidth: 5 });
  if (match.round >= 9) drawText(ctx, 'THE TIDE RISES', LAYOUT.moon.x, 490, { font: font(800, 12, FONTS.ui), color: '#9fd0ff', align: 'center' });
  drawLogPanel(ctx, LAYOUT.log, recentLog(match, 9), match.round);

  const pile = LAYOUT.pileCard;
  drawPile(ctx, LAYOUT.deck.x, LAYOUT.deck.y, pile.w, pile.h, 'DECK', match.sides.player.deck, false);
  drawPile(ctx, LAYOUT.discard.x, LAYOUT.discard.y, pile.w, pile.h, 'DISCARD', match.sides.player.discard, true, moonSuit);
  drawPlayerPanel(ctx, view);
  drawButton(ctx, { ...LAYOUT.endTurn, label: 'END TURN', hint: 'SPACE / ENTER' }, { primary: true, hot: view.endHot, disabled: view.busy });

  const sprites = bank.all().sort((a, b) => a.z - b.z);
  for (const sprite of sprites) {
    const owner = sprite.uid[0] === 'p' ? 'player' : 'rival';
    const inst = view.instances.get(sprite.uid);
    if (!inst) continue;
    const card = cardById(inst.id);
    const faceUp = owner === 'player' || rivalRevealed || view.rivalFaceUp.has(sprite.uid);
    drawSprite(ctx, sprite, card, faceUp, moonSuit, {
      selected: sprite.uid === view.picked,
      dim: owner === 'player' && view.handUids.has(sprite.uid) && card.cost > match.sides.player.energy,
    });
  }

  view.particles.draw(ctx);
  view.floaters.draw(ctx);
  view.banners.draw(ctx, 640, 300);
  if (view.coach) drawCoachMark(ctx, view.coach, time);
  ctx.restore();
  if (view.hint) {
    roundRect(ctx, 440, 772, 400, 24, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fill();
    drawText(ctx, view.hint, 640, 789, { font: font(700, 13, FONTS.ui), color: COLORS.ink, align: 'center' });
  }
}
