// Small drawing helpers shared by every renderer: rounded rectangles, outlined text, wrapped text
// and text squeezed to fit a width.

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draw one line of text. Options: font, color, align, baseline, stroke (outline colour), strokeWidth,
 * shadow (glow colour), blur, maxWidth.
 */
export function drawText(ctx, text, x, y, options = {}) {
  ctx.save();
  ctx.font = options.font ?? '600 16px sans-serif';
  ctx.textAlign = options.align ?? 'left';
  ctx.textBaseline = options.baseline ?? 'alphabetic';
  if (options.shadow) {
    ctx.shadowColor = options.shadow;
    ctx.shadowBlur = options.blur ?? 12;
  }
  const maxWidth = options.maxWidth;
  if (options.stroke) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = options.strokeWidth ?? 4;
    ctx.strokeStyle = options.stroke;
    if (maxWidth) ctx.strokeText(text, x, y, maxWidth);
    else ctx.strokeText(text, x, y);
    ctx.shadowBlur = 0;
  }
  ctx.fillStyle = options.color ?? '#fff';
  if (maxWidth) ctx.fillText(text, x, y, maxWidth);
  else ctx.fillText(text, x, y);
  ctx.restore();
}

/** Split text into lines no wider than `width` with the current font. */
export function wrapLines(ctx, text, width) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > width && line !== '') {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** Draw wrapped text centred on x, starting at y, `lineHeight` apart; returns the lines drawn. */
export function drawWrapped(ctx, text, x, y, width, lineHeight, options = {}) {
  ctx.save();
  ctx.font = options.font ?? '500 12px sans-serif';
  ctx.fillStyle = options.color ?? '#222';
  ctx.textAlign = options.align ?? 'center';
  ctx.textBaseline = 'alphabetic';
  const lines = wrapLines(ctx, text, width).slice(0, options.maxLines ?? 9);
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  ctx.restore();
  return lines.length;
}
