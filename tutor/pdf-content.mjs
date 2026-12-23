import { quizBlocks, topics } from './content.mjs?v=iris-reviewed-quizzes-1';
import { diagramExamples, studyExamples } from './code-examples.mjs';
import { caseFocus, guides, variations } from './lesson-guides.mjs?v=practice-feedback-1';
import { elapsedMs, formatDuration, simulationItems, simulationStats } from './simulation.mjs';
import { pdfLegalContent } from './legal-content.mjs';

const heading = text => ({ type: 'heading', text });
const text = text => ({ type: 'text', text });
const markdown = text => ({ type: 'markdown', text });
const source = (file, part) => ({ type: 'source', file, part });
const code = text => ({ type: 'code', text });
const image = ({ file, caption, alt }) => ({ type: 'image', file, caption: caption ?? alt });
const examples = items => (items ?? []).flatMap(([title, snippet, note]) => [
  { ...text(title), bold: true }, code(snippet), ...(note ? [markdown(note)] : []),
]);

const educationalNotice = ({ extended = false, simulation = false } = {}) => ({
  title: 'Educational information',
  blocks: [
    ...(extended ? [{ type: 'legal', text: pdfLegalContent.extendedDisclaimer }] : []),
    { type: 'legal', text: pdfLegalContent.contentLicenceNotice },
    { type: 'legal', text: simulation ? pdfLegalContent.simulationDisclaimer : pdfLegalContent.educationalDisclaimer },
    ...(simulation ? [{ type: 'legal', text: pdfLegalContent.simulationUserDataNotice }] : []),
    { type: 'links', links: [
      { label: 'Proposed educational materials licence (draft)', url: pdfLegalContent.contentLicenceUrl },
      { label: 'Project disclaimer', url: `${pdfLegalContent.repositoryUrl}/blob/main/DISCLAIMER.md` },
    ] },
  ],
});

