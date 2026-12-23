import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadCourse, searchCourse, studySections } from './content.mjs';
import { markdownPdf } from './pdf-document.mjs';

const pack = new URL('../IRIS%20Development%20Professional%20Study%20Pack/', import.meta.url);
const read = file => readFile(new URL(file, pack), 'utf8');

test('all 65 imported source lessons and 14 recaps reach Study without shifting the 62 KSA sections', async () => {
  const manifest = JSON.parse(await read('sources/exam-prep/study-import-manifest.json'));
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
      assert.ok(section.sourceTheory.includes(lesson.markdown), `${chapter.topic}/${lesson.sourceSection} source lesson reaches Study`);
      assert.ok(!section.detail.includes('Reproduced with permission.'), 'source text is separate from additional explanation');
    }
    assert.ok(entry.sourceRecap.length > 100);
    assert.ok(chapter.sections.some(s => s.sourceTheory?.includes(entry.sourceRecap)), 'full source recap reaches Study');
  }
  assert.equal(chapters[0].sections[9].sourceTheory, undefined, 'KSA-only secure REST section retains its original base');
  const wqm = chapters.find(c => c.topic === 'T4.4').sections[2];
  assert.match(wqm.sourceTheory, /supplementary source topic/);
  assert.match(wqm.sourceTheory, /Work Queue Manager/);
});

test('source-only details are searchable and the existing mapping clarification stays in Full explanation', async () => {
  const chapters = await loadCourse(read);
  assert.ok(searchCourse(chapters, 'Subscript Mapping Syntax').some(m => m.item.topic === 'T1.1' && m.sections.some(s => s.index === 2)));
  const mapping = chapters[0].sections[2];
  assert.match(mapping.sourceTheory, /\(1\):\(100\)/);
  assert.match(mapping.detail, /lower-inclusive, upper-exclusive/);
  assert.match(mapping.detail, /\(1\):\(101\)/);
  assert.match(mapping.detail, /^Global mappings choose the database/);
  const jdbc = chapters.find(c => c.topic === 'T3.2').sections[0];
  assert.match(jdbc.sourceTheory, /Configures secure JDBC/);
  assert.match(jdbc.sourceTheory, /Configures secure ODBC/);
  const pdfText = JSON.stringify(markdownPdf(await read(`${chapters[0].folder}/study.md`), 'https://example.test/'));
  assert.match(pdfText, /Subscript Mapping Syntax/);
  assert.match(pdfText, /lower-inclusive, upper-exclusive/);
});

test('legacy Study documents retain their existing paragraph and disclosure behavior', () => {
  const [section] = studySections('## 1. Legacy\n\n### Key Points\n- One point\n\n### Detailed Notes\nOpening paragraph.\n\nAdditional paragraph.\n\n### Documentation References\n- [Docs](https://docs.intersystems.com/irislatest/)');
  assert.equal(section.sourceTheory, undefined);
  assert.equal(section.prose, 'Opening paragraph.');
  assert.equal(section.detail, 'Additional paragraph.');
});
