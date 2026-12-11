import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { loadCourse, packPath } from './content.mjs';

const read = path => readFile(new URL(packPath(path), import.meta.url), 'utf8');

test('study notes render chapter cross-references and logical operators inside tables', async () => {
  const source = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  const context = vm.createContext({ renderDiagrams: () => '' });
  vm.runInContext(source.slice(source.indexOf('const escape ='), source.indexOf('const leadParagraphs =')) +
    source.slice(source.indexOf('function renderStudyNotes('), source.indexOf('function renderCodeExamples(')), context);
  context.notes = 'See [Nulls](#topic=T3.3).\n\n| Operator | Result |\n| --- | --- |\n| `\\|\\|` | OR |';
  const html = vm.runInContext('renderStudyNotes(notes, [])', context);
  assert.match(html, /href="#topic=T3.3">Nulls<\/a>/);
  assert.match(html, /<td><code translate="no">\|\|<\/code><\/td><td>OR<\/td>/);
});

test('all 358 questions explain the alternatives and reference only valid option letters', async () => {
  const chapters = await loadCourse(read);
  const feedback = JSON.parse(await read('practice-distractors.json'));
  assert.equal(chapters.flatMap(chapter => chapter.quiz).length, 358);
  for (const chapter of chapters) {
    assert.equal(feedback[chapter.topic].length, chapter.quiz.length, chapter.topic);
    for (const question of chapter.quiz) {
      const expected = question.options.map((_, i) => String.fromCharCode(65 + i)).filter((_, i) => !question.correct.includes(i));
      assert.deepEqual(Object.keys(question.feedback.alternatives), expected);
      assert.ok(Object.values(question.feedback.alternatives).every(reason => reason.length > 10));
    }
  }
});

test('missing alternative feedback fails loading instead of silently omitting explanations', async () => {
  await assert.rejects(loadCourse(async path => {
    if (path !== 'practice-distractors.json') return read(path);
    const feedback = JSON.parse(await read(path));
    feedback['T5.1'][1] = ' ';
    return JSON.stringify(feedback);
  }), /Missing alternative explanations for T5.1 question 2/);
});

test('reported quiz issues retain the intended answer and clarify prerequisites and I/O', async () => {
  const chapters = await loadCourse(read);
  const chapter = chapters.find(chapter => chapter.topic === 'T5.1');
  const question = id => chapter.quiz.find(question => question.id === id);
  assert.deepEqual(question(2).correct, [1]);
  assert.match(question(2).feedback.alternatives.D, /before Class/);
  assert.match(question(11).question, /automatically includes dependency predecessors/);
  assert.match(chapter.sections[1].detail, /Recursive predecessor compilation/);
  assert.match(question(14).feedback.explanation, /reads plus writes/);
  assert.match(question(14).options[2], /reads and writes/);
  assert.match(chapter.sections[0].detail, /16,333/);
  assert.match(chapters.find(chapter => chapter.topic === 'T3.2').sections[0].detail, /#topic=T3.3/);
  assert.match(chapters.find(chapter => chapter.topic === 'T3.3').sections[0].detail, /#topic=T3.2/);
});
