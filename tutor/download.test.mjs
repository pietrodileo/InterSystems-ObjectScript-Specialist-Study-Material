import test from 'node:test';
import assert from 'node:assert/strict';
import { startDownload, syncDownloadButtons } from './pdf-download.mjs';

test('PDF and ZIP share a cancellable job across navigation and ignore stale messages', t => {
  const workers = [];
  const controls = {
    '[role="status"]': {}, progress: { removeAttribute() { delete this.value; } },
    '[data-download-cancel]': { focus() {} }, '[data-download-dismiss]': {},
  };
  const button = (empty = false) => ({ hasAttribute: key => key === 'data-empty' && empty });
  let buttons = [button(), button()];
  const panel = { querySelector: key => controls[key] };
  const original = { Worker: globalThis.Worker, document: globalThis.document };
  t.after(() => {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
  globalThis.document = { querySelector: () => panel, querySelectorAll: () => buttons };
  globalThis.Worker = class {
    constructor() { workers.push(this); }
    postMessage() {}
    terminate() { this.stopped = true; }
  };
  const zip = { files: [], fileName: 'images.zip' };
  const pdf = { fileName: 'chapter.pdf' };
  startDownload(zip);
  startDownload(pdf);
  assert.equal(workers.length, 1);
  assert.ok(buttons.every(b => b.disabled));
  workers[0].onmessage({ data: { status: 'Loading', completed: 2, total: 5 } });
  assert.equal(controls.progress.value, 2);
  assert.equal(controls.progress.max, 5);
  buttons = [button(), button(true)];
  syncDownloadButtons();
  assert.ok(buttons.every(b => b.disabled));
  controls['[data-download-cancel]'].onclick();
  assert.ok(workers[0].stopped);
  assert.deepEqual(buttons.map(b => b.disabled), [false, true]);
  startDownload(pdf);
  startDownload(zip);
  assert.equal(workers.length, 2);
  workers[0].onmessage({ data: { error: 'stale' } });
  assert.ok(buttons.every(b => b.disabled));
  workers[1].onerror();
  assert.deepEqual(buttons.map(b => b.disabled), [false, true]);
  assert.match(controls['[role="status"]'].textContent, /PDF could not/);
});
