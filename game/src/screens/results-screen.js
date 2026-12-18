// The end of a duel. VICTORY: golden rays, a fountain of your own cards and confetti in the four
// suit colours. DEFEAT: a cracked moon and falling ash. Both show the final life totals, the duel's
// stats, a life chart round by round, and PLAY AGAIN / CHANGE RIVAL / MENU.
import { SUITS, SUIT_ORDER } from '../cards/suits.js';
import { favouriteCombo } from '../rules/match-stats.js';
import { drawNightSky } from '../render/table-felt.js';
import { drawMoonDisc } from '../render/moon-dial.js';
import { drawButton, hitButton } from '../render/buttons.js';
import { drawHeart, drawPanel } from '../render/hud-panels.js';
import { COLORS, FONTS, font } from '../render/palette.js';
import { drawText } from '../render/text-kit.js';
import { cached } from '../render/offscreen-cache.js';
import { createFountain } from '../fx/card-fountain.js';

const BUTTONS = [
  { id: 'again', label: 'PLAY AGAIN', hint: 'R', x: 360, y: 700, w: 200, h: 70 },
  { id: 'rivals', label: 'CHANGE RIVAL', hint: 'Enter', x: 580, y: 700, w: 200, h: 70 },
  { id: 'menu', label: 'MENU', hint: 'Esc', x: 800, y: 700, w: 160, h: 70 },
];

function drawRays(ctx, x, y, time, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.15);
  for (let i = 0; i < 18; i += 1) {
    ctx.rotate((Math.PI * 2) / 18);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-60, -900);
    ctx.lineTo(60, -900);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

