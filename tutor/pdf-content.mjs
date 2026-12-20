import { quizBlocks, topics } from './content.mjs?v=glossary-tab-1';
import { diagramExamples, studyExamples } from './code-examples.mjs';
import { caseFocus, guides, variations } from './lesson-guides.mjs?v=practice-feedback-1';
import { elapsedMs, formatDuration, simulationItems, simulationStats } from './simulation.mjs';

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
    heading('Further Insights from the Exercises'), source(`${exercise}/README.md`), source(`${exercise}/mappa-domande.md`),
    ...cases.map(item => source(`${exercise}/${item.file}`)),
    heading('Question-by-Question Analysis'), ...quiz.map(item => source(
      `${exercise}/Domanda per domanda/Q${String(item.id).padStart(2, '0')}.md`, 'analysis')),
  ];
}

const chapterSections = chapter => [
  { title: 'Study', blocks: studyBlocks(chapter) },
  { title: 'Practice', blocks: practiceBlocks(chapter) },
  { title: 'Apply', blocks: applyBlocks(chapter) },
  { title: 'Glossary & Cheat Sheet', blocks: glossaryBlocks(chapter) },
];

function fullChapter(chapter) {
  const id = 'chapter-' + chapter.topic;
  const sections = chapterSections(chapter).map((section, index) => ({ ...section, id: `${id}-phase-${index + 1}` }));
  const navigation = {
    id, title: chapter.title,
    phases: sections.map(({ id, title }) => ({ id, title })),
    study: chapter.sections.map(({ title }, index) => ({ id: `${id}-study-${index + 1}`, title })),
  };
  return { sections, navigation };
}

export function chapterPdf(chapter, scope) {
  const labels = { study: 'Study', glossary: 'Glossary & Cheat Sheet', full: 'Full chapter' };
  const full = scope === 'full' ? fullChapter(chapter) : null;
  return {
    title: `${chapter.title} · ${labels[scope]}`,
    fileName: `objectscript-${chapter.topic.toLowerCase()}-${scope}.pdf`,
    sections: full?.sections ?? [{
      title: labels[scope], blocks: scope === 'study' ? studyBlocks(chapter) : glossaryBlocks(chapter),
    }],
    contents: scope !== 'glossary',
    ...(full ? { chapter: full.navigation, outline: [{
      id: full.navigation.id, title: full.navigation.title, children: full.navigation.phases,
    }] } : {}),
  };
}

export function galleryPdf(items) {
  return {
    title: 'ObjectScript · Gallery', fileName: 'objectscript-gallery.pdf', gallery: true,
    sections: [{ blocks: items.map(item => image({ ...item, caption: `${item.topic} · ${item.caption}` })) }],
  };
}

