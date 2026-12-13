import { quizBlocks } from './content.mjs?v=glossary-tab-1';
import { diagramExamples, studyExamples } from './code-examples.mjs';
import { caseFocus, guides, variations } from './lesson-guides.mjs?v=practice-feedback-1';

const heading = text => ({ type: 'heading', text });
const text = text => ({ type: 'text', text });
const markdown = text => ({ type: 'markdown', text });
const source = (file, part) => ({ type: 'source', file, part });
const code = text => ({ type: 'code', text });
const image = ({ file, caption, alt }) => ({ type: 'image', file, caption: caption ?? alt });
const examples = items => (items ?? []).flatMap(([title, snippet, note]) => [
  { ...text(title), bold: true }, code(snippet), ...(note ? [markdown(note)] : []),
]);

function quizText(value, prefix = '') {
  const blocks = quizBlocks(value).map(block => block.table
    ? { type: 'table', header: block.table.head, rows: block.table.rows }
    : block.code ? code(block.text) : text(block.text));
  if (!prefix) return blocks;
  if (blocks[0]?.type === 'text') blocks[0].text = `${prefix} ${blocks[0].text}`;
  else blocks.unshift(text(prefix));
  return blocks;
}

function studyBlocks(chapter) {
  const { topic, folder, diagrams, sections } = chapter;
  return [
    markdown(guides[topic][0]),
    source(`${folder}/study.md`, 'study'),
    ...(sections.some((_, i) => studyExamples[`${topic}/${i + 1}`]?.length) ? [
      heading('Tutor worked examples'),
      ...sections.flatMap((section, i) => studyExamples[`${topic}/${i + 1}`]?.length
        ? [heading(section.title), ...examples(studyExamples[`${topic}/${i + 1}`])] : []),
    ] : []),
    heading('Chapter diagrams'), ...diagrams.filter(diagram => !diagram.glossary).map(image),
    source(`${folder}/visuals.md`, 'study-visuals'),
  ];
}

function glossaryBlocks({ folder, diagrams }) {
  return [source(`${folder}/study.md`, 'glossary'), ...diagrams.filter(diagram => diagram.glossary).map(image)];
}

function questionBlocks({ id, type, question, options }) {
  return [
    heading(`Question ${id}${type === 'multiple' ? ' · Multiple answers' : ''}`),
    ...quizText(question),
    ...options.flatMap((option, i) => quizText(option, `${String.fromCharCode(65 + i)}.`)),
  ];
}

function practiceBlocks({ quiz }) {
  return quiz.flatMap(item => {
    const { correct, explanation, feedback } = item;
    return [
      ...questionBlocks(item),
      { ...text(`Correct ${correct.length > 1 ? 'answers' : 'answer'}: ${correct.map(i => String.fromCharCode(65 + i)).join(', ')}`), bold: true },
      markdown(feedback.explanation),
      ...(feedback.example ? examples([[feedback.example.title, feedback.example.code, feedback.example.note]]) : []),
      { type: 'links', links: feedback.references },
      ...(feedback.diagram ? [text(`Related diagram in Apply · ${feedback.diagram.caption ?? feedback.diagram.alt}`)] : []),
      ...(explanation && explanation.trim() !== feedback.explanation.trim() ? [
        { ...text('Original quiz explanation'), bold: true }, ...quizText(explanation),
      ] : []),
    ];
  });
}

function applyBlocks(chapter) {
  const { topic, cases, panels, exerciseDiagrams, folder, quiz } = chapter;
  const exercise = `${folder}/Approfondimenti esercizi`;
  return [
    ...cases.flatMap((item, i) => {
      const [challenge, solution] = variations[topic][i];
      return [heading(`Case ${i + 1}. ${item.title}`), markdown(caseFocus[topic][i]),
        ...(item.code ? [code(item.code)] : []), text(item.example), text(item.reason),
        { ...text('Try a variation'), bold: true }, markdown(challenge),
        { ...text('Variation solution'), bold: true }, markdown(solution),
        text(`Related practice questions: ${item.qs.join(', ')}`)];
    }),
    heading('Exercise diagrams and panel explanations'), ...exerciseDiagrams.map(image),
    source(`${exercise}/tavole-esercizi.md`),
    ...panels.slice(cases.length).flatMap(panel => examples(diagramExamples[`${topic}/${panel.title}`])),
    heading('Chapter note'), markdown(guides[topic][1]),
    heading('Approfondimenti dagli esercizi'), source(`${exercise}/README.md`), source(`${exercise}/mappa-domande.md`),
    ...cases.map(item => source(`${exercise}/${item.file}`)),
    heading('Domanda per domanda'), ...quiz.map(item => source(
      `${exercise}/Domanda per domanda/Q${String(item.id).padStart(2, '0')}.md`, 'analysis')),
  ];
}

const chapterSections = chapter => [
  { title: 'Study', blocks: studyBlocks(chapter) },
  { title: 'Practice', blocks: practiceBlocks(chapter) },
  { title: 'Apply', blocks: applyBlocks(chapter) },
  { title: 'Glossary & Cheat Sheet', blocks: glossaryBlocks(chapter) },
];

export function chapterPdf(chapter, scope) {
  const labels = { study: 'Study', glossary: 'Glossary & Cheat Sheet', full: 'Full chapter' };
  return {
    title: `${chapter.title} · ${labels[scope]}`,
    fileName: `objectscript-${chapter.topic.toLowerCase()}-${scope}.pdf`,
    sections: scope === 'full' ? chapterSections(chapter) : [{
      title: labels[scope], blocks: scope === 'study' ? studyBlocks(chapter) : glossaryBlocks(chapter),
    }],
    contents: scope !== 'glossary',
  };
}

export function galleryPdf(items) {
  return {
    title: 'ObjectScript · Gallery', fileName: 'objectscript-gallery.pdf', gallery: true,
    sections: [{ blocks: items.map(item => image({ ...item, caption: `${item.topic} · ${item.caption}` })) }],
  };
}

const courseParts = {
  study: { label: 'Study', blocks: studyBlocks },
  questions: { label: 'Practice questions', blocks: chapter => chapter.quiz.flatMap(questionBlocks) },
  glossary: { label: 'Glossary & Cheat Sheet', blocks: glossaryBlocks },
};

export function coursePdf(chapters, scope = 'full') {
  if (scope !== 'full') {
    const { label, blocks } = courseParts[scope];
    return {
      title: `InterSystems ObjectScript Specialist · ${label}`,
      fileName: `objectscript-course-${scope}.pdf`,
      contents: true,
      sections: chapters.map(chapter => ({ title: chapter.title, blocks: blocks(chapter) })),
    };
  }
  return {
    title: 'InterSystems ObjectScript Specialist · Complete Study Pack',
    fileName: 'objectscript-complete-study-pack.pdf', contents: true,
    sections: [
      { title: 'About the Study Pack', blocks: [source('README.md')] },
      ...chapters.map(chapter => ({
        title: chapter.title,
        studyTocIndent: 24,
        blocks: chapterSections(chapter).flatMap(section => [
          { ...heading(section.title), tocIndent: 12 }, ...section.blocks,
        ]),
      })),
      { title: 'Illustrated guide notes and supplementary plate', blocks: [
        source('visual-technical-notes.md'),
        // The pack retains this previous edition outside the Gallery and chapter diagrams.
        image({ file: 'T2 - Basic Programming/T2.2 - Tracks Application Data/visual-guide-01-v2.png',
          caption: 'T2.2 · Previous illustrated guide retained in the Study Pack' }),
      ] },
    ],
  };
}
