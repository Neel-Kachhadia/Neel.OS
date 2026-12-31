import type { Manifest } from '@/lib/engine';

type Src = Record<string, string>;
const url = (scene: string, src: Src, scale: string) => `/scenes/${scene}/${src[scale] ?? Object.values(src)[0]}`;
// the variant's crop, as CSS numbers: .painting cover-fits the crop exactly as the WebGL path does (globals.css)
const cropVars = (m: Manifest) => Object.fromEntries((['desktop', 'phone'] as const).flatMap((v) => { const { size: [W, H], crop: [cx, cy, cw, ch] } = m.variants[v], p = v[0]; return [[`--${p}W`, W], [`--${p}H`, H], [`--${p}cx`, cx], [`--${p}cy`, cy], [`--${p}cw`, cw], [`--${p}ch`, ch]]; }));

/** The painting as plain images: server-rendered, the first paint, and all there is without JS, WebGL or motion. */
export function Painting({ m, alt, eager }: { m: Manifest; alt: string; eager?: boolean }) {
  const { desktop, phone } = m.variants;
  return (
    <div className="painting" style={cropVars(m)}>
      {desktop.surface.map((l, i) => {
        const p = phone.surface.find((x) => x.id === l.id)?.src;
        return (
          <picture key={l.id} data-l={l.id}>
            {p && <source media="(max-aspect-ratio: 1/1)" srcSet={`${url(m.scene, p, '2')} 2x, ${url(m.scene, p, '1')} 1x`} />}
            <img src={url(m.scene, l.src, '1')} srcSet={`${url(m.scene, l.src, '1')} 1x, ${url(m.scene, l.src, '2')} 2x`} alt={i === 0 ? alt : ''} aria-hidden={i === 0 ? undefined : true} loading={eager ? undefined : 'lazy'} fetchPriority={eager && i === 0 ? 'high' : undefined} decoding="async" />
          </picture>
        );
      })}
    </div>
  );
}
