import { launch } from './browser.mjs';
const b = await launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => console.log(m.text().slice(0, 200)));
await p.addInitScript(() => { window.__streetLog = true; });
await p.goto('http://localhost:3100/?tier=high'); await p.waitForFunction(() => window.__engine?.stages?.length > 0); await p.mouse.move(9, 9);
for (let i = 0; i < 6; i++) { await p.waitForTimeout(500); console.log(await p.evaluate(() => { const E = window.__engine; return JSON.stringify({ y: scrollY, painted: [...E.painted].map(([k, P]) => [k, P.ready]), fonts: document.fonts.status, woke: E.woke, fps: E.fps(), saving: E.saving, stages: E.stages.map((s) => [s.scene, s.loaded, s.iris]) }); })); }
await p.evaluate(() => scrollTo(0, document.getElementById('artc').getBoundingClientRect().top + scrollY - 100)); await p.waitForTimeout(1500);
console.log(await p.evaluate(() => { const E = window.__engine, s = E.stages.find((x) => x.scene === 'artc'); return JSON.stringify({ came: s.came, iris: s.iris, tram: s.tram, log: [...E.painted].map(([k, P]) => [k, P.log?.length]), c: !!document.querySelector('#artc .street canvas') }); }));
await p.screenshot({ path: 'C:/people-work/p1/dbg.png' }); await b.close();
