// Mouse (and pen/touch) input: pointer events on the canvas turned into table coordinates and
// handed to the current screen as down, move and up, with the button held for drags.

export function attachMouse(canvas, view, handlers) {
  const at = (event) => view.toTable(event.clientX, event.clientY);
  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture?.(event.pointerId);
    const p = at(event);
    handlers.down(p.x, p.y, event.button);
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = at(event);
    handlers.move(p.x, p.y, event.buttons !== 0);
  });
  canvas.addEventListener('pointerup', (event) => {
    const p = at(event);
    handlers.up(p.x, p.y, event.button);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}
