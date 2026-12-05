// Display lettering: hard offset extrusion, ink outline, two-tone face (TYPE.md). Three stacked copies of the text;
// only the face is exposed to assistive tech. Server-rendered, no measuring.
type Tone = 'poster' | 'name' | 'deva' | 'case' | 'card';
export function Letter({ text, tone = 'poster', className = '', lang }: { text: string; tone?: Tone; className?: string; lang?: string }) {
  return (
    <span className={`letter letter-${tone} ${className}`} lang={lang}>
      <span className="l-ext" aria-hidden="true">{text}</span>
      <span className="l-out" aria-hidden="true">{text}</span>
      <span className="l-face">{text}</span>
    </span>
  );
}

export const Draft = ({ children = 'DRAFT' }: { children?: string }) => <span className="draft">{children}</span>;
