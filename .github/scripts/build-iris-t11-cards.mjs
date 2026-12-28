// Re-rasterize editable hybrid SVG compositions. Requires sharp in the existing toolchain.
import { createRequire } from 'node:module';
import { readFile, copyFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const chapter = resolve(root, 'IRIS Development Professional Study Pack/T1 - Architecture/T1.1 - Determines Database Storage Strategy');
const manifest = JSON.parse(await readFile(resolve(chapter, 'visual-card-sources/cards.json'), 'utf8'));
if (manifest.cards.length + 1 > manifest.maxDistinctCards) throw new Error('Eight-card limit exceeded');
for (const card of manifest.cards) {
  const source = resolve(chapter, 'visual-card-sources', card.file.replace('.png', '.svg'));
  await sharp(await readFile(source)).png().toFile(resolve(chapter, card.file));
}
await copyFile(resolve(chapter, manifest.reused.sourceFile), resolve(chapter, manifest.reused.file));
console.log(`Rendered ${manifest.cards.length} cards; reused card 8 remains byte-for-byte unchanged.`);
