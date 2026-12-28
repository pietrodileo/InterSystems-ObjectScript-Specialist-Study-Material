import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const chapter = resolve(root, 'IRIS Development Professional Study Pack/T1 - Architecture/T1.1 - Determines Database Storage Strategy');
const manifest = JSON.parse(await readFile(resolve(chapter, 'visual-card-sources/cards.json'), 'utf8'));
const baseline = JSON.parse(await readFile(resolve(chapter, 'visual-card-review/baseline.json'), 'utf8'));
const coverage = JSON.parse(await readFile(resolve(chapter, 'visual-card-review/coverage.json'), 'utf8'));
const study = await readFile(resolve(chapter, 'study.md'), 'utf8');
const hash = data => createHash('sha256').update(data).digest('hex');
const cards = [...manifest.cards, manifest.reused];
assert.equal(cards.length, 8);
assert.ok(cards.length <= manifest.maxDistinctCards);
assert.equal(new Set(cards.map(c => c.file)).size, cards.length);
assert.equal(manifest.cards.filter(c => Number.isInteger(c.placement)).length, 5);
assert.equal(manifest.cards.filter(c => c.placement === 'summary').length, 2);
const references = [...study.matchAll(/!\[[^\n]*\]\(([^)]+\.png)\)/g)].map(m => m[1]);
assert.equal(references.length, 24);
assert.equal(new Set(references).size, references.length);
for (const card of cards) {
  assert.equal(references.filter(file => file === card.file).length, 1, card.file);
  const png = await readFile(resolve(chapter, card.file));
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  assert.ok(width >= 1536 && height >= 1024);
  assert.equal(width / height, 1.5);
}
for (const [file, digest] of Object.entries(baseline.imageHashes)) {
  assert.equal(hash(await readFile(resolve(chapter, file))), digest, `Preserved image: ${file}`);
}
const restored = study.replace(/^!\[[^\n]*\]\(worked-card-[^)]+\.png\)\n\n\*Illustrated study card[^\n]*\*\n\n/gm, '')
  .replace('### Illustrated chapter summary cards\n\n', '')
  .replace('](worked-card-complete-cheatsheet.png)', '](visual-guide-glossary-01.png)');
assert.equal(hash(restored), baseline.studyHash, 'Original theory, examples, glossary and diagrams remain byte-identical after removing card insertions');
assert.equal(coverage.objectives.length, 10);
for (const objective of coverage.objectives) {
  assert.ok(objective.cards.length > 0);
  assert.ok(objective.cards.every(id => cards.some(c => c.id === id)));
}
const result = { newCards: 7, reusedCards: 1, totalCards: 8, maximum: 8, activeTechnicalDiagrams: 16,
  totalDistinctStudyImages: references.length, preservedExistingImages: Object.keys(baseline.imageHashes).length,
  originalTheoryPreserved: true, objectivesCovered: coverage.objectives.length };
await writeFile(resolve(chapter, 'visual-card-review/collection-validation.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
