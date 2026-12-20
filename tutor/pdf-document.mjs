import { packPath } from './content.mjs?v=glossary-tab-1';
import { marked } from './vendor/marked.mjs';

export const pdfImages = { maxEdge: 1200, quality: 0.50 };
const color = { blue: '#173c59', text: '#203148', link: '#205d88', muted: '#4d6176' };
const codeFont = 'Mono';
const plain = value => String(value ?? '').replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (whole, entity) => {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  if (!entity.startsWith('#')) return named[entity.toLowerCase()] ?? whole;
  const number = entity[1].toLowerCase() === 'x' ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
  return number <= 0x10ffff ? String.fromCodePoint(number) : whole;
});
const codeNode = value => ({ text: value.replaceAll('\t', '    '), style: 'code', font: codeFont });
const heading = (text, level = 2) => ({ text, style: level <= 1 ? 'heading' : 'subheading' });
const tocEntry = indent => ({ tocItem: true, tocMargin: [indent, 0, 0, 0] });

function pdfLink(href, base) {
  if (!/^https?:\/\//i.test(href)) return {};
  return { link: new URL(href, base).href, color: color.link, decoration: 'underline' };
}

function inline(tokens, base, style = {}) {
  return tokens.flatMap(token => {
    if (token.type === 'image') return [];
    if (token.type === 'strong') return inline(token.tokens, base, { ...style, bold: true });
    if (token.type === 'em') return inline(token.tokens, base, { ...style, italics: true });
    if (token.type === 'link') return inline(token.tokens, base, { ...style, ...pdfLink(token.href, base) });
    if (token.type === 'codespan') return { ...style, text: token.text, font: codeFont, color: style.color ?? color.blue };
    if (token.tokens) return inline(token.tokens, base, style);
    return { ...style, text: token.type === 'br' ? '\n' : plain(token.text ?? token.raw) };
  });
}

function table(header, rows) {
  const width = header.length;
  return {
    table: {
      headerRows: 1, keepWithHeaderRows: 1, widths: Array(width).fill('*'),
      body: [header.map(cell => ({ text: cell, bold: true, fillColor: '#eaf1f7' })),
        ...rows.map(row => Array.from({ length: width }, (_, index) => ({ text: row[index] ?? '' })))],
    },
    layout: 'lightHorizontalLines', margin: [0, 3, 0, 7], fontSize: 8.5,
  };
}

function markdownNodes(tokens, base, studyTocIndent) {
  return tokens.flatMap(token => {
    switch (token.type) {
      case 'space': case 'hr': case 'def': return [];
      case 'heading': return {
        ...heading(inline(token.tokens, base), token.depth),
        ...(studyTocIndent !== undefined && token.depth === 2 && /^\d+\. /.test(token.text)
          ? tocEntry(studyTocIndent) : {}),
      };
      case 'code': return codeNode(token.text);
      case 'list': return {
        [token.ordered ? 'ol' : 'ul']: token.items.map(item => ({ stack: markdownNodes(item.tokens, base) })),
        ...(token.ordered ? { start: token.start } : {}), margin: [4, 0, 0, 5],
      };
      case 'table': return table(token.header.map(cell => inline(cell.tokens, base)),
        token.rows.map(row => row.map(cell => inline(cell.tokens, base))));
      case 'blockquote': return { stack: markdownNodes(token.tokens, base), italics: true, margin: [12, 0, 0, 0] };
      case 'html': {
        if (/^\s*<!--/.test(token.raw)) return [];
        const value = token.raw.replace(/<\/?(?:details|summary)\b[^>]*>/gi, '').trim();
        return value ? { text: plain(value), style: 'paragraph' } : [];
      }
      default: {
        const value = token.tokens ? inline(token.tokens, base) : [plain(token.text ?? token.raw)];
        return value.length ? { text: value, style: 'paragraph' } : [];
      }
    }
  });
}

export function markdownPdf(text, base, studyTocIndent) {
  return markdownNodes(marked.lexer(text), base, studyTocIndent);
}

async function resource(url, type) {
  const name = decodeURIComponent(url.pathname.split('/').at(-1));
  const response = await fetch(url).catch(() => { throw new Error(`Could not load ${name}.`); });
  if (!response.ok) throw new Error(`Could not load ${name} (${response.status}).`);
  return response[type]();
}

async function jpeg(url, { maxEdge, quality }) {
  const bitmap = await createImageBitmap(await resource(url, 'blob'));
  try {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = new OffscreenCanvas(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d', { alpha: false });
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality });
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } finally {
    bitmap.close();
  }
}

