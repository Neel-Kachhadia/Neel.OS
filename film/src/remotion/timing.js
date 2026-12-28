// The one timing file. Every shot of the film, in order: folder of PNG frames and its length in frames at 24 a second.
export const FPS = 24;
export const HARDSHOT = [{ name: 'the blow that stops', dir: '', frames: 60 }];
export const length = (shots) => shots.reduce((n, s) => n + s.frames, 0);
