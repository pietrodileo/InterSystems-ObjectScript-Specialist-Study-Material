export const profileStorageKey = 'intersystems-tutor-profile-v1';
export const legacyProfileKeys = ['objectscript-tutor-profile-v1', 'iris-development-professional-profile-v1'];
export const emptyProfile = () => ({ firstName: '', lastName: '', role: '' });
const fields = { firstName: 60, lastName: 60, role: 80 };

export function normaliseProfile(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.firstName !== 'string') return null;
  if (Object.entries(fields).some(([key, max]) => value[key] !== undefined &&
      (typeof value[key] !== 'string' || value[key].length > max))) return null;
  return Object.fromEntries(Object.keys(fields).map(key => [key, (value[key] ?? '').trim()]));
}

function read(storage, key) {
  try { return normaliseProfile(JSON.parse(storage.getItem(key))); } catch { return null; }
}

export function loadSharedProfile(storage) {
  const saved = read(storage, profileStorageKey);
  const profile = saved ?? read(storage, legacyProfileKeys[0]) ?? emptyProfile();
  try {
    if (!saved) {
      storage.setItem(profileStorageKey, JSON.stringify(profile));
      const draft = read(storage, legacyProfileKeys[0] + '-draft');
      if (draft && !read(storage, profileStorageKey + '-draft')) storage.setItem(profileStorageKey + '-draft', JSON.stringify(draft));
    }
    // Remove legacy copies only after the canonical value has been persisted.
    for (const key of legacyProfileKeys) {
      storage.removeItem(key);
      storage.removeItem(key + '-draft');
    }
  } catch { /* Storage restrictions must not prevent studying or destroy migration sources. */ }
  return profile;
}

export function loadProfileDraft(storage) { return read(storage, profileStorageKey + '-draft') ?? undefined; }

export function saveSharedProfile(storage, value) {
  const profile = normaliseProfile(value);
  if (!profile?.firstName) throw new Error('Enter your first name.');
  storage.setItem(profileStorageKey, JSON.stringify(profile));
  try { storage.removeItem(profileStorageKey + '-draft'); } catch {}
  return profile;
}

export function importSharedProfile(storage, value) {
  const current = loadSharedProfile(storage);
  const imported = normaliseProfile(value);
  if (current.firstName || !imported?.firstName) return current;
  return saveSharedProfile(storage, imported);
}

export function profileInitials(profile) {
  return [profile.firstName, profile.lastName].filter(Boolean).map(name => Array.from(name.trim())[0] ?? '').join('').toLocaleUpperCase();
}
