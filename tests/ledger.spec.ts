// Part 1.5 B: the poster's two tickets, /ledger (the quick read, static HTML), the navbar on every screen, and the Stock Register.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import evidence from '../content/evidence.json';
import { TOOLKIT, TEAM } from '../content/ledger';
import { resume } from '../content/resume';

const DROPPED = ['FAISS', 'Weaviate', 'TensorFlow', 'MongoDB', 'Firebase', 'GCP', 'Prisma', 'Framer Motion'];
const phone = (name: string) => name === 'mobile-390';

test('the tickets: ride the tram glides to Case No. 1 stop (the end of its ride, doors open); open the ledger goes to /ledger', async ({ page }) => {
  await page.goto('/'); await page.locator('.ticket-ride[data-glide]').waitFor({ state: 'attached' }); // before hydration the link opens the room (/#artc)
  const ride = page.locator('.ticket-ride'), ledger = page.locator('.ticket-ledger');
  await expect(ride).toHaveText(/Ride the tram\s*six cases/); await expect(ledger).toHaveText(/Open the ledger\s*the quick read/);
  for (const t of [ride, ledger]) expect((await t.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('.hero-tickets .plate')).toHaveCount(0); // the tickets replace the Résumé and Contact buttons
  await ride.click();
  const target = await page.evaluate(() => document.getElementById('artc')!.offsetTop + innerHeight * 0.2 + 2); // the end of the ride (lib/engine RIDE)
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 8000 }).toBeGreaterThan(target - 3);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(target + 3);
  expect(new URL(page.url()).pathname).toBe('/');
  await page.evaluate(() => scrollTo(0, 0));
  await ledger.click(); await page.waitForURL('**/ledger');
  await expect(page.locator('h1')).toContainText('Neel Kachhadia');
});

test('reduced motion: the ride ticket jumps', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.goto('/'); await page.locator('.ticket-ride[data-glide]').waitFor({ state: 'attached' }); await page.locator('.ticket-ride').click();
  const [y, target] = await page.evaluate(() => [scrollY, document.getElementById('artc')!.offsetTop + innerHeight * 0.2 + 2]);
  expect(Math.abs(y - target)).toBeLessThan(3);
  await page.close();
});

test('/ledger reads without JS: every section, the chosen content only, no framework script', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  const res = await page.goto('/ledger'); const html = await res!.text();
  expect(html).not.toMatch(/<script[^>]+src=/);
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  expect(inline.length).toBe(1); expect(Buffer.byteLength(inline[0])).toBeLessThan(1024);
  const heads = await page.locator('main h2').allInnerTexts();
  expect(heads).toEqual(['About', 'Toolkit', 'Projects', 'Achievements', 'Education', 'Contact']);
  const text = await page.locator('main').innerText();
  expect(text).toContain('Mumbai, India');
  expect(text).not.toMatch(/bExperienceb|Mumbai Hacks|Odoo|bavailab(le|ility)b|relocat|bremoteb|looking for/i);
  expect(await page.locator('.ach li').allInnerTexts()).toEqual([resume.achievements[0]]);
  for (const d of DROPPED) expect(text).not.toContain(d);
  for (const g of TOOLKIT) for (const t of [...g.core, ...g.also]) expect(text).toContain(t.name);
  await expect(page.locator('.card')).toHaveCount(6);
  await expect(page.locator('.copy')).toBeHidden(); // Copy needs JS; the address is still a mailto link
  await expect(page.locator('.contact a[href^="mailto:"]')).toBeVisible();
  // Neel's rule of 2026-12-19: the exact credit line in the colophon
  await expect(page.locator('footer.colo')).toHaveText('Illustrations made with AI tools, art-directed by Neel Kachhadia');
  // every figure on a card is its README quote, linked at its pinned line
  for (const q of await page.locator('[data-fig]').all()) {
    const id = (await q.getAttribute('data-fig'))!, fig = evidence.figures.find((x) => x.id === id)!;
    expect(fig.quote.replace(/\*\*/g, '')).toContain(await q.innerText());
    const href = await q.locator('xpath=..').locator('a').first().getAttribute('href');
    expect(href).toBe(`https://github.com/${evidence.owner}/${fig.repo}/blob/${evidence.repos[fig.repo as keyof typeof evidence.repos].sha}/README.md?plain=1#L${fig.line}`);
  }
  // the share image and meta
  expect(html).toContain('/share/ledger.png'); expect(html).toMatch(/<link rel="canonical" href="[^"]+\/ledger">/);
  await page.close();
});

