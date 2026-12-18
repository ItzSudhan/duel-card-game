// The flip: a sprite's face value (0 back, 1 front) becomes a horizontal squash through edge-on,
// switching from back to front at the half-way point, with a little lift at mid-flip.

/** How to draw a card whose face value is `face`. */
export function flipView(face) {
  const f = Math.max(0, Math.min(1, face));
  const squash = Math.abs(Math.cos(Math.PI * (1 - f)));
  return {
    scaleX: Math.max(0.03, squash),
    front: f >= 0.5,
    lift: Math.sin(Math.PI * f) * 0.08,
  };
}
