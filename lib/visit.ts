// What this visit did, for the poster at the end (C3). Kept in sessionStorage only: this tab, gone when it closes. Nothing is sent
// anywhere; no identity, pointer paths, timestamps or durations. Always loaded, so it stays tiny.
export type Visit = { cases: string[]; reveals: string[]; techniques: string[]; controls: string[]; eggs: string[] };

const KEY = 'dsf.visit', NAME = 'dsf.name';
// the forensic technique each object is revealed with (manifest `lamp` wins where a scene names one)
const TECH: Record<string, string> = { clock: 'mechanism', a1: 'X-ray', a2: 'X-ray', a3: 'X-ray', desk: 'X-ray', press: 'mechanism', rack: 'mechanism', tray: 'infrared', board: 'X-ray', lodge: 'X-ray', reception: 'X-ray', booth: 'X-ray', tariff: 'infrared', vault: 'mechanism', cage: 'mechanism', seal: 'UV', mandate: 'UV' };
const LAMP: Record<string, string> = { xray: 'X-ray', uv: 'UV', infrared: 'infrared', mechanism: 'mechanism' };

const empty = (): Visit => ({ cases: [], reveals: [], techniques: [], controls: [], eggs: [] });
export function read(): Visit {
  try { const v = JSON.parse(sessionStorage.getItem(KEY) ?? 'null'); return v && Array.isArray(v.cases) ? { ...empty(), ...v } : empty(); } catch { return empty(); }
}
const add = (k: keyof Visit, item: string) => {
  try { const v = read(); if (v[k].includes(item) || v[k].length >= 64) return; v[k].push(item); sessionStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage off: the poster shows what it can */ }
};
export const visit = {
  /** the iris fully open on a case */
  reached: (scene: string) => add('cases', scene),
  revealed: (id: string, lamp?: string) => { add('reveals', id); add('techniques', (lamp && LAMP[lamp]) || TECH[id] || 'X-ray'); },
  control: (label: string) => add('controls', label.replace(/\s+/g, ' ').trim().slice(0, 48)),
  /** for the effects phases: an easter egg found ("Special appearances by ...") */
  egg: (name: string) => add('eggs', name.slice(0, 32)),
};

/** "Starring ___": plain text, 24 characters at most, this tab only. Rendered as text (React, canvas), never as HTML. */
export const clean = (s: string) => [...s.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trimStart()].slice(0, 24).join('');
export const getName = () => { try { return clean(sessionStorage.getItem(NAME) ?? ''); } catch { return ''; } };
export const setName = (s: string) => { try { const v = clean(s).trim(); if (v) sessionStorage.setItem(NAME, v); else sessionStorage.removeItem(NAME); } catch { /* ignore */ } };

/** Controls tried: one listener for every room's controls (Reveal all is the lamp, not a control). */
export function listen() {
  const label = (el: Element) => (el.getAttribute('aria-label') || el.textContent || '').trim();
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest?.('.controls button'); if (!b || /^(Reveal|Cover) all$/.test(label(b))) return;
    visit.control(`${b.closest('section')?.id ?? ''}:${label(b)}`);
  });
  document.addEventListener('change', (e) => { const i = (e.target as Element).closest?.('.bench input'); if (i) visit.control(`${i.closest('section')?.id ?? ''}:${label(i.closest('label') ?? i)}`); });
}
