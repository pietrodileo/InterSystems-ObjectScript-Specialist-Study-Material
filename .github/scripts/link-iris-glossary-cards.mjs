import { readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptFile = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(scriptFile), '../..');
const packRoot = path.join(repoRoot, 'IRIS Development Professional Study Pack');
const promptFile = path.join(packRoot, 'glossary-image-prompts.json');
const prompts = JSON.parse(await readFile(promptFile, 'utf8')).prompts;

for (const item of prompts) {
  const imagePath = path.join(packRoot, item.folder, item.filename);
  const imageInfo = await stat(imagePath);
  const image = await readFile(imagePath);
  if (imageInfo.size < 100_000 || image.readUInt32BE(16) !== 1536 || image.readUInt32BE(20) !== 1024) {
    throw new Error(`${item.topic}: generated card is missing or is not 1536×1024.`);
  }

  const studyPath = path.join(packRoot, item.folder, 'study.md');
  const study = await readFile(studyPath, 'utf8');
  const terms = item.panels.flatMap(panel => panel.terms).map(term => term.replaceAll('`', ''));
  const alt = `${item.topic} Glossary & Cheat Sheet | ${terms.join('; ')}`;
  const imageReference = `![${alt}](${item.filename})`;
  const recapHeading = '### Visual recap';

  if (study.includes(`](${item.filename})`)) {
    const recap = study.split(recapHeading)[1] ?? '';
    if (!recap.includes(`](${item.filename})`)) {
      throw new Error(`${item.topic}: glossary image exists outside the Visual recap section.`);
    }
    console.log(`${item.topic}: glossary image already linked.`);
    continue;
  }

  if (!/^## Glossary & Cheat Sheet$/m.test(study)) {
    throw new Error(`${item.topic}: missing Glossary & Cheat Sheet heading.`);
  }
  const updated = `${study.trimEnd()}\n\n${recapHeading}\n\n${imageReference}\n`;
  await writeFile(studyPath, updated, 'utf8');
  console.log(`${item.topic}: linked ${item.filename} with ${terms.length} terms.`);
}
