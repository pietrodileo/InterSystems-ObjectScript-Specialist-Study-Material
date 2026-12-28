// Local application/PDF validation using the repository's existing renderers.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile, stat, mkdir } from 'node:fs/promises';
import { resolve, dirname, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const chapter = resolve(root, 'IRIS Development Professional Study Pack/T1 - Architecture/T1.1 - Determines Database Storage Strategy');
const output = resolve(chapter, 'visual-card-review');
await mkdir(output, { recursive: true });
const types = { '.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/plain', '.ttf': 'font/ttf' };
const server = createServer(async (req, res) => {
  try {
    let file = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end('Not found'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/tutor/`;
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.COURSE_PDF_CHROMIUM, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const errors = [], badResponses = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) badResponses.push({ url: r.url(), status: r.status() }); });
  await page.goto(`${base}?course=iris-dev#topic=T1.1&phase=theory`);
  await page.waitForSelector('.sections > .reading', { timeout: 30000 });
  assert.equal(await page.locator('.sections > .reading').count(), 10);
  await writeFile(resolve(output, 'rendered-text.txt'), await page.locator('body').innerText());
  const rows = [];
  for (const width of [320, 390, 768, 1440, 1920]) {
    for (const theme of ['light', 'dark']) {
      await page.setViewportSize({ width, height: 1000 });
      await page.evaluate(theme => {
        document.documentElement.dataset.theme = theme;
        document.querySelectorAll('.sections details').forEach(d => { d.open = true; });
      }, theme);
      await page.evaluate(async () => {
        await Promise.all([...document.querySelectorAll('.sections img')].map(im => {
          im.loading = 'eager';
          return im.decode();
        }));
      });
      const observed = await page.evaluate(() => ({
        viewport: innerWidth, documentWidth: document.documentElement.scrollWidth,
        sections: document.querySelectorAll('.sections > .reading').length,
        explanations: [...document.querySelectorAll('.sections .reading.inset > summary')].filter(s => s.textContent.includes('Full explanation')).length,
        brokenImages: [...document.querySelectorAll('.sections img')].filter(i => !i.complete || !i.naturalWidth).map(i => i.src),
        inlineImages: document.querySelectorAll('.sections img').length,
        boldTerms: document.querySelectorAll('.sections strong').length,
        tables: document.querySelectorAll('.sections table').length,
        codeBlocks: document.querySelectorAll('.sections pre code').length,
        clippedHeadings: [...document.querySelectorAll('.sections h2,.sections h4')].filter(e => e.scrollWidth > e.clientWidth + 2).map(e => e.textContent),
      }));
      assert.ok(observed.documentWidth <= width + 1, JSON.stringify({ width, theme, observed }));
      assert.equal(observed.explanations, 10);
      assert.equal(observed.inlineImages, 18);
      const cardStyles = await page.locator('.sections img[src*="worked-card-"]').evaluateAll(images => images.map(img => {
        const r = img.getBoundingClientRect(), style = getComputedStyle(img);
        return { ratio: r.width / r.height, naturalRatio: img.naturalWidth / img.naturalHeight, filter: style.filter };
      }));
      assert.equal(cardStyles.length, 5);
      for (const style of cardStyles) {
        assert.ok(Math.abs(style.ratio - 1.5) < 0.02);
        assert.equal(style.naturalRatio, 1.5);
        assert.equal(style.filter, 'none');
      }
      observed.cardStyles = cardStyles;
      assert.deepEqual(observed.brokenImages, []);
      assert.deepEqual(observed.clippedHeadings, []);
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: resolve(output, `${width}-${theme}.png`) });
      rows.push({ width, theme, ...observed });
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  const shared = page.locator('.sections figure').filter({ has: page.locator('img[src*="worked-card-namespaces-mappings"]') });
  if (await shared.count()) await shared.screenshot({ path: resolve(output, 'illustrated-card-desktop.png') });
  await page.setViewportSize({ width: 390, height: 1000 });
  if (await shared.count()) await shared.screenshot({ path: resolve(output, 'illustrated-card-mobile.png') });
  const imageLink = page.locator('.sections [data-image-viewer]').filter({ has: page.locator('img[src*="worked-card-namespaces-mappings"]') });
  await imageLink.click();
  await page.locator('#image-viewer').waitFor({ state: 'visible' });
  await page.screenshot({ path: resolve(output, 'image-viewer-mobile.png') });
  const fittedWidth = await page.locator('#image-viewport img').evaluate(img => img.getBoundingClientRect().width);
  await page.locator('#image-zoom-in').click();
  await page.locator('#image-zoom-in').click();
  const enlargedWidth = await page.locator('#image-viewport img').evaluate(img => img.getBoundingClientRect().width);
  assert.ok(enlargedWidth > fittedWidth * 1.4);
  await page.screenshot({ path: resolve(output, 'image-viewer-mobile-zoom.png') });
  await page.locator('#image-zoom-out').click();
  await page.locator('#image-zoom-out').click();
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1440, height: 1000 });
  const integration = await page.evaluate(async () => {
    const { loadCourse, packPath, galleryItems } = await import('./content.mjs');
    const chapters = await loadCourse(p => fetch(packPath(p, 'iris-dev')).then(r => r.text()));
    const chapter = chapters[0];
    const items = galleryItems(chapters).filter(i => i.topic === 'T1.1' && i.phase === 'theory');
    return { diagrams: chapter.diagrams.length, galleryTheory: items.length, files: items.map(i => i.file), inlineLocations: items.filter(i => i.locations.length > 1).length };
  });
  assert.equal(new Set(integration.files).size, integration.files.length);
  assert.equal(integration.galleryTheory, 23);
  assert.equal(integration.inlineLocations, 18);
  await page.locator('.chapter-diagrams > summary').click();
  assert.equal(await page.locator('.chapter-diagrams img').count(), 23);
  await page.screenshot({ path: resolve(output, 'chapter-diagrams-desktop.png') });
  const modelStats = await page.evaluate(async () => {
    const { loadCourse, packPath } = await import('./content.mjs');
    const { chapterPdf } = await import('./pdf-content.mjs');
    const iris = await import('./iris-course-content.mjs');
    const chapters = await loadCourse(p => fetch(packPath(p, 'iris-dev')).then(r => r.text()));
    const model = chapterPdf(chapters[0], 'study', iris);
    const worker = new Worker('./pdf-worker.js');
    try {
      const blob = await new Promise((resolve, reject) => {
        worker.onerror = e => reject(new Error(e.message));
        worker.onmessage = ({ data }) => { if (data.error) reject(new Error(data.error)); if (data.blob) resolve(data.blob); };
        worker.postMessage({ model, base: document.baseURI });
      });
      const { makePdfDocument } = await import('./pdf-document.mjs');
      const definition = await makePdfDocument(model, document.baseURI);
      const imageNodes = [];
      const visit = value => {
        if (!value || typeof value !== 'object') return;
        if (value.image) imageNodes.push(value.image);
        if (Array.isArray(value)) value.forEach(visit);
        else Object.values(value).forEach(visit);
      };
      visit(definition.content);
      window.previewPdfBase64 = await new Promise(resolve => {
        const reader = new FileReader(); reader.onload = () => resolve(reader.result.split(',')[1]); reader.readAsDataURL(blob);
      });
      return { fileName: model.fileName, bytes: blob.size, title: model.title, sections: model.sections.length,
        imageCount: Object.keys(definition.images).length, placedImages: imageNodes, uniquePlacedImages: new Set(imageNodes).size };
    } finally { worker.terminate(); }
  });
  await writeFile(resolve(output, 'iris-dev-t1.1-study.pdf'), Buffer.from(await page.evaluate(() => window.previewPdfBase64), 'base64'));
  assert.ok(modelStats.bytes > 10000);
  assert.equal(modelStats.imageCount, 23);
  assert.equal(modelStats.placedImages.length, 23);
  assert.equal(modelStats.uniquePlacedImages, 23);
  const fullExport = await page.evaluate(async () => {
    const { loadCourse, packPath } = await import('./content.mjs');
    const { chapterPdf } = await import('./pdf-content.mjs');
    const iris = await import('./iris-course-content.mjs');
    const chapters = await loadCourse(p => fetch(packPath(p, 'iris-dev')).then(r => r.text()));
    const model = chapterPdf(chapters[0], 'full', iris);
    const worker = new Worker('./pdf-worker.js');
    try {
      const blob = await new Promise((resolve, reject) => {
        worker.onerror = e => reject(new Error(e.message));
        worker.onmessage = ({ data }) => { if (data.error) reject(new Error(data.error)); if (data.blob) resolve(data.blob); };
        worker.postMessage({ model, base: document.baseURI });
      });
      const { makePdfDocument } = await import('./pdf-document.mjs');
      const definition = await makePdfDocument(model, document.baseURI);
      window.fullPdfBase64 = await new Promise(resolve => {
        const reader = new FileReader(); reader.onload = () => resolve(reader.result.split(',')[1]); reader.readAsDataURL(blob);
      });
      return { fileName: model.fileName, bytes: blob.size, images: Object.keys(definition.images).length };
    } finally { worker.terminate(); }
  });
  assert.equal(fullExport.images, 24);
  await writeFile(resolve(output, 'iris-dev-t1.1-full.pdf'), Buffer.from(await page.evaluate(() => window.fullPdfBase64), 'base64'));
  await page.goto(`${base}?course=iris-dev#page=gallery&chapter=T1.1&step=theory`);
  await page.waitForSelector('#gallery-grid img');
  assert.equal(await page.locator('#gallery-grid img').count(), 23);
  await page.screenshot({ path: resolve(output, 'gallery-desktop.png') });
  await page.goto(`${base}?course=objectscript#topic=T1.2&phase=theory`);
  await page.waitForSelector('.sections > .reading');
  await page.screenshot({ path: resolve(output, 'objectscript-reference-desktop.png') });
  const reference = { sections: await page.locator('.sections > .reading').count(), title: await page.title() };
  assert.deepEqual(errors, []);
  assert.deepEqual(badResponses, []);
  const result = { viewports: rows, integration, pdf: modelStats, fullPdf: fullExport, reference, errors, badResponses };
  await writeFile(resolve(output, 'browser-validation.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser?.close();
  await new Promise(r => server.close(r));
}
