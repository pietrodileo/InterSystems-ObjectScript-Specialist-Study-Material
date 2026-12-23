import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { galleryItems, loadCourse } from './content.mjs';
import { chapterPdf, coursePdf, galleryPdf } from './pdf-content.mjs';
import { makePdfDocument, markdownPdf } from './pdf-document.mjs';

const pack = new URL('../ObjectScript%20Study%20Pack/', import.meta.url);
const chapters = await loadCourse(file => readFile(new URL(file, pack), 'utf8'));
const blocks = model => model.sections.flatMap(section => section.blocks);
const images = model => blocks(model).filter(block => block.type === 'image').map(block => block.file);

test('Gallery PDF preserves exactly the supplied filter results and order', () => {
  const visible = galleryItems(chapters).filter(item => item.topic === 'T2.1' && item.glossary).reverse();
  assert.ok(visible.length > 1);
  assert.deepEqual(images(galleryPdf(visible)), visible.map(item => item.file));
});

test('chapter scopes isolate Study and Glossary, and Full chapter adds Practice and Review', () => {
  const chapter = chapters.find(item => item.topic === 'T2.1');
  const study = chapterPdf(chapter, 'study');
  const glossary = chapterPdf(chapter, 'glossary');
  const full = chapterPdf(chapter, 'full');
  assert.deepEqual(images(study), chapter.diagrams.filter(item => !item.glossary).map(item => item.file));
  assert.deepEqual(images(glossary), chapter.diagrams.filter(item => item.glossary).map(item => item.file));
  assert.deepEqual(full.sections.map(section => section.title), ['Study', 'Practice', 'Review', 'Glossary & Cheat Sheet', 'Educational information']);
  assert.match(JSON.stringify(blocks(full)), /Free educational material for non-commercial use/);
  assert.equal(blocks(full).filter(block => /^Correct answers?: /.test(block.text ?? '')).length, chapter.quiz.length);
  assert.equal(blocks(full).filter(block => block.part === 'analysis').length, chapter.quiz.length);
});

test('the full course includes each source image once and every question and companion analysis', async () => {
  const course = coursePdf(chapters);
  const files = (await readdir(pack, { recursive: true })).map(file => file.replaceAll('\\', '/'));
  assert.deepEqual(images(course).sort(), files.filter(path => path.endsWith('.png')).sort());
  const available = new Set(files);
  const sourceFiles = blocks(course).filter(block => block.type === 'source');
  assert.ok(sourceFiles.every(block => available.has(block.file)));
  const expected = chapters.reduce((count, item) => count + item.quiz.length, 0);
  assert.equal(blocks(course).filter(block => /^Question \d/.test(block.text ?? '') && block.type === 'heading').length, expected);
  assert.equal(sourceFiles.filter(block => block.part === 'analysis').length, expected);
  assert.match(JSON.stringify(blocks(course)), /supplementary learning aid/);
  assert.match(JSON.stringify(blocks(course)), /Proposed educational materials licence/);
});

test('markup keeps clickable source text and code indentation in the PDF model', () => {
  const [paragraph, code] = markdownPdf('[**LOCK guide**](https://example.com/lock)\n\n```objectscript\n  LOCK +^Data:5\n```', new URL('https://example.com/study.md'));
  assert.equal(paragraph.text[0].link, 'https://example.com/lock');
  assert.equal(paragraph.text[0].text, 'LOCK guide');
  assert.equal(paragraph.text[0].bold, true);
  assert.equal(code.text, '  LOCK +^Data:5');
});

test('worked figures appear between their study paragraphs in the PDF model', () => {
  const figure = { image: 'worked-list-clear-delete.png' };
  const source = 'Compare the two lists.\n\n![List positions](worked-list-clear-delete.png)\n\nNow check each length.';
  const nodes = markdownPdf(source, new URL('https://example.com/study.md'), undefined, undefined,
    name => name === figure.image ? figure : undefined);
  assert.deepEqual(nodes.map(node => node.image ?? node.text[0].text),
    ['Compare the two lists.', 'worked-list-clear-delete.png', 'Now check each length.']);
});

