import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { loadCourse, orderLabKey, orderLabTopic, topics } from './content.mjs';
import { createAttempt, elapsedMs, finishAttempt, formatDuration, remainingMs, simulationItems, simulationLimitsFor, simulationRefs, simulationStats, togglePause } from './simulation.mjs';
import { simulationPdf } from './pdf-content.mjs';
import { makePdfDocument } from './pdf-document.mjs';
import { createSimulationView } from './simulation-view.mjs';

const chapters = await loadCourse(file => readFile(new URL(`../ObjectScript%20Study%20Pack/${file}`, import.meta.url), 'utf8'));
const irisChapters = await loadCourse(file => readFile(new URL(`../IRIS%20Development%20Professional%20Study%20Pack/${file}`, import.meta.url), 'utf8'));

test('simulation defaults and minimum follow the active course chapter count', () => {
  for (const [courseChapters, count] of [[chapters, 22], [irisChapters, 14]]) {
    assert.equal(simulationLimitsFor(courseChapters).min, count);
    const attempt = createAttempt(courseChapters);
    assert.equal(attempt.refs.length, count);
    assert.equal(new Set(attempt.refs.map(ref => ref.topic)).size, count);
    assert.throws(() => createAttempt(courseChapters, { count: count - 1 }), RangeError);
    const additionalRound = simulationRefs(courseChapters, count + 1);
    const counts = courseChapters.map(chapter => additionalRound.filter(ref => ref.topic === chapter.topic).length);
    assert.equal(new Set(additionalRound.map(ref => `${ref.topic}/${ref.id}`)).size, count + 1);
    assert.equal(Math.min(...counts), 1);
    assert.equal(Math.max(...counts), 2);
  }
});

test('simulation reports a chapter with no usable questions before starting', () => {
  const unavailable = chapters.map((chapter, index) => index === 0 ? { ...chapter, quiz: [] } : chapter);
  assert.throws(() => createAttempt(unavailable), /every chapter.*question/i);
});

