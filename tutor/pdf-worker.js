/* global pdfMake */
self.onunhandledrejection = event => {
  event.preventDefault();
  self.postMessage({ error: String(event.reason) });
};

self.onmessage = async ({ data: { model, base, imageSettings } }) => {
  try {
    const { makePdfDocument } = await import('./pdf-document.mjs?v=pdf-1');
    const definition = await makePdfDocument(model, base, status => self.postMessage({ status }), imageSettings);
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
    pdfMake.createPdf(definition, undefined, fonts, fontFiles).getBlob(blob => self.postMessage({ blob }));
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) });
  }
};