test('PDF question analyses keep the English guidance and omit the duplicated original exercise', async context => {
  const full = chapterPdf(chapters[0], 'full');
  const analysis = blocks(full).find(block => block.part === 'analysis');
  const source = await readFile(new URL(analysis.file, pack), 'utf8');
  assert.match(source, /^## Exercise Prompt$/m);
  assert.match(source, /^## Related Learning Paths$/m);
  context.mock.method(globalThis, 'fetch', async () => new Response(source));

  const document = await makePdfDocument(
    { title: full.title, sections: [{ blocks: [analysis] }] },
    new URL('./index.html', import.meta.url),
  );
  const rendered = JSON.stringify(document.content);
  assert.match(rendered, /Key Step to Solve the Exercise/);
  assert.match(rendered, /Related Learning Paths/);
  assert.doesNotMatch(rendered, /Exercise Prompt|Consider the following class and storage definitions/);
});

test('the PDF index links to every numbered study subsection', async () => {
  for (const chapter of chapters) {
    const url = new URL(`${chapter.folder}/study.md`, pack);
    const markdown = await readFile(url, 'utf8');
    const entries = markdownPdf(markdown, url, 24).filter(node => node.tocItem);
    const headings = chapter.sections.map(section => markdownPdf(`## ${section.title}`, url)[0].text);
    assert.deepEqual(entries.map(node => node.text), headings);
    assert.ok(entries.every(node => node.tocMargin[0] === 24));
    const { study } = chapterPdf(chapter, 'full').chapter;
    const destinations = markdownPdf(markdown, url, undefined, study).filter(node => node.id);
    assert.deepEqual(destinations.map(node => node.id), study.map(node => node.id));
    assert.deepEqual(destinations.map(node => node.text), headings);
  }
  assert.equal(chapterPdf(chapters[0], 'study').contents, true);
  assert.equal(chapterPdf(chapters[0], 'glossary').contents, false);
});

test('the full course groups chapter and phase bookmarks under the five exam areas', () => {
  const model = coursePdf(chapters);
  const areas = model.outline.filter(entry => entry.children);
  assert.deepEqual(areas.map(entry => entry.id), ['area-T1', 'area-T2', 'area-T3', 'area-T4', 'area-T5']);
  const chapterBookmarks = areas.flatMap(entry => entry.children);
  const chapterPages = model.sections.filter(section => section.chapter);
  assert.deepEqual(chapterBookmarks.map(entry => entry.title), chapters.map(chapter => chapter.title));
  assert.deepEqual(chapterBookmarks.map(entry => entry.id), chapterPages.map(section => section.chapter.id));
  for (const [index, section] of chapterPages.entries()) {
    const phases = chapterBookmarks[index].children;
    assert.deepEqual(phases.map(entry => entry.title), ['Study', 'Practice', 'Review', 'Glossary & Cheat Sheet']);
    assert.deepEqual(phases.map(entry => entry.id), section.blocks.filter(block => block.id).map(block => block.id));
  }
});

test('the full chapter opens with clickable links and uses a single chapter contents list', async context => {
  const model = chapterPdf(chapters[0], 'full');
  const study = model.sections[0];
  const block = study.blocks.find(item => item.part === 'study');
  context.mock.method(globalThis, 'fetch', async url => new Response(await readFile(url)));
  const document = await makePdfDocument(
    { ...model, sections: [{ ...study, blocks: [block] }, ...model.sections.slice(1).map(section => ({ ...section, blocks: [] }))] },
    new URL('./index.html', import.meta.url),
  );
  const opening = document.content[0];
  assert.equal(opening.pageBreak, undefined);
  assert.deepEqual(opening.stack.find(node => node.columnGap).columns.map(node => node.linkToDestination),
    model.chapter.phases.map(entry => entry.id));
  assert.deepEqual(opening.stack.filter(node => node.columns && !node.columnGap)
    .map(node => node.columns[1].pageReference), model.chapter.study.map(entry => entry.id));
  assert.equal(document.content[1].id, study.id);
  assert.doesNotMatch(JSON.stringify(document.content.slice(1)), /"text":"Contents"/);
});

test('course Study and Glossary exports match the corresponding chapter content in order', () => {
  for (const scope of ['study', 'glossary']) {
    const model = coursePdf(chapters, scope);
    assert.equal(model.fileName, `objectscript-course-${scope}.pdf`);
    assert.equal(model.contents, true);
    assert.deepEqual(model.sections.slice(0, -1), chapters.map(chapter => ({
      title: chapter.title,
      blocks: chapterPdf(chapter, scope).sections.slice(0, -1).flatMap(section => section.blocks),
    })));
    assert.equal(model.sections.at(-1).title, 'Educational information');
  }
  assert.deepEqual(coursePdf(chapters, 'full'), coursePdf(chapters));
});

test('course questions include every prompt and choice, without solutions or feedback', () => {
  const model = coursePdf(chapters, 'questions');
  assert.deepEqual(model.sections.slice(0, -1).map(section => section.title), chapters.map(chapter => chapter.title));
  assert.equal(model.sections.at(-1).title, 'Educational information');
  for (const [index, chapter] of chapters.entries()) {
    const practice = chapterPdf(chapter, 'full').sections.find(section => section.title === 'Practice');
    const expected = [];
    let include = false;
    for (const block of practice.blocks) {
      if (block.type === 'heading') include = true;
      if (block.bold && /^Correct answers?:/.test(block.text)) include = false;
      if (include) expected.push(block);
    }
    assert.equal(expected.filter(block => block.type === 'heading').length, chapter.quiz.length);
    assert.deepEqual(model.sections[index].blocks, expected);
  }
  assert.ok(blocks(model).some(block => block.type === 'table'));
  assert.ok(blocks(model).some(block => block.type === 'code'));
});


test('worked figures appear between their study paragraphs in the PDF model', () => {
  const figure = { image: 'worked-list-clear-delete.png' };
  const source = 'Compare the two lists.\n\n![List positions](worked-list-clear-delete.png)\n\nNow check each length.';
  const nodes = markdownPdf(source, new URL('https://example.com/study.md'), undefined, undefined,
    name => name === figure.image ? figure : undefined);
  assert.deepEqual(nodes.map(node => node.image ?? node.text[0].text),
    ['Compare the two lists.', 'worked-list-clear-delete.png', 'Now check each length.']);
});


test('standalone visual guides do not require a duplicated glossary to export', async context => {
  context.mock.method(globalThis, 'fetch', async () => new Response('# Visual guide\n\nRead the chapter diagrams.'));
  const model = { title: 'IRIS guide', course: 'iris-dev', sections: [{ title: 'Study', blocks: [
    { type: 'source', file: 'visuals.md', part: 'study-visuals' },
  ] }] };
  const document = await makePdfDocument(model, 'https://example.com/tutor/');
  assert.match(JSON.stringify(document), /Read the chapter diagrams/);
  await assert.rejects(makePdfDocument({ ...model, sections: [{ blocks: [
    { type: 'source', file: 'study.md', part: 'glossary' },
  ] }] }, 'https://example.com/tutor/'), /Glossary missing/);
});
