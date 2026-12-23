import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { loadCourse, orderLabKey, orderLabTopic, packPath, practiceQueue, topics } from './content.mjs';

const source = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
const chapters = await loadCourse(path => readFile(new URL(packPath(path), import.meta.url), 'utf8'));
const phases = { theory: 'Study', quiz: 'Practice', cases: 'Apply', glossary: 'Glossary' };

test('a saved draft survives reopening a chapter and resume remembers its study phase', () => {
  const item = chapters[0];
  const id = item.quiz[1].id;
  const state = { drafts: { [item.topic]: { [id]: [1] } }, openTopics: [] };
  const context = vm.createContext({ state, practiceQueue, step: () => 'quiz', results: () => ({}), save() {}, render() {} });
  vm.runInContext('let chapter, phase, practiceMode, cursor, drafts, checked;' +
    source.slice(source.indexOf('function openChapter('), source.indexOf('function openCourse(')), context);
  context.item = item;
  vm.runInContext('openChapter(item, "quiz")', context);
  assert.equal(vm.runInContext('cursor', context), 1);
  assert.equal(JSON.stringify(vm.runInContext(`drafts.get(${id})`, context)), '[1]');
  vm.runInContext('openChapter(item, "theory"); openChapter(item, "quiz")', context);
  assert.equal(JSON.stringify(vm.runInContext(`drafts.get(${id})`, context)), '[1]');
  assert.equal(JSON.stringify(state.resume), JSON.stringify({ topic: item.topic, phase: 'quiz', mode: 'learn', question: id }));
  vm.runInContext(`openChapter(item, "quiz", "learn", ${item.quiz[0].id})`, context);
  assert.equal(vm.runInContext('cursor', context), 0);
  vm.runInContext('openChapter(item, "theory"); openChapter(item, "quiz")', context);
  assert.equal(vm.runInContext('cursor', context), 0);
  assert.equal(state.resume.question, item.quiz[0].id);
});

test('new backups preserve drafts and resume; legacy backups remain importable', () => {
  const context = vm.createContext({ chapters, topics, courseId: 'objectscript', courseOrderLabTopic: orderLabTopic, phases, orderLabKey, orderLabTopic, profile: {}, state: {
    results: {}, studied: { 'T1.1': true }, worked: {}, history: {}, assessments: [], openTopics: ['T1'],
    drafts: { 'T1.1': { [chapters[0].quiz[0].id]: [0] } }, resume: { topic: 'T1.1', phase: 'quiz' },
  }, backupFormat: 'objectscript-certification-tutor-progress', backupVersion: 1 });
  vm.runInContext(source.slice(source.indexOf('function progressSnapshot()'), source.indexOf("exportProgress.addEventListener('click'")), context);
  const check = () => vm.runInContext('validateProgressBackup({ format: backupFormat, version: backupVersion, progress: progressSnapshot() })', context);
  const restored = check();
  assert.ok(restored);
  assert.equal(JSON.stringify(restored.drafts), JSON.stringify(context.state.drafts));
  assert.equal(JSON.stringify(restored.resume), JSON.stringify(context.state.resume));
  context.state.drafts['T1.1'][chapters[0].quiz[0].id] = [999];
  assert.equal(check(), null);
  context.state.drafts = { unknown: {} };
  assert.equal(check(), null);
  delete context.state.drafts;
  context.state.resume.phase = 'unknown';
  assert.equal(check(), null);
  context.state.resume.phase = 'quiz';
  context.state.resume.question = 99999;
  assert.equal(check(), null);
  context.state.resume.question = chapters[0].quiz[0].id;
  assert.ok(check());
  delete context.state.resume;
  assert.ok(check());
  context.state.worked[orderLabTopic] = { [orderLabKey]: true };
  assert.equal(check().worked[orderLabTopic][orderLabKey], true);
  context.state.worked['T1.1'] = { [orderLabKey]: true };
  assert.equal(check(), null);
});

test('opening a practice explanation honors the reduced motion preference', async () => {
  for (const reduced of [true, false]) {
    let click, scroll;
    const reference = { closest: () => ({}), scrollIntoView: options => { scroll = options; },
      querySelector: () => ({ focus() {} }) };
    const context = vm.createContext({ chapter: chapters[0], openChapter() {},
      window: { matchMedia: () => ({ matches: reduced }) },
      lesson: { addEventListener: (_, listener) => { click = listener; }, querySelector: () => reference },
    });
    vm.runInContext(source.slice(source.indexOf("lesson.addEventListener('click'"), source.indexOf("lesson.addEventListener('change'")), context);
    await click({ target: { closest: () => ({ hasAttribute: () => false, dataset: { applyQuestion: '1' } }) } });
    assert.equal(scroll.behavior, reduced ? 'instant' : 'smooth');
    assert.equal(reference.open, true);
  }
});