test('simulation setup initializes its question count from the active course', () => {
  const previousWindow = globalThis.window;
  const previousDocument = globalThis.document;
  globalThis.window = { addEventListener() {} };
  globalThis.document = { addEventListener() {} };
  try {
    for (const [courseChapters, count] of [[chapters, 22], [irisChapters, 14]]) {
      const view = createSimulationView({
        getChapters: () => courseChapters,
        courseInfo: {}, topics, escape: String, quizText: String, questionExplanation: String,
        questionPrompt: String, theoryHref: () => '', download() {}, syncDownloads() {},
      });
      const root = { classList: { add() {} }, innerHTML: '' };
      view.mount(root);
      assert.match(root.innerHTML, new RegExp(`<input id="sim-count"[^>]*min="${count}"[^>]*value="${count}"`));
      assert.match(root.innerHTML, new RegExp(`<span>${count}–60</span>`));
      assert.match(root.innerHTML, new RegExp(`All ${count} chapters are always included\\.`));
      root.oninput({ target: { matches: selector => selector === '#sim-count', value: String(count + 1) } });
      view.mount(root);
      assert.match(root.innerHTML, new RegExp(`<input id="sim-count"[^>]*value="${count + 1}"`));
      view.leave();
      view.mount(root);
      assert.match(root.innerHTML, new RegExp(`<input id="sim-count"[^>]*min="${count}"[^>]*value="${count}"`));
    }
    const unavailableChapters = chapters.map((chapter, index) => index === 0 ? { ...chapter, quiz: [] } : chapter);
    const unavailableView = createSimulationView({
      getChapters: () => unavailableChapters,
      courseInfo: {}, topics, escape: String, quizText: String, questionExplanation: String,
      questionPrompt: String, theoryHref: () => '', download() {}, syncDownloads() {},
    });
    const unavailableRoot = { classList: { add() {} }, innerHTML: '' };
    unavailableView.mount(unavailableRoot);
    assert.match(unavailableRoot.innerHTML, /every chapter must have at least one usable question/i);
    assert.match(unavailableRoot.innerHTML, /id="sim-count"[^>]*disabled/);
    assert.match(unavailableRoot.innerHTML, /Start simulation<\/button>/);
    assert.match(unavailableRoot.innerHTML, /class="primary" disabled>Start simulation/);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
});

test('every supported simulation size covers every chapter, balances rounds and never repeats a question', () => {
  for (let count = 22; count <= 60; count++) {
    for (let round = 0; round < 5; round++) {
      const refs = simulationRefs(chapters, count);
      assert.equal(refs.length, count);
      assert.equal(new Set(refs.map(ref => `${ref.topic}/${ref.id}`)).size, count);
      const counts = chapters.map(chapter => refs.filter(ref => ref.topic === chapter.topic).length);
      assert.ok(Math.min(...counts) >= 1);
      assert.ok(Math.max(...counts) - Math.min(...counts) <= 1);
      for (const ref of refs) assert.ok(chapters.find(chapter => chapter.topic === ref.topic).quiz.some(question => question.id === ref.id));
    }
  }
  for (const count of [21, 61, 22.5, NaN]) assert.throws(() => simulationRefs(chapters, count), RangeError);
  assert.throws(() => createAttempt(chapters, { mode: 'timed', minutes: 0 }), RangeError);
  assert.throws(() => createAttempt(chapters, { mode: 'timed', minutes: 1.5 }), RangeError);
});

test('free pace excludes pauses, supports finishing while paused and freezes its final duration', () => {
  const attempt = createAttempt(chapters, {}, 1000);
  assert.equal(remainingMs(attempt, 2000), null);
  togglePause(attempt, 2500);
  assert.equal(elapsedMs(attempt, 9000), 1500);
  togglePause(attempt, 10_000);
  assert.equal(elapsedMs(attempt, 11_000), 2500);
  togglePause(attempt, 12_000);
  finishAttempt(attempt, 'manual', 14_000);
  assert.equal(elapsedMs(attempt, 100_000), 3500);
  finishAttempt(attempt, 'timeout', 200_000);
  assert.equal(attempt.finishedAt, 14_000);
  assert.equal(formatDuration(3_661_999), '01:01:01');
  assert.equal(formatDuration(0), '00:00:00');
});

test('timed deadline survives delayed ticks, forbids pause, and caps a late submission at the exact limit', () => {
  const attempt = createAttempt(chapters, { mode: 'timed', minutes: 1 }, 1000);
  togglePause(attempt, 2000);
  assert.equal(attempt.pausedAt, null);
  assert.equal(remainingMs(attempt, 2000), 59_000);
  assert.equal(remainingMs(attempt, 100_000), 0);
  finishAttempt(attempt, 'manual', 100_000);
  assert.equal(attempt.finishReason, 'timeout');
  assert.equal(attempt.finishedAt, 61_000);
  assert.equal(elapsedMs(attempt), 60_000);
  const early = createAttempt(chapters, { mode: 'timed', minutes: 1 }, 1000);
  finishAttempt(early, 'manual', 5000);
  assert.equal(early.finishReason, 'manual');
  assert.equal(elapsedMs(early), 4000);
});

test('grading separates omissions and requires an exact multiple-choice match without penalizing errors', () => {
  const attempt = createAttempt(chapters);
  const items = simulationItems(chapters, attempt);
  attempt.answers[0] = [...items[0].question.correct].reverse();
  const wrong = items[1].question.options.findIndex((_, i) => !items[1].question.correct.includes(i));
  attempt.answers[1] = [wrong];
  attempt.answers[2] = [];
  const stats = simulationStats(chapters, attempt);
  assert.equal(stats.correct, 1);
  assert.equal(stats.incorrect, 1);
  assert.equal(stats.unanswered, 20);
  assert.equal(stats.percent, 5);
  assert.equal(stats.areas.reduce((sum, area) => sum + area.total, 0), 22);
  const multi = chapters.flatMap(chapter => chapter.quiz.map(question => ({ chapter, question }))).find(({ question }) => question.correct.length > 1);
  attempt.refs[0] = { topic: multi.chapter.topic, id: multi.question.id };
  attempt.answers[0] = [multi.question.correct[0]];
  assert.equal(simulationItems(chapters, attempt)[0].status, 'incorrect');
});

test('PDF exports the actual attempt, explanations, notes and omissions; filtered reports retain full totals', async () => {
  const attempt = createAttempt(chapters, { mode: 'timed', minutes: 1 }, 0);
  const items = simulationItems(chapters, attempt);
  attempt.answers[0] = [...items[0].question.correct];
  attempt.notes[0] = 'Personal note: <tag> & code';
  attempt.flagged[0] = true;
  assert.throws(() => simulationPdf(chapters, attempt), /Finish/);
  finishAttempt(attempt, 'timeout', 100_000);
  const report = simulationPdf(chapters, attempt);
  assert.equal(report.sections.length, 24);
  assert.equal(report.sections[1].title, 'Question 1 · Correct');
  assert.equal(report.sections[2].title, 'Question 2 · Unanswered');
  assert.ok(report.sections[1].blocks.some(block => block.text === attempt.notes[0]));
  assert.ok(report.sections[1].blocks.some(block => block.text === items[0].question.feedback.explanation));
  assert.ok(report.sections[0].blocks.some(block => block.text === 'Duration: 00:01:00'));
  assert.equal(report.sections.at(-1).title, 'Educational information');
  assert.match(JSON.stringify(report.sections.at(-1).blocks), /practice simulation/);
  assert.match(JSON.stringify(report.sections.at(-1).blocks), /your own and are not licensed by the project/);
  const filtered = simulationPdf(chapters, attempt, true);
  assert.equal(filtered.sections.length, 23);
  assert.equal(filtered.sections[1].title, 'Question 2 · Unanswered');
  assert.deepEqual(filtered.sections[0].blocks.find(block => block.type === 'table'), report.sections[0].blocks.find(block => block.type === 'table'));
  // Exercise the real PDF layout, avoiding network image decoding in Node.
  const textReport = { ...report, sections: report.sections.map(section => ({ ...section, blocks: section.blocks.filter(block => block.type !== 'image') })) };
  const definition = await makePdfDocument(textReport, new URL('http://localhost/tutor/'));
  assert.match(JSON.stringify(definition.content), /Personal note: <tag> & code/);
  assert.equal(definition.pageSize, 'A4');
});

test('progress backups exclude simulation answers and history, including when importing legacy backups', async () => {
  const source = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  const context = vm.createContext({ chapters, topics, courseId: 'objectscript', courseOrderLabTopic: orderLabTopic, orderLabKey, orderLabTopic, phases: { theory: 'Study', quiz: 'Practice', cases: 'Apply', glossary: 'Glossary' }, profile: {}, state: {
    results: {}, studied: {}, worked: {}, history: {}, openTopics: ['T1'],
    final: { secret: 'simulation answers' }, assessments: [{ secret: 'past attempt' }], assessmentIndex: 0,
  }, backupFormat: 'objectscript-certification-tutor-progress', backupVersion: 1 });
  vm.runInContext(source.slice(source.indexOf('function progressSnapshot()'), source.indexOf("exportProgress.addEventListener('click'")), context);
  const snapshot = vm.runInContext('progressSnapshot()', context);
  for (const key of ['final', 'assessments', 'assessmentIndex']) assert.equal(Object.hasOwn(snapshot, key), false);
  context.legacy = { ...snapshot, final: context.state.final, assessments: context.state.assessments, assessmentIndex: 0 };
  const restored = vm.runInContext('validateProgressBackup({ format: backupFormat, version: backupVersion, progress: legacy })', context);
  assert.ok(restored);
  for (const key of ['final', 'assessments', 'assessmentIndex']) assert.equal(Object.hasOwn(restored, key), false);
});
