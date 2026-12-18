// Quiet generated night music: a slow four-chord loop (A minor, F, C, G) of soft sine pads, with a
// plucked arpeggio over it while a duel is on and a single high bell now and then on the menus.
// It is scheduled a little ahead on the audio clock from the frame loop, so it keeps time even when
// frames stutter, and it goes through the synth's master gain, so M mutes it with everything else.

const BEAT = 0.75; // seconds; 80 beats a minute
const CHORDS = [
  [220.0, 261.63, 329.63], // A minor
  [174.61, 220.0, 261.63], // F
  [261.63, 329.63, 392.0], // C
  [196.0, 246.94, 293.66], // G
];
// Which chord tone each half-beat plucks (index into the chord, +3 means an octave up); -1 rests.
const ARP = [0, 2, 4, 2, 1, 3, -1, 5];
const AHEAD = 0.35;

export function createNightMusic(synth) {
  let next = null; // audio time of the next half-beat
  let step = 0; // half-beats since the music started

  function play(at, now, mood) {
    const delay = Math.max(0, at - now);
    const bar = Math.floor(step / 8) % CHORDS.length;
    const chord = CHORDS[bar];
    const inBar = step % 8;
    if (inBar === 0) {
      // The pad: root and fifth an octave down, held through the bar.
      synth.tone(chord[0] / 2, BEAT * 4.2, { type: 'sine', gain: 0.035, attack: 0.9, delay });
      synth.tone(chord[2] / 2, BEAT * 4.2, { type: 'sine', gain: 0.022, attack: 1.1, delay });
    }
    if (mood === 'duel') {
      const pick = ARP[inBar];
      if (pick >= 0) {
        const freq = chord[pick % 3] * (pick >= 3 ? 2 : 1);
        synth.tone(freq, 0.5, { type: 'triangle', gain: 0.018, attack: 0.01, delay });
      }
    } else if (mood === 'menu' && inBar === 4 && bar % 2 === 1) {
      synth.tone(chord[1] * 4, 1.6, { type: 'sine', gain: 0.012, attack: 0.02, delay });
    }
  }

  return {
    /** Call every frame with 'duel', 'menu' or 'quiet' (the results screens play their own cues). */
    update(mood) {
      const now = synth.now();
      if (now === null || mood === 'quiet') {
        next = null;
        return;
      }
      if (next === null || next < now) next = now + 0.1;
      while (next < now + AHEAD) {
        play(next, now, mood);
        next += BEAT / 2;
        step += 1;
      }
    },
  };
}
