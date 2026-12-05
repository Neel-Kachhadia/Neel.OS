// Static painting from a scene manifest: what shows with JS off, on the Lite tier and with reduced motion.
// WebGL draws the same layers into the same box, so switching between them never shifts anything.
import type { CSSProperties } from 'react';
import type { Manifest } from '@/lib/engine';

const PHONE = '(max-aspect-ratio: 1/1)';
// the variant's crop, as CSS numbers: .painting cover-fits the crop exactly as the WebGL path does (globals.css)
const cropVars = (m: Manifest) => Object.fromEntries((['desktop', 'phone'] as const).flatMap((v) => { const { size: [W, H], crop: [cx, cy, cw, ch] } = m.variants[v], p = v[0]; return [[`--${p}W`, W], [`--${p}H`, H], [`--${p}cx`, cx], [`--${p}cy`, cy], [`--${p}cw`, cw], [`--${p}ch`, ch]]; })) as CSSProperties;
const set = (m: Manifest, src: Record<string, string>) => Object.entries(src).map(([k, f]) => `/scenes/${m.scene}/${f} ${k}x`).join(', ');

function Layered({ m, which, alt, eager }: { m: Manifest; which: 'surface' | 'reveal'; alt?: string; eager?: boolean }) {
  const d = m.variants.desktop[which], p = m.variants.phone[which];
  return (
    <>
      {d.map((l, i) => (
        <picture key={l.id}>
          <source media={PHONE} srcSet={set(m, p[i].src)} />
          <img src={`/scenes/${m.scene}/${l.src['1']}`} srcSet={set(m, l.src)} alt={i === d.length - 1 ? alt ?? '' : ''} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
        </picture>
      ))}
    </>
  );
}

export function Painting({ m, alt, eager }: { m: Manifest; alt: string; eager?: boolean }) {
  return (
    <div className="painting" style={cropVars(m)}>
      <Layered m={m} which="surface" alt={alt} eager={eager} />
      {/* Lite tier: each object's reveal, cut to its own mask; the engine sets the image's src the first time the object is revealed (Still budget) */}
      {m.variants.desktop.objects.map((o) => (
        <div key={o.id} className="lite-reveal" data-for={o.id} aria-hidden="true">
          {(['desktop', 'phone'] as const).map((v) => (
            <div key={v} className={`v-${v} crop`} style={{ maskImage: `url(/scenes/${m.scene}/${m.variants[v].objects.find((x) => x.id === o.id)!.mask})`, WebkitMaskImage: `url(/scenes/${m.scene}/${m.variants[v].objects.find((x) => x.id === o.id)!.mask})` }}>
              <img data-src={`/scenes/${m.scene}/${m.variants[v].reveal[0].src['1']}`} alt="" decoding="async" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Reduced motion: the surface and what the lamp shows, side by side, still. */
export function RmPair({ m, alt, revealAlt }: { m: Manifest; alt: string; revealAlt: string }) {
  return (
    <div className="rm-pair">
      <figure><div className="painting" style={cropVars(m)}><Layered m={m} which="surface" alt={alt} /></div><figcaption>The scene</figcaption></figure>
      <figure><div className="painting" style={cropVars(m)}><Layered m={m} which="reveal" alt={revealAlt} /></div><figcaption>Under the lamp</figcaption></figure>
    </div>
  );
}
