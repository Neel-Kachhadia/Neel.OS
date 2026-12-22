// The one way to open a visible browser for this project (every script that needs a window uses launch()).
//
// On Windows (Neel, 2026-12-22): everything opens on virtual Desktop 2 and nothing appears on, or takes focus from, the desktop in use.
// One browser stays open there and is reused: started once with no window, watched by scripts/desktop2.ps1, which moves each window to
// Desktop 2 before anything is loaded in it. A window that isn't confirmed there within 5 s is closed and the script stops. close()
// ends the script's own windows; the browser stays for the next script (node scripts/browser.mjs stop ends it; status shows it).
// Never call bringToFront, and never open a report, image, video or link in a visible window.
//
//   CHROME_PATH  path to the Chrome binary (default: Windows' usual place; /usr/bin/google-chrome elsewhere)
//   DISPLAY      Linux only: the X display Chrome opens on (default :1)
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** The repo root as a filesystem path with a trailing slash (works on Windows too, unlike URL.pathname). */
export const root = fileURLToPath(new URL('../', import.meta.url));
/** A file:// URL for a path under the repo root. */
export const fileUrl = (rel) => pathToFileURL(root + rel).href;

const WIN = process.platform === 'win32', CHROME = process.env.CHROME_PATH || (WIN ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome');
/** A desktop nobody is looking at must not slow the page down: frame rates and recordings stay real. */
const AWAKE = ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-features=CalculateNativeWinOcclusion,Translate,MediaRouter,OptimizationHints,GlobalMediaControls,DestroyProfileOnBrowserClose'];
/** What the scripts ask for between them (they share the browser); any other argument is refused rather than quietly dropped. */
const SHARED = ['--ignore-gpu-blocklist', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--enable-gpu-rasterization'];
const dir = join(tmpdir(), 'dalal-browser'), BROWSER = join(dir, 'browser.json'), WATCH = join(dir, 'watch.json'), PROFILE = join(dir, 'profile');
const read = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(what, ms, f) { const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) throw new Error(`browser: ${what} (waited ${ms / 1000} s)`); await wait(20); } }
const answers = async (port) => { try { return (await fetch(`http://127.0.0.1:${port}/json/version`)).ok; } catch { return false; } };

/** Ends the shared browser (only the one this file started). */
export function stop() { const b = read(BROWSER); if (b && alive(b.pid) && read(WATCH)?.browser === b.pid) try { process.kill(b.pid); } catch { /* gone */ } rmSync(BROWSER, { force: true }); }

async function watched(pid) {
  const ok = () => { const w = read(WATCH); if (w?.browser === pid && w.error) throw new Error(`browser: the Desktop 2 watcher failed: ${w.error}`); return w?.browser === pid && w.ready && Date.now() - w.at < 2000 && w; };
  if (ok()) return;
  rmSync(WATCH, { force: true });
  spawn('pwsh', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', `${root}scripts/desktop2.ps1`, '-BrowserPid', String(pid), '-State', WATCH], { detached: true, windowsHide: true, stdio: 'ignore' }).unref();
  await until('the Desktop 2 watcher did not start', 20000, ok);
}
/** The shared browser's port: the one already open, or a new one with no window yet. */
async function shared() {
  mkdirSync(dir, { recursive: true });
  let b = read(BROWSER);
  if (!b || !alive(b.pid) || !(await answers(b.port))) {
    rmSync(join(PROFILE, 'DevToolsActivePort'), { force: true });
    const c = spawn(CHROME, ['--no-startup-window', '--remote-debugging-port=0', `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--disable-sync', '--disable-extensions', '--disable-component-update',
      '--disable-background-networking', '--disable-popup-blocking', '--disable-prompt-on-repost', '--disable-hang-monitor', '--disable-ipc-flooding-protection', '--disable-search-engine-choice-screen', '--disable-infobars', '--mute-audio', '--force-color-profile=srgb', '--password-store=basic',
      '--window-position=-20000,0', '--window-size=1480,1000', ...AWAKE, ...SHARED], { detached: true, stdio: 'ignore' }); c.unref();
    const port = await until('Chrome did not start', 20000, () => existsSync(join(PROFILE, 'DevToolsActivePort')) && +readFileSync(join(PROFILE, 'DevToolsActivePort'), 'utf8').split('\n')[0]);
    b = { pid: c.pid, port }; writeFileSync(BROWSER, JSON.stringify(b));
  }
  await watched(b.pid); return b;
}
/** Resolves once this page's window stands on Desktop 2 (the watcher brings it on-screen only there); otherwise it is closed. */
async function onDesktop2(page, pid) {
  const cdp = await page.context().newCDPSession(page);
  try {
    await until('the window was not confirmed on Desktop 2', 5000, async () => { const { bounds } = await cdp.send('Browser.getWindowForTarget'), w = read(WATCH);
      return bounds.left > -10000 && w?.browser === pid && Date.now() - w.at < 2000 && w.windows.length > 0 && w.windows.every((x) => x.desktop === 2); });
  } catch (e) { await page.close().catch(() => {}); stop(); throw e; }
  await cdp.detach();
}

/** A visible browser: Playwright's Browser, its windows on Desktop 2. */
export async function launch(args = []) {
  if (!WIN) return chromium.launch({ headless: false, executablePath: CHROME, env: { ...process.env, DISPLAY: process.env.DISPLAY || ':1' }, args: [...AWAKE, ...args] });
  const odd = args.filter((a) => !SHARED.includes(a) && !AWAKE.includes(a)); if (odd.length) throw new Error(`browser: add ${odd.join(' ')} to SHARED in scripts/browser.mjs (the scripts share one browser)`);
  const { pid, port } = await shared(), browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
  const context = browser.newContext.bind(browser);
  browser.newContext = async (o) => { const c = await context(o), page = c.newPage.bind(c); c.newPage = async () => { const p = await page(); await onDesktop2(p, pid); return p; }; return c; };
  // (as Playwright's own: a page with its own context, both closed together)
  browser.newPage = async (o) => { const c = await browser.newContext(o), p = await c.newPage(); p.close = () => c.close(); return p; };
  return browser;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv[2] === 'stop') stop(); else console.log(JSON.stringify({ browser: read(BROWSER), watcher: read(WATCH) }, null, 1));
}
