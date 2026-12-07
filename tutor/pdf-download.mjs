let activeWorker;

export function downloadPdf(model, panel = document.querySelector('#pdf-download-status')) {
  const status = panel.querySelector('[role="status"]');
  const cancel = panel.querySelector('[data-pdf-cancel]');
  const dismiss = panel.querySelector('[data-pdf-dismiss]');
  panel.hidden = false;
  if (activeWorker) {
    cancel.focus();
    return;
  }
  cancel.hidden = false;
  dismiss.hidden = true;
  status.textContent = `Preparing ${model.fileName}…`;
  dismiss.onclick = () => { panel.hidden = true; };
  let worker;
  function finish(message) {
    worker?.terminate();
    activeWorker = undefined;
    status.textContent = message;
    const hadFocus = document.activeElement === cancel;
    cancel.hidden = true;
    dismiss.hidden = false;
    if (hadFocus) dismiss.focus();
    cancel.onclick = null;
  }
  try {
    worker = new Worker(new URL('./pdf-worker.js?v=pdf-1', import.meta.url));
    activeWorker = worker;
    cancel.onclick = () => finish('PDF download cancelled.');
    worker.onerror = () => finish('The PDF could not be created. Please try again.');
    worker.onmessage = ({ data }) => {
      if (data.status) status.textContent = data.status;
      if (data.error) finish(`The PDF could not be created. ${data.error} Please try again.`);
      if (data.blob) {
        const url = URL.createObjectURL(data.blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = model.fileName;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
        finish(`Download started: ${model.fileName}.`);
      }
    };
    worker.postMessage({ model, base: document.baseURI });
  } catch {
    finish('The PDF could not be created. Please try again.');
  }
}
