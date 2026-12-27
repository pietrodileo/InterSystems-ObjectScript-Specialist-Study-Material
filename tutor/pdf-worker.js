/* global pdfMake */
self.onunhandledrejection = event => {
  event.preventDefault();
  self.postMessage({ error: String(event.reason) });
};

function report(status, completed, total) {
  self.postMessage({ status, completed, total });
}

async function prepareZip(files, base) {
  const { createZip } = await import('./gallery-download.mjs?v=2');
  const entries = [];
  for (const { name, path } of files) {
    report(`Loading image ${entries.length + 1} of ${files.length}`, entries.length, files.length);
    const response = await fetch(new URL(path, base));
    if (!response.ok) throw new Error(`Could not load ${name}.`);
    entries.push({ name, data: new Uint8Array(await response.arrayBuffer()) });
  }
  report('Building the ZIP archive…');
  return createZip(entries);
}

self.onmessage = async ({ data: { model, base, imageSettings } }) => {
  try {
    if (model.files) {
      self.postMessage({ blob: await prepareZip(model.files, base) });
      return;
    }
    const { makePdfDocument, pdfBlob } = await import('./pdf-document.mjs?v=iris-practical-study-20261227');
    const definition = await makePdfDocument(model, base, report, imageSettings);
    self.postMessage({ status: 'Laying out the PDF…' });
    importScripts('./vendor/pdfmake.min.js', './vendor/pdfmake-fonts.js');
    const font = await fetch('./vendor/DejaVuSansMono.ttf');
    if (!font.ok) throw new Error('Could not load the code font.');
    const fontFiles = { ...self.vfs, 'DejaVuSansMono.ttf': new Uint8Array(await font.arrayBuffer()) };
    const mono = 'DejaVuSansMono.ttf';
    const fonts = {
      ...pdfMake.fonts,
      Roboto: { normal: 'Roboto-Regular.ttf', bold: 'Roboto-Medium.ttf', italics: 'Roboto-Italic.ttf', bolditalics: 'Roboto-MediumItalic.ttf' },
      Mono: { normal: mono, bold: mono, italics: mono, bolditalics: mono },
    };
    const pdf = pdfMake.createPdf(definition, undefined, fonts, fontFiles);
    self.postMessage({ blob: await pdfBlob(pdf, model.outline) });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) });
  }
};
