import { createRequire } from 'node:module';
import { isAbsolute, relative, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const [siteDirectory, pagesUrl] = process.argv.slice(2);
const site = resolve(siteDirectory);
const base = new URL(pagesUrl.replace(/\/?$/, '/'));
const tutor = new URL('tutor/', base);
const browser = await chromium.launch({ executablePath: process.env.COURSE_PDF_CHROMIUM });

try {
  const context = await browser.newContext();
  // Serve the packaged sources at their public URL so PDF links point to the deployed site.
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return route.abort();
    if (url.href === tutor.href) return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' });

    const file = resolve(site, decodeURIComponent(url.pathname.slice(base.pathname.length)));
    const pathInSite = relative(site, file);
    if (pathInSite === '..' || pathInSite.startsWith('../') || isAbsolute(pathInSite)) return route.abort();
    try {
      await route.fulfill({ path: file });
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await route.fulfill({ status: 404 });
    }
  });

  const page = await context.newPage();
  await page.goto(tutor.href);
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 180_000 }),
    page.evaluate(async () => {
      const { loadCourse, packPath } = await import('./content.mjs');
      const { coursePdf } = await import('./pdf-content.mjs');
      const chapters = await loadCourse(async path => {
        const response = await fetch(packPath(path));
        if (!response.ok) throw new Error(`Could not load ${path} (${response.status}).`);
        return response.text();
      });
      const model = coursePdf(chapters);
      const worker = new Worker('./pdf-worker.js');
      try {
        const blob = await new Promise((resolve, reject) => {
          worker.onerror = event => reject(new Error(event.message));
          worker.onmessage = ({ data }) => {
            if (data.error) reject(new Error(data.error));
            if (data.blob) resolve(data.blob);
          };
          worker.postMessage({ model, base: document.baseURI });
        });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = model.fileName;
        link.click();
      } finally {
        worker.terminate();
      }
    }),
  ]);
  const file = resolve(site, 'tutor', download.suggestedFilename());
  await download.saveAs(file);
  console.log(`Generated ${file}`);
} finally {
  await browser.close();
}
