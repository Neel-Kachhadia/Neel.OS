import React from 'react';
import { registerRoot, Composition, Sequence, Img, staticFile, useCurrentFrame, AbsoluteFill } from 'remotion';
import { FPS, HARDSHOT, length } from './timing.js';
const Frames = ({ dir }) => { const f = useCurrentFrame(); return <Img src={staticFile(`${dir}/frame_${String(f + 1).padStart(6, '0')}.png`)} style={{ width: '100%', height: '100%' }} />; };
const Film = ({ format, shots }) => { let at = 0; return <AbsoluteFill>{shots.map((s) => { const from = at; at += s.frames; return <Sequence key={s.name} name={s.name} from={from} durationInFrames={s.frames}><Frames dir={format} /></Sequence>; })}</AbsoluteFill>; };
const Root = () => <>{[['wide', 1920, 1080], ['tall', 1080, 1920]].map(([n, w, h]) => <Composition key={n} id={n} component={Film} width={w} height={h} fps={FPS} durationInFrames={length(HARDSHOT)} defaultProps={{ format: n, shots: HARDSHOT }} />)}</>;
registerRoot(Root);
