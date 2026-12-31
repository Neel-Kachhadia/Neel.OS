// Shared launch settings for the headed-Chrome scripts. Defaults are the Linux workstation's; override per machine:
//   CHROME_PATH  path to the Chrome binary (default /usr/bin/google-chrome)
//   DISPLAY      X display Chrome opens on (default :1; ignored on Windows and macOS)
import { chromium } from '@playwright/test';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** The repo root as a filesystem path with a trailing slash (works on Windows too, unlike URL.pathname). */
export const root = fileURLToPath(new URL('../', import.meta.url));
/** A file:// URL for a path under the repo root. */
export const fileUrl = (rel) => pathToFileURL(root + rel).href;

// Never opens a window unless asked (HEADED=1): Neel's rule is that nothing of ours appears on the desktop in use. GPU=1: headless on the real GPU.
export const launch = (args = []) => chromium.launch(!process.env.HEADED ? { headless: true, args: [...args, ...(process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : [])] } : {
  headless: false,
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  env: { ...process.env, DISPLAY: process.env.DISPLAY || ':1' },
  args,
});
