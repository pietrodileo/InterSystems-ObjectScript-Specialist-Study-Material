import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { readRoute, routeHref } from './navigation.mjs';
import { galleryItems, loadCourse, packPath, topics } from './content.mjs';

const chapters = await loadCourse(path => readFile(new URL(packPath(path), import.meta.url), 'utf8'));

test('destinations round-trip for pages, areas, chapters, concepts, and diagrams', () => {
  for (const page of ['roadmap', 'index', 'gallery', 'review', 'final', 'profile']) {
    assert.deepEqual(readRoute(routeHref({ page }), chapters, topics), { page });
  }
  assert.deepEqual(readRoute('#area=T3', chapters, topics), { area: 'T3' });
  for (const chapter of chapters) {
    for (const phase of ['theory', 'quiz', 'cases', 'glossary']) {
      const route = { topic: chapter.topic, phase, mode: 'learn' };
      assert.deepEqual(readRoute(routeHref(route), chapters, topics), route);
    }
  }
  for (const extra of [{ section: 0 }, { image: chapters[0].diagrams[0].file }, { mode: 'review' }]) {
    const route = { topic: chapters[0].topic, phase: 'theory', mode: 'learn', ...extra };
    assert.deepEqual(readRoute(routeHref(route), chapters, topics), route);
  }
  assert.deepEqual(readRoute(routeHref({ page: 'past', assessment: 0 }), chapters, topics), { page: 'past', assessment: 0 });
});

test('recap links open the glossary tab, including older Study links', () => {
  const recaps = galleryItems(chapters).filter(image => image.glossary);
  assert.equal(recaps.length, 80);
  for (const image of recaps) {
    for (const phase of [image.phase, 'theory']) {
      const route = readRoute(routeHref({ topic: image.topic, phase, image: image.file }), chapters, topics);
      assert.equal(route.phase, 'glossary');
      assert.equal(route.image, image.file);
    }
  }
});

test('search and gallery filters round-trip safely, including encoded search text', () => {
  for (const route of [
    { page: 'index', q: 'LOCK & <transactions> #1' },
    { page: 'gallery', q: 'glossary & syntax', chapter: 'T2.1', step: 'glossary' },
    { page: 'gallery', chapter: 'T1.2' },
  ]) assert.deepEqual(readRoute(routeHref(route), chapters, topics), route);
  for (const hash of ['#page=gallery&chapter=unknown', '#page=gallery&step=unknown']) {
    assert.equal(readRoute(hash, chapters, topics), null);
  }
});

test('invalid direct links cannot select unknown material or unsafe indexes', () => {
  for (const hash of ['', '#lesson', '#page=unknown', '#area=__proto__', '#topic=unknown',
    '#topic=T1.1&phase=unknown', '#topic=T1.1&mode=unknown', '#topic=T1.1&section=-1',
    '#topic=T1.1&section=999', '#topic=T1.1&section=', '#topic=T1.1&section=1&phase=quiz',
    '#topic=T1.1&image=../../other.png', '#page=past&assessment=-1', '#page=past']) {
    assert.equal(readRoute(hash, chapters, topics), null, hash);
  }
});