export async function makePdfDocument(model, base, progress = () => {}, imageSettings = pdfImages) {
  const content = [];
  const images = {};
  const reads = new Map();
  const imageCount = new Set(model.sections.flatMap(section => section.blocks.filter(block => block.type === 'image').map(block => block.file))).size;
  const urlFor = path => new URL(packPath(path), base);
  const read = url => {
    if (!reads.has(url.href)) reads.set(url.href, resource(url, 'text'));
    return reads.get(url.href);
  };
  const gallery = model.gallery;
  if (!gallery) {
    content.push({ text: model.title, style: 'title' });
    if (model.contents) content.push({ toc: { title: { text: 'Contents', style: 'heading' } } });
  }

  for (const [index, section] of model.sections.entries()) {
    if (section.title) {
      progress(`Section ${index + 1} of ${model.sections.length} · ${section.title}`, Object.keys(images).length, imageCount);
      content.push({ ...heading(section.title, 1), tocItem: model.contents || undefined,
        pageBreak: model.contents && index === 0 ? 'before' : undefined });
    }
    // Fetch one section's small source files together. Decode full-size images one at a time.
    const sources = section.blocks.filter(block => block.type === 'source');
    for (let i = 0; i < sources.length; i += 6) {
      await Promise.all(sources.slice(i, i + 6).map(block => read(urlFor(block.file))));
    }
    for (const block of section.blocks) {
      if (block.type === 'source') {
        const url = urlFor(block.file);
        let source = await read(url);
        if (['study', 'glossary', 'study-visuals'].includes(block.part)) {
          const [study, glossary] = source.split(/^## Glossary & Cheat Sheet\s*$/m);
          if (!glossary?.trim()) throw new Error(`Glossary missing in ${block.file}.`);
          source = block.part === 'glossary' ? glossary
            : study.replace(/^\[Glossary & Cheat Sheet\]\(#glossary--cheat-sheet\)\s*$/m, '');
        }
        if (block.part === 'analysis') {
          // Practice already includes the original question and answer; keep the additional analysis.
          source = source.replace(/^## Exercise Prompt[ \t]*\n[\s\S]*?(?=^## (?:Related Learning Paths|Reference Documentation|Documentation)[ \t]*$|(?![\s\S]))/m, '');
        }
        const studyTocIndent = model.contents && block.part === 'study' ? section.studyTocIndent ?? 12 : undefined;
        content.push(...markdownPdf(source, url, studyTocIndent));
        if (block.part === 'study' && /\]\(revision-examples\.md(?:[#)])/u.test(source)) {
          const revision = new URL('revision-examples.md', url);
          content.push(...markdownPdf(await read(revision), revision));
        }
      } else if (block.type === 'image') {
        if (Object.hasOwn(images, block.file)) continue;
        const number = Object.keys(images).length + 1;
        progress(`Processing image ${number} of ${imageCount}`, number - 1, imageCount);
        images[block.file] = await jpeg(urlFor(block.file), imageSettings);
        content.push({
          ...(gallery && number > 1 ? { pageBreak: 'before' } : {}), unbreakable: true,
          stack: [
            { image: block.file, fit: gallery ? [750, 420] : [511, 540], alignment: 'center' },
            { text: block.caption, style: 'caption', alignment: 'center' },
          ],
          margin: gallery ? [0, 0, 0, 0] : [0, 7, 0, 12],
        });
      } else if (block.type === 'markdown') content.push(...markdownPdf(block.text, base));
      else if (block.type === 'code') content.push(codeNode(block.text));
      else if (block.type === 'heading') content.push({
        ...heading(block.text), ...(model.contents && block.tocIndent !== undefined ? tocEntry(block.tocIndent) : {}),
      });
      else if (block.type === 'table') content.push(table(block.header, block.rows));
      else if (block.type === 'links') content.push({ ul: block.links.map(({ url, label }) => ({ text: label, ...pdfLink(url, base) })), margin: [4, 0, 0, 6] });
      else if (block.type === 'text') content.push({ text: block.text, bold: block.bold, style: 'paragraph' });
    }
  }

  return {
    info: { title: model.title, subject: 'InterSystems ObjectScript Specialist study material' },
    pageSize: 'A4', pageOrientation: gallery ? 'landscape' : 'portrait',
    pageMargins: [42, 42, 42, 44], content, images, compress: true,
    defaultStyle: { fontSize: 10, lineHeight: 1.15, color: color.text },
    styles: {
      title: { fontSize: 25, bold: true, color: color.blue, margin: [0, 0, 0, 16] },
      heading: { fontSize: 17, bold: true, color: color.blue, margin: [0, 8, 0, 8] },
      subheading: { fontSize: 12, bold: true, color: color.blue, margin: [0, 8, 0, 5] },
      paragraph: { margin: [0, 0, 0, 5] },
      caption: { fontSize: 9, color: color.muted, margin: [0, 7, 0, 0] },
      code: { fontSize: 8.5, color: color.blue, preserveLeadingSpaces: true, margin: [8, 4, 0, 7] },
    },
    footer: (page, total) => ({ columns: [
      { text: model.title, width: '*' }, { text: `${page} / ${total}`, width: 'auto', alignment: 'right' },
    ], fontSize: 8, color: color.muted, margin: [42, 10, 42, 0] }),
  };
}
