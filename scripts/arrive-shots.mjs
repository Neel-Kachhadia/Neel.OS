// The six tram arrivals, desktop and phone, each at a few points of the ride: node scripts/arrive-shots.mjs <base> <outdir> [ids] [points]
import { chromium } from '@playwright/test'; import { mkdirSync } from 'node:fs';
const [base, out, ids = 'artc,inferscale,fleetright,kavachpay,bharatterminal,neurofin', pts = '0.75,1.62'] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const one = async (id, size) => { const phone = size === 'phone', p = await b.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 810 }, hasTouch: phone }); p.on('pageerror', (e) => console.log(id, size, 'ERR', e.message));
  await p.goto(`${base}/?tier=high`, { waitUntil: 'load' });
  for (const [i, f] of pts.split(',').entries()) { await p.evaluate(([id, f]) => { const c = document.querySelector(`#${id} .titlecard`)?.closest('[data-stage]')?.parentElement ?? document.getElementById(id); const r = c.getBoundingClientRect(); scrollTo(0, r.top + scrollY - innerHeight * (1 - f)); }, [id, Number(f)]); await p.waitForTimeout(i ? 1200 : 3500); await p.screenshot({ path: `${out}/${id}-${size}-${i + 1}.jpg`, quality: 88, type: 'jpeg' }); }
  await p.close(); };
const all = ids.split(','); for (let i = 0; i < all.length; i += 2) await Promise.all(all.slice(i, i + 2).flatMap((id) => [one(id, 'desktop'), one(id, 'phone')]));
await b.close(); console.log('shot');
