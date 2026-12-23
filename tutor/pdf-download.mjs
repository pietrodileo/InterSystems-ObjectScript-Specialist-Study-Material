// One worker per export. Terminating it cancels fetches and CPU-bound packaging.
let active;

export function syncDownloadButtons() {
  for (const button of document.querySelectorAll('[data-pdf], #gallery-download')) {
    button.disabled = Boolean(active) || button.hasAttribute('data-empty');
  }
}

function saveFile(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  try {
    link.href = url;
    link.download = fileName;
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}

export function startDownload(model) {
  const panel = document.querySelector('#download-status');
  const cancel = panel.querySelector('[data-download-cancel]');
  if (active) {
    cancel.focus();
    return;
  }
  const status = panel.querySelector('[role="status"]');
  const meter = panel.querySelector('progress');
  const dismiss = panel.querySelector('[data-download-dismiss]');
  const format = model.files ? 'ZIP' : 'PDF';
  const job = {};
  active = job;
  syncDownloadButtons();
  panel.hidden = cancel.hidden = meter.hidden = false;
  dismiss.hidden = true;
  meter.removeAttribute('value');
  status.textContent = `Preparing ${model.fileName}…`;
  dismiss.onclick = () => { panel.hidden = true; };

  function finish(message) {
    if (active !== job) return;
    job.worker?.terminate();
    active = undefined;
    syncDownloadButtons();
    status.textContent = message;
    const hadFocus = document.activeElement === cancel;
    cancel.hidden = meter.hidden = true;
    dismiss.hidden = false;
    if (hadFocus) dismiss.focus();
    cancel.onclick = null;
  }

  const fail = () => finish(`The ${format} could not be created. Please try again.`);
  cancel.onclick = () => finish(`${format} download cancelled.`);
  try {
    const worker = new Worker(new URL('./pdf-worker.js?v=iris-reviewed-quizzes-1', import.meta.url));
    job.worker = worker;
    worker.onerror = worker.onmessageerror = fail;
    worker.onmessage = ({ data }) => {
      if (active !== job) return;
      if (data.error) return finish(`The ${format} could not be created. ${data.error} Please try again.`);
      if (data.status) {
        status.textContent = `${model.fileName} · ${data.status}`;
        if (data.total) {
          meter.max = data.total;
          meter.value = data.completed;
        } else {
          meter.removeAttribute('value');
        }
      }
      if (data.blob) {
        try {
          saveFile(data.blob, model.fileName);
          finish(`Download started: ${model.fileName}.`);
        } catch {
          fail();
        }
      }
    };
    worker.postMessage({ model, base: document.baseURI });
  } catch {
    fail();
  }
}
