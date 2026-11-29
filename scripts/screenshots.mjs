#!/usr/bin/env node
/**
 * Retakes the phone screenshots on the About page (public/screenshots/*.webp) from the current app.
 *
 *   npm run screenshots                 build the web app, then take every screenshot
 *   npm run screenshots -- --no-build   reuse the last build in dist/
 *
 * It drives the Chrome installed on this Mac through the DevTools protocol, using Node's built-in
 * WebSocket, so it needs no extra packages. Set CHROME_PATH to use another Chrome. The page's clock
 * is frozen and moved forward by hand, so a running timer always shows the same time left.
 *
 * Each scene below makes one file. The About page's <img> tags, its structured data and their alt
 * text describe these scenes, so change them together (src/__tests__/about-page.test.ts checks the
 * files match).
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');
const OUT = join(ROOT, 'public/screenshots');

/** A phone-sized window. The scale makes each file 480 pixels wide, sharp enough at the size shown. */
const PHONE = { width: 390, height: 844, scale: 480 / 390 };

/** Each scene starts from a fresh app (no saved settings) with the clock frozen. */
const SCENES = [
  {
    name: 'color-picker',
    // Alt text on the About page: "Color Chime's color picker on a phone: 20 large color buttons to choose from"
    steps: async (app) => {
      await app.tap('Change timer color');
      await app.waitFor('Blue');
    },
  },
  {
    name: 'multi-color-rings',
    // Alt text: "Color Chime running on a phone in multi-color mode: red, amber and blue rings with 34 seconds left"
    steps: async (app) => {
      await app.tap('Change timer color');
      await app.tap('Multiple colors as rings');
      await app.tap('Amber');
      await app.tap('Blue');
      await app.tap('Done');
      await app.tap('Set timer to 1m');
      await app.tap('Start');
      await app.advanceClock(26_000);
    },
  },
];

const CHROME =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function main() {
  if (!process.argv.includes('--no-build')) {
    console.log('Building the web app…');
    const build = spawnSync('npx', ['expo', 'export', '-p', 'web'], { cwd: ROOT, stdio: 'inherit' });
    if (build.status !== 0) throw new Error('The web build failed.');
  }
  if (!existsSync(join(DIST, 'index.html'))) throw new Error('No build in dist/. Run without --no-build.');
  if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME}. Set CHROME_PATH.`);

  const server = await serve(DIST);
  const chrome = await launchChrome();
  try {
    for (const scene of SCENES) {
      const app = await chrome.openApp(`http://localhost:${server.address().port}/`);
      await scene.steps(app);
      await app.settle();
      const file = join(OUT, `${scene.name}.webp`);
      writeFileSync(file, await app.screenshot());
      console.log(`${scene.name}.webp  ${Math.round(statSync(file).size / 1024)} KB`);
      await app.close();
    }
  } finally {
    // Clean up without hiding an error from the scenes above.
    await chrome.close().catch((error) => console.error(`Cleanup: ${error.message}`));
    server.close();
  }
}

/** Serves the build like Vercel does: real files first, anything else gets the app. */
function serve(dir) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
    '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.svg': 'image/svg+xml',
    '.webmanifest': 'application/manifest+json' };
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = join(dir, path);
    if (!file.startsWith(dir) || !existsSync(file) || statSync(file).isDirectory()) file = join(dir, 'index.html');
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}

