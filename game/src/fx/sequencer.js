// A tiny timeline: schedule callbacks some seconds ahead and advance them with the frame clock.
// The round's resolve (flip, combos, hits, sweep, deal) is a sequence of these beats.

export function createSequencer() {
  let time = 0;
  let queue = [];
  return {
    /** Run `fn` `delay` seconds from now. */
    at(delay, fn) {
      queue.push({ due: time + delay, fn });
      queue.sort((a, b) => a.due - b.due);
    },
    update(dt) {
      time += dt;
      while (queue.length > 0 && queue[0].due <= time) {
        const item = queue.shift();
        item.fn();
      }
    },
    busy() {
      return queue.length > 0;
    },
    clear() {
      queue = [];
    },
  };
}