function drawLifeChart(ctx, x, y, w, h, history, maxLife) {
  drawPanel(ctx, x, y, w, h);
  drawText(ctx, 'LIFE, ROUND BY ROUND', x + 16, y + 26, { font: font(900, 15, FONTS.ui), color: COLORS.gold });
  const left = x + 40;
  const top = y + 44;
  const cw = w - 60;
  const ch = h - 80;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(left, top + (ch * i) / 4);
    ctx.lineTo(left + cw, top + (ch * i) / 4);
    ctx.stroke();
  }
  const rounds = Math.max(1, history.length - 1);
  for (const [key, color] of [['rival', COLORS.strike], ['player', COLORS.good]]) {
    ctx.beginPath();
    history.forEach((point, i) => {
      const px = left + (i / rounds) * cw;
      const py = top + ch - (Math.max(0, point[key]) / maxLife) * ch;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.stroke();
    history.forEach((point, i) => {
      ctx.beginPath();
      ctx.arc(left + (i / rounds) * cw, top + ch - (Math.max(0, point[key]) / maxLife) * ch, 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });
  }
  drawText(ctx, 'YOU', left, y + h - 14, { font: font(900, 14, FONTS.ui), color: COLORS.good });
  drawText(ctx, 'RIVAL', left + 50, y + h - 14, { font: font(900, 14, FONTS.ui), color: COLORS.strike });
  drawText(ctx, `${rounds} ROUNDS`, x + w - 16, y + h - 14, { font: font(800, 13, FONTS.ui), color: COLORS.inkDim, align: 'right' });
}

export function createResultsScreen(app) {
  let time = 0;
  let match = null;
  let hot = -1;
  let milestone = '';
  const fountain = createFountain(() => app.fxRandom());

  const choose = (id) => {
    app.sfx.click();
    if (id === 'again') app.go('table', { rivalId: match.rival.id });
    else if (id === 'rivals') app.go('rivals');
    else app.go('title');
  };

  const screen = {
    name: 'results',
    enter(params) {
      match = params.match;
      time = 0;
      fountain.clear();
      const won = match.outcome === 'win';
      const before = app.progress.get(match.rival.id);
      app.progress.note(match.rival.id, won, match.round);
      milestone = '';
      if (won && before.wins === 0) milestone = `FIRST WIN OVER ${match.rival.name}!`;
      else if (won && match.round < before.fastest) milestone = `NEW FASTEST WIN: ${match.round} ROUNDS!`;
      if (won) {
        const ids = [...match.sides.player.discard, ...match.sides.player.hand, ...match.sides.player.deck].slice(0, 10).map((c) => c.id);
        fountain.launch(ids, 640, 820, SUIT_ORDER.map((s) => SUITS[s].color).concat([COLORS.gold, '#ffffff']));
        app.sfx.victory();
      } else {
        fountain.ash(1280, 140);
        app.sfx.defeat();
      }
    },
    update(dt) {
      time += dt;
      fountain.update(dt);
    },
    draw(ctx) {
      const won = match.outcome === 'win';
      drawNightSky(ctx, time);
      if (won) drawRays(ctx, 640, 190, time, 'rgba(255, 211, 90, 0.07)');
      else {
        const red = ctx.createRadialGradient(640, 300, 50, 640, 400, 800);
        red.addColorStop(0, 'rgba(120, 10, 20, 0.35)');
        red.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
        ctx.fillStyle = red;
        ctx.fillRect(0, 0, 1280, 800);
      }
      drawMoonDisc(ctx, 640, 150, 92, won ? 1 : 0.5, won ? 1.6 : 0.4);
      if (!won) {
        ctx.strokeStyle = '#2a0a10';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(610, 62);
        ctx.lineTo(650, 120);
        ctx.lineTo(620, 160);
        ctx.lineTo(668, 236);
        ctx.stroke();
      }
      // The victory cards tumble behind the title and panels; confetti and ash fall in front.
      fountain.drawCards(ctx);
      const title = won ? 'VICTORY' : 'DEFEAT';
      ctx.drawImage(cached(`result-title|${title}`, 1000, 240, (g) => {
        drawText(g, title, 500, 170, {
          font: font(900, 132, FONTS.title), color: won ? '#ffe08a' : '#ff5470', align: 'center',
          stroke: won ? '#4a2c00' : '#2a0010', strokeWidth: 12, shadow: won ? 'rgba(255, 211, 90, 0.9)' : 'rgba(255, 40, 70, 0.8)', blur: 40,
        });
      }), 140, 130, 1000, 240);
      const line = won ? `You broke ${match.rival.name} in ${match.round} rounds` : `${match.rival.name} broke you in round ${match.round}`;
      // A dark outline keeps these lines readable over the tumbling cards behind them.
      const ink = { stroke: '#070b18', strokeWidth: 7 };
      drawText(ctx, line, 640, 344, { font: font(800, 24, FONTS.ui), color: COLORS.ink, align: 'center', ...ink });

      const you = Math.max(0, match.sides.player.life);
      const foe = Math.max(0, match.sides.rival.life);
      drawHeart(ctx, 470, 388, 30, COLORS.life);
      drawText(ctx, `YOU ${you}`, 492, 400, { font: font(900, 34, FONTS.ui), color: won ? COLORS.good : '#ffb3b3', ...ink });
      drawText(ctx, '—', 640, 400, { font: font(900, 34, FONTS.ui), color: COLORS.inkDim, align: 'center', ...ink });
      drawText(ctx, `RIVAL ${foe}`, 690, 400, { font: font(900, 34, FONTS.ui), color: won ? '#ffb3b3' : COLORS.strike, ...ink });

      const s = match.stats;
      drawPanel(ctx, 120, 430, 500, 250);
      drawText(ctx, won ? 'HOW YOU WON' : 'HOW IT WENT', 140, 460, { font: font(900, 15, FONTS.ui), color: COLORS.gold });
      const rows = [
        ['DAMAGE DEALT', s.dealt, COLORS.good],
        ['DAMAGE TAKEN', s.taken, COLORS.bad],
        ['LIFE HEALED', s.healed, '#9fffc0'],
        ['COMBOS FIRED', s.combos, '#ffffff'],
        ['ELEMENT REACTIONS', s.reactions, COLORS.gold],
        ['MOON TURNS', s.moonTurns, '#dfe8ff'],
      ];
      rows.forEach(([label, value, color], i) => {
        const x = 140 + (i % 2) * 240;
        const y = 500 + Math.floor(i / 2) * 50;
        drawText(ctx, label, x, y, { font: font(700, 13, FONTS.ui), color: COLORS.inkDim });
        drawText(ctx, String(value), x, y + 28, { font: font(900, 28, FONTS.ui), color });
      });
      drawText(ctx, `BEST LANE: ${s.best.label || '—'}`, 140, 660, { font: font(800, 14, FONTS.ui), color: COLORS.ink, maxWidth: 300 });
      const fav = favouriteCombo(s);
      if (fav) drawText(ctx, `FAVOURITE: ${fav}`, 600, 660, { font: font(800, 14, FONTS.ui), color: COLORS.gold, align: 'right', maxWidth: 170 });
      drawLifeChart(ctx, 660, 430, 500, 250, match.lifeHistory, Math.max(match.sides.player.maxLife, match.sides.rival.maxLife));

      const record = app.progress.get(match.rival.id);
      const tally = `VS ${match.rival.name}: ${record.wins} WIN${record.wins === 1 ? '' : 'S'} · ${record.losses} LOSS${record.losses === 1 ? '' : 'ES'}`;
      drawText(ctx, milestone ? `${milestone}  ·  ${tally}` : tally, 640, 786, { font: font(800, 13, FONTS.ui), color: milestone ? COLORS.gold : COLORS.inkDim, align: 'center' });
      BUTTONS.forEach((b, i) => drawButton(ctx, b, { primary: i === 0, hot: hot === i, size: 20 }));
      fountain.drawConfetti(ctx);
    },
    pointerDown(x, y) {
      const i = BUTTONS.findIndex((b) => hitButton(b, x, y));
      if (i !== -1) choose(BUTTONS[i].id);
    },
    pointerMove(x, y) {
      hot = BUTTONS.findIndex((b) => hitButton(b, x, y));
    },
    pointerUp() {},
    action({ action }) {
      if (action === 'restart') choose('again');
      else if (action === 'confirm') choose('rivals');
      else if (action === 'back') choose('menu');
    },
    debug: { fountain },
  };
  return screen;
}
