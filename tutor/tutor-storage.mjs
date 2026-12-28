import { profileStorageKey, legacyProfileKeys } from './profile-store.mjs';
import { courseConfigs } from './course-config.mjs';

export const clearSignalKey = 'intersystems-certification-tutor-data-cleared';

export const tutorStorageKeys = Object.freeze([
  'intersystems-tutor-course',
  'objectscript-tutor-theme',
  ...Object.values(courseConfigs).map(({ storageKey }) => storageKey),
  ...[profileStorageKey, ...legacyProfileKeys].flatMap(key => [key, key + '-draft']),
  clearSignalKey,
]);

const exactKeys = new Set(tutorStorageKeys);
const tutorPrefixes = Object.values(courseConfigs).map(({ caseDraftStorageKey }) => `${caseDraftStorageKey}/`);

export function isTutorStorageKey(key) {
  return exactKeys.has(key) || tutorPrefixes.some(prefix => key.startsWith(prefix));
}

export const tutorStorage = Object.freeze({
  getItem(key) { return globalThis.localStorage.getItem(key); },
  setItem(key, value) { return globalThis.localStorage.setItem(key, value); },
  removeItem(key) { return globalThis.localStorage.removeItem(key); },
});

export function clearTutorLocalData(storage = globalThis.localStorage) {
  const keys = new Set(tutorStorageKeys);
  try {
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key !== null && isTutorStorageKey(key)) keys.add(key);
    }
  } catch (error) {
    throw new Error('The tutor could not inspect local browser storage.', { cause: error });
  }

  const failures = [];
  for (const key of keys) {
    try { storage.removeItem(key); }
    catch (error) { failures.push(error); }
  }
  if (failures.length) {
    throw new Error(`The tutor could not remove ${failures.length} local storage item${failures.length === 1 ? '' : 's'}.`, { cause: failures[0] });
  }
  return keys.size;
}

export function signalTutorDataCleared(storage = globalThis.localStorage, Channel = globalThis.BroadcastChannel) {
  let notified = false;
  try {
    if (Channel) {
      const channel = new Channel('intersystems-certification-tutor');
      channel.postMessage({ type: 'local-data-cleared' });
      channel.close();
      notified = true;
    }
  } catch {}

  // The short-lived storage event covers browsers without BroadcastChannel.
  try {
    storage.setItem(clearSignalKey, String(Date.now()));
    storage.removeItem(clearSignalKey);
    notified = true;
  } catch {}
  return notified;
}
