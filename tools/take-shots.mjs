// Takes the entry's screenshots: every scene in shots.json is opened in headless Chrome at
// 1280x800, staged by the game's own ?shot= code, and saved as a JPEG under 256 KiB in screenshots/.
// usage: node tools/take-shots.mjs [outDir] [shots.json]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect, startChrome, startServer } from './cdp-chrome.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] ?? join(repo, 'screenshots');
const list = JSON.parse(readFileSync(process.argv[3] ?? join(repo, 'shots.json'), 'utf8'));
const LIMIT = 256 * 1024;

const server = await startServer(repo, 8123);
const { child, page } = await startChrome(9333);
const tab = await connect(page.webSocketDebuggerUrl);
mkdirSync(outDir, { recursive: true });
let failed = false;
try {
  for (const shot of list) {
    await tab.goto(`http://localhost:8123/${shot.query}`);
    await tab.waitFor('window.__shotReady === true');
    let quality = 90;
    let bytes = await tab.screenshot('jpeg', quality);
    while (bytes.length > LIMIT && quality > 40) {
      quality -= 5;
      bytes = await tab.screenshot('jpeg', quality);
    }
    writeFileSync(join(outDir, shot.name), bytes);
    console.log(`${shot.name}: ${bytes.length} bytes (q${quality})`);
  }
  if (tab.errors.length > 0) {
    failed = true;
    console.error('console errors:\n' + tab.errors.join('\n'));
  }
} finally {
  tab.close();
  child.kill();
  server.kill();
}
process.exit(failed ? 1 : 0);
