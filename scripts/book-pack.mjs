// Compresses the book film's model with Meshopt (the pictures are plain WebP: scripts/book-layers.py). The packer is a tool, not part of the site:
//   npm i --prefix <dir> meshoptimizer@1.3.0 @gltf-transform/{core,extensions,functions}@4.5.1
//   node scripts/book-pack.mjs <dir> <in.glb> <out.glb>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [dir, ...rest] = process.argv.slice(2), req = createRequire(pathToFileURL(dir + '/package.json')), get = (n) => import(pathToFileURL(req.resolve(n)).href);
if (rest.length === 2) {
  const { NodeIO } = await get('@gltf-transform/core'), { ALL_EXTENSIONS } = await get('@gltf-transform/extensions'), { dedup, prune, meshopt } = await get('@gltf-transform/functions'), { MeshoptEncoder, MeshoptDecoder } = await get('meshoptimizer'); await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), doc = await io.read(rest[0]);
  await doc.transform(dedup(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16 })); await io.write(rest[1], doc); console.log(rest[1], (readFileSync(rest[1]).length / 1024).toFixed(0), 'KB');
}
