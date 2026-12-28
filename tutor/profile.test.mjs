import assert from 'node:assert/strict';
import test from 'node:test';
import { profileStorageKey, legacyProfileKeys, loadSharedProfile, saveSharedProfile, loadProfileDraft, importSharedProfile, profileInitials } from './profile-store.mjs';
import { profileBackHref } from './profile-navigation.mjs';
import { renderProfile } from './profile-view.mjs';
import { clearTutorLocalData } from './tutor-storage.mjs';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const person = { firstName: 'Pietro', lastName: 'Di Leo', role: 'Software Engineer' };
function storage(values = {}) {
  const data = new Map(Object.entries(values));
  return { data, get length() { return data.size; }, key: i => [...data.keys()][i],
    getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
}
const encoded = JSON.stringify;

test('ObjectScript wins initial migration, then shared edits win on every reload and course switch', () => {
  const db = storage({ [legacyProfileKeys[0]]: encoded(person), [legacyProfileKeys[1]]: encoded({ firstName: 'Other' }),
    'objectscript-tutor-v1': 'ObjectScript progress', 'iris-development-professional-tutor-v1': 'IRIS progress' });
  assert.deepEqual(loadSharedProfile(db), person);
  const edited = saveSharedProfile(db, { firstName: ' Ada ', lastName: '', role: ' Engineer ' });
  for (let i = 0; i < 5; i++) assert.deepEqual(loadSharedProfile(db), edited);
  for (const key of legacyProfileKeys) assert.equal(db.getItem(key), null);
  assert.equal(db.getItem('objectscript-tutor-v1'), 'ObjectScript progress');
  assert.equal(db.getItem('iris-development-professional-tutor-v1'), 'IRIS progress');
});

test('empty canonical profile prevents later legacy migration; malformed values recover safely', () => {
  const db = storage({ [legacyProfileKeys[1]]: encoded(person) });
  assert.equal(loadSharedProfile(db).firstName, '');
  db.setItem(legacyProfileKeys[0], encoded(person));
  assert.equal(loadSharedProfile(db).firstName, '');
  db.setItem(profileStorageKey, '{broken');
  db.setItem(legacyProfileKeys[0], encoded(person));
  assert.deepEqual(loadSharedProfile(db), person);
});

test('migration preserves saved shared profile and keeps drafts separate from saved details', () => {
  const db = storage({ [legacyProfileKeys[0]]: encoded(person), [legacyProfileKeys[0] + '-draft']: encoded({ ...person, firstName: 'Unsaved' }) });
  assert.deepEqual(loadSharedProfile(db), person);
  assert.equal(loadProfileDraft(db).firstName, 'Unsaved');
  assert.equal(loadSharedProfile(db).firstName, 'Pietro');
  saveSharedProfile(db, person);
  assert.equal(loadProfileDraft(db), undefined);
  db.setItem(legacyProfileKeys[0], encoded({ firstName: 'Old' }));
  assert.deepEqual(loadSharedProfile(db), person);
});

test('unavailable storage does not crash migration; failed saves leave saved data untouched', () => {
  const db = storage({ [legacyProfileKeys[0]]: encoded(person) });
  db.setItem = () => { throw new Error('denied'); };
  assert.deepEqual(loadSharedProfile(db), person);
  assert.ok(db.getItem(legacyProfileKeys[0]));
  assert.throws(() => saveSharedProfile(db, { firstName: 'New' }), /denied/);
  assert.throws(() => saveSharedProfile(db, { firstName: '  ' }), /first name/);
});

test('both backup formats can initialise an empty profile and cannot overwrite a configured profile', () => {
  const db = storage();
  assert.deepEqual(importSharedProfile(db, person), person);
  assert.deepEqual(importSharedProfile(db, { firstName: 'Legacy backup' }), person);
  assert.deepEqual(importSharedProfile(db, {}), person);
  assert.equal(profileInitials(person), 'PD');
  assert.equal(profileInitials({ firstName: 'Ada', lastName: '' }), 'A');
  assert.equal(profileInitials({ firstName: '', lastName: '' }), '');
});

test('clear local data includes shared profile and draft while keeping unrelated applications', () => {
  const db = storage({ [profileStorageKey]: encoded(person), [profileStorageKey + '-draft']: encoded(person), unrelated: 'keep' });
  clearTutorLocalData(db);
  assert.deepEqual([...db.data], [['unrelated', 'keep']]);
});

test('contextual Back retains complete routes and falls back for direct or cross-certification visits', () => {
  const chapters = [{ topic: 'T1.1', quiz: [{ id: 2 }], sections: [{}], diagrams: [], exerciseDiagrams: [] }];
  for (const hash of ['#page=roadmap', '#page=review', '#page=final', '#topic=T1.1&phase=quiz&mode=review&question=2', '#topic=T1.1&phase=theory&section=0']) {
    const previous = { courseId: 'objectscript', hash };
    assert.equal(profileBackHref(previous, 'objectscript', chapters, {}), hash);
    assert.equal(profileBackHref(previous, 'iris-dev', chapters, {}), '#page=roadmap');
  }
  for (const hash of ['https://example.com', '#page=profile', '#topic=unknown', '#page=past&assessment=1']) {
    assert.equal(profileBackHref({ courseId: 'objectscript', hash }, 'objectscript', chapters, {}), '#page=roadmap');
  }
  assert.equal(profileBackHref(undefined, 'iris-dev', chapters, {}), '#page=roadmap');
});

test('view and edit render profile values safely, with empty state and accessible labelled fields', () => {
  const malicious = { firstName: '<script>alert(1)</script>', lastName: '" onfocus="bad', role: '<img src=x>' };
  for (const editing of [false, true]) {
    const html = renderProfile({ profile: malicious, editing, backHref: '#page=roadmap' });
    assert.doesNotMatch(html, /<script>|<img|value="" onfocus/);
    assert.match(html, /&lt;script&gt;/);
    assert.match(html, /Shared across all certifications/);
    if (editing) {
      assert.match(html, /required aria-describedby="profile-error"/);
      assert.match(html, /role="alert"/);
      assert.match(html, /Save changes/);
    } else assert.doesNotMatch(html, /<form/);
  }
  const empty = renderProfile({ profile: { firstName: '', lastName: '', role: '' }, editing: false, backHref: '#page=roadmap' });
  assert.match(empty, /Set up profile/);
  assert.match(empty, /draft pending maintainer approval/);
});

test('profile information uses internal panels with GitHub documents retained in the dialog', async () => {
  const html = renderProfile({ profile: person, editing: false, backHref: '#page=roadmap' });
  assert.equal((html.match(/data-info-open=/g) ?? []).length, 4);
  for (const name of ['about', 'privacy', 'legal']) assert.ok(html.includes(`data-info-open="${name}"`));
  const shell = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  for (const section of ['info-legal-disclaimer', 'info-materials-licence']) {
    assert.ok(html.includes(`data-info-section="${section}"`));
    assert.ok(shell.includes(`id="${section}" tabindex="-1"`));
  }
  assert.doesNotMatch(html, /target="_blank"/);
  for (const name of ['privacy', 'disclaimer', 'materialsLicence', 'repository']) assert.ok(shell.includes(`data-legal-link="${name}"`));
});

test('real profile event handlers save trimmed values and Cancel discards unsaved drafts', async () => {
  const source = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  const listeners = {};
  const db = storage();
  const error = { textContent: '' };
  const firstName = { validity: { valid: true }, setCustomValidity(value) { this.validity.valid = !value; }, setAttribute() {}, removeAttribute() {} };
  const form = { id: 'profile-form', values: { ...person, firstName: ' Pietro ' }, elements: { firstName },
    checkValidity: () => firstName.validity.valid, reportValidity() {}, querySelector: () => error };
  const context = vm.createContext({ tutorStorage: db, profileStorageKey, saveSharedProfile,
    profile: { ...person }, profileDraft: undefined, profileEditing: true, profileStatus: '',
    FormData: class { constructor(form) { return Object.entries(form.values); } },
    render() {}, lesson: { addEventListener(type, fn) { listeners[type] = fn; }, querySelector: () => ({ focus() {} }) } });
  vm.runInContext(source.slice(source.indexOf("lesson.addEventListener('input', event => {\n  const form = event.target.closest('#profile-form')"), source.indexOf("lesson.addEventListener('change'")), context);
  listeners.submit({ target: form, preventDefault() {} });
  assert.equal(context.profile.firstName, 'Pietro');
  assert.equal(context.profileEditing, false);
  assert.equal(JSON.parse(db.getItem(profileStorageKey)).firstName, 'Pietro');
  context.profileDraft = { ...person, firstName: 'Unsaved' };
  db.setItem(profileStorageKey + '-draft', encoded(context.profileDraft));
  await listeners.click({ target: { closest: () => ({ hasAttribute: name => name === 'data-profile-cancel' }) } });
  assert.equal(context.profileDraft, undefined);
  assert.equal(db.getItem(profileStorageKey + '-draft'), null);
  assert.equal(context.profile.firstName, 'Pietro');
  form.values.firstName = '   ';
  listeners.submit({ target: form, preventDefault() {} });
  assert.equal(context.profile.firstName, 'Pietro');
  assert.match(error.textContent, /Check the profile fields|first name/);
});
