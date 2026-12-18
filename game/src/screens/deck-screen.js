// The DECK builder: all 36 cards in a grid by suit and value; click a card to put it in or take it
// out of your deck (20 to 24 cards, each card once). Shows the hovered card large with its rules,
// the suit counts and the cost curve.
import { CATALOG } from '../cards/card-catalog.js';
import { ABILITIES } from '../cards/card-abilities.js';
import { SUITS, SUIT_ORDER } from '../cards/suits.js';
import { STARTER_DECK, isLegalDeck } from '../cards/deck-builder.js';
import { saveDeck } from '../cards/deck-storage.js';
import { DECK_MAX, DECK_MIN } from '../core/game-config.js';
import { drawNightSky } from '../render/table-felt.js';
import { drawFaceCached } from '../render/card-cache.js';
import { drawSuitGlyph } from '../render/suit-glyphs.js';
import { drawButton, hitButton } from '../render/buttons.js';
import { COLORS, FONTS, font } from '../render/palette.js';
import { drawText, roundRect } from '../render/text-kit.js';

const CW = 84;
const CH = 118;

function cardRect(index) {
  const col = index % 9;
  const row = Math.floor(index / 9);
  return { x: 40 + col * (CW + 10), y: 96 + row * (CH + 18), w: CW, h: CH };
}

const DONE = { x: 990, y: 710, w: 250, h: 70, label: 'SAVE & BACK', hint: 'Esc' };
const RESET = { x: 990, y: 640, w: 250, h: 56, label: 'STARTER DECK', hint: 'R' };

export function createDeckScreen(app) {
  let time = 0;
  let deck = new Set();
  let hot = -1;
  const sorted = [...CATALOG].sort((a, b) => SUIT_ORDER.indexOf(a.suit) - SUIT_ORDER.indexOf(b.suit) || a.value - b.value);
  const leave = () => {
    const ids = [...deck];
    if (isLegalDeck(ids)) {
      app.settings.deck = ids;
      saveDeck(ids);
    }
    app.go('title');
  };
  return {
    name: 'deck',
    enter() {
      deck = new Set(app.settings.deck);
    },
    update(dt) {
      time += dt;
    },
    draw(ctx) {
      drawNightSky(ctx, time);
      drawText(ctx, 'YOUR DECK', 40, 66, { font: font(900, 38, FONTS.title), color: '#fff4d6' });
      const legal = deck.size >= DECK_MIN && deck.size <= DECK_MAX;
      drawText(ctx, `${deck.size} CARDS`, 300, 66, { font: font(900, 28, FONTS.ui), color: legal ? COLORS.good : COLORS.bad });
      drawText(ctx, `a deck holds ${DECK_MIN}-${DECK_MAX} cards · click to add or remove`, 460, 64, { font: font(600, 16, FONTS.ui), color: COLORS.inkDim });
      sorted.forEach((card, i) => {
        const r = cardRect(i);
        const inDeck = deck.has(card.id);
        ctx.save();
        ctx.translate(r.x + r.w / 2, r.y + r.h / 2 - (hot === i ? 6 : 0));
        drawFaceCached(ctx, card, r.w, r.h, { dim: !inDeck, selected: hot === i });
        ctx.restore();
        if (inDeck) {
          ctx.beginPath();
          ctx.arc(r.x + r.w - 8, r.y + r.h + 4, 9, 0, Math.PI * 2);
          ctx.fillStyle = COLORS.good;
          ctx.fill();
          drawText(ctx, '✓', r.x + r.w - 8, r.y + r.h + 9, { font: font(900, 13, FONTS.ui), color: '#062010', align: 'center' });
        }
      });
      const shown = sorted[Math.max(0, hot)];
      roundRect(ctx, 914, 96, 330, 526, 18);
      ctx.fillStyle = 'rgba(6, 14, 26, 0.85)';
      ctx.fill();
      ctx.strokeStyle = SUITS[shown.suit].color;
      ctx.lineWidth = 2;
      ctx.stroke();
      drawText(ctx, 'CARD DETAIL', 934, 126, { font: font(900, 15, FONTS.ui), color: COLORS.gold });
      ctx.save();
      ctx.translate(1079, 316);
      drawFaceCached(ctx, shown, 210, 294, {});
      ctx.restore();
      drawText(ctx, `${SUITS[shown.suit].name} · VALUE ${shown.value} · COST ${shown.cost}`, 1079, 494, { font: font(900, 15, FONTS.ui), color: SUITS[shown.suit].color, align: 'center' });
      drawText(ctx, ABILITIES[shown.ability].name.toUpperCase(), 1079, 522, { font: font(900, 18, FONTS.ui), color: COLORS.ink, align: 'center' });
      drawText(ctx, shown.text, 1079, 546, { font: font(600, 14, FONTS.ui), color: COLORS.inkDim, align: 'center', maxWidth: 300 });
      drawText(ctx, deck.has(shown.id) ? 'IN YOUR DECK' : 'NOT IN DECK', 1079, 596, { font: font(900, 16, FONTS.ui), color: deck.has(shown.id) ? COLORS.good : COLORS.inkFaint, align: 'center' });
      roundRect(ctx, 40, 640, 920, 140, 16);
      ctx.fillStyle = 'rgba(6, 14, 26, 0.85)';
      ctx.fill();
      drawText(ctx, 'SUITS IN DECK', 60, 668, { font: font(900, 15, FONTS.ui), color: COLORS.gold });
      SUIT_ORDER.forEach((id, i) => {
        const count = CATALOG.filter((c) => c.suit === id && deck.has(c.id)).length;
        drawSuitGlyph(ctx, id, 80 + i * 110, 715, 34);
        drawText(ctx, String(count), 104 + i * 110, 725, { font: font(900, 26, FONTS.ui), color: SUITS[id].color });
      });
      drawText(ctx, 'COST CURVE', 520, 668, { font: font(900, 15, FONTS.ui), color: COLORS.gold });
      [1, 2, 3].forEach((cost, i) => {
        const count = CATALOG.filter((c) => c.cost === cost && deck.has(c.id)).length;
        roundRect(ctx, 530 + i * 130, 766 - count * 5, 80, count * 5, 6);
        ctx.fillStyle = COLORS.energy;
        ctx.fill();
        drawText(ctx, `COST ${cost}: ${count}`, 570 + i * 130, 690, { font: font(800, 15, FONTS.ui), color: COLORS.ink, align: 'center' });
      });
      drawButton(ctx, RESET, {});
      drawButton(ctx, DONE, { primary: true, disabled: !legal });
    },
    pointerDown(x, y) {
      if (hitButton(DONE, x, y)) {
        leave();
        return;
      }
      if (hitButton(RESET, x, y)) {
        deck = new Set(STARTER_DECK);
        app.sfx.click();
        return;
      }
      sorted.forEach((card, i) => {
        const r = cardRect(i);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          if (deck.has(card.id)) deck.delete(card.id);
          else if (deck.size < DECK_MAX) deck.add(card.id);
          else app.sfx.deny();
          app.sfx.snap();
        }
      });
    },
    pointerMove(x, y) {
      hot = sorted.findIndex((_, i) => {
        const r = cardRect(i);
        return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
      });
    },
    pointerUp() {},
    action({ action }) {
      if (action === 'back' || action === 'confirm') leave();
      else if (action === 'restart') deck = new Set(STARTER_DECK);
    },
  };
}
