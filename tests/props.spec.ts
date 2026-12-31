import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const manifest = (room: string) => JSON.parse(readFileSync(join(__dirname, '..', 'public', 'scenes', room, 'manifest.json'), 'utf8'));

// Furniture and props are solid objects in their room's perspective: every top (a lid, a tabletop, a cornice) sits exactly on the
// sides it rests on. The scenes list each top with its visible sides (anchors.props, image px; mockups/dalal.html lid()); the top's
// corners and each side's two top corners meet within 1 px. (BharatTerminal's RECORDS cupboard once had its top drawn from numbers
// of its own: a slab floating beside the body, not on it.)
const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
type Prop = { id: string; top: number[][]; sides: number[][][] };

for (const room of ROOMS) test(`${room}: every prop's top meets its sides within 1 px`, () => {
  const m = manifest(room);
  for (const [variant, v] of Object.entries<{ anchors: { props?: Prop[] } }>(m.variants)) {
    for (const p of v.anchors.props ?? []) {
      expect(p.sides.length, `${variant} ${p.id}: a side under its top`).toBeGreaterThan(0);
      for (const side of p.sides) for (const c of side.slice(0, 2)) {
        const gap = Math.min(...p.top.map((t) => Math.hypot(t[0] - c[0], t[1] - c[1])));
        expect(gap, `${variant} ${p.id}: a side's top corner (${c.map((n) => n.toFixed(1))}) is ${gap.toFixed(2)} px from the top`).toBeLessThanOrEqual(1);
      }
    }
  }
});

test('the rooms with furniture list it', () => {
  for (const room of ['inferscale', 'bharatterminal', 'neurofin']) { // (KavachPay is painted face on: no lids)
    const m = manifest(room);
    for (const [variant, v] of Object.entries<{ anchors: { props?: Prop[] } }>(m.variants)) expect((v.anchors.props ?? []).length, `${room} ${variant}`).toBeGreaterThan(0);
  }
  const bt = manifest('bharatterminal');
  for (const v of Object.values<{ anchors: { props?: Prop[]; bhav?: unknown } }>(bt.variants)) {
    expect(v.anchors.props!.map((p) => p.id)).toContain('records');
    expect(v.anchors.bhav, 'the bhav copy notice is gone').toBeUndefined();
  }
});
