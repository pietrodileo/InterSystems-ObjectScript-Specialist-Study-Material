import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadCourse, searchCourse, studySections } from './content.mjs';
import { markdownPdf } from './pdf-document.mjs';

const pack = new URL('../IRIS%20Development%20Professional%20Study%20Pack/', import.meta.url);
const read = file => readFile(new URL(file, pack), 'utf8');

test('all imported lessons and recaps remain traceable without shifting the 62 KSA sections', async () => {
  const manifest = JSON.parse(await read('sources/exam-prep/study-import-manifest.json'));
  const corrections = JSON.parse(await read('study-editorial-corrections.json'));
  const corrected = (topic, text) => (corrections.chapters[topic] ?? [])
    .reduce((value, change) => value.replaceAll(change.before, change.after), text);
  const chapters = await loadCourse(read);
  assert.deepEqual(manifest.totals, { studyPages: 14, sourceSections: 65, ksaSections: 62, sourceQuestions: 326 });
  assert.equal(chapters.flatMap(c => c.sections).length, 62);
  for (const chapter of chapters) {
    const entry = manifest.chapters[chapter.topic];
    const raw = await read(`sources/exam-prep/knowledge/${chapter.topic}.html`);
    assert.equal(createHash('sha256').update(raw).digest('hex'), entry.sha256);
    assert.equal(entry.quizUnchangedOnRefetch, true);
    assert.equal(chapter.sections.length, entry.ksaSections);
    for (const lesson of entry.sourceSections) {
      const section = chapter.sections[lesson.targetSection - 1];
      assert.equal(lesson.sourceSection, entry.sourceSections[lesson.sourceSection - 1].sourceSection);
      if (chapter.topic === 'T1.1') {
        assert.ok(section.detail, `T1.1/${lesson.sourceSection} has a full explanation`);
        assert.ok(section.points.length >= 4, `T1.1/${lesson.sourceSection} has revision Key Points`);
      } else {
        assert.ok(section.sourceTheory.includes(corrected(chapter.topic, lesson.markdown)), `${chapter.topic}/${lesson.sourceSection} source lesson remains traceable with documented technical corrections`);
        assert.ok(!section.detail.includes('Reproduced with permission.'), 'source attribution is not duplicated inside the explanation');
      }
    }
    assert.ok(entry.sourceRecap.length > 100);
    if (chapter.topic === 'T1.1') assert.ok(chapter.chapterSummary, 'the T1.1 recap is consolidated at chapter level');
    else assert.ok(chapter.sections.some(s => s.sourceTheory?.includes(corrected(chapter.topic, entry.sourceRecap))), 'source recaps remain traceable with documented corrections');
  }
  assert.equal(chapters[0].sections[9].sourceTheory, undefined, 'KSA-only secure REST section retains its original source status');
  assert.ok(chapters[0].sections[9].detail.includes('GET /patients/482'));
  const wqm = chapters.find(c => c.topic === 'T4.4').sections[2];
  assert.match(wqm.sourceTheory, /supplementary source topic/);
  assert.match(wqm.sourceTheory, /Work Queue Manager/);
});