test('/ledger with JS: Copy appears, nothing overflows', async ({ page }) => {
  await page.goto('/ledger');
  await expect(page.locator('.copy')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('.topnav a[aria-current="page"]')).toHaveText('Ledger');
});

for (const path of ['/', '/ledger', '/resume']) {
  test(`the navbar on ${path}: Cases · Ledger · Résumé · Contact; under 600 px the last two fold into ☰`, async ({ page }, info) => {
    await page.goto(path);
    const nav = page.locator('.topnav');
    await expect(nav.locator('.menu > summary')).toBeVisible();
    await expect(nav.locator('> a[href="/ledger"]')).toBeVisible();
    const wide = nav.locator('> a.nav-wide'), more = nav.locator('.more > summary');
    for (const el of [nav.locator('.menu > summary'), nav.locator('> a[href="/ledger"]')]) expect((await el.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    if (phone(info.project.name)) {
      await expect(wide.first()).toBeHidden(); await expect(more).toBeVisible();
      const box = (await more.boundingBox())!; expect(box.height).toBeGreaterThanOrEqual(44); expect(box.width).toBeGreaterThanOrEqual(44);
      await more.click();
      await expect(nav.locator('.more a[href="/resume"]')).toBeVisible(); await expect(nav.locator('.more a[href="/#contact"]')).toBeVisible();
      if (path === '/') await expect(nav.locator('.more select')).toBeVisible(); // Effects, in the film only
      expect(await page.evaluate(() => document.querySelector('.topnav')!.getBoundingClientRect().right <= innerWidth)).toBe(true);
    } else {
      await expect(more).toBeHidden();
      await expect(nav.locator('> a[href="/resume"]')).toBeVisible(); await expect(nav.locator('> a[href="/#contact"]')).toBeVisible();
    }
    if (path !== '/') await expect(nav.locator('select')).toHaveCount(0);
    const cur = path === '/ledger' ? 'Ledger' : path === '/resume' ? 'Résumé' : null;
    if (cur) expect(await nav.locator('[aria-current="page"]').first().textContent()).toBe(cur);
  });
}

test('the ☰ menu works without JS', async ({ browser }, info) => {
  test.skip(!phone(info.project.name), 'phone only');
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await page.goto('/ledger'); await page.locator('.more > summary').click();
  await expect(page.locator('.more a[href="/resume"]')).toBeVisible();
  await page.close();
});

test('the Stock Register: every tool, after Case No. 6, each source link on its pinned line', async ({ page }) => {
  await page.goto('/?tier=lite');
  const order = await page.evaluate(() => [...document.querySelectorAll('main > section, main > [data-island] > section')].map((s) => s.id)); // a room sits in its island
  expect(order.indexOf('register')).toBe(order.indexOf('neurofin') + 1);
  expect(order.indexOf('credits')).toBe(order.indexOf('register') + 1);
  // Core: one row per tool; Also used and the team's: one line per group, its tools in order
  const rows = await page.locator('.reg tbody th[scope=row]').allTextContents();
  expect(rows).toEqual([...TOOLKIT.flatMap((g) => g.core).map((t) => t.name), ...TOOLKIT.map((g) => g.name), "The KavachPay team's"]);
  const lines = await page.locator('.reg-line').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('.reg-tool > b')].map((b) => b.textContent)));
  expect(lines).toEqual([...TOOLKIT.map((g) => g.also), TEAM].map((ts) => ts.map((t) => t.name)));
  const text = await page.locator('#register').innerText();
  for (const d of DROPPED) expect(text).not.toContain(d);
  const links = await page.locator('.reg a.src').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute('href')!, target: a.getAttribute('target'), name: a.textContent, title: a.getAttribute('title') })));
  expect(links.length).toBeGreaterThan(40);
  for (const l of links) {
    expect(l.target).toBe('_blank');
    const m = l.href.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([0-9a-f]{40})\/(.+)\?plain=1#L(\d+)$/)!;
    expect(m, l.href).toBeTruthy();
    const [, owner, repo, sha, file, line] = m;
    expect(owner).toBe(evidence.owner); expect(sha).toBe(evidence.repos[repo as keyof typeof evidence.repos].sha);
    const f = evidence.figures.find((x) => x.class === 'stack' && x.repo === repo && x.line === +line && ((x as { file?: string }).file ?? 'README.md') === file)!;
    expect(f, l.href).toBeTruthy();
    const local = file === 'README.md' ? `research/readmes/${repo}.md` : `research/manifests/${repo}/${file}`;
    expect(readFileSync(local, 'utf8').split('\n')[+line - 1]).toContain(f.quote);
    expect(l.title ?? l.name, l.href).toContain(`L${line}`); // the line is named: as text in Core, as the tooltip on an Also ↗
  }
  // KavachPay: only Neel's layer outside the team's line
  const kpOutside = await page.locator('.reg tbody tr').evaluateAll((trs) => trs.filter((tr) => tr.querySelector('th')!.textContent !== "The KavachPay team's").flatMap((tr) =>
    tr.classList.contains('reg-line') ? [...tr.querySelectorAll('.reg-tool')].filter((t) => t.textContent!.includes('KavachPay')).map((t) => t.querySelector('b')!.textContent)
      : tr.querySelector('td')?.textContent!.includes('KavachPay') ? [tr.querySelector('th')!.textContent] : []));
  expect(kpOutside.sort()).toEqual(['Gemini and Groq Whisper (voice-to-mandate)', 'GSAP', 'Next.js', 'React', 'Tailwind CSS', 'Three.js / React Three Fiber', 'TypeScript'].sort());
});

