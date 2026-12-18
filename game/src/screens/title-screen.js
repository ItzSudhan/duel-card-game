// The title screen: the MOONWAKE logo under a great moon, the menu (PLAY, HOW TO PLAY, DECK), a fan
// of showcase cards (one per suit) and the suit legend with each suit's shape, colour and talent.
import { cardById } from '../cards/card-catalog.js';
import { SUITS, SUIT_ORDER } from '../cards/suits.js';
import { drawNightSky } from '../render/table-felt.js';
import { drawMoonDisc } from '../render/moon-dial.js';
import { drawFaceCached } from '../render/card-cache.js';
import { drawSuitGlyph } from '../render/suit-glyphs.js';
import { drawButton, hitButton } from '../render/buttons.js';
import { COLORS, FONTS, font } from '../render/palette.js';
import { drawText, roundRect } from '../render/text-kit.js';
import { cached } from '../render/offscreen-cache.js';

const SHOWCASE = ['sun-furnace', 'moon-diver', 'thorn-knight', 'tempest-king'];

const MENU = [
  { id: 'play', label: 'PLAY', hint: 'choose a rival · Enter', x: 120, y: 330, w: 300, h: 72 },
  { id: 'howto', label: 'HOW TO PLAY', hint: 'rules & combos · H', x: 120, y: 418, w: 300, h: 72 },
  { id: 'deck', label: 'DECK', hint: 'build your 20-24 cards · D', x: 120, y: 506, w: 300, h: 72 },
];

export function createTitleScreen(app) {
  let time = 0;
  let hot = -1;
  let focus = 0;
  const choose = (id) => {
    app.sfx.click();
    if (id === 'play') app.go('rivals');
    else if (id === 'howto') app.go('howto');
    else if (id === 'deck') app.go('deck');
  };
  return {
    name: 'title',
    enter() {},
    update(dt) {
      time += dt;
    },
    draw(ctx) {
      drawNightSky(ctx, time);
      const glow = ctx.createRadialGradient(870, 250, 40, 870, 250, 420);
      glow.addColorStop(0, 'rgba(255, 240, 200, 0.25)');
      glow.addColorStop(1, 'rgba(255, 240, 200, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1280, 800);
      drawMoonDisc(ctx, 880, 236, 150, 1, 1.4);
      ctx.fillStyle = 'rgba(10, 40, 60, 0.85)';
      ctx.beginPath();
      ctx.moveTo(0, 660);
      for (let i = 0; i <= 64; i += 1) ctx.lineTo(i * 20, 650 + Math.sin(i * 0.6 + time) * 8);
      ctx.lineTo(1280, 800);
      ctx.lineTo(0, 800);
      ctx.fill();

      ctx.drawImage(cached('logo', 900, 240, (g) => {
        drawText(g, 'MOONWAKE', 52, 160, { font: font(900, 104, FONTS.title), color: '#fff4d6', stroke: '#1a1030', strokeWidth: 10, shadow: 'rgba(255, 220, 140, 0.8)', blur: 30 });
      }), 40, 0, 900, 240);
      drawText(ctx, 'A CARD DUEL UNDER A TURNING MOON', 98, 206, { font: font(800, 22, FONTS.ui), color: COLORS.gold });
      drawText(ctx, '4 suits · 36 cards · 5 ways to combine · 3 rivals', 98, 240, { font: font(600, 17, FONTS.ui), color: COLORS.inkDim });

      MENU.forEach((item, i) => drawButton(ctx, item, { primary: i === 0, hot: hot === i || focus === i, size: 26 }));

      SHOWCASE.forEach((id, i) => {
        const card = cardById(id);
        ctx.save();
        const off = i - 1.5;
        ctx.translate(880 + off * 120, 468 + Math.abs(off) * 14 + Math.sin(time * 1.4 + i) * 4);
        ctx.rotate(off * 0.12);
        drawFaceCached(ctx, card, 150, 210, { moonSuit: i === 1 ? 'tide' : undefined });
        ctx.restore();
      });

      roundRect(ctx, 120, 612, 1040, 150, 18);
      ctx.fillStyle = 'rgba(6, 14, 26, 0.85)';
      ctx.fill();
      ctx.strokeStyle = COLORS.panelEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      drawText(ctx, 'THE FOUR SUITS', 146, 642, { font: font(900, 16, FONTS.ui), color: COLORS.gold });
      SUIT_ORDER.forEach((id, i) => {
        const x = 146 + i * 254;
        drawSuitGlyph(ctx, id, x + 28, 700, 54, { glow: SUITS[id].color });
        drawText(ctx, SUITS[id].name, x + 66, 694, { font: font(900, 24, FONTS.ui), color: SUITS[id].color });
        drawText(ctx, SUITS[id].motto, x + 66, 718, { font: font(600, 14, FONTS.ui), color: COLORS.inkDim });
      });
      drawText(ctx, 'mouse or keys · M sound', 1150, 642, { font: font(600, 12, FONTS.ui), color: COLORS.inkFaint, align: 'right' });
    },
    pointerDown(x, y) {
      const index = MENU.findIndex((item) => hitButton(item, x, y));
      if (index !== -1) choose(MENU[index].id);
    },
    pointerMove(x, y) {
      hot = MENU.findIndex((item) => hitButton(item, x, y));
    },
    pointerUp() {},
    action({ action }) {
      if (action === 'confirm') choose(MENU[focus].id);
      else if (action === 'strike' || action === 'left') focus = (focus + MENU.length - 1) % MENU.length;
      else if (action === 'right' || action === 'recall') focus = (focus + 1) % MENU.length;
      else if (action === 'help') choose('howto');
      else if (action === 'ward') choose('deck');
    },
  };
}
