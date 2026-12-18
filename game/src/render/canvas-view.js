// The canvas and its one coordinate space: everything is drawn on a 1280x800 table, scaled to fit
// the window (letterboxed) and sharp on high-density screens. Pointer positions map back here.

export const VIEW_W = 1280;
export const VIEW_H = 800;

export function createCanvasView(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { canvas, ctx, scale: 1, offsetX: 0, offsetY: 0, dpr: 1 };

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    view.dpr = dpr;
    view.scale = Math.min(width / VIEW_W, height / VIEW_H);
    view.offsetX = (width - VIEW_W * view.scale) / 2;
    view.offsetY = (height - VIEW_H * view.scale) / 2;
  }

  /** Clear the whole canvas and set the transform for drawing in table units. */
  view.begin = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#03050a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = view.dpr * view.scale;
    ctx.setTransform(s, 0, 0, s, view.dpr * view.offsetX, view.dpr * view.offsetY);
  };

  /** A client (CSS pixel) position in table units. */
  view.toTable = (clientX, clientY) => ({
    x: (clientX - view.offsetX) / view.scale,
    y: (clientY - view.offsetY) / view.scale,
  });

  resize();
  window.addEventListener('resize', resize);
  return view;
}