test('the Stock Register is short: about 1.5 screens of ledger paper at 1440', async ({ page }, info) => {
  test.skip(phone(info.project.name), 'desktop measure');
  await page.goto('/?tier=lite');
  const screens = await page.evaluate(() => document.querySelector('.reg-page')!.getBoundingClientRect().height / innerHeight);
  expect(screens).toBeLessThan(1.75);
});

test('the navbar names the Stock Register while it is on screen', async ({ page }, info) => {
  test.skip(phone(info.project.name), 'the label beside Cases shows from 600 px');
  await page.goto('/?tier=lite');
  const label = page.locator('.nav-now-name'); // the visible name (its slot also holds invisible copies of every label, for its width)
  await page.evaluate(() => document.getElementById('neurofin')!.scrollIntoView());
  await expect(label).toHaveText('NeuroFin');
  await page.evaluate(() => document.getElementById('register')!.scrollIntoView());
  await expect(label).toHaveText('Stock Register');
  await page.evaluate(() => document.getElementById('neurofin')!.scrollIntoView()); // and back
  await expect(label).toHaveText('NeuroFin');
});

test('the Amazon achievement reads "10,000"', async ({ page }) => {
  await page.goto('/ledger');
  await expect(page.locator('#achievements li')).toHaveText([/^Amazon 10,000 AI Ideas Challenge: /]);
});

// Lettered headings stack three copies of their text (extrusion, outline, face); only one may reach screen readers, reading modes
// or copy-paste: the decorative copies are CSS generated content with empty alt text (components/Letter.tsx).
for (const path of ['/', '/ledger', '/resume']) test(`every heading's name is read once: ${path}`, async ({ page }) => {
  await page.goto(path);
  const heads = await page.getByRole('heading').all();
  expect(heads.length).toBeGreaterThan(3);
  let lettered = 0;
  for (const h of heads) {
    const snap = await h.ariaSnapshot();
    const name = (snap.match(/heading "((?:[^"\\]|\\.)*)"/)?.[1] ?? '').replace(/\\(.)/g, '$1').replace(/\s+/g, ' ');
    expect(name, snap).not.toBe('');
    expect(name, `repeated: ${name}`).not.toMatch(/^(.{3,}?)\s*\1$/);
    const { units, text } = await h.evaluate((el) => ({
      units: [...el.querySelectorAll('.letter')].map((l) => (l.querySelector('.sr') ?? l.querySelector('.l-face'))!.textContent!.trim()),
      text: el.textContent!.replace(/\s+/g, ' '),
    }));
    // and the words stay apart in the page text (reading modes, copy-paste, search): "KACHHADIA in THE", "held up request"
    if (units.length) expect(text.trim(), 'page text').toBe(name);
    const count = (hay: string, s: string) => hay.split(s).length - 1;
    for (const u of units) {
      lettered++;
      expect(count(name, u), `"${u}" in the name "${name}"`).toBe(1);
      expect(count(text, u), `"${u}" in the text "${text}"`).toBe(1);
    }
  }
  if (path !== '/resume') expect(lettered).toBeGreaterThan(0);
});
