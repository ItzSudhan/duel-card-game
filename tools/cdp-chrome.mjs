// Minimal headless-Chrome driver over the DevTools protocol (Node 22, no packages): starts the
// static server and Chrome, opens pages, evaluates script, dispatches input, captures screenshots and
// collects every console error and uncaught exception.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function startServer(repo, port) {
  const child = spawn(process.execPath, [join(repo, 'serve.ts'), '--port', String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve) => child.stdout.once('data', resolve));
  return child;
}

export async function startChrome(debugPort) {
  const profile = mkdtempSync(join(tmpdir(), 'moonwake-chrome-'));
  const child = spawn(CHROME, [
    '--headless=new', ...(process.env.CHROME_GL ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-gpu']), '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-features=MediaRouter,OptimizationHints',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, '--window-size=1280,800', 'about:blank',
  ], { stdio: ['ignore', 'ignore', process.env.CHROME_STDERR ? 'inherit' : 'ignore'] });
  child.on('exit', (code, signal) => { if (process.env.CHROME_STDERR) console.error('chrome exited', code, signal); });
  for (let i = 0; i < 100; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      const pages = await res.json();
      const page = pages.find((p) => p.type === 'page');
      if (page) return { child, page };
    } catch {
      // not up yet
    }
    await sleep(100);
  }
  throw new Error('chrome did not start');
}

export async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(new Error(data.error.message));
      else resolve(data.result);
    } else if (data.method === 'Runtime.exceptionThrown') {
      errors.push(`exception: ${data.params.exceptionDetails.exception?.description ?? data.params.exceptionDetails.text}`);
    } else if (data.method === 'Runtime.consoleAPICalled' && (data.params.type === 'error' || data.params.type === 'warning' || process.env.CDP_ALL_CONSOLE)) {
      errors.push(`console.${data.params.type}: ${data.params.args.map((a) => a.value ?? a.description).join(' ')}`);
    } else if (data.method === 'Log.entryAdded' && data.params.entry.level === 'error') {
      errors.push(`log: ${data.params.entry.text} ${data.params.entry.url ?? ''}`);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    id += 1;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  return {
    send,
    errors,
    close: () => ws.close(),
    async eval(expression) {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    async goto(url) {
      await send('Page.navigate', { url });
      for (let i = 0; i < 100; i += 1) {
        await sleep(100);
        try {
          if ((await this.eval('document.readyState')) === 'complete') return;
        } catch {
          // navigating
        }
      }
    },
    async waitFor(expression, timeoutMs = 20000) {
      const start = Date.now();
      while (Date.now() - start < timeoutMs) {
        try {
          if (await this.eval(expression)) return true;
        } catch {
          // page not ready
        }
        await sleep(100);
      }
      throw new Error(`timed out waiting for ${expression}`);
    },
    async screenshot(format, quality) {
      const r = await send('Page.captureScreenshot', { format, quality, clip: { x: 0, y: 0, width: 1280, height: 800, scale: 1 } });
      return Buffer.from(r.data, 'base64');
    },
    async click(x, y) {
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
        await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
      }
    },
    async drag(x0, y0, x1, y1) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0, y: y0, pointerType: 'mouse' });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x0, y: y0, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
      for (let i = 1; i <= 8; i += 1) {
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + ((x1 - x0) * i) / 8, y: y0 + ((y1 - y0) * i) / 8, button: 'left', buttons: 1, pointerType: 'mouse' });
        await sleep(16);
      }
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x1, y: y1, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    },
    async key(key) {
      const code = key === ' ' ? 'Space' : key.length === 1 ? `Key${key.toUpperCase()}` : key;
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, text: key.length === 1 ? key : undefined });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code });
    },
  };
}

export { sleep };
