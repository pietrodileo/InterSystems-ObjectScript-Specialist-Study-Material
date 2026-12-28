// Reproducible, editable teaching diagrams. Requires the existing Sharp tooling.
// Run from the repository root: node .github/scripts/build-iris-t11-diagrams.mjs
// NODE_PATH may point to a host-provided node_modules directory containing sharp.
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const chapter = resolve(root, 'IRIS Development Professional Study Pack/T1 - Architecture/T1.1 - Determines Database Storage Strategy');
const diagrams = JSON.parse(await readFile(resolve(chapter, 'diagram-sources/diagrams.json'), 'utf8'));
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const center = n => [n.x + n.w / 2, n.y + n.h / 2];
const port = (n, towards) => {
  const [x, y] = center(n);
  if (towards[0] > n.x + n.w) return [n.x + n.w, y];
  if (towards[0] < n.x) return [n.x, y];
  return [x, towards[1] < y ? n.y : n.y + n.h];
};

for (const d of diagrams) {
  const nodes = new Map(d.nodes.map(n => [n.id, n]));
  const edges = d.edges.map(e => {
    const a = nodes.get(e.from), b = nodes.get(e.to);
    if (!a || !b) throw new Error(`Unknown endpoint in ${d.file}`);
    let points, labelAt;
    if (e.via) {
      points = [port(a, e.via[0]), ...e.via, port(b, e.via.at(-1))];
      const first = e.via[0], last = e.via.at(-1);
      labelAt = [(first[0] + last[0]) / 2, first[1] - 14];
    } else if (Math.abs(a.y - b.y) < 70) {
      const ay = a.y + a.h, by = b.y + b.h;
      const routeY = Math.max(ay, by) + 70;
      points = [[a.x + a.w / 2, ay], [a.x + a.w / 2, routeY], [b.x + b.w / 2, routeY], [b.x + b.w / 2, by]];
      labelAt = [(a.x + a.w / 2 + b.x + b.w / 2) / 2, routeY - 16];
    } else {
      const start = port(a, center(b)), end = port(b, center(a));
      points = [start, [start[0], (start[1] + end[1]) / 2], [end[0], (start[1] + end[1]) / 2], end];
      labelAt = [start[0] + 105, (start[1] + end[1]) / 2 - 15];
    }
    labelAt = e.labelAt ?? labelAt;
    return `<polyline points="${points.map(p => p.join(',')).join(' ')}" fill="none" stroke="${e.kind === 'dashed' ? '#53688b' : '#087e78'}" stroke-width="4" stroke-linejoin="round" ${e.kind === 'dashed' ? 'stroke-dasharray="12 9"' : ''} marker-end="url(#arrow)" ${e.kind === 'double' ? 'marker-start="url(#back)"' : ''}/>
      ${e.label ? `<text x="${labelAt[0]}" y="${labelAt[1]}" text-anchor="middle" class="edge">${esc(e.label)}</text>` : ''}`;
  }).join('\n');
  const boxes = d.nodes.map(n => {
    if (n.title.length > 33 || n.lines.some(line => line.length > 35)) throw new Error(`Text needs reflow: ${d.file}/${n.id}`);
    const tone = n.tone === 'amber' ? '#fff2db' : '#e5f3f1';
    return `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="18" fill="${tone}" stroke="#087e78" stroke-width="3"/>
      <text x="${n.x + 24}" y="${n.y + 48}" class="node-title">${esc(n.title)}</text>
      ${n.lines.map((s, i) => `<text x="${n.x + 24}" y="${n.y + 94 + i * 38}" class="body">${esc(s)}</text>`).join('\n')}`;
  }).join('\n');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024" role="img" aria-labelledby="title desc">
    <title id="title">${esc(d.title)}</title><desc id="desc">${esc(d.subtitle + ' ' + d.notes.join(' '))}</desc>
    <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#087e78"/></marker><marker id="back" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#087e78"/></marker></defs>
    <style>text{font-family:Arial,Helvetica,sans-serif;fill:#173735}.title{font-size:44px;font-weight:700}.subtitle{font-size:27px}.node-title{font-size:29px;font-weight:700}.body{font-size:26px}.edge{font-size:23px;font-weight:700;paint-order:stroke;stroke:#fff;stroke-width:9px;stroke-linejoin:round}.note{font-size:27px}</style>
    <rect width="1536" height="1024" fill="#fff"/><rect x="25" y="25" width="1486" height="974" rx="25" fill="#fff" stroke="#d5e5e2" stroke-width="2"/>
    <rect x="25" y="25" width="1486" height="16" rx="8" fill="#087e78"/>
    <text x="60" y="111" class="title">${esc(d.title)}</text><text x="60" y="164" class="subtitle">${esc(d.subtitle)}</text>
    ${edges}${boxes}
    <line x1="60" y1="909" x2="1476" y2="909" stroke="#d5e5e2" stroke-width="2"/>
    ${d.notes.map((s, i) => `<text x="60" y="${950 + i * 35}" class="note">${esc(s)}</text>`).join('\n')}
  </svg>`;
  await writeFile(resolve(chapter, `diagram-sources/${d.file}.svg`), svg);
  await sharp(Buffer.from(svg)).png().toFile(resolve(chapter, `${d.file}.png`));
}
console.log(`Rendered ${diagrams.length} T1.1 diagrams at 1536 x 1024.`);
