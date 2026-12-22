import assert from 'node:assert/strict';
import { open, readFile } from 'node:fs/promises';
import test from 'node:test';
import { assessmentAnswered, assessmentComplete, chapterStep, correctSelection, finalQuestionRefs, loadCourse, packPath, passedAnswer, practiceQueue, quizBlocks, recordPractice, reviewItems } from './content.mjs';

import { caseFocus, guides, variations } from './lesson-guides.mjs';
import { diagramExamples, studyExamples } from './code-examples.mjs';
import { reviewScenarios } from './review-scenarios.mjs';
import { galleryItems, orderLabKey, orderLabTopic, searchCourse } from './content.mjs';

test('course search finds chapters and concept text and preserves concept positions', async () => {
  const chapters = await loadCourse(path => readFile(new URL(packPath(path), import.meta.url), 'utf8'));
  const all = searchCourse(chapters, '  ');
  assert.equal(all.length, 22);
  assert.equal(all.flatMap(match => match.sections).length, 94);
  assert.deepEqual(searchCourse(chapters, ' t1.1 ').map(match => match.item.topic), ['T1.1']);
  const matches = searchCourse(chapters, '  STORAGE   definitions ');
  assert.ok(matches.some(match => match.item.topic === 'T1.1'));
  for (const { item, sections } of matches) {
    for (const { section, index } of sections) assert.equal(item.sections[index], section);
  }
  assert.ok(searchCourse(chapters, 'Data modeling').every(match => match.item.topic.startsWith('T1.')));
  assert.deepEqual(searchCourse(chapters, 'no-such-course-concept-xyz'), []);
});

test('gallery covers every course diagram with captions and valid course locations', async () => {
  const chapters = await loadCourse(path => readFile(new URL(packPath(path), import.meta.url), 'utf8'));
  const images = galleryItems(chapters);
  assert.equal(images.filter(image => !image.glossary).length, 135);
  assert.equal(new Set(images.map(image => image.file)).size, images.length);
  for (const image of images) {
    const chapter = chapters[image.chapter - 1];
    assert.equal(image.topic, chapter.topic);
    assert.ok(image.caption.trim());
    assert.ok(image.locations.length);
    if (image.glossary) {
      assert.equal(image.phase, 'glossary');
      assert.deepEqual(image.locations, ['Glossary & Cheat Sheet · Visual cards']);
    }
    assert.ok((image.phase === 'cases' ? chapter.exerciseDiagrams : chapter.diagrams)
      .some(diagram => diagram.file === image.file));
    for (const question of chapter.quiz.filter(question => question.feedback.diagram?.file === image.file)) {
      assert.ok(image.locations.includes(`Practice · Question ${question.id}`));
    }
  }
  const lifecycle = images.find(image => image.file.endsWith('/visual-guide-object-lifecycle.png'));
  assert.ok(lifecycle.locations.some(location => location.startsWith('Study · 2.')));
  const worked = images.filter(image => /\/worked-[\w-]+\.png$/.test(image.file));
  assert.equal(worked.length, 46);
  assert.ok(worked.every(image => image.locations.filter(location => /^Study · \d+\./.test(location)).length === 1));
});