test('all diagrams expose source-backed text alternatives and subject names', async () => {
  const source = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  const context = vm.createContext({ markdownText: value => value, packPath, courseId: 'objectscript', escape: value => String(value)
    .replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;') });
  vm.runInContext(source.slice(source.indexOf('function diagramInline('), source.indexOf('function renderGallery(')), context);
  for (const chapter of chapters) {
    for (const diagram of [...chapter.diagrams, ...chapter.exerciseDiagrams]) {
      assert.ok(diagram.description.length, diagram.file);
      assert.ok(diagram.description.every(text => text.trim()), diagram.file);
      context.diagrams = [diagram];
      const html = vm.runInContext("renderDiagrams(diagrams, 'Exercise diagram')", context);
      assert.ok(html.includes(`aria-label="Open ${context.escape(diagram.caption ?? diagram.alt)}"`));
      assert.ok(!html.includes('Read diagram explanation'));
      assert.ok(html.includes('<template data-diagram-details>'));
      const visibleCaption = html.match(/<figcaption>(.*?)<\/figcaption>/s)[1];
      assert.ok(!visibleCaption.includes('<ul>'));
      assert.equal(visibleCaption, vm.runInContext('diagramInline(diagrams[0].shortCaption ?? diagrams[0].caption ?? diagrams[0].alt)', context), diagram.file);
      assert.ok(html.includes('data-diagram-caption'));
      assert.ok(html.includes('<ul data-diagram-explanation>'));
    }
  }
});

 test('multi-topic diagram captions use bullets, code, and escaped source text', async () => {
  const source = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  const context = vm.createContext({});
  vm.runInContext(source.slice(source.indexOf('const escape ='), source.indexOf('const leadParagraphs =')) +
    source.slice(source.indexOf('function diagramInline('), source.indexOf('function renderDiagramDescription(')), context);
  const html = vm.runInContext('renderDiagramCaption(' + JSON.stringify(chapters.find(chapter => chapter.topic === 'T1.3').diagrams[1].alt) + ')', context);
  assert.equal((html.match(/<li>/g) ?? []).length, 4);
  assert.ok(html.includes('<code translate="no">##super</code>'));
  assert.ok(html.includes('<code translate="no">ByRef</code>'));
  assert.ok(html.includes('<code translate="no">.variable</code>'));
  assert.ok(vm.runInContext('renderDiagramCaption("<img src=x onerror=alert(1)>")', context).includes('&lt;img'));
  assert.equal(vm.runInContext('diagramInline("Use `##super` and **parent behavior**")', context),
    'Use <code translate="no">##super</code> and <strong>parent behavior</strong>');
});

test('grouped diagrams explain only the sections in their caption', () => {
  const diagrams = chapters.find(chapter => chapter.topic === 'T1.3').diagrams;
  assert.equal(diagrams[0].description.length, 4);
  assert.equal(diagrams[1].description.length, 4);
  assert.ok(diagrams[0].description[0].startsWith('1.'));
  assert.ok(diagrams[1].description[0].startsWith('5.'));
  assert.ok(diagrams[1].description.at(-1).startsWith('8.'));
});

test('chapter glossaries render sublists and individual system calls', async () => {
  const source = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  const context = vm.createContext({ renderDiagrams: () => '' });
  vm.runInContext(source.slice(source.indexOf('const escape ='), source.indexOf('const leadParagraphs =')) +
    source.slice(source.indexOf('function renderStudyNotes('), source.indexOf('function renderCodeExamples(')), context);

  for (const chapter of chapters) {
    context.chapter = chapter;
    const html = vm.runInContext('renderStudyNotes(chapter.glossary, chapter.diagrams)', context);
    const [, terms, calls] = html.match(/<h3>Key terms<\/h3>(.*?)<h3>System methods and functions<\/h3>(.*?)<p>/s);
    const groups = chapter.glossary.split('### System methods and functions')[0].match(/^- \*\*/gm).length;
    assert.equal((terms.match(/<\/strong><ul><li>/g) ?? []).length, groups, chapter.topic);
    for (const [, call] of calls.matchAll(/<li>(.*?)<\/li>/g)) {
      assert.match(call, /^<code translate="no">[^\n]*\([^\n]*\)[^\n]*<\/code> — .+\.$/, chapter.topic);
    }
    assert.ok(calls.includes('<li><code'), chapter.topic);
    if (chapter.topic === 'T1.1') {
      assert.match(terms, /Create, validate and save<\/strong><ul><li><code translate="no">%New<\/code>/);
      assert.ok(!/BadgeLabel|GetAge|AccountIdxOpen/.test(calls));
    }
  }
});

test('the glossary tab renders every recap and the reference text for each chapter', async () => {
  const source = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  const context = vm.createContext({ renderDiagrams: diagrams => diagrams.map(diagram => `<img src="${diagram.file}">`).join('') });
  vm.runInContext(source.slice(source.indexOf('const escape ='), source.indexOf('const leadParagraphs =')) +
    source.slice(source.indexOf('function renderStudyNotes('), source.indexOf('function renderCodeExamples(')) +
    source.slice(source.indexOf('function renderGlossary('), source.indexOf('function answerOptions(')), context);
  for (const chapter of chapters) {
    context.chapter = chapter;
    const classes = new Set();
    context.panel = { classList: { add: name => classes.add(name) } };
    vm.runInContext('renderGlossary(panel)', context);
    assert.ok(classes.has('learning-panel'));
    const html = context.panel.innerHTML;
    assert.match(html, /<h2[^>]*>Glossary &amp; Cheat Sheet<\/h2>/);
    assert.match(html, /<h3>Key terms<\/h3>/);
    assert.match(html, /<h3>System methods and functions<\/h3>/);
    for (const diagram of chapter.diagrams) {
      assert.equal(html.includes(`src="${diagram.file}"`), Boolean(diagram.glossary), diagram.file);
    }
  }
});

 test('practice question links survive reload and reject invalid question IDs', () => {
  assert.equal(readRoute('#topic=T1.1&phase=theory&question=1', chapters, topics), null);
  const route = { topic: chapters[0].topic, phase: 'quiz', mode: 'learn', question: chapters[0].quiz[4].id };
  assert.deepEqual(readRoute(routeHref(route), chapters, topics), route);
  for (const extra of ['question=-1', 'question=9999', 'question=']) {
    assert.equal(readRoute('#topic=T1.1&phase=quiz&' + extra, chapters, topics), null);
  }
});