function quizText(value, prefix = '') {
  const blocks = quizBlocks(value).map(block => block.table
    ? { type: 'table', header: block.table.head, rows: block.table.rows }
    : block.code ? code(block.text) : text(block.text.replace(/<code>([\s\S]*?)<\/code>/g, '$1')
      .replace(/`([^`]+)`/g, '$1').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')));
  if (!prefix) return blocks;
  if (blocks[0]?.type === 'text') blocks[0].text = `${prefix} ${blocks[0].text}`;
  else blocks.unshift(text(prefix));
  return blocks;
}

function studyBlocks(chapter, courseContent = {}) {
  const courseGuides = courseContent.guides ?? guides;
  const courseExamples = courseContent.studyExamples ?? studyExamples;
  const { topic, folder, diagrams, sections } = chapter;
  return [
    markdown(courseGuides[topic][0]),
    source(`${folder}/study.md`, 'study'),
    ...(sections.some((_, i) => courseExamples[`${topic}/${i + 1}`]?.length) ? [
      heading('Tutor worked examples'),
      ...sections.flatMap((section, i) => courseExamples[`${topic}/${i + 1}`]?.length
        ? [heading(section.title), ...examples(courseExamples[`${topic}/${i + 1}`])] : []),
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
      ...(item.source ? [{ type: 'links', links: [{ label: `Source: ${item.source.provider} · Question ${item.source.id}`, url: item.source.url }] }] : []),
      { ...text(`Correct ${correct.length > 1 ? 'answers' : 'answer'}: ${correct.map(i => String.fromCharCode(65 + i)).join(', ')}`), bold: true },
      markdown(feedback.explanation),
      ...(Object.keys(feedback.alternatives).length ? [{ ...text('Why the other answers are incorrect'), bold: true },
        ...Object.entries(feedback.alternatives).map(([letter, reason]) => text(`${letter}: ${reason}`))] : []),
      ...(feedback.example ? examples([[feedback.example.title, feedback.example.code, feedback.example.note]]) : []),
      { type: 'links', links: feedback.references },
      ...(feedback.diagram ? [text(`Related diagram in Review · ${feedback.diagram.caption ?? feedback.diagram.alt}`)] : []),
      ...(explanation && explanation.trim() !== feedback.explanation.trim() ? [
        { ...text('Original quiz explanation'), bold: true }, ...quizText(explanation),
      ] : []),
    ];
  });
}

function reviewBlocks(chapter, courseContent = {}) {
  const courseId = courseContent.courseInfo?.id ?? 'objectscript';
  const courseGuides = courseContent.guides ?? guides;
  const courseCaseFocus = courseContent.caseFocus ?? caseFocus;
  const courseVariations = courseContent.variations ?? variations;
  const courseDiagramExamples = courseContent.diagramExamples ?? diagramExamples;
  const { topic, cases, panels, exerciseDiagrams, folder, quiz } = chapter;
  if (courseId === 'iris-dev') return [
    ...cases.flatMap((item, i) => {
      const [challenge, solution] = courseVariations[topic][i];
      return [heading(`Case ${i + 1}. ${item.title}`), markdown(courseCaseFocus[topic][i]),
        ...(item.code ? [code(item.code)] : []), text(item.example), text(item.reason),
        { ...text('Try a variation'), bold: true }, markdown(challenge),
        { ...text('Variation solution'), bold: true }, markdown(solution),
        text(`Related practice questions: ${item.qs.join(', ')}`)];
    }),
    heading('Chapter note'), markdown(courseGuides[topic][1]),
  ];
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
    ...panels.slice(cases.length).flatMap(panel => examples(courseDiagramExamples[`${topic}/${panel.title}`])),
    heading('Chapter note'), markdown(courseGuides[topic][1]),
    heading('Further Insights from the Exercises'), source(`${exercise}/README.md`), source(`${exercise}/mappa-domande.md`),
    ...cases.map(item => source(`${exercise}/${item.file}`)),
    heading('Question-by-Question Analysis'), ...quiz.map(item => source(
      `${exercise}/Domanda per domanda/Q${String(item.id).padStart(2, '0')}.md`, 'analysis')),
  ];
}

const chapterSections = (chapter, courseContent) => [
  { title: 'Study', blocks: studyBlocks(chapter, courseContent) },
  { title: 'Practice', blocks: practiceBlocks(chapter) },
  { title: 'Review', blocks: reviewBlocks(chapter, courseContent) },
  { title: 'Glossary & Cheat Sheet', blocks: glossaryBlocks(chapter) },
];

function fullChapter(chapter, courseContent) {
  const id = 'chapter-' + chapter.topic;
  const sections = chapterSections(chapter, courseContent).map((section, index) => ({ ...section, id: `${id}-phase-${index + 1}` }));
  const navigation = {
    id, title: chapter.title,
    phases: sections.map(({ id, title }) => ({ id, title })),
    study: chapter.sections.map(({ title }, index) => ({ id: `${id}-study-${index + 1}`, title })),
  };
  return { sections, navigation };
}

export function chapterPdf(chapter, scope, courseContent = {}) {
  const labels = { study: 'Study', glossary: 'Glossary & Cheat Sheet', full: 'Full chapter' };
  const full = scope === 'full' ? fullChapter(chapter, courseContent) : null;
  const courseId = courseContent.courseInfo?.id ?? 'objectscript';
  const courseName = courseContent.courseInfo?.shortName ?? 'InterSystems ObjectScript Specialist';
  const sections = full?.sections ?? [{
    title: labels[scope], blocks: scope === 'study' ? studyBlocks(chapter, courseContent) : glossaryBlocks(chapter),
  }];
  return {
    title: `${courseName} · ${chapter.title} · ${labels[scope]}`,
    course: courseId,
    fileName: `${courseId}-${chapter.topic.toLowerCase()}-${scope}.pdf`,
    sections: [...sections, educationalNotice({ extended: scope === 'full' })],
    contents: scope !== 'glossary',
    ...(full ? { chapter: full.navigation, outline: [{
      id: full.navigation.id, title: full.navigation.title, children: full.navigation.phases,
    }] } : {}),
  };
}

export function galleryPdf(items, courseId = 'objectscript') {
  return {
    title: `${courseId === 'iris-dev' ? 'IRIS Development Professional' : 'ObjectScript'} · Gallery`,
    course: courseId, fileName: `${courseId}-gallery.pdf`, gallery: true,
    sections: [
      { blocks: items.map(item => image({ ...item, caption: `${item.topic} · ${item.caption}` })) },
      educationalNotice(),
    ],
  };
}

export function simulationPdf(chapters, attempt, errorsOnly = false, courseInfo = {}, areaNames = topics) {
  if (attempt.finishedAt === null) throw new Error('Finish the simulation before exporting the report.');
  const stats = simulationStats(chapters, attempt, areaNames);
  const courseId = courseInfo.id ?? 'objectscript';
  const courseName = courseInfo.shortName ?? 'InterSystems ObjectScript Specialist';
  const date = new Date(attempt.finishedAt).toISOString();
  const labels = { correct: 'Correct', incorrect: 'Incorrect', unanswered: 'Unanswered' };
  const items = simulationItems(chapters, attempt).filter(item => !errorsOnly || item.status !== 'correct');
  const letters = selected => selected.length ? selected.map(index => String.fromCharCode(65 + index)).join(', ') : 'Not answered';
  return {
    title: `${courseName} · Simulation report${errorsOnly ? ' · Errors & unanswered' : ''}`,
    course: courseId,
    fileName: `${courseId}-simulation-${date.replace(/[:.]/g, '-')}${errorsOnly ? '-errors' : ''}.pdf`,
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
        text(`Questions are drawn from the chapter practice bank, balanced across all ${chapters.length} chapters, without repeats in this attempt.`),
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
          ...(question.source ? [{ type: 'links', links: [{ label: `Source: ${question.source.provider} · Question ${question.source.id}`, url: question.source.url }] }] : []),
          heading('Answer explanation'), markdown(question.feedback.explanation),
          ...(Object.keys(question.feedback.alternatives).length ? [heading('Why the other answers are incorrect')] : []),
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
      educationalNotice({ simulation: true }),
    ],
  };
}

const courseParts = {
  study: { label: 'Study', blocks: studyBlocks },
  questions: { label: 'Practice questions', blocks: chapter => chapter.quiz.flatMap(questionBlocks) },
  glossary: { label: 'Glossary & Cheat Sheet', blocks: glossaryBlocks },
};

export function coursePdf(chapters, scope = 'full', courseContent = {}) {
  const courseId = courseContent.courseInfo?.id ?? 'objectscript';
  const courseName = courseContent.courseInfo?.shortName ?? 'InterSystems ObjectScript Specialist';
  if (scope !== 'full') {
    const { label, blocks } = courseParts[scope];
    return {
      title: `${courseName} · ${label}`,
      course: courseId,
      fileName: `${courseId}-course-${scope}.pdf`,
      contents: true,
      sections: [
        ...chapters.map(chapter => ({ title: chapter.title, blocks: scope === 'study' ? studyBlocks(chapter, courseContent) : blocks(chapter) })),
        educationalNotice(),
      ],
    };
  }
  const about = { id: 'about', title: 'About the Study Pack', blocks: [
    heading('Educational note'),
    { type: 'legal', text: pdfLegalContent.extendedDisclaimer },
    { type: 'legal', text: pdfLegalContent.nonAffiliationNotice },
    { type: 'legal', text: pdfLegalContent.contentLicenceNotice },
    { type: 'legal', text: pdfLegalContent.educationalDisclaimer },
    { type: 'links', links: [
      { label: 'Proposed educational materials licence (draft)', url: pdfLegalContent.contentLicenceUrl },
      { label: 'Project disclaimer', url: `${pdfLegalContent.repositoryUrl}/blob/main/DISCLAIMER.md` },
    ] },
    source('README.md'),
  ] };
  const appendix = courseId === 'iris-dev' ? {
    id: 'source-audit', title: 'Sources and Coverage Notes', blocks: [source('source-audit.md')],
  } : {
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
    const { sections, navigation } = fullChapter(chapter, courseContent);
    const firstInArea = !areas.has(areaCode);
    if (firstInArea) {
      areas.set(areaCode, { id: 'area-' + areaCode, title: `${areaCode} · ${(courseContent.topics ?? topics)[areaCode]}`, children: [] });
    }
    const { id, title, children } = areas.get(areaCode);
    children.push({ id: navigation.id, title: navigation.title, children: navigation.phases });
    return {
      title: chapter.title, chapter: navigation, ...(firstInArea ? { area: { id, title } } : {}),
      blocks: sections.flatMap(section => [{ ...heading(section.title), id: section.id }, ...section.blocks]),
    };
  });
  return {
    title: `${courseName} · Complete Study Pack`,
    course: courseId,
    fileName: `${courseId}-complete-study-pack.pdf`, contents: true,
    sections: [about, ...chapterPages, appendix],
    outline: [about, ...areas.values(), appendix].map(({ id, title, children }) => ({ id, title, children })),
  };
}
