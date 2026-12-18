// The rival's telegraph ribbon between the lanes: "CINDER ABBOT INTENT: STRIKE 11 · WARD 4" with
// its extras (pierce, shred, thorns, heal) and the incoming damage after your current ward.
import { COLORS, FONTS, font } from './palette.js';
import { drawText, roundRect } from './text-kit.js';
import { drawShieldIcon, drawSwordIcon } from './lane-view.js';

/**
 * @param intent from rivalIntent()
 * @param incoming damage you would take with your lanes as they stand now
 */
export function drawIntentBanner(ctx, box, rivalName, intent, incoming, pulse = 0) {
  ctx.save();
  if (pulse > 0) {
    ctx.shadowColor = `rgba(255, 106, 77, ${pulse})`;
    ctx.shadowBlur = 24;
  }
  roundRect(ctx, box.x, box.y, box.w, box.h, box.h / 2);
  const g = ctx.createLinearGradient(box.x, 0, box.x + box.w, 0);
  g.addColorStop(0, 'rgba(70, 10, 18, 0.92)');
  g.addColorStop(0.5, 'rgba(24, 12, 30, 0.95)');
  g.addColorStop(1, 'rgba(10, 26, 60, 0.92)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, box.x, box.y, box.w, box.h, box.h / 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.stroke();

  const mid = box.y + box.h / 2;
  drawText(ctx, 'RIVAL INTENT', box.x + 22, mid + 5, { font: font(900, 14, FONTS.ui), color: COLORS.gold });
  drawSwordIcon(ctx, box.x + 152, mid, 22, COLORS.strike);
  drawText(ctx, `STRIKE ${intent.strike}`, box.x + 168, mid + 8, { font: font(900, 24, FONTS.ui), color: '#ffb3a3' });
  drawShieldIcon(ctx, box.x + 318, mid, 22, COLORS.ward);
  drawText(ctx, `WARD ${intent.ward}`, box.x + 336, mid + 8, { font: font(900, 24, FONTS.ui), color: '#b9dcff' });
  if (intent.extras.length > 0) {
    drawText(ctx, intent.extras.join(' · '), box.x + 470, mid + 5, { font: font(800, 13, FONTS.ui), color: COLORS.inkDim, maxWidth: 150 });
  }
  const danger = incoming > 0;
  roundRect(ctx, box.x + box.w - 162, box.y + 6, 152, box.h - 12, (box.h - 12) / 2);
  ctx.fillStyle = danger ? 'rgba(255, 91, 110, 0.9)' : 'rgba(125, 255, 156, 0.85)';
  ctx.fill();
  drawText(ctx, danger ? `YOU TAKE ${incoming}` : 'FULLY WARDED', box.x + box.w - 86, mid + 6, {
    font: font(900, 16, FONTS.ui), color: '#1a0508', align: 'center',
  });
  void rivalName;
}
