// "The Third Witness": the rain on the glass between us and the street. Drops are kept here (where, how big, how fast); lib/witness/stage.ts draws them.
// They behave like water on a window: small ones sit still, meet, grow heavy, and only then run, in fits and starts, taking what is in their way with
// them and leaving a thin clean track. A hand pushes them aside; they gather along the edge of the wiped place and run from there.
// Measure: glass heights. x from 0 to the glass's own width (its aspect), y from 0 at the top to 1.

export type Drop = { x: number; y: number; r: number; vy: number; vx: number; wait: number; run: boolean; long: number; seed: number };
export type Track = { x0: number; y0: number; x1: number; y1: number; r: number };

const RUN = 0.0115; // a drop this big can't hold on any longer
export class Water {
  drops: Drop[] = []; /** where running drops have been since the last frame */ tracks: Track[] = [];
  private owed = 0; private r: () => number; private grid = new Map<number, Drop[]>(); private cell = 0.05;
  constructor(public aspect: number, public max: number, seed = 31) { let s = seed; this.r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < max * 0.8; i++) this.land(this.r() * aspect, this.r()); }
  private land(x: number, y: number, r = 0.0016 + Math.pow(this.r(), 7) * 0.0125) { if (this.drops.length < this.max) this.drops.push({ x, y, r, vy: 0, vx: 0, wait: this.r() * 1.5, run: false, long: 0, seed: this.r() }); }

  /** rain: 0..1 how hard it falls on the glass */
  step(dt: number, rain: number) {
    dt = Math.min(dt, 0.05); this.tracks.length = 0; const D = this.drops, r = this.r;
    this.owed += dt * rain * this.max * 0.16; while (this.owed > 1) { this.owed--; const x = r() * this.aspect, y = r() * 1.02 - 0.02; let met = false; /* rain that lands on a drop feeds it */ for (const d of this.near(x, y)) if (Math.hypot(d.x - x, d.y - y) < d.r * 1.3) { d.r = Math.min(0.02, Math.cbrt(d.r ** 3 + 0.004 ** 3)); met = true; break; } if (!met) this.land(x, y); }
    if (r() < dt * 1.5 * rain) this.land(r() * this.aspect, r() * 0.55 - 0.02, 0.0118 + r() * 0.004); // the heavy ones, that run
    for (const d of D) {
      if (!d.run) { d.vx *= Math.exp(-dt * 9); d.x += d.vx * dt; if (d.r > RUN) { d.run = true; d.wait = 0.05 + r() * 0.4; } else d.r *= 1 - dt * 0.006; continue; }
      if (d.wait > 0) { d.wait -= dt; d.vy *= Math.exp(-dt * 12); } else { const top = (d.r - 0.006) * 46; d.vy += (top - d.vy) * (1 - Math.exp(-dt * 5)); if (r() < dt * 1.1) d.wait = 0.08 + r() * 0.5; if (r() < dt * 3) d.vx = (r() - 0.5) * 0.05; }
      const x0 = d.x, y0 = d.y; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= Math.exp(-dt * 3); d.long += (Math.min(1, d.vy * 2.4) - d.long) * (1 - Math.exp(-dt * 8));
      if (d.y !== y0) { this.tracks.push({ x0, y0, x1: d.x, y1: d.y, r: d.r * 0.62 }); d.r -= (d.y - y0) * 0.0062; if (r() < (d.y - y0) * 34) this.land(x0 + (r() - 0.5) * d.r * 0.5, y0 - d.r, 0.0016 + r() * 0.0026); if (d.r < 0.0062) { d.run = false; d.vy = 0; d.long *= 0.5; } }
    }
    this.sort(); // the runners drink what they touch
    for (const d of D) if (d.run && d.r > 0) for (const o of this.near(d.x, d.y + d.r * 0.4)) if (o !== d && o.r > 0 && o.r <= d.r && Math.hypot(o.x - d.x, (o.y - d.y) * 0.8) < d.r + o.r * 0.6) { d.r = Math.min(0.021, Math.cbrt(d.r ** 3 + o.r ** 3)); o.r = 0; }
    let k = 0; for (const d of D) if (d.r > 0.0012 && d.y < 1.06 && d.x > -0.05 && d.x < this.aspect + 0.05) D[k++] = d; D.length = k;
  }
  private sort() { this.grid.clear(); for (const d of this.drops) { const k = Math.floor(d.x / this.cell) * 1000 + Math.floor(d.y / this.cell), g = this.grid.get(k); if (g) g.push(d); else this.grid.set(k, [d]); } }
  private *near(x: number, y: number) { const a = Math.floor(x / this.cell), b = Math.floor(y / this.cell); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const g = this.grid.get((a + i) * 1000 + b + j); if (g) yield* g; } }

  /** A hand goes from a to b, this wide (its half width), this firmly 0..1. What it meets is pushed on and to its sides. */
  push(ax: number, ay: number, bx: number, by: number, w: number, firm: number) {
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy); if (l < 1e-5) return; const ux = dx / l, uy = dy / l; let water = 0;
    for (const d of this.drops) { const px = d.x - ax, py = d.y - ay, along = Math.min(l, Math.max(0, px * ux + py * uy)), sx = px - ux * along, sy = py - uy * along, q = Math.hypot(sx, sy); if (q > w * 1.08 + d.r) continue;
      if (q < w * 0.86) { water += d.r ** 3; d.r = 0; continue; } // under the palm: gone into the water it pushes
      const side = q < 1e-5 ? 1 : 1 / q; d.x += sx * side * (w * 1.1 - q) * firm; d.y += sy * side * (w * 1.1 - q) * firm; d.vx = sx * side * 0.25 * firm; }
    // the water that was there stands along both edges, and a little ahead of the hand
    this.owe += water * 0.9 + l * w * 0.00004 * firm; let guard = 0;
    while (this.owe > 2e-7 && guard++ < 14) { const side = this.r() < 0.5 ? -1 : 1, u = this.r(), q = w * (1.03 + this.r() * 0.16), size = Math.min(0.0125, Math.max(0.0028, Math.cbrt(this.owe * (0.08 + this.r() * 0.35)))); this.owe -= size ** 3; this.land(ax + dx * u - uy * side * q, ay + dy * u + ux * side * q, size); }
    this.owe = Math.min(this.owe, 6e-6);
  }
  private owe = 0;
  /** A knock on the pane at (x, y): everything on it jumps, and what was only just holding lets go. */
  knock(x: number, y: number) { for (const d of this.drops) { const q = Math.hypot(d.x - x, d.y - y), k = Math.exp(-q * 3.2); d.vx += ((d.x - x) / (q + 0.02)) * 0.16 * k; if (d.r > RUN * (1 - 0.5 * k)) { d.run = true; d.wait = 0; d.vy = Math.max(d.vy, 0.16 * k); } } }
}