export function simulationPdf(chapters, attempt, errorsOnly = false) {
  if (attempt.finishedAt === null) throw new Error('Finish the simulation before exporting the report.');
  const stats = simulationStats(chapters, attempt);
  const date = new Date(attempt.finishedAt).toISOString();
  const labels = { correct: 'Correct', incorrect: 'Incorrect', unanswered: 'Unanswered' };
  const items = simulationItems(chapters, attempt).filter(item => !errorsOnly || item.status !== 'correct');
  const letters = selected => selected.length ? selected.map(index => String.fromCharCode(65 + index)).join(', ') : 'Not answered';
  return {
    title: `ObjectScript · Simulation report${errorsOnly ? ' · Errors & unanswered' : ''}`,
    fileName: `objectscript-simulation-${date.replace(/[:.]/g, '-')}${errorsOnly ? '-errors' : ''}.pdf`,
    contents: true,
    sections: [
      { title: 'Attempt summary', blocks: [
        text(`Completed: ${date} (UTC)`),
        text(`Mode: ${attempt.mode === 'timed' ? `Timed · ${formatDuration(attempt.limitMs)} limit` : 'Free pace'}`),
        text(`Duration: ${formatDuration(elapsedMs(attempt))}`),
        text(attempt.finishReason === 'timeout' ? 'Time limit reached. Answers submitted automatically.' : 'Submitted manually.'),
        { ...text(`Score: ${stats.percent}% · ${stats.correct}/${stats.total} correct`), bold: true },
        text(`${stats.correct} correct · ${stats.incorrect} incorrect · ${stats.unanswered} unanswered`),
        text('The score uses all questions. No penalty for incorrect answers. Unanswered questions receive no credit.'),
        text('Questions are drawn from the chapter practice bank, balanced across all 22 chapters, without repeats in this attempt.'),
        ...(errorsOnly ? [text('This report includes only incorrect and unanswered questions. Summary totals describe the full attempt.')] : []),
        heading('Results by exam area'),
        { type: 'table', header: ['Exam area', 'Correct', 'Incorrect', 'Unanswered', 'Total'],
          rows: stats.areas.map(area => [`${area.code} · ${area.name}`, String(area.correct), String(area.incorrect), String(area.unanswered), String(area.total)]) },
      ] },
      ...items.map(({ chapter, question, selected, status, index, note, flagged }) => ({
        title: `Question ${index + 1} · ${labels[status]}`,
        blocks: [
          { ...text(chapter.title), bold: true },
          text(`Source: ${chapter.topic}, chapter practice question ${question.id}${flagged ? ' · Flagged for review' : ''}`),
          ...quizText(question.question),
          text(question.type === 'multiple' ? 'Multiple answers' : 'Single answer'),
          ...question.options.flatMap((option, optionIndex) => [
            ...quizText(option, `${String.fromCharCode(65 + optionIndex)}.`),
            text([question.correct.includes(optionIndex) ? 'Correct answer' : 'Incorrect option',
              selected.includes(optionIndex) ? 'Your choice' : 'Not selected'].join(' · ')),
          ]),
          { ...text(`Your answer: ${letters(selected)}`), bold: true },
          { ...text(`Correct answer: ${letters(question.correct)}`), bold: true },
          heading('Answer explanation'), markdown(question.feedback.explanation),
          heading('Why the other answers are incorrect'),
          ...Object.entries(question.feedback.alternatives).map(([letter, reason]) => text(`${letter}: ${reason}`)),
          ...(question.feedback.example ? examples([[question.feedback.example.title, question.feedback.example.code, question.feedback.example.note]]) : []),
          ...(question.explanation && question.explanation.trim() !== question.feedback.explanation.trim() ? [
            heading('Original quiz explanation'), ...quizText(question.explanation),
          ] : []),
          { type: 'links', links: question.feedback.references },
          ...(question.feedback.diagram ? [image(question.feedback.diagram)] : []),
          ...(note ? [heading('Your notes'), text(note)] : []),
        ],
      })),
    ],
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
  const about = { id: 'about', title: 'About the Study Pack', blocks: [source('README.md')] };
  const appendix = {
    id: 'illustrated-guide-notes', title: 'Illustrated guide notes and supplementary plate',
    blocks: [
      source('visual-technical-notes.md'),
      // The pack retains this previous edition outside the Gallery and chapter diagrams.
      image({ file: 'T2 - Basic Programming/T2.2 - Tracks Application Data/visual-guide-01-v2.png',
        caption: 'T2.2 · Previous illustrated guide retained in the Study Pack' }),
    ],
  };
  const areas = new Map();
  const chapterPages = chapters.map(chapter => {
    const areaCode = chapter.topic.split('.')[0];
    const { sections, navigation } = fullChapter(chapter);
    const firstInArea = !areas.has(areaCode);
    if (firstInArea) {
      areas.set(areaCode, { id: 'area-' + areaCode, title: `${areaCode} · ${topics[areaCode]}`, children: [] });
    }
    const { id, title, children } = areas.get(areaCode);
    children.push({ id: navigation.id, title: navigation.title, children: navigation.phases });
    return {
      title: chapter.title, chapter: navigation, ...(firstInArea ? { area: { id, title } } : {}),
      blocks: sections.flatMap(section => [{ ...heading(section.title), id: section.id }, ...section.blocks]),
    };
  });
  return {
    title: 'InterSystems ObjectScript Specialist · Complete Study Pack',
    fileName: 'objectscript-complete-study-pack.pdf', contents: true,
    sections: [about, ...chapterPages, appendix],
    outline: [about, ...areas.values(), appendix].map(({ id, title, children }) => ({ id, title, children })),
  };
}
