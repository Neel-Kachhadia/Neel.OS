// Compresses the book film: textures to KTX2 (two sizes), the model with Meshopt. The two packers are tools, not part of the site:
//   npm i --prefix <dir> ktx2-encoder@0.6.0 meshoptimizer@1.3.0 @gltf-transform/{core,extensions,functions}@4.5.1 sharp@0.35.6
//   node scripts/book-pack.mjs <dir> [tex] [<in.glb> <out.glb>]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [dir, ...rest] = process.argv.slice(2), req = createRequire(pathToFileURL(dir + '/package.json')), get = (n) => import(pathToFileURL(n === 'ktx2-encoder' ? dir + '/node_modules/ktx2-encoder/dist/node/index.js' : req.resolve(n)).href);
const OUT = 'public/lab/book/', TEX = 'art/book-film/tex/';
if (rest[0] === 'tex') {
  rest.shift(); const { encodeToKTX2 } = await get('ktx2-encoder'), sharp = (await get('sharp')).default;
  const imageDecoder = async (b) => { const { data, info } = await sharp(b).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data: new Uint8Array(data), width: info.width, height: info.height }; };
  const log = console.log; console.log = () => {};
  for (const [n, w, h, q] of [['eye', 1024, 684, 200], ['props', 1024, 1024, 230], ['cloth', 760, 1024, 170]]) for (const [tail, k] of [['', 1], ['-s', 0.5]]) {
    const png = await sharp(TEX + n + '.png').resize(Math.round((w * k) / 4) * 4, Math.round((h * k) / 4) * 4).png().toBuffer();
    const out = await encodeToKTX2(new Uint8Array(png), { isUASTC: false, qualityLevel: q, compressionLevel: 3, generateMipmap: true, isPerceptual: true, isSetKTX2SRGBTransferFunc: true, isYFlip: true, imageDecoder });
    writeFileSync(`${OUT}${n}${tail}.ktx2`, out); log(n + tail, (out.length / 1024).toFixed(0), 'KB');
  }
}
if (rest.length === 2) {
  const { NodeIO } = await get('@gltf-transform/core'), { ALL_EXTENSIONS } = await get('@gltf-transform/extensions'), { dedup, prune, meshopt } = await get('@gltf-transform/functions'), { MeshoptEncoder, MeshoptDecoder } = await get('meshoptimizer'); await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), doc = await io.read(rest[0]);
  await doc.transform(dedup(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16 })); await io.write(rest[1], doc); console.log(rest[1], (readFileSync(rest[1]).length / 1024).toFixed(0), 'KB');
}
