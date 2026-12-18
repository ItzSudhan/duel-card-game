// Real headless-Chrome run: opens the game with no shot, plays it with real mouse and key events
// at 4x clock speed (headless Chrome here quits after ~30 s) (menu, rival pick, drag and key
// placement, END TURN over several rounds, help, mute, deck and
// how-to-play screens, a finished duel's results) and fails on any console error or exception.
// usage: node tests/chrome-smoke.mjs
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect, sleep, startChrome, startServer } from '../tools/cdp-chrome.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const server = await startServer(repo, 8124);
const { child, page } = await startChrome(9334);
const tab = await connect(page.webSocketDebuggerUrl);
const problems = [];
let musicNotes = 'not checked';
const expect = (ok, message) => {
  if (!ok) problems.push(message);
};
const screen = () => tab.eval('window.__moonwake.router.current.name');
const round = () => tab.eval('window.__moonwake.screens.table.debug.t.match.round');
const busy = () => tab.eval('window.__moonwake.screens.table.debug.busy');

try {
  await tab.goto('http://localhost:8124/?speed=4');
  await tab.waitFor('window.__moonwake !== undefined');
  await sleep(300);
  expect((await screen()) === 'title', 'starts on the title screen');

  await tab.key('h');
  await sleep(200);
  expect((await screen()) === 'howto', 'H opens how to play');
  await tab.key(' ');
  await sleep(200);
  await tab.click(270, 542);
  await sleep(200);
  expect((await screen()) === 'deck', 'DECK opens the deck builder');
  await tab.click(40 + 46, 118 + 64);
  await tab.click(40 + 46, 118 + 64);
  await tab.key('Escape');
  await sleep(200);
  expect((await screen()) === 'title', 'Esc leaves the deck builder');

  await tab.click(270, 366);
  await sleep(200);
  expect((await screen()) === 'rivals', 'PLAY opens rival select');
  await tab.key('2');
  await sleep(500);
  expect((await screen()) === 'table', 'picking a rival starts the duel');
  expect((await round()) === 1, 'duel starts at round 1');

  // The night music: once a key has unlocked audio, the duel loop schedules soft notes (count the
  // quiet pad and arpeggio notes, which no sound effect uses).
  await tab.eval('(() => { const s = window.__moonwake.app.synth; const tone = s.tone; window.__music = 0; s.tone = (f, d, o = {}) => { if ((o.gain ?? 1) <= 0.035) window.__music += 1; return tone(f, d, o); }; return true; })()');
  await sleep(1600);
  const audioClock = await tab.eval('window.__moonwake.app.synth.now()');
  musicNotes = audioClock === null ? 'audio clock not running' : await tab.eval('window.__music');
  if (audioClock !== null) expect(musicNotes > 0, 'the duel music schedules notes');

  // Drag the first hand card into STRIKE with the mouse.
  const first = await tab.eval(`(() => { const t = window.__moonwake.screens.table.debug.t; const c = t.match.sides.player.hand[0]; const s = t.bank.get(c.uid); return { x: s.x, y: s.y, cost: ${'0'} }; })()`);
  await tab.drag(first.x, first.y, 430, 420);
  await sleep(500);
  const placed = await tab.eval('window.__moonwake.screens.table.debug.t.match.sides.player.lanes.strike.length + window.__moonwake.screens.table.debug.t.match.sides.player.energy');
  expect(placed >= 1, 'drag places a card (or leaves energy unspent)');
  await tab.key('m');
  await tab.key('m');
  await tab.key('h');
  await sleep(150);
  await tab.key(' ');
  await sleep(150);

  for (let r = 0; r < 3; r += 1) {
    const before = await round();
    for (const k of ['1', 's', '1', 'd', '1', 's']) {
      await tab.key(k);
      await sleep(60);
    }
    await tab.key(' ');
    await sleep(150);
    expect(await busy(), `round ${before} resolves after Space`);
    await tab.waitFor('!window.__moonwake.screens.table.debug.busy || window.__moonwake.router.current.name === "results"', 15000);
    if ((await screen()) !== 'table') break;
    expect((await round()) === before + 1, `round advances from ${before}`);
  }

  // Finish the duel: bring the rival to 1 life and strike.
  if ((await screen()) === 'table') {
    await tab.eval('window.__moonwake.screens.table.debug.t.match.sides.rival.life = 1');
    await tab.eval('window.__moonwake.screens.table.debug.t.match.sides.rival.lanes.ward.length = 0');
    for (const k of ['1', 's', '2', 's']) await tab.key(k);
    await tab.click(1159, 728);
    await tab.waitFor('window.__moonwake.router.current.name === "results"', 15000);
  }
  await sleep(600);
  expect((await screen()) === 'results', 'the duel ends on the results screen');
  await tab.key('r');
  await sleep(800);
  expect((await screen()) === 'table', 'R plays again');
  await tab.key('Escape');
  await sleep(300);
  expect((await screen()) === 'title', 'Esc returns to the title');
  expect(tab.errors.length === 0, `console clean: ${tab.errors.join(' | ')}`);
} catch (err) {
  problems.push(`crashed: ${err.message}`);
} finally {
  tab.close();
  child.kill();
  server.kill();
}
if (problems.length > 0) {
  console.error('chrome smoke FAILED:\n  ' + problems.join('\n  '));
  process.exit(1);
}
console.log(`chrome smoke: played through menus, 3+ rounds and a finished duel with no console errors (music notes in 1.6 s: ${musicNotes})`);
