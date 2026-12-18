// Screen shake for heavy blows: a kick sets the strength, which decays quickly; the table draws
// itself offset by the current shake.

export function createShake() {
  let strength = 0;
  let time = 0;
  return {
    kick(amount) {
      strength = Math.min(18, strength + amount);
    },
    update(dt) {
      time += dt;
      strength = Math.max(0, strength - strength * 7 * dt - 2 * dt);
    },
    offset() {
      return { x: Math.sin(time * 61) * strength, y: Math.cos(time * 47) * strength * 0.7 };
    },
  };
}