test('the real study pack supplies every lesson, question, and worked case', async () => {
  const packFile = path => new URL(packPath(path), import.meta.url);
  const chapters = await loadCourse(path => readFile(packFile(path), 'utf8'));
  assert.equal(chapters.length, 22);
  assert.equal(chapters.flatMap(chapter => chapter.sections).length, 94);
  assert.equal(chapters.flatMap(chapter => chapter.quiz).length, 358);
  assert.equal(chapters.flatMap(chapter => chapter.cases).length, 66);
  assert.equal(chapters.flatMap(chapter => chapter.diagrams).filter(diagram => !diagram.glossary).length, 91);
  assert.equal(chapters.flatMap(chapter => chapter.exerciseDiagrams).length, 44);
  assert.deepEqual(Object.keys(reviewScenarios).sort(), chapters.map(chapter => chapter.topic).filter(topic => topic !== orderLabTopic).sort());
  const studyKeys = chapters.flatMap(chapter => chapter.sections.map((_, i) => `${chapter.topic}/${i + 1}`));
  const diagramKeys = chapters.flatMap(chapter => chapter.panels.slice(chapter.cases.length)
    .map(panel => `${chapter.topic}/${panel.title}`));
  for (const [examples, keys] of [[studyExamples, studyKeys], [diagramExamples, diagramKeys]]) {
    for (const [key, entries] of Object.entries(examples)) {
      assert.ok(keys.includes(key), `Example has no visible section: ${key}`);
      assert.ok(entries.length && entries.every(entry => entry.length === 3 && entry.every(text => text.trim())), key);
    }
  }
  assert.ok(Object.keys(studyExamples).length > studyKeys.length / 2);
  for (const chapter of chapters) {
    const examples = chapter.sections.flatMap((_, i) => studyExamples[`${chapter.topic}/${i + 1}`] ?? []);
    assert.ok(examples.length >= 2, `Expected at least two study examples in ${chapter.topic}`);
  }
  const final = finalQuestionRefs(chapters);
  assert.deepEqual(new Set(final.map(ref => ref.topic)), new Set(chapters.map(chapter => chapter.topic)));
  assert.equal(final.length, chapters.length);
  for (const ref of final) assert.ok(chapters.find(chapter => chapter.topic === ref.topic).quiz.some(q => q.id === ref.id));
  for (const chapter of chapters) {
    const recaps = chapter.diagrams.filter(diagram => diagram.glossary);
    assert.match(chapter.glossary, /^### Key terms$/m, chapter.topic);
    assert.match(chapter.glossary, /^### System methods and functions$/m, chapter.topic);
    assert.ok(recaps.length >= 1, chapter.topic);
    for (const recap of recaps) {
      assert.ok(recap.alt.startsWith(`${chapter.topic} Glossary & Cheat Sheet`));
      assert.ok(recap.description.length > 0);
    }
    assert.ok(guides[chapter.topic].every(Boolean));
    assert.equal(caseFocus[chapter.topic].length, chapter.cases.length);
    if (chapter.topic !== orderLabTopic) {
      const scenarios = reviewScenarios[chapter.topic];
      assert.equal(scenarios.length, chapter.cases.length, chapter.topic);
      assert.ok(scenarios.every(({ title, setup, observations }) =>
        title.trim() && setup.trim() && observations.length >= 2 && observations.every(observation => observation.trim())), chapter.topic);
    }
    assert.ok(caseFocus[chapter.topic].every(context => context.trim()));
    assert.equal(variations[chapter.topic].length, chapter.cases.length);
    assert.ok(variations[chapter.topic].every(pair => pair.length === 2 && pair.every(Boolean)));
    assert.equal(chapter.panels.length, 7);
    for (const section of chapter.sections) {
      assert.ok(section.prose.length > 20 && section.references.length);
      assert.ok(section.references.every(({ url }) => new URL(url).origin === 'https://docs.intersystems.com'));
    }
    for (const { qs } of chapter.panels) {
      assert.ok(qs.length && qs.every(id => chapter.quiz.some(q => q.id === id)));
    }
    for (const [index, question] of chapter.quiz.entries()) {
      assert.equal(question.id, index + 1);
      assert.ok(['single', 'multiple'].includes(question.type));
      assert.ok(question.correct.length && question.correct.every(i => Number.isInteger(i) && i >= 0 && i < question.options.length));
      assert.equal(new Set(question.correct).size, question.correct.length);
      if (question.type === 'single') assert.equal(question.correct.length, 1);
      assert.ok(question.explanation.trim());
    }
    if (chapter.topic === 'T1.3') {
      const question = chapter.quiz.find(item => item.id === 2);
      assert.deepEqual(quizBlocks(question.options[0]), [{ text: question.options[0], code: true }]);
    }
    if (chapter.topic === 'T3.1') {
      const { question } = chapter.quiz.find(item => item.id === 15);
      const { table } = quizBlocks(question).find(block => block.table);
      assert.deepEqual(table.head, ['Feature', 'Local Var', 'PPG (^||)', 'Temp Global (^IRIS.Temp.*)', 'Persistent Global']);
      assert.deepEqual(table.rows.map(row => row.at(-1)), ['Database', 'All processes', '?', '?']);
    }
    if (chapter.topic === 'T3.5') {
      const { question } = chapter.quiz.find(item => item.id === 8);
      const blocks = quizBlocks(question);
      assert.ok(blocks.some(block => block.code && block.text.includes('%SYS.PTools')));
      assert.deepEqual(blocks.find(block => block.table).table.rows[0], ['JOIN step', '250,000', '500,000']);
    }
    for (const { file, width, height } of [...chapter.diagrams, ...chapter.exerciseDiagrams]) {
      const image = await open(packFile(file));
      try {
        const { buffer } = await image.read(Buffer.alloc(8), 0, 8, 16);
        assert.deepEqual([width, height], [buffer.readUInt32BE(0), buffer.readUInt32BE(4)], file);
      } finally {
        await image.close();
      }
    }
  }
});

test('practice feedback covers every question with official references', async () => {
  const chapters = await loadCourse(path => readFile(new URL(packPath(path), import.meta.url), 'utf8'));
  const questions = chapters.flatMap(chapter => chapter.quiz);
  assert.equal(questions.length, 358);
  for (const chapter of chapters) {
    assert.ok(chapter.quiz.some(question => question.feedback.example), chapter.topic);
    for (const question of chapter.quiz) {
      assert.ok(question.feedback.explanation.trim(), `${chapter.topic}/${question.id}`);
      assert.ok(question.feedback.references.length);
      assert.ok(question.feedback.references.every(({ url }) => new URL(url).origin === 'https://docs.intersystems.com'));
    }
  }
  const classQuiz = chapters.find(chapter => chapter.topic === 'T1.1').quiz;
  assert.match(classQuiz.find(question => question.id === 11).feedback.example.code, /GetGlobalDest/);
  assert.match(classQuiz.find(question => question.id === 13).feedback.example.code, /USEEXTENTSET = 0[\s\S]*USEEXTENTSET = 1/);
});

test('quiz blocks distinguish code and prose even without a blank line', () => {
  assert.deepEqual(quizBlocks('The global contains:\n^Log(1) = "Started"\n\nWhat happens next?'), [
    { text: 'The global contains:', code: false },
    { text: '^Log(1) = "Started"', code: true },
    { text: 'What happens next?', code: false },
  ]);
  assert.equal(quizBlocks('Write the result to a log.')[0].code, false);
  assert.equal(quizBlocks('| A | B |\n| one | two |\n| three | four |')[0].table, undefined);
});

test('assessment answers can be saved out of order and require explicit submission', () => {
  const refs = [{}, {}, {}];
  const answer = { passed: false, selected: [0] };
  const final = { refs, answers: [], submitted: false };
  final.answers[2] = answer;
  const resumed = JSON.parse(JSON.stringify(final));
  assert.equal(assessmentAnswered(resumed), 1);
  assert.equal(assessmentComplete(resumed), false);
  resumed.answers[0] = answer;
  resumed.answers[1] = answer;
  assert.equal(assessmentAnswered(resumed), 3);
  assert.equal(assessmentComplete(resumed), false);
  resumed.submitted = true;
  assert.equal(assessmentComplete(resumed), true);
  assert.equal(assessmentComplete({ refs, answers: [false, true, false] }), true);
});

test('multiple answers need an exact match in any order', () => {
  assert.equal(correctSelection([0, 2], [2, 0]), true);
  assert.equal(correctSelection([0, 2], [0]), false);
  assert.equal(correctSelection([0, 2], [0, 1, 2]), false);
  assert.equal(correctSelection([0, 2], [0, 1]), false);
});

test('a resumed quiz skips answered questions and review includes only current misses', () => {
  const questions = [{ id: 1 }, { id: 2 }, { id: 3 }];
  const progress = { 1: true, 2: false };
  assert.deepEqual(practiceQueue(questions, progress), [questions[2]]);
  assert.deepEqual(practiceQueue(questions, progress, 'review'), [questions[1]]);
  progress[2] = true;
  assert.deepEqual(practiceQueue(questions, progress, 'review'), []);
  assert.deepEqual(practiceQueue(questions, progress, 'repeat'), questions);
});

test('progress finds the first unfinished stage, even when later stages were visited', () => {
  const chapter = { topic: 'T1.1', quiz: [{ id: 1 }, { id: 2 }], cases: [{ file: 'case.md' }] };
  const progress = { results: { 'T1.1': { 1: false } }, worked: { 'T1.1': { 'case.md': true } } };
  assert.equal(chapterStep(chapter, progress), 'theory');
  progress.studied = { 'T1.1': true };
  assert.equal(chapterStep(chapter, progress), 'quiz');
  progress.results['T1.1'][2] = true;
  progress.worked['T1.1']['case.md'] = false;
  assert.equal(chapterStep(chapter, progress), 'cases');
  progress.worked['T1.1']['case.md'] = true;
  assert.equal(chapterStep(chapter, progress), null);
});


test('T4.1 accepts Lab completion or previously finished worked cases', () => {
  const chapter = { topic: orderLabTopic, quiz: [{ id: 1 }], cases: [{ file: 'case.md' }] };
  const worked = {};
  const progress = { studied: { [orderLabTopic]: true }, results: { [orderLabTopic]: { 1: true } }, worked: { [orderLabTopic]: worked } };
  assert.equal(chapterStep(chapter, progress), 'cases');
  worked[orderLabKey] = true;
  assert.equal(chapterStep(chapter, progress), null);
  worked[orderLabKey] = false;
  worked['case.md'] = true;
  assert.equal(chapterStep(chapter, progress), 'cases');
  delete worked[orderLabKey];
  assert.equal(chapterStep(chapter, progress), null);
});

test('answer history keeps every selection and retains legacy results', () => {
  const topic = 'T1.1';
  const quiz = [{ id: 1 }, { id: 2 }, { id: 3 }];
  const state = { results: { [topic]: { 1: false } }, history: {} };
  const wrong = { selected: [0], passed: false };
  const right = { selected: [0, 2], passed: true };
  assert.deepEqual(reviewItems({ topic, quiz }, state), [
    { question: quiz[0], passed: false, attempts: [false] },
  ]);

  recordPractice(state, topic, 1, right);
  recordPractice(state, topic, 2, wrong);
  recordPractice(state, topic, 2, right);
  const saved = JSON.parse(JSON.stringify(state));
  assert.deepEqual(reviewItems({ topic, quiz }, saved), [
    { question: quiz[0], passed: true, attempts: [false, right] },
    { question: quiz[1], passed: true, attempts: [wrong, right] },
  ]);
  assert.deepEqual(practiceQueue(quiz, saved.results[topic], 'review'), []);
  assert.deepEqual([true, false, wrong, right].map(passedAnswer), [true, false, false, true]);
});


test('approved T1.1 images appear in gallery and their chapter sections', async () => {
  const chapters = await loadCourse(path => readFile(new URL(packPath(path), import.meta.url), 'utf8'));
  const chapter = chapters.find(item => item.topic === 'T1.1');
  for (const [name, section, title] of [['storage-definitions', 4, 'Storage Definitions in IRIS'], ['multiple-inheritance', 5, 'Multiple Inheritance in ObjectScript']]) {
    const file = 'visual-guide-' + name + '.png';
    assert.ok(chapter.sections[section - 1].detail.includes(file));
    const image = galleryItems(chapters).find(item => item.file.endsWith('/' + file));
    assert.equal(image.caption, title);
    assert.ok(image.locations.some(location => location.startsWith('Study · ' + section + '.')));
  }
});

test('T5.3 covers additional errors and explains the recursive call in Q10', async () => {
  const chapters = await loadCourse(path => readFile(new URL(packPath(path), import.meta.url), 'utf8'));
  const chapter = chapters.find(item => item.topic === 'T5.3');
  const section = chapter.sections[9];
  for (const error of ['STORE', 'NULL VALUE', 'FUNCTION', 'DIVIDE', 'PARAMETER']) {
    assert.ok(section.detail.includes(`<${error}>`));
  }
  const { feedback } = chapter.quiz.find(item => item.id === 10);
  assert.match(feedback.explanation, /recursive/i);
  assert.match(feedback.explanation, /iterative/i);
  assert.match(feedback.alternatives.B, /key/i);
});

test('T5.3 study notes stand alone and distinguish list reads from invalid keys', async () => {
  const read = path => readFile(new URL(packPath(path), import.meta.url), 'utf8');
  const chapter = (await loadCourse(read)).find(item => item.topic === 'T5.3');
  const guide = await read(chapter.folder + '/study.md');
  for (const folder of ['01 - SUBSCRIPT errors', '10 - Other important errors to remember']) {
    const page = await read(chapter.folder + '/' + folder + '/study.md');
    assert.ok(guide.includes(page.slice(page.indexOf('\n## ')).trim()));
  }
  const first = chapter.sections[0];
  assert.match(first.detail, /\$List\(fruits,5\).*<NULL VALUE>/);
  assert.match(first.detail, /items\(2\).*<UNDEFINED>/);
  const section = chapter.sections[9];
  const notes = [section.prose, ...section.points, section.detail].join('\n');
  assert.doesNotMatch(notes, /\b(?:Q\d+|quiz|question\s*\d+|practice|assessment)\b/i);
  for (const error of ['MAXSTRING', 'LIST', 'SELECT']) assert.ok(notes.includes(`<${error}>`));
  assert.equal(section.detail.match(/^#### 10\.\d+ /gm)?.length, 6);
});
