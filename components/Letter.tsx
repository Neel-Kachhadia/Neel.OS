// Display lettering: hard offset extrusion, ink outline, two-tone face (TYPE.md). Three stacked layers, but the text is in the DOM
// once: the decorative layers draw it from data-t through ::before with empty alt text (globals.css [data-t]::before), so screen
// readers, reading modes and copy-paste get it a single time. A space at each end (not rendered inside the grid) keeps words apart in
// the page text when lines of lettering sit next to each other ("KACHHADIA in THE", "held up request"). Server-rendered, no measuring.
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
    const layer = (cls: string) => <span className={cls} aria-hidden="true">{units.map((u, k) => (at[k] < 0 ? u : <span key={k} className="pt" data-t={u} style={{ ['--d' as string]: `${at[k]}s` }} />))}</span>;
    return (
      <span className={`letter letter-${tone} painted ${className}`} lang={lang}>
        {' '}{layer('l-ext')}{layer('l-out')}{layer('l-face')}
        <span className="sr">{text}</span>{' '}
      </span>
    );
  }
  return (
    <span className={`letter letter-${tone} ${className}`} lang={lang}>
      {' '}<span className="l-ext" aria-hidden="true" data-t={text} />
      <span className="l-out" aria-hidden="true" data-t={text} />
      <span className="l-face">{text}</span>{' '}
    </span>
  );
}

