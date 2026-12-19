// A placeholder cast type for the figure pipeline (CAST.md), drawn in code: art/cast/placeholder/<pose>.png on the flat grey
// (#808080) the illustrations will come on, so scripts/cast-art.mjs is tested on what it will get. A plain silhouette in a kurta,
// pyjama and black topi; four poses and a loose cloth end (a gamchha over the shoulder). Not art: it is replaced by the real files.
// usage: node scripts/cast-placeholder.mjs
import sharp from 'sharp';
import fs from 'node:fs';

const OUT = 'art/cast/placeholder', W = 600, H = 1000, INK = '#1E2524', SKIN = '#8A5E3C', KURTA = '#F0EBDD', PYJAMA = '#B9C4B6', CAP = '#2E3B37';
fs.mkdirSync(`${OUT}/loose`, { recursive: true });

// a limb: an ink stroke under a coloured one (its outline), round ends
const limb = (pts, w, fill) => { const d = 'M' + pts.map((p) => p.join(',')).join(' L'); return `<path d="${d}" stroke="${INK}" stroke-width="${w + 10}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${fill}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; };
const foot = (x, y, f = 1) => `<ellipse cx="${x + f * 14}" cy="${y - 10}" rx="34" ry="12" fill="${INK}"/>`;
const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>`;

function figure({ legs, near, far, tilt = 0 }) {
  // feet on y = 960; the head's top (cap) at y ~ 70: 890 px tall
  const torso = `<path d="M232,250 Q300,226 368,250 L392,600 Q300,628 208,600 Z" fill="${KURTA}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  const head = `<g><rect x="282" y="198" width="36" height="44" fill="${SKIN}" stroke="${INK}" stroke-width="5"/><ellipse cx="300" cy="150" rx="56" ry="66" fill="${SKIN}" stroke="${INK}" stroke-width="7"/>`
    + `<path d="M246,118 L250,72 Q300,58 350,72 L354,118 Z" fill="${CAP}" stroke="${INK}" stroke-width="6"/><circle cx="322" cy="146" r="6" fill="${INK}"/><path d="M314,186 Q326,192 338,186" stroke="${INK}" stroke-width="5" fill="none"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#808080"/><g transform="rotate(${tilt} 300 960)">`
    + limb(far, 40, KURTA) + hand(...far.at(-1))
    + limb(legs[0], 54, PYJAMA) + foot(...legs[0].at(-1)) + limb(legs[1], 54, PYJAMA) + foot(...legs[1].at(-1))
    + torso + head + limb(near, 42, KURTA) + hand(...near.at(-1)) + '</g></svg>';
}
const poses = {
  stand: { legs: [[[270, 590], [262, 780], [262, 950]], [[330, 590], [338, 780], [340, 950]]], far: [[250, 270], [222, 430], [228, 560]], near: [[350, 270], [380, 430], [376, 560]] },
  signal: { legs: [[[270, 590], [262, 780], [262, 950]], [[330, 590], [338, 780], [340, 950]]], far: [[250, 270], [222, 430], [228, 560]], near: [[350, 270], [420, 180], [440, 60]] },
  'walk-a': { legs: [[[275, 590], [220, 770], [190, 950]], [[325, 590], [372, 770], [408, 950]]], far: [[250, 270], [290, 430], [320, 540]], near: [[350, 270], [318, 430], [270, 540]], tilt: 2 },
  'walk-b': { legs: [[[275, 590], [300, 770], [292, 950]], [[325, 590], [306, 770], [318, 950]]], far: [[250, 270], [236, 430], [244, 556]], near: [[350, 270], [362, 430], [352, 556]] },
};
for (const [name, p] of Object.entries(poses)) await sharp(Buffer.from(figure(p))).png().toFile(`${OUT}/${name}.png`);
// the gamchha's loose end: hangs from its top (the pivot), 40 x 200
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="240"><rect width="80" height="240" fill="#808080"/><path d="M22,10 L58,10 L62,210 L50,226 L40,212 L30,226 L18,210 Z" fill="#B0413E" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M20,190 L60,190" stroke="${INK}" stroke-width="4"/></svg>`)).png().toFile(`${OUT}/loose/gamchha.png`);
console.log('placeholder poses:', Object.keys(poses).join(', '), '+ loose/gamchha');
