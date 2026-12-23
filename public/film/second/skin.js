// "10:31": unpacks the sculpted people (cast.bin, made by scripts/cast.mjs) into meshes the renderer can bend.
(function (root) {
  'use strict';
  const Q = root.Ink, S2 = root.Second, B = root.Bones;
  function unpack(buf) { const hl = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), base = 4 + hl, out = {};
    for (const h of head) { const { n } = h, b = new Uint8Array(buf, base + h.off); let o = 0; const wide = (m) => { const u = new Uint16Array(m); for (let i = 0; i < m; i++) u[i] = b[o + i] | (b[o + m + i] << 8); o += m * 2; return u; }; const p = wide(n * 3), q = b.subarray(o, (o += n * 3)), k = b.subarray(o, (o += n)), w = b.subarray(o, (o += n * 6)), ix = wide(h.i);
      const v = new Float32Array(n * 9), sk = new Uint8Array(n * 8), I = new Uint32Array(h.i); for (let a = 0; a < 3; a++) { let s = 0; const d = (h.hi[a] - h.lo[a]) / h.q; for (let i = 0; i < n; i++) { s = i ? (s + p[a * n + i]) & 0xffff : p[a * n]; v[i * 9 + a] = h.lo[a] + s * d; v[i * 9 + 3 + a] = (q[a * n + i] - 64) / 63; } } for (let i = 0; i < n; i++) { v[i * 9 + 8] = k[i]; let t = 0; for (let j = 0; j < 3; j++) t += w[(j + 3) * n + i]; for (let j = 0; j < 3; j++) { sk[i * 8 + j] = w[j * n + i]; sk[i * 8 + 4 + j] = Math.round(w[(j + 3) * n + i] / (t || 1) * 255); } } let s = 0; for (let i = 0; i < h.i; i++) { const e = ix[i]; s += (e >> 1) ^ -(e & 1); I[i] = s; }
      out[h.name] = { ...h, v, i: I, skin: sk }; } return out; }
  /** Ready to draw: mesh, and the undone bones of the pose it was made in. */
  S2.people = (R, buf) => { const P = unpack(buf), o = {}; if (S2.crowd && !R.crowd && P.sari) R.crowd = S2.crowd.build(R, P); for (const [n, f] of Object.entries(P)) { o[n] = { ...f, v: null, i: null, skin: null, mesh: R.upload(f), bind: f.pose ? B.solve(f.pose).map(B.undo) : null, still: Q.I4 && new Float32Array(Array.from({ length: 24 }, () => Q.I4).flat()) }; } return o; };
  /** The file is kept packed (no server packs a .bin by itself): 1f 8b at its head says so. */
  S2.open = async (r) => { const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
  S2.load = async (R, base) => { const r = await fetch(base + 'cast.bin'); if (r.ok) S2.castBuf = await S2.open(r); };
})(typeof self !== 'undefined' ? self : globalThis);
