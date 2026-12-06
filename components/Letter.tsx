// Display lettering: hard offset extrusion, ink outline, two-tone face (TYPE.md). Three stacked copies of the text;
// only the face is exposed to assistive tech. Server-rendered, no measuring.
type Tone = 'poster' | 'name' | 'deva' | 'case' | 'card';
// paint: [start, end] in seconds. Each unit (letter, or word for Devanagari, whose joined letters cannot be split) is painted the way
// a sign painter works: outline, then the face in one brush-edged sweep, then the drop shadow sliding into place. CSS only; the
// delays apply only with JS on and motion allowed, so JS off and reduced motion show the finished lettering at once.
const STEP = 0.38; // one unit, outline to shadow (globals.css: .pt)
export function Letter({ text, tone = 'poster', className = '', lang, paint, by = 'letter' }: { text: string; tone?: Tone; className?: string; lang?: string; paint?: [number, number]; by?: 'letter' | 'word' }) {
  if (paint) {
    const units = by === 'word' ? text.split(/(\s+)/) : [...text], n = units.filter((u) => u.trim()).length, [t0, t1] = paint;
    let i = 0;
    const at = units.map((u) => (u.trim() ? +(t0 + (n > 1 ? ((t1 - t0 - STEP) * i++) / (n - 1) : 0)).toFixed(3) : -1));
    const layer = (cls: string) => <span className={cls} aria-hidden="true">{units.map((u, k) => (at[k] < 0 ? u : <span key={k} className="pt" style={{ ['--d' as string]: `${at[k]}s` }}>{u}</span>))}</span>;
    return (
      <span className={`letter letter-${tone} painted ${className}`} lang={lang}>
        {layer('l-ext')}{layer('l-out')}{layer('l-face')}
        <span className="sr">{text}</span>
      </span>
    );
  }
  return (
    <span className={`letter letter-${tone} ${className}`} lang={lang}>
      <span className="l-ext" aria-hidden="true">{text}</span>
      <span className="l-out" aria-hidden="true">{text}</span>
      <span className="l-face">{text}</span>
    </span>
  );
}

// a résumé line with no source yet, marked until Neel fixes it in the résumé itself
export const Check = ({ children }: { children: string }) => <span className="check">{children}</span>;
