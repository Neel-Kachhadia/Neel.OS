// The site's newest state in small JPGs: GPU=1 node scripts/checkpoint-shots.mjs <base url> <folder> [desktop|phone] (first screen, open ledger, every tram stop, every room before and after a press, last screen, /ledger, /resume)
import { mkdirSync } from 'node:fs';
import { launch, root } from './browser.mjs';
const [base, dir, only] = process.argv.slice(2), out = root + dir; mkdirSync(out, { recursive: true });
const ROOMS = { artc: ['Stall counter A2', 2], inferscale: ['Run the queue', 2.5], fleetright: ['Inspect the plan', 2.5], kavachpay: ['Send both payments', 3], bharatterminal: ['Refuse the next fetch', 6], neurofin: ['Sort the expenses', 3] };
const b = await launch(), SIZE = { desktop: { viewport: { width: 1440, height: 810 } }, phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } };
for (const [size, o] of Object.entries(SIZE)) { if (only && only !== size) continue; const t = size === 'desktop' ? '1440x810' : '390x844';
  const open = async (path) => { const p = await (await b.newContext(o)).newPage(); await p.goto(base + path); await p.mouse.move(2, 2); return p; }, shot = (p, n) => p.screenshot({ path: `${out}/${n}-${t}.jpg`, type: 'jpeg', quality: 72 });
  const to = (p, sel, k) => p.evaluate(([sel, k]) => scrollTo({ top: document.querySelector(sel).getBoundingClientRect().top + scrollY + k * innerHeight, behavior: 'instant' }), [sel, k]);
  const jobs = [
    async () => { const p = await open('/'); await p.waitForTimeout(3500); await shot(p, 'first'); await to(p, '#open-ledger', 0); await p.waitForTimeout(1500); await shot(p, 'open-ledger'); await p.context().close(); },
    async () => { for (const [path, n] of [['/ledger', 'ledger'], ['/resume', 'resume']]) { const p = await open(path); await p.waitForTimeout(1500); await shot(p, n); await p.context().close(); } },
    async () => { const p = await open('/#contact'); await p.waitForTimeout(3500); await to(p, '#contact', 0); await p.waitForTimeout(1500); await shot(p, 'last'); await p.context().close(); },
    ...Object.entries(ROOMS).map(([id, [press, secs]]) => async () => {
      let p = await open(`/#${id}`); await p.waitForFunction((id) => document.querySelector(`#${id} [data-stage]`)?.dataset.loaded === 'on', id, { timeout: 30000 }); await p.waitForTimeout(1500); await shot(p, `${id}-1-before`);
      await p.locator(`#${id}`).getByText(press).first().evaluate((e) => (e.closest('button') ?? e).click()); await p.waitForTimeout(secs * 1000); await shot(p, `${id}-2-after`); await p.context().close();
      p = await open('/'); await to(p, `#${id}`, -0.9); await p.waitForTimeout(2500); await to(p, `#${id}`, 0.3); await p.waitForTimeout(4500); await shot(p, `${id}-0-street`); await p.context().close();
    })];
  for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map((j) => j().catch((e) => console.log(size, String(e).slice(0, 200)))));
}
await b.close();
