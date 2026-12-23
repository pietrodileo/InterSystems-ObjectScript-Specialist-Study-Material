import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { loadCourse, correctSelection } from './content.mjs';
import { simulationRefs } from './simulation.mjs';
import { chapterPdf } from './pdf-content.mjs';

const pack = new URL('../IRIS%20Development%20Professional%20Study%20Pack/', import.meta.url);
const read = file => readFile(new URL(file, pack), 'utf8');

test('IRIS imports all source questions without changing existing question IDs or answers', async () => {
  const chapters = await loadCourse(read);
  assert.equal(chapters.length, 14);
  assert.equal(chapters.flatMap(chapter => chapter.quiz).length, 382);
  let imported = 0;
  const originals = [];
  for (const chapter of chapters) {
    const source = JSON.parse(await read(`sources/exam-prep/${chapter.topic}-quiz.json`)).quiz.questions;
    const old = JSON.parse(await read(`originals/quizzes/${chapter.topic}-quiz.json`)).quiz.questions.filter(question => !question.source);
    originals.push(...old);
    // These questions have saved-progress records in existing browsers.
    for (const question of old.filter(question => !question.source)) {
      const current = chapter.quiz.find(item => item.id === question.id);
      for (const key of ['id', 'question', 'type', 'options', 'correct']) assert.deepEqual(current[key], question[key]);
    }
    assert.equal(new Set(chapter.quiz.map(question => question.id)).size, chapter.quiz.length);
    assert.equal(chapter.quiz.length, 4 + source.length);
    for (const original of source) {
      const current = chapter.quiz.find(question => question.source?.id === original.id);
      assert.equal(current.id, original.id + 4);
      for (const key of ['question', 'type', 'options', 'correct', 'explanation']) assert.deepEqual(current[key], original[key]);
      assert.equal(current.feedback.explanation, original.explanation);
      assert.deepEqual(current.feedback.alternatives, {});
      assert.equal(current.source.provider, 'exam-prep.es');
      assert.equal(correctSelection(current.correct, current.correct), true);
      assert.equal(correctSelection(current.correct, []), false);
      if (current.type === 'multiple' && current.correct.length > 1) assert.equal(correctSelection(current.correct, current.correct.slice(1)), false);
      imported++;
    }
  }
  assert.equal(imported, 326);
  assert.equal(createHash('sha256').update(JSON.stringify(originals)).digest('hex'), '8b7dbc4a51e93a8f5475afb659a360dda7cec622f8f2f3afd4a1d067f8da9371');
  const refs = simulationRefs(chapters, 60);
  assert.equal(refs.length, 60);
  assert.equal(new Set(refs.map(ref => `${ref.topic}/${ref.id}`)).size, 60);
  assert.ok(refs.every(ref => chapters.find(chapter => chapter.topic === ref.topic).quiz.some(question => question.id === ref.id)));
  const pdf = JSON.stringify(chapterPdf(chapters[0], 'full', { courseInfo: { id: 'iris-dev', title: 'IRIS Development Professional' } }));
  assert.match(pdf, /exam-prep\.es/);
});

test('missing per-option feedback is still rejected for original questions', async () => {
  await assert.rejects(loadCourse(async file => {
    const text = await read(file);
    if (file === 'originals/quizzes/T1.1-quiz.json') {
      const data = JSON.parse(text);
      data.quiz.questions[0].feedback.alternatives = {};
      return JSON.stringify(data);
    }
    return text;
  }), /Missing alternative explanations for T1.1 question 1/);
});
