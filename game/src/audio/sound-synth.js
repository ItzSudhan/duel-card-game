// A WebAudio synth built only from oscillators and filtered noise: no sound files. The context
// starts on the first key or click (browsers require a gesture) and M mutes everything.

export function createSynth() {
  let ctx = null;
  let master = null;
  let muted = false;
  let unlocked = false;
  let noiseBuffer = null;

  function ready() {
    if (!unlocked) return false;
    if (ctx === null) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return false;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let seed = 1;
      for (let i = 0; i < data.length; i += 1) {
        seed = (seed * 16807) % 2147483647;
        data[i] = (seed / 2147483647) * 2 - 1;
      }
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  return {
    /** Call from a click or key press: only then may the audio context start. */
    unlock: () => {
      unlocked = true;
      return ready();
    },
    get muted() {
      return muted;
    },
    /** The audio clock in seconds, or null while locked or muted (the music scheduler waits then). */
    now() {
      if (muted || !unlocked || ctx === null) return null;
      return ctx.state === 'running' ? ctx.currentTime : null;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    /** One enveloped oscillator note, optionally sliding to `slideTo` Hz. */
    tone(freq, duration, options = {}) {
      if (muted || !ready()) return;
      const t = ctx.currentTime + (options.delay ?? 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = options.type ?? 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (options.slideTo) osc.frequency.exponentialRampToValueAtTime(options.slideTo, t + duration);
      const peak = options.gain ?? 0.25;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + (options.attack ?? 0.01));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + duration + 0.05);
    },
    /** A burst of filtered noise: swishes, thuds and crackles. */
    noise(duration, options = {}) {
      if (muted || !ready()) return;
      const t = ctx.currentTime + (options.delay ?? 0);
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = options.filter ?? 'bandpass';
      filter.frequency.setValueAtTime(options.freq ?? 1200, t);
      if (options.sweepTo) filter.frequency.exponentialRampToValueAtTime(options.sweepTo, t + duration);
      filter.Q.value = options.q ?? 1;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(options.gain ?? 0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(t, Math.random() * 0.5);
      source.stop(t + duration + 0.05);
    },
  };
}
