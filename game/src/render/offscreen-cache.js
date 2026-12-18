// Offscreen bitmaps for anything expensive and unchanging (card faces with their glow, card backs,
// the felt, the moon, the logo): drawn once at twice the table resolution, then blitted every frame.
// Keeps the game smooth on weak GPUs and software rendering.

const RES = 2;
const LIMIT = 500;
const cache = new Map();

/** The bitmap for `key`, drawing it with `draw(ctx)` in a w x h space the first time. */
export function cached(key, w, h, draw) {
  let canvas = cache.get(key);
  if (canvas === undefined) {
    canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(w * RES));
    canvas.height = Math.max(1, Math.ceil(h * RES));
    const g = canvas.getContext('2d');
    g.scale(RES, RES);
    draw(g);
    cache.set(key, canvas);
    if (cache.size > LIMIT) cache.delete(cache.keys().next().value);
  }
  return canvas;
}

export function clearCache() {
  cache.clear();
}
