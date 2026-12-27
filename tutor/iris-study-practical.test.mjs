import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { loadCourse, packPath, searchCourse } from './content.mjs';
import { markdownPdf } from './pdf-document.mjs';

const pack = new URL('../IRIS%20Development%20Professional%20Study%20Pack/', import.meta.url);
const read = file => readFile(new URL(file, pack), 'utf8');

test('all 382 practice IDs lead to Study sections containing their practical coverage', async () => {
  const chapters = await loadCourse(read);
  const coverage = JSON.parse(await read('study-practical-coverage.json'));
  assert.equal(coverage.sections.length, 62);
  assert.equal(coverage.questionCount, 382);
  assert.equal(new Set(coverage.sections.map(s => `${s.topic}/${s.section}`)).size, 62);
  for (const chapter of chapters) {
    const entries = coverage.sections.filter(s => s.topic === chapter.topic);
    assert.equal(entries.length, chapter.sections.length);
    assert.deepEqual([...new Set(entries.flatMap(s => s.questions))].sort((a, b) => a - b), chapter.quiz.map(q => q.id));
    const raw = await read(`${chapter.folder}/study.md`);
    const pdf = JSON.stringify(markdownPdf(raw, 'https://example.test/pack/chapter/study.md'));
    for (const entry of entries) {
      const section = chapter.sections[entry.section - 1];
      assert.ok((section.studyContent ?? section.detail).includes(`Worked example — ${entry.exampleTitle}`));
      assert.ok(pdf.includes(entry.exampleTitle), `${chapter.topic}/${entry.section} survives PDF parsing`);
    }
  }
  assert.ok(searchCourse(chapters, 'IOPS').some(m => m.item.topic === 'T1.1' && m.sections.some(s => s.index === 1)));
  assert.ok(searchCourse(chapters, 'Configuration Parameter File').some(m => m.item.topic === 'T2.2'));
});

test('lab links resolve to the active pack in Study and to the public file in PDF', async () => {
  const source = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  const context = vm.createContext({ renderDiagrams: () => '', packPath, courseId: 'iris-dev' });
  vm.runInContext(source.slice(source.indexOf('const escape ='), source.indexOf('const leadParagraphs =')) +
    source.slice(source.indexOf('function renderStudyNotes('), source.indexOf('function renderCodeExamples(')), context);
  context.notes = '[Lab](../../examples/container-lab/README.md)';
  const html = vm.runInContext('renderStudyNotes(notes, [])', context);
  assert.ok(html.includes('href="../IRIS%20Development%20Professional%20Study%20Pack/examples/container-lab/README.md"'));
  const pdf = JSON.stringify(markdownPdf(context.notes, 'https://example.test/pack/area/chapter/study.md'));
  assert.ok(pdf.includes('https://example.test/pack/examples/container-lab/README.md'));
  context.notes = '[Invalid](../../examples/../../outside.md)';
  assert.ok(!vm.runInContext('renderStudyNotes(notes, [])', context).includes('href='));
  assert.ok(!JSON.stringify(markdownPdf('[Invalid](javascript:alert)', 'https://example.test')).includes('"link"'));
});

test('every embedded lab reference points at a shipped file and fenced snippets stay intact', async () => {
  const chapters = await loadCourse(read);
  for (const chapter of chapters) {
    const raw = await read(`${chapter.folder}/study.md`);
    for (const [, file] of raw.matchAll(/\]\(\.\.\/\.\.\/(examples\/[^)]+)\)/g)) {
      await access(new URL(file, pack));
    }
    assert.equal((raw.match(/^```/gm) ?? []).length % 2, 0);
  }
  for (const file of ['Dockerfile', 'compose.yaml', 'merge.cpf', 'build.sh', 'python/embedded_demo.py', 'python/dbapi_demo.py']) {
    assert.ok((await read(`examples/container-lab/${file}`)).trim().length > 20);
  }
  const cpf = await read('examples/container-lab/merge.cpf');
  assert.match(cpf, /^\[config\]$/m);
  assert.doesNotMatch(cpf, /^\[Actions\]$/m);
});
