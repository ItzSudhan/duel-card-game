// Moves between the screens (title, rivals, table, results, how-to-play, deck) and forwards the
// frame, the pointer and key actions to whichever one is showing. M (mute) works everywhere.

export function createRouter(app, screens) {
  let current = null;
  const router = {
    go(name, params) {
      const next = screens[name];
      if (!next) throw new Error(`no screen ${name}`);
      current = next;
      current.enter(params);
      app.announce?.(name);
    },
    get current() {
      return current;
    },
    update: (dt) => current?.update(dt),
    draw: (ctx) => current?.draw(ctx),
    pointerDown: (x, y) => current?.pointerDown(x, y),
    pointerMove: (x, y) => current?.pointerMove(x, y),
    pointerUp: (x, y) => current?.pointerUp(x, y),
    action(found) {
      if (found.action === 'mute') {
        app.synth.toggleMute();
        return;
      }
      current?.action(found);
    },
  };
  return router;
}
