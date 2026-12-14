/**
 * "{side} of {qty}" with a scene's words. A person's name ({who}: "The traveller in the jacket", "Runner 1") is written as it starts
 * a sentence; placed anywhere else ("so {who} took it", "nothing more to open: {who} waits") it takes a lowercase first letter.
 * Other words ({scrip}: a company's name) are left as they are.
 */
export const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k: string, at: number) => {
  const w = v[k]; if (w === undefined) return m;
  return k === 'who' && !/(^|[.!?])\s*$/.test(s.slice(0, at)) ? w.charAt(0).toLowerCase() + w.slice(1) : w;
});
