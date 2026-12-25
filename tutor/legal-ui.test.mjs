import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');

test('About modal exposes three accessible tabs and a single Privacy & legal settings entry', async () => {
  const html = await read('tutor/index.html');
  assert.match(html, /id="info-dialog"[^>]*aria-labelledby="info-title"/);
  assert.equal((html.match(/role="tab"/g) ?? []).length, 3);
  assert.equal((html.match(/role="tabpanel"/g) ?? []).length, 3);
  assert.equal(html.match(/data-info-open="privacy"/g)?.length, 1);
  assert.equal(html.match(/<h3>Backup &amp; restore/g)?.length, 1);
  assert.doesNotMatch(html, /data-backup-link/);
  assert.match(html, /id="information-title">Information[\s\S]*id="info-button"[\s\S]*data-info-open="privacy"/);
  assert.match(html, /<span>Privacy &amp; legal<\/span>/);
  assert.match(html, /No tracking/);
});

test('Clear local data has a confirmation step, export path and explicit destructive action', async () => {
  const html = await read('tutor/index.html');
  assert.match(html, /id="clear-data-dialog"/);
  assert.match(html, /This action cannot be undone/);
  assert.match(html, /data-clear-cancel/);
  assert.match(html, /data-clear-export>Export backup/);
  assert.match(html, /id="confirm-clear-data">Clear all local data/);
  assert.match(html, /Previously downloaded backup files will not be deleted/);
});

test('repository legal documents separate the source licence from the proposed content licence', async () => {
  const [license, contentLicense, privacy, disclaimer, readme] = await Promise.all([
    read('LICENSE'), read('LICENSE-CONTENT.md'), read('PRIVACY.md'), read('DISCLAIMER.md'), read('README.md'),
  ]);
  assert.match(license, /Permission to use, copy, modify, and\/or distribute this software/);
  assert.match(contentLicense, /Draft for maintainer approval/);
  assert.match(contentLicense, /may not be used for purposes primarily intended for commercial advantage/);
  assert.match(privacy, /GitHub Pages/);
  assert.match(privacy, /does not use `sessionStorage`/);
  assert.match(disclaimer, /not official examination questions/);
  assert.match(readme, /pending maintainer approval/);
});
