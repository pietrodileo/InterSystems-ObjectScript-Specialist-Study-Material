import assert from 'node:assert/strict';
import test from 'node:test';
import { clearTutorLocalData, isTutorStorageKey, signalTutorDataCleared, tutorStorageKeys } from './tutor-storage.mjs';

function makeStorage(entries = []) {
  const data = new Map(entries);
  return {
    data,
    get length() { return data.size; },
    key(index) { return [...data.keys()][index] ?? null; },
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) { data.set(key, String(value)); },
    removeItem(key) { data.delete(key); },
  };
}

test('clearTutorLocalData removes owned keys for both courses and leaves unrelated same-origin data', () => {
  const storage = makeStorage([
    ['objectscript-tutor-v1', '{"results":{"T1":{}}}'],
    ['iris-development-professional-profile-v1', '{"firstName":"Ada"}'],
    ['objectscript-case-draft/T1.1/note', 'my note'],
    ['iris-dev-case-draft/T2.1/note', 'other note'],
    ['other-project-key', 'keep'],
    ['unrelated-app/preferences', 'keep'],
  ]);

  clearTutorLocalData(storage);

  assert.deepEqual([...storage.data], [
    ['other-project-key', 'keep'],
    ['unrelated-app/preferences', 'keep'],
  ]);
  assert.ok(tutorStorageKeys.includes('objectscript-tutor-v1'));
  assert.equal(isTutorStorageKey('iris-dev-case-draft/T2.1/note'), true);
  assert.equal(isTutorStorageKey('other-project-key'), false);
});

test('clearTutorLocalData is safe when no tutor data has been saved', () => {
  const storage = makeStorage([['other-project-key', 'keep']]);
  assert.doesNotThrow(() => clearTutorLocalData(storage));
  assert.equal(storage.getItem('other-project-key'), 'keep');
});

test('clearTutorLocalData reports incomplete deletion rather than claiming success', () => {
  const storage = makeStorage([['objectscript-tutor-v1', 'progress']]);
  storage.removeItem = key => {
    if (key === 'objectscript-tutor-v1') throw new Error('denied');
    storage.data.delete(key);
  };
  assert.throws(() => clearTutorLocalData(storage), /could not remove 1 local storage item/);
  assert.equal(storage.getItem('objectscript-tutor-v1'), 'progress');
});

test('clear notification uses a temporary storage event and leaves no signal key behind', () => {
  const storage = makeStorage();
  const events = [];
  storage.setItem = (key, value) => {
    events.push({ key, value, type: 'set' });
    storage.data.set(key, String(value));
  };
  storage.removeItem = key => {
    events.push({ key, type: 'remove' });
    storage.data.delete(key);
  };
  assert.equal(signalTutorDataCleared(storage, null), true);
  assert.equal(storage.length, 0);
  assert.deepEqual(events.map(event => event.type), ['set', 'remove']);
  assert.equal(events[0].key, events[1].key);
});