async function launchChrome() {
  const profile = mkdtempSync(join(tmpdir(), 'color-chime-shots-'));
  const proc = spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', 'about:blank',
  ]);
  const wsUrl = await new Promise((done, fail) => {
    let text = '';
    const timer = setTimeout(() => fail(new Error('Chrome did not start.')), 15_000);
    proc.stderr.on('data', (chunk) => {
      text += chunk;
      const match = text.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) {
        clearTimeout(timer);
        done(match[1]);
      }
    });
  });
  const cdp = await connect(wsUrl);

  return {
    async openApp(url) {
      const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
      const page = (method, params) => cdp.send(method, params, sessionId);
      await page('Page.enable');
      await page('Runtime.enable');
      await page('Emulation.setDeviceMetricsOverride', {
        width: PHONE.width, height: PHONE.height, deviceScaleFactor: PHONE.scale, mobile: true,
      });
      await page('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }],
      });
      // A frozen clock that only moves when a scene moves it.
      await page('Page.addScriptToEvaluateOnNewDocument', {
        source: `(() => {
          const start = Date.now();
          let offset = 0;
          Date.now = () => start + offset;
          window.__advanceClock = (ms) => { offset += ms; };
        })();`,
      });
      const loaded = cdp.once('Page.loadEventFired', sessionId);
      await page('Page.navigate', { url });
      await loaded;

      const evaluate = async (expression) => {
        const { result, exceptionDetails } = await page('Runtime.evaluate', {
          expression, awaitPromise: true, returnByValue: true,
        });
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
        return result.value;
      };
      const center = (label) =>
        evaluate(`(() => {
          const label = ${JSON.stringify(label)};
          // By accessible name: the aria-label, or a button's own text.
          const el =
            document.querySelector('[aria-label="' + CSS.escape(label) + '"]') ??
            [...document.querySelectorAll('[role="button"], button')].find((b) => b.textContent.trim() === label);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        })()`);
      const waitFor = async (label) => {
        for (let i = 0; i < 100; i++) {
          const point = await center(label);
          if (point) return point;
          await sleep(100);
        }
        throw new Error(`Nothing labelled "${label}" appeared.`);
      };

      const app = {
        waitFor,
        async tap(label) {
          const { x, y } = await waitFor(label);
          for (const type of ['mousePressed', 'mouseReleased']) {
            await page('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
          }
          await sleep(250);
        },
        async advanceClock(ms) {
          await evaluate(`window.__advanceClock(${ms})`);
        },
        /** Lets the app redraw after the last step: fonts, the dial and any picker opening. */
        async settle() {
          await evaluate('document.fonts.ready.then(() => true)');
          await sleep(800);
        },
        async screenshot() {
          const { data } = await page('Page.captureScreenshot', { format: 'webp', quality: 82 });
          return Buffer.from(data, 'base64');
        },
        async close() {
          await cdp.send('Target.closeTarget', { targetId });
        },
      };
      await waitFor('Start');
      return app;
    },
    async close() {
      const exited = new Promise((done) => proc.once('exit', done));
      cdp.send('Browser.close').catch(() => proc.kill());
      await Promise.race([exited, sleep(5_000)]);
      cdp.close();
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}

/** A minimal DevTools protocol client. */
function connect(url) {
  const ws = new WebSocket(url);
  let nextId = 1;
  const pending = new Map();
  const listeners = [];
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { done, fail } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) fail(new Error(`${message.error.message} (${message.error.code})`));
      else done(message.result);
    } else if (message.method) {
      for (const listener of [...listeners]) listener(message);
    }
  });
  return new Promise((done, fail) => {
    ws.addEventListener('error', () => fail(new Error('Could not connect to Chrome.')));
    ws.addEventListener('open', () =>
      done({
        send(method, params = {}, sessionId) {
          const id = nextId++;
          ws.send(JSON.stringify({ id, method, params, ...(sessionId && { sessionId }) }));
          return new Promise((resolveSend, rejectSend) => pending.set(id, { done: resolveSend, fail: rejectSend }));
        },
        once(method, sessionId) {
          return new Promise((resolveOnce) => {
            const listener = (message) => {
              if (message.method !== method || message.sessionId !== sessionId) return;
              listeners.splice(listeners.indexOf(listener), 1);
              resolveOnce(message.params);
            };
            listeners.push(listener);
          });
        },
        close: () => ws.close(),
      }),
    );
  });
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
