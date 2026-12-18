// HOW TO PLAY: the rules on one panel, with the suit glyphs, the five ways cards combine, every
// element reaction and the controls. Shown from the title menu and over the table with H.
import { REACTIONS } from '../rules/reactions.js';
import { SUITS, SUIT_ORDER } from '../cards/suits.js';
import { drawSuitGlyph } from '../render/suit-glyphs.js';
import { drawNightSky } from '../render/table-felt.js';
import { COLORS, FONTS, font } from '../render/palette.js';
import { drawText, roundRect } from '../render/text-kit.js';

const STEPS = [
  ['1', 'RIVAL COMMITS FIRST', 'Its cards land face down, but its INTENT is announced: STRIKE and WARD in plain numbers.'],
  ['2', 'YOU ANSWER', 'Spend ENERGY to play cards into STRIKE (hits the rival) or WARD (blocks its strike). 3 cards per lane.'],
  ['3', 'THE CLASH', 'END TURN: strike minus ward is damage. Pierce ignores ward. Bring the rival to LIFE 0 to win.'],
  ['4', 'THE MOON', 'Each round the moon favours one suit: +2 per card. Moonturn cards spin it, changing the rival\'s sums too.'],
];

const COMBOS = [
  ['PAIR / TRIO', 'same value: +2 / +6'],
  ['CHAIN', 'three values in a row: +4'],
  ['KIN', 'three of one suit: +3'],
  ['MOON', 'favoured suit: +2 per card'],
];

export function drawHowToPlay(ctx, time, overlay = false) {
  if (overlay) {
    ctx.fillStyle = 'rgba(2, 6, 14, 0.82)';
    ctx.fillRect(0, 0, 1280, 800);
  } else drawNightSky(ctx, time);
  roundRect(ctx, 60, 36, 1160, 728, 24);
  ctx.fillStyle = 'rgba(8, 20, 36, 0.95)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.rim;
  ctx.stroke();
  drawText(ctx, 'HOW TO PLAY MOONWAKE', 640, 92, { font: font(900, 38, FONTS.title), color: COLORS.gold, align: 'center' });

  STEPS.forEach(([n, title, body], i) => {
    const x = 100 + (i % 2) * 550;
    const y = 130 + Math.floor(i / 2) * 104;
    ctx.beginPath();
    ctx.arc(x + 22, y + 24, 22, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
    drawText(ctx, n, x + 22, y + 33, { font: font(900, 24, FONTS.numeral), color: '#2b1a02', align: 'center' });
    drawText(ctx, title, x + 58, y + 22, { font: font(900, 19, FONTS.ui), color: COLORS.ink });
    ctx.save();
    ctx.font = font(600, 15, FONTS.ui);
    const words = body.split(' ');
    let line = '';
    let ly = y + 46;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 450) {
        drawText(ctx, line, x + 58, ly, { font: font(600, 15, FONTS.ui), color: COLORS.inkDim });
        line = word;
        ly += 20;
      } else line = test;
    }
    drawText(ctx, line, x + 58, ly, { font: font(600, 15, FONTS.ui), color: COLORS.inkDim });
    ctx.restore();
  });

  drawText(ctx, 'FIVE WAYS CARDS COMBINE (inside one lane)', 100, 366, { font: font(900, 18, FONTS.ui), color: COLORS.gold });
  COMBOS.forEach(([name, text], i) => {
    const x = 100 + i * 270;
    roundRect(ctx, x, 380, 254, 52, 12);
    ctx.fillStyle = 'rgba(240, 246, 255, 0.08)';
    ctx.fill();
    drawText(ctx, name, x + 14, 402, { font: font(900, 17, FONTS.ui), color: '#ffffff' });
    drawText(ctx, text, x + 14, 422, { font: font(600, 14, FONTS.ui), color: COLORS.inkDim });
  });
  drawText(ctx, 'ELEMENT REACTIONS: two different suits in one lane react', 100, 464, { font: font(800, 15, FONTS.ui), color: COLORS.inkDim });
  REACTIONS.forEach((reaction, i) => {
    const x = 100 + (i % 3) * 362;
    const y = 478 + Math.floor(i / 3) * 62;
    roundRect(ctx, x, y, 346, 52, 12);
    ctx.fillStyle = 'rgba(255, 211, 90, 0.12)';
    ctx.fill();
    drawSuitGlyph(ctx, reaction.suits[0], x + 22, y + 26, 26);
    drawText(ctx, '+', x + 42, y + 32, { font: font(900, 16, FONTS.ui), color: COLORS.ink, align: 'center' });
    drawSuitGlyph(ctx, reaction.suits[1], x + 62, y + 26, 26);
    drawText(ctx, reaction.name, x + 86, y + 23, { font: font(900, 17, FONTS.ui), color: COLORS.gold });
    drawText(ctx, reaction.text, x + 86, y + 42, { font: font(600, 13, FONTS.ui), color: COLORS.inkDim });
  });

  SUIT_ORDER.forEach((id, i) => {
    const x = 100 + i * 200;
    drawSuitGlyph(ctx, id, x + 16, 625, 30);
    drawText(ctx, SUITS[id].name, x + 38, 622, { font: font(900, 16, FONTS.ui), color: SUITS[id].color });
    drawText(ctx, SUITS[id].motto, x + 38, 640, { font: font(600, 12, FONTS.ui), color: COLORS.inkDim });
  });
  drawText(ctx, 'CONTROLS', 100, 686, { font: font(900, 16, FONTS.ui), color: COLORS.gold });
  drawText(ctx, 'Mouse: drag a card to a lane, or click a card then a lane · click a played card to take it back', 100, 708, { font: font(600, 14, FONTS.ui), color: COLORS.ink });
  drawText(ctx, 'Keys: 1-9 pick a card · S strike · D ward · Backspace take back · Space/Enter end turn · H help · M mute · Esc menu', 100, 730, { font: font(600, 14, FONTS.ui), color: COLORS.ink });
  drawText(ctx, 'click or press any key to close', 1180, 750, { font: font(600, 12, FONTS.ui), color: COLORS.inkFaint, align: 'right' });
}

export function createHowToPlayScreen(app) {
  let time = 0;
  return {
    name: 'howto',
    enter() {},
    update(dt) {
      time += dt;
    },
    draw(ctx) {
      drawHowToPlay(ctx, time, false);
    },
    pointerDown() {
      app.go('title');
    },
    pointerMove() {},
    pointerUp() {},
    action(a) {
      if (a.action !== 'mute') app.go('title');
    },
  };
}
