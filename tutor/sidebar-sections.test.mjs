import assert from 'node:assert/strict';
import test from 'node:test';
import { bindSidebarSections } from './sidebar-sections.mjs';

function makeSection(name, open = true) {
  const listeners = new Map();
  return {
    name,
    open,
    addEventListener(type, handler) { listeners.set(type, handler); },
    matches(selector) { return selector === '.sidebar-course-pages' && name === 'course-navigation'; },
    toggle() { listeners.get('toggle')?.(); },
  };
}

test('opening Exam topics leaves the always-visible course navigation open on mobile', () => {
  const courseNavigation = makeSection('course-navigation');
  const examTopics = makeSection('exam-topics', false);
  bindSidebarSections([courseNavigation, examTopics], () => true);

  examTopics.open = true;
  examTopics.toggle();

  assert.equal(courseNavigation.open, true);
  assert.equal(examTopics.open, true);
});

test('closing Exam topics changes only its own visibility on mobile', () => {
  const courseNavigation = makeSection('course-navigation');
  const examTopics = makeSection('exam-topics');
  bindSidebarSections([courseNavigation, examTopics], () => true);

  examTopics.open = false;
  examTopics.toggle();

  assert.equal(courseNavigation.open, true);
  assert.equal(examTopics.open, false);
});

test('mobile course navigation cannot be collapsed', () => {
  const courseNavigation = makeSection('course-navigation');
  bindSidebarSections([courseNavigation], () => true);

  courseNavigation.open = false;
  courseNavigation.toggle();

  assert.equal(courseNavigation.open, true);
});

test('desktop keeps native section toggles unchanged', () => {
  const courseNavigation = makeSection('course-navigation');
  bindSidebarSections([courseNavigation], () => false);

  courseNavigation.open = false;
  courseNavigation.toggle();

  assert.equal(courseNavigation.open, false);
});