test('T1.1 integrates source topics, keeps mapping boundaries searchable, and exports its chapter summary', async () => {
  const chapters = await loadCourse(read);
  assert.ok(searchCourse(chapters, 'lower-inclusive').some(m => m.item.topic === 'T1.1' && m.sections.some(s => s.index === 2)));
  const mapping = chapters[0].sections[2];
  assert.match(mapping.detail, /lower-inclusive and upper-exclusive/);
  assert.match(mapping.detail, /\(1\):\(101\)/);
  assert.equal(mapping.studyContent, undefined);
  const jdbc = chapters.find(c => c.topic === 'T3.2').sections[0];
  assert.match(jdbc.sourceTheory, /Configures secure JDBC/);
  assert.match(jdbc.sourceTheory, /Configures secure ODBC/);
  const study = await read(`${chapters[0].folder}/study.md`);
  for (const boundary of ['Key Points', 'Detailed Notes', 'Documentation References']) {
    assert.equal(study.split(`### ${boundary}\n`).length - 1, 10);
  }
  assert.doesNotMatch(study, /^### (?:Source Theory|Exam Preparation Summary)$/m);
  assert.match(chapters[0].chapterSummary, /20% annual growth/);
  assert.match(chapters[0].chapterSummary, /10 million messages per day/);
  assert.match(chapters[0].glossary, /changes resolution/);
  const pdfText = JSON.stringify(markdownPdf(study, 'https://example.test/'));
  assert.match(pdfText, /subscript range/);
  assert.match(pdfText, /Chapter summary/);
  assert.match(pdfText, /10 million messages per day/);
});

test('IRIS glossary cards cover every glossary term and retain their prompt-first source', async () => {
  const chapters = await loadCourse(read);
  const promptSpec = JSON.parse(await read('glossary-image-prompts.json'));
  assert.equal(promptSpec.prompts.length, 14);
  assert.equal(promptSpec.styleReference, 'ObjectScript Study Pack/T1 - Manages Data Model/T1.1 - Uses Classes/visual-guide-glossary-01.png');
  assert.ok(await readFile(new URL(`../${promptSpec.styleReference}`, pack)), 'the second-attachment style reference remains available in the repository');
  const promptByTopic = new Map(promptSpec.prompts.map(item => [item.topic, item]));
  assert.match(promptByTopic.get('T1.3').revisionPrompt, /two equal-height, unscaled bar sets/);
  assert.match(promptByTopic.get('T1.3').revisionPrompt, /do not use a rising\/falling arrow/);
  let assignedTermCount = 0;

  for (const chapter of chapters) {
    const item = promptByTopic.get(chapter.topic);
    assert.ok(item, `${chapter.topic} has a saved visual prompt`);
    assert.equal(item.panels.length, 4, `${chapter.topic} follows the four-panel reference composition`);
    const glossaryTerms = [...chapter.glossary.matchAll(/^- \*\*(.+?)\*\* — (.+)$/gm)]
      .map(([, term]) => term.replaceAll('`', ''));
    const panelTerms = item.panels.flatMap(panel => panel.terms.map(term => term.replaceAll('`', '')));
    assert.deepEqual([...panelTerms].sort(), [...glossaryTerms].sort(), `${chapter.topic} prompt assigns each glossary term exactly once`);
    assert.equal(new Set(panelTerms).size, panelTerms.length, `${chapter.topic} has no repeated term assignment`);
    assignedTermCount += panelTerms.length;

    for (const [, term, definition] of chapter.glossary.matchAll(/^- \*\*(.+?)\*\* — (.+)$/gm)) {
      assert.ok(item.prompt.includes(`- ${term}: ${definition}`), `${chapter.topic}/${term} definition is present verbatim in its prompt`);
    }

    const cardFile = chapter.topic === 'T1.1' ? 'worked-card-complete-cheatsheet.png' : 'visual-guide-glossary-01.png';
    const imagePath = new URL(`${chapter.folder}/${cardFile}`, pack);
    const image = await readFile(imagePath);
    if (chapter.topic === 'T1.1') {
      assert.deepEqual(image, await readFile(new URL(`${chapter.folder}/visual-guide-glossary-01.png`, pack)), 'the PDF-native alias reuses the complete card without changing its bytes');
    }
    assert.equal(image.readUInt32BE(16), 1536, `${chapter.topic} card width`);
    assert.equal(image.readUInt32BE(20), 1024, `${chapter.topic} card height`);
    const diagram = chapter.diagrams.filter(entry => entry.file.endsWith(`/${cardFile}`));
    assert.equal(diagram.length, 1, `${chapter.topic} card is available to the Study and Glossary renderers`);
    assert.equal(diagram[0].glossary, true);
    const study = await read(`${chapter.folder}/study.md`);
    const recap = study.split(/^### Visual recap$/m)[1] ?? '';
    assert.ok(recap.includes(`](${cardFile})`), `${chapter.topic} card is linked in the Visual recap section`);
    assert.equal(study.split(`](${cardFile})`).length - 1, 1, `${chapter.topic} card is linked exactly once`);
    if (chapter.topic !== 'T1.1') assert.match(study, /\*\*Concepts in context\.\*\*/);
  }

  assert.equal(promptByTopic.size, chapters.length);
  assert.equal(assignedTermCount, 80);
});

test('legacy Study documents retain their existing paragraph and disclosure behavior', () => {
  const [section] = studySections('## 1. Legacy\n\n### Key Points\n- One point\n\n### Detailed Notes\nOpening paragraph.\n\nAdditional paragraph.\n\n### Documentation References\n- [Docs](https://docs.intersystems.com/irislatest/)');
  assert.equal(section.sourceTheory, undefined);
  assert.equal(section.prose, 'Opening paragraph.');
  assert.equal(section.detail, 'Additional paragraph.');
});
