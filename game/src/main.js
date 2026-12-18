// Boot: the canvas view, the synth, the six screens and the one frame loop. Mouse and keyboard go
// to the current screen. ?shot=NAME&seed=N stages a screenshot scene instead of running the loop,
// paints it twice and sets window.__shotReady.

// The rules load first: suits and cards, the ways cards combine, the moon, the clash and the rival.
import './cards/suits.js';
import './cards/card-catalog.js';
import './rules/combo-rules.js';
import './rules/reactions.js';
import './rules/moon-phase.js';
import './rival/rival-intent.js';
import './rival/rival-ai.js';
import './rules/turn-flow.js';
import './fx/deal-animation.js';
import './fx/flip-tween.js';
import './fx/card-fountain.js';
import { createCanvasView } from './render/canvas-view.js';
import { createSynth } from './audio/sound-synth.js';
import { createSfx } from './audio/sfx-cues.js';
import { createNightMusic } from './audio/night-music.js';
import { createRng } from './core/shuffle-rng.js';
import { loadDeck } from './cards/deck-storage.js';
import { createProgress } from './core/progress-storage.js';
import { STARTER_DECK } from './cards/deck-builder.js';
import { createRouter } from './screens/screen-router.js';
import { createTitleScreen } from './screens/title-screen.js';
import { createRivalSelect } from './screens/rival-select.js';
import { createTableScreen } from './screens/table-screen.js';
import { createResultsScreen } from './screens/results-screen.js';
import { createHowToPlayScreen } from './screens/how-to-play.js';
import { createDeckScreen } from './screens/deck-screen.js';
import { attachMouse } from './input/input-mouse.js';
import { attachKeyboard } from './input/input-keyboard.js';
import { stageShot } from './shots/shot-scenes.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 1e9);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const view = createCanvasView(canvas);
const synth = createSynth();
const fxRng = createRng(seed ^ 0x5eed);

const app = {
  synth,
  sfx: createSfx(synth),
  settings: { rivalId: 'cinder', deck: shot ? loadDeckForShot() : loadDeck() },
  history: [],
  progress: createProgress({ persist: !shot }),
  shot: Boolean(shot),
  fxRandom: () => fxRng.next(),
  go: (name, p) => router.go(name, p),
  announce: (name) => {
    if (status) status.textContent = `Moonwake: ${name} screen`;
  },
};

function loadDeckForShot() {
  // Staged screenshots always use the starter deck, whatever this browser saved.
  return [...STARTER_DECK];
}

const screens = {
  title: createTitleScreen(app),
  rivals: createRivalSelect(app),
  table: createTableScreen(app),
  results: createResultsScreen(app),
  howto: createHowToPlayScreen(app),
  deck: createDeckScreen(app),
};
const router = createRouter(app, screens);
window.__moonwake = { app, router, screens };

function paint() {
  view.begin();
  router.draw(view.ctx);
}

if (shot) {
  stageShot(shot, app, router, screens, seed);
  let painted = 0;
  const frame = () => {
    paint();
    painted += 1;
    if (painted < 2) requestAnimationFrame(frame);
    else window.__shotReady = true;
  };
  requestAnimationFrame(frame);
} else {
  router.go('title');
  attachMouse(canvas, view, {
    down: (x, y) => {
      synth.unlock();
      router.pointerDown(x, y);
    },
    move: (x, y) => router.pointerMove(x, y),
    up: (x, y) => router.pointerUp(x, y),
  });
  attachKeyboard((found) => {
    synth.unlock();
    router.action(found);
  });
  // ?speed=N runs the clock N times faster (the browser smoke test uses it); normal play is 1.
  const speed = Math.min(8, Math.max(0.25, Number(params.get('speed')) || 1));
  const music = createNightMusic(synth);
  const MOODS = { table: 'duel', results: 'quiet' };
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (let i = 0; i < Math.ceil(speed); i += 1) router.update(dt * (speed / Math.ceil(speed)));
    music.update(MOODS[router.current?.name] ?? 'menu');
    paint();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
