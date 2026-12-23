import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadCourse, correctSelection, reconcilePracticeAnswers, quizBlocks } from './content.mjs';
import { simulationRefs } from './simulation.mjs';
import { chapterPdf } from './pdf-content.mjs';

const pack = new URL('../IRIS%20Development%20Professional%20Study%20Pack/', import.meta.url);
const read = file => readFile(new URL(file, pack), 'utf8');

test('all IRIS questions have reviewed explanations, every wrong-option reason and traceable official references', async () => {
  const chapters = await loadCourse(read);
  const audit = JSON.parse(await read('question-audit.json'));
  const sources = JSON.parse(await read('question-audit-sources.json'));
  assert.equal(chapters.length, 14);
  assert.equal(chapters.flatMap(chapter => chapter.quiz).length, 382);
  let imported = 0;
  let reasons = 0;
  for (const chapter of chapters) {
    assert.deepEqual(chapter.quiz.slice(0, 4).map(question => question.id), [1, 2, 3, 4]);
    assert.equal(new Set(chapter.quiz.map(question => question.id)).size, chapter.quiz.length);
    assert.ok(chapter.quiz.some(question => question.feedback.example), `${chapter.topic} has a worked example`);
    for (const question of chapter.quiz) {
      const entry = audit.chapters[chapter.topic][question.id];
      assert.ok(entry);
      assert.ok(question.review.date);
      assert.ok(question.feedback.explanation.trim().length > 40);
      assert.equal(question.type === 'single' ? question.correct.length : 1, 1);
      assert.ok(question.correct.length && new Set(question.correct).size === question.correct.length);
      assert.ok(question.correct.every(index => Number.isInteger(index) && index >= 0 && index < question.options.length));
      const wrong = question.options.map((_, index) => index).filter(index => !question.correct.includes(index));
      assert.deepEqual(Object.keys(question.feedback.alternatives).sort(), wrong.map(index => String.fromCharCode(65 + index)).sort());
      assert.ok(Object.values(question.feedback.alternatives).every(reason => reason.trim().length > 20));
      reasons += wrong.length;
      assert.deepEqual(question.feedback.references, entry.references);
      for (const ref of question.feedback.references) {
        assert.equal(new URL(ref.url).origin, 'https://docs.intersystems.com');
        assert.ok(sources[ref.url], `${chapter.topic}/${question.id} reference is in the reviewed registry`);
        assert.ok(ref.label && !ref.label.startsWith('GSQL_'));
      }
      assert.equal(question.explanation, undefined, 'obsolete source explanations are not displayed beside corrected feedback');
      assert.equal(correctSelection(question.correct, question.correct), true);
      assert.equal(correctSelection(question.correct, []), false);
      if (question.correct.length > 1) assert.equal(correctSelection(question.correct, question.correct.slice(1)), false);
    }
    const source = JSON.parse(await read(`sources/exam-prep/${chapter.topic}-quiz.json`)).quiz.questions;
    assert.equal(chapter.quiz.length, 4 + source.length);
    for (const original of source) {
      const current = chapter.quiz.find(question => question.source?.id === original.id);
      assert.equal(current.id, original.id + 4);
      const entry = audit.chapters[chapter.topic][current.id];
      for (const key of ['question', 'type', 'options', 'correct']) {
        if (entry.changes[key]) {
          assert.deepEqual(entry.changes[key].before, original[key]);
          assert.deepEqual(entry.changes[key].after, current[key]);
        } else assert.deepEqual(current[key], original[key]);
      }
      assert.equal(current.source.provider, 'exam-prep.es');
      imported++;
    }
  }
  assert.equal(imported, 326);
  assert.equal(reasons, 1045);
  const refs = simulationRefs(chapters, 60);
  assert.equal(refs.length, 60);
  assert.equal(new Set(refs.map(ref => `${ref.topic}/${ref.id}`)).size, 60);
  assert.ok(refs.every(ref => chapters.find(chapter => chapter.topic === ref.topic).quiz.some(question => question.id === ref.id)));
  const pdf = JSON.stringify(chapterPdf(chapters[0], 'full', { courseInfo: { id: 'iris-dev', title: 'IRIS Development Professional' } }));
  assert.match(pdf, /exam-prep\.es/);
  assert.match(pdf, /Why the other answers are incorrect/);
  assert.match(pdf, /IRISAUDIT is explicitly excluded from mirroring/);
});

