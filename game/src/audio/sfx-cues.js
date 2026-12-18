// The game's sound cues, each a short recipe for the synth: deal swish, card snap, flip tick,
// heavy hit, combo chime (pitched per suit), moon bell, victory fanfare and defeat toll.

const SUIT_ROOT = { ember: 392, tide: 330, grove: 294, storm: 440 };

export function createSfx(synth) {
  return {
    deal(i = 0) {
      synth.noise(0.12, { delay: i * 0.09, freq: 2500, sweepTo: 900, gain: 0.18, q: 0.8 });
    },
    snap() {
      synth.noise(0.06, { freq: 1800, gain: 0.35, q: 2 });
      synth.tone(180, 0.08, { type: 'triangle', gain: 0.2 });
    },
    lift() {
      synth.tone(660, 0.05, { type: 'sine', gain: 0.05 });
    },
    flip(i = 0) {
      synth.noise(0.05, { delay: i * 0.08, freq: 3200, gain: 0.2, q: 3 });
    },
    hit(amount) {
      const heavy = Math.min(1, amount / 20);
      synth.tone(110 - heavy * 40, 0.35, { type: 'sawtooth', slideTo: 40, gain: 0.18 + heavy * 0.2 });
      synth.noise(0.3, { freq: 400, sweepTo: 80, filter: 'lowpass', gain: 0.4 + heavy * 0.3 });
    },
    block() {
      synth.tone(520, 0.18, { type: 'square', slideTo: 300, gain: 0.08 });
      synth.noise(0.1, { freq: 2600, gain: 0.15, q: 4 });
    },
    heal() {
      synth.tone(523, 0.3, { type: 'sine', gain: 0.12 });
      synth.tone(784, 0.4, { type: 'sine', gain: 0.1, delay: 0.08 });
    },
    combo(suit = 'storm', index = 0) {
      const root = SUIT_ROOT[suit] ?? 392;
      [1, 1.25, 1.5, 2].forEach((ratio, i) => synth.tone(root * ratio, 0.25, { type: 'triangle', gain: 0.12, delay: index * 0.1 + i * 0.06 }));
    },
    moon() {
      synth.tone(880, 1.0, { type: 'sine', gain: 0.1 });
      synth.tone(1320, 1.2, { type: 'sine', gain: 0.06, delay: 0.05 });
    },
    click() {
      synth.tone(900, 0.04, { type: 'square', gain: 0.05 });
    },
    deny() {
      synth.tone(160, 0.15, { type: 'square', gain: 0.08 });
    },
    victory() {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => synth.tone(f, i === 5 ? 0.9 : 0.22, { type: 'triangle', gain: 0.16, delay: i * 0.13 }));
      synth.noise(1.2, { freq: 6000, filter: 'highpass', gain: 0.06, delay: 0.6 });
    },
    defeat() {
      [392, 370, 330, 262].forEach((f, i) => synth.tone(f, 0.6, { type: 'sawtooth', gain: 0.07, delay: i * 0.3 }));
      synth.tone(65, 2.0, { type: 'sine', gain: 0.25, delay: 1.0 });
    },
  };
}
