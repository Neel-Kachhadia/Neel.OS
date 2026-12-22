// The WebGL library, in its own chunk: fetched by the engine only once a level that draws with it is in use (never on Still pictures,
// and never where the browser's WebGL turns out to be software and Auto falls back to Still).
export { Renderer, Program, Mesh, Triangle, Texture } from 'ogl';