test('corrected keys and API misconceptions stay corrected', async () => {
  const chapters = await loadCourse(read);
  const q = (topic, id) => chapters.find(chapter => chapter.topic === topic).quiz.find(question => question.id === id);
  assert.deepEqual(q('T1.1', 17).correct, [0, 1]);
  assert.match(q('T1.1', 15).options[1], /\[1900,2020\).*\[2020,10000\)/);
  assert.deepEqual(q('T1.2', 26).correct, [0, 2]);
  assert.equal(q('T1.2', 26).type, 'multiple');
  assert.deepEqual(q('T1.2', 27).correct, [3]);
  assert.deepEqual(q('T1.2', 29).correct, [0, 1, 2, 3]);
  assert.deepEqual(q('T3.1', 13).correct, [1]);
  assert.deepEqual(q('T3.4', 19).correct, [0]);
  assert.match(q('T4.1', 7).options[1], /continues after TRY\/CATCH/);
  assert.match(q('T4.1', 16).options[1], /253/);
  assert.deepEqual(q('T4.2', 9).correct, [0, 1, 4]);
  assert.deepEqual(q('T4.3', 6).correct, [0, 1, 3, 4]);
  assert.deepEqual(q('T4.3', 12).correct, [0, 1, 2]);
  assert.deepEqual(q('T4.3', 25).correct, [0, 1, 2]);
  assert.match(q('T4.4', 16).options[0], /LOCK table_name IN EXCLUSIVE MODE/);
  assert.match(q('T4.4', 27).question, /DEFAULTCONCURRENCY/);
  assert.deepEqual(q('T4.4', 32).correct, [3]);
});

test('missing wrong-option reasons are rejected for imported as well as original questions', async () => {
  for (const index of [0, 4]) {
    await assert.rejects(loadCourse(async file => {
      const text = await read(file);
      if (file !== 'originals/quizzes/T1.1-quiz.json') return text;
      const data = JSON.parse(text);
      data.quiz.questions[index].feedback.alternatives = {};
      return JSON.stringify(data);
    }), new RegExp(`Missing alternative explanations for T1.1 question ${index + 1}`));
  }
});

test('saved selections are regraded against reviewed keys while unrelated progress survives', () => {
  const chapters = [{ topic: 'T1.1', quiz: [
    { id: 1, correct: [0], review: { answerKeyChanged: true } },
    { id: 2, correct: [1], review: { answerKeyChanged: true } },
    { id: 3, correct: [2], review: { answerKeyChanged: false } },
    { id: 4, correct: [0] },
  ] }];
  const state = { results: { 'T1.1': { 1: true, 2: true, 3: true, 4: false } }, history: { 'T1.1': {
    1: [{ passed: true, selected: [1] }], 2: [true], 3: [true], 4: [{ passed: false, selected: [0] }],
  } }, studied: { 'T1.1': true }, drafts: { 'T1.1': { 2: [0] } } };
  assert.equal(reconcilePracticeAnswers(chapters, state), true);
  assert.equal(state.results['T1.1'][1], false);
  assert.equal(state.history['T1.1'][1][0].passed, false);
  assert.deepEqual(state.history['T1.1'][1][0].selected, [1]);
  assert.equal(Object.hasOwn(state.results['T1.1'], 2), false);
  assert.equal(state.results['T1.1'][3], true);
  assert.equal(state.results['T1.1'][4], false);
  assert.equal(state.studied['T1.1'], true);
  assert.deepEqual(state.drafts['T1.1'][2], [0]);
  assert.equal(reconcilePracticeAnswers(chapters, state), false);
});


test('imported Markdown fences preserve full code blocks without displaying delimiters', () => {
  assert.deepEqual(quizBlocks('What happens?\n\n```objectscript\nTry {\n    Set x=1\n\n    Quit\n} Catch ex {\n}\n```\n\nChoose an answer.'), [
    { text: 'What happens?', code: false },
    { text: 'Try {\n    Set x=1\n\n    Quit\n} Catch ex {\n}', code: true },
    { text: 'Choose an answer.', code: false },
  ]);
  assert.deepEqual(quizBlocks('~~~python\nimport iris\nprint("ok")\n~~~'), [{ text: 'import iris\nprint("ok")', code: true }]);
});
