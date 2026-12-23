export const packPath = (parts, course = 'objectscript') => {
  const folder = course === 'iris-dev' ? 'IRIS Development Professional Study Pack' : 'ObjectScript Study Pack';
  return `../${folder.split('/').map(encodeURIComponent).join('/')}/${parts.split('/').map(encodeURIComponent).join('/')}`;
};

export const topics = {
  T1: 'Data modeling',
  T2: 'Basic programming',
  T3: 'IRIS features',
  T4: 'Functions and APIs',
  T5: 'Error handling and diagnostics',
};

export function searchCourse(chapters, query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return chapters.flatMap(item => {
    const context = `${item.topic} ${item.title} ${topics[item.topic.split('.')[0]]}`.toLowerCase();
    const sections = item.sections.map((section, index) => ({ section, index })).filter(({ section }) => {
      const text = `${context} ${section.title} ${section.prose ?? ''} ${(section.points ?? []).join(' ')} ${section.studyContent ?? ''} ${section.sourceTheory ?? ''} ${section.detail ?? ''}`.toLowerCase();
      return words.every(word => text.includes(word));
    });
    return sections.length || words.every(word => context.includes(word)) ? [{ item, sections }] : [];
  });
}

export function galleryItems(chapters) {
  return chapters.flatMap((chapter, index) => [
    ...chapter.diagrams.map(diagram => ({ ...diagram, phase: diagram.glossary ? 'glossary' : 'theory',
      locations: [diagram.glossary ? 'Glossary & Cheat Sheet · Visual cards' : 'Study · Chapter diagrams', ...chapter.sections.filter(section => section.detail?.includes(diagram.file.split('/').at(-1)))
        .map(section => `Study · ${section.title}`)],
    })),
    ...chapter.exerciseDiagrams.map(diagram => ({ ...diagram, phase: 'cases',
      locations: ['Review · Exercise diagrams', ...chapter.quiz.filter(question => question.feedback.diagram?.file === diagram.file)
        .map(question => `Practice · Question ${question.id}`)],
    })),
  ].map(diagram => ({ ...diagram, topic: chapter.topic, chapter: index + 1,
    title: chapter.title, caption: diagram.caption ?? diagram.alt,
  })));
}

export function studySections(markdown) {
  // shortcut: these readers follow the pack's heading structure. Update them if the pack changes format.
  const blocks = markdown.split(/^## (\d+\. .+)$/m);
  return blocks.filter((_, i) => i % 2 === 1).map((title, i) => {
    const body = blocks[i * 2 + 2].split(/^## /m)[0];
    const points = body.match(/^### Key Points\r?\n(?:\r?\n)?(- .+(?:\r?\n- .+)*)/m)?.[1];
    const officialDocumentation = body.split(/^### Official documentation$/m);
    const studyContent = officialDocumentation.length > 1 && !/^### (?:Key Points|Source Theory|Detailed Notes)$/m.test(body)
      ? officialDocumentation[0].trim() : undefined;
    const notes = body.split(/^### Detailed Notes$/m)[1]?.split(/^### Documentation References$/m)[0];
    const sourceTheory = body.split(/^### Source Theory$/m)[1]?.split(/^### Detailed Notes$/m)[0]?.trim();
    const proseSource = studyContent ?? notes;
    const prose = proseSource?.replace(/^```[^\n]*\n[\s\S]*?^```[^\n]*$/gm, '').trim().split(/\n\s*\n/)
      .find(block => /^[A-Za-z`*%$]/.test(block) && /[.!?:]$/.test(block));
    const detail = studyContent ? undefined : (sourceTheory ? notes : notes?.replace(prose ?? '', ''))?.trim();
    const noteExampleCount = Array.from((detail ?? '').matchAll(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm)).length;
    const referenceBody = studyContent ? officialDocumentation[1] : body;
    const references = Array.from(referenceBody.matchAll(/^- \[([^\]]+)\]\((https:\/\/docs\.intersystems\.com\/[^\s)]+)\)/gm),
      ([, label, url]) => ({ label, url }));
    return { title, prose, detail, noteExampleCount, ...(studyContent ? { studyContent } : {}), ...(sourceTheory ? { sourceTheory } : {}), references, points: points?.split(/\r?\n/).map(line => line.slice(2)) ?? [] };
  });
}

function exercisePanels(markdown) {
  return Array.from(markdown.matchAll(/^### Panel \d+ — (?:\d+\. )?(.+)\n\n\*\*Example or flow:\*\* (.+)\n\n\*\*Reasoning:\*\* (.+)\n\nRelated question analyses: (.+)$/gm),
    ([, title, example, reason, questions]) => ({
      title, example, reason, qs: Array.from(questions.matchAll(/\[Q(\d+)\]/g), ([, id]) => Number(id)),
    }));
}

export function recordPractice(state, topic, id, attempt) {
  const results = state.results[topic] ??= {};
  const history = (state.history[topic] ??= {});
  history[id] ??= Object.hasOwn(results, id) ? [results[id]] : [];
  history[id].push(attempt);
  results[id] = attempt.passed;
}

// Re-evaluate recorded selections after a documented answer-key correction.
// Legacy booleans cannot be regraded; affected questions return to the pending queue.
export function reconcilePracticeAnswers(chapters, state) {
  let changed = false;
  for (const chapter of chapters) {
    for (const question of chapter.quiz) {
      if (!question.review) continue;
      const history = state.history?.[chapter.topic]?.[question.id] ?? [];
      for (const attempt of history) {
        if (typeof attempt !== 'object' || !Array.isArray(attempt?.selected)) continue;
        const passed = correctSelection(question.correct, attempt.selected);
        if (attempt.passed !== passed) { attempt.passed = passed; changed = true; }
      }
      const results = state.results?.[chapter.topic];
      if (!results || !Object.hasOwn(results, question.id)) continue;
      const last = history.at(-1);
      if (typeof last === 'object' && Array.isArray(last?.selected)) {
        if (results[question.id] !== last.passed) { results[question.id] = last.passed; changed = true; }
      } else if (question.review.answerKeyChanged) {
        delete results[question.id];
        changed = true;
      }
    }
  }
  return changed;
}

export const passedAnswer = attempt => typeof attempt === 'boolean' ? attempt : attempt.passed;

export function reviewItems(chapter, state) {
  const results = state.results[chapter.topic] ?? {};
  return chapter.quiz.filter(q => Object.hasOwn(results, q.id)).map(question => ({
    question,
    passed: results[question.id],
    attempts: state.history?.[chapter.topic]?.[question.id] ?? [results[question.id]],
  }));
}

const codeComments = {
  'aggiornamento protetto fra processi cooperanti': 'Update protected across cooperating processes',
  'eseguire il blocco da misurare': 'Run the block being measured',
  'corpo del metodo protetto dalla risorsa': 'Method body protected by the resource check',
  'controllare sc prima di eseguire': 'Check sc before executing',
  'eseguire query già preparata e consumare i risultati': 'Execute the prepared query and consume its results',
  'trasformazione': 'Transform the input',
  'operazione che può lanciare un’eccezione': 'Operation that may throw an exception',
  'registrare nome, posizione e contesto utile': 'Log the error name, location, and relevant context',
};

const wideExerciseSizes = {
  'T1.1': [1752, 897], 'T1.2': [1752, 897], 'T1.3': [1672, 941], 'T1.4': [1753, 897],
  'T2.1': [1754, 897], 'T2.2': [2172, 724], 'T2.3': [1797, 875], 'T3.2': [1672, 941],
  'T3.2-extra': [1672, 941], 'T3.3-extra': [1774, 887], 'T3.5-extra': [1752, 897],
};

const studyDiagramSizes = {
  'T1.1/worked-id-counter.png': [1100, 603],
  'T1.1/worked-inheritance-storage.png': [1100, 609],
  'T1.1/worked-storage-layouts.png': [1100, 486],
  'T1.2/worked-bitmap-chunks-space.png': [1100, 510],
  'T1.2/worked-bitmap-operations.png': [1100, 456],
  'T1.2/worked-bitmap-row-ids.png': [1100, 567],
  'T1.2/worked-filtered-sum.png': [1100, 728],
  'T1.2/worked-five-record-indexes.png': [1100, 639],
  'T1.2/worked-foreign-key-cascade.png': [1100, 310],
  'T1.2/worked-foreign-key-noaction.png': [1100, 310],
  'T1.2/worked-foreign-key-setnull.png': [1100, 310],
  'T1.2/worked-index-distributions.png': [1100, 1096],
  'T1.2/worked-index-update.png': [1100, 639],
  'T1.2/worked-selectivity.png': [1100, 349],
  'T1.2/worked-ten-record-indexes.png': [1100, 636],
  'T1.2/worked-three-indexes.png': [840, 505],
  'T1.2/worked-bitslice-build-weight-four.png': [840, 696],
  'T1.2/worked-bitslice-compare-indexes.png': [840, 750],
  'T1.2/worked-bitmap-bitslice-global-nodes.png': [960, 800],
  'T2.1/visual-guide-lock-cooperation-release.png': [1100, 519],
  'T2.1/worked-deadlock-order.png': [1100, 384],
  'T2.1/worked-isolation-timeline.png': [1100, 471],
  'T2.1/worked-journal-matrix.png': [1100, 326],
  'T2.1/worked-lock-compatibility-counts.png': [1100, 455],
  'T2.1/worked-lock-escalation-models.png': [1100, 423],
  'T2.1/worked-lock-release-timelines.png': [1100, 468],
  'T2.1/worked-nested-writes.png': [1100, 439],
  'T2.1/worked-object-concurrency-modes.png': [1100, 421],
  'T2.1/worked-rollback-state.png': [1100, 532],
  'T2.1/worked-save-and-process.png': [1100, 439],
  'T2.1/worked-transfer-atomicity.png': [1100, 384],
  'T2.1/worked-two-phase-locking.png': [1100, 469],
  'T2.3/worked-authorization-layers.png': [1100, 448],
  'T2.3/worked-effective-privileges.png': [1100, 439],
  'T3.1/worked-storage-choices.png': [1100, 477],
  'T3.5/worked-tune-table-plans.png': [1100, 416],
  'T4.1/worked-data-node-grid.png': [1100, 381],
  'T4.1/worked-indirection-chain.png': [1100, 439],
  'T4.1/worked-query-tree.png': [1100, 497],
  'T4.2/worked-list-clear-delete.png': [1100, 318],
  'T4.2/worked-list-edits.png': [1100, 433],
  'T4.2/worked-list-ruler.png': [1100, 520],
  'T4.3/worked-locate-trace.png': [1100, 561],
  'T4.3/worked-regex-pattern-key.png': [1100, 413],
  'T4.4/worked-collation-orders.png': [1100, 540],
  'T4.4/worked-short-circuit.png': [1100, 607],
  'T4.6/worked-dictionary-views.png': [1100, 609],
  'T1.1/visual-guide-storage-definitions.png': [1672, 941],
  'T1.1/visual-guide-multiple-inheritance.png': [1672, 941],
};

export function correctSelection(correct, selected) {
  const chosen = new Set(selected);
  return chosen.size === correct.length && correct.every(value => chosen.has(value));
}

export const assessmentAnswered = final => final.answers.filter(answer => answer != null).length;

export const assessmentComplete = final =>
  final.submitted ?? (assessmentAnswered(final) === final.refs.length);

// Preserve explicit fenced code; detect the original plain-text quiz snippets too.
const codeStarts = [
  /^(?:Class\s+[\w%]+\.\w|(?:ClassMethod|Method)\s+\w+\(|(?:Property|Index)\s+\w+\s+(?:As|On)\b|Parameter\s+\w+\s*=|Storage\s+\w+$)/i,
  /^(?:set\s+\S.*=|set:\S|(?:do|write|return|quit|throw|zwrite)\s+(?:[.$%^#"'0-9]|[\w.]+(?:\(|$))|(?:for|while|if)\s+.*\{)/i,
  /^(?:TSTART|TCOMMIT|TROLLBACK)(?:\s+\d+)?$|^(?:LOCK|ZN)\s+[-+^"]/i,
  /^(?:&sql\(|(?:SELECT|INSERT INTO|CREATE TABLE|GRANT)\s+|#(?:Include|Define)\b|Include\s+\w+\.\w|\/\/|ERROR\s*[#:])/i,
  /^(?:\^[\w%|].*=|<\w+Location>|"[^"]*"\s*[+_-]|[\d(][\d()+*/#\\ .-]*[+*/#\\-]|\{\s*"|\[\s*[\d"])/,
];

export function quizBlocks(text) {
  const blocks = [];
  const fenced = /^[ \t]*(`{3,}|~{3,})[^\r\n]*\r?\n([\s\S]*?)^[ \t]*\1[ \t]*(?:\r?\n|$)/gm;
  let offset = 0;
  for (const match of text.matchAll(fenced)) {
    blocks.push(...plainQuizBlocks(text.slice(offset, match.index)));
    blocks.push({ text: match[2].replace(/\r?\n$/, ''), code: true });
    offset = match.index + match[0].length;
  }
  return [...blocks, ...plainQuizBlocks(text.slice(offset))];
}

function plainQuizBlocks(text) {
  if (!text.trim()) return [];
  return text.trim().split(/\r?\n[ \t]*\r?\n+/).flatMap(block => {
    const lines = block.split(/\r?\n/);
    // The pack uses pipe-delimited Markdown tables with a header separator.
    if (lines.length >= 3 && lines.every(line => /^\s*\|.*\|\s*$/.test(line))) {
      const [head, separator, ...rows] = lines.map(line => line.trim().slice(1, -1)
        .split(/(?<!\\)\|/).map(cell => cell.trim().replaceAll('\\|', '|')));
      if (separator.every(cell => /^:?-{3,}:?$/.test(cell)) &&
          [separator, ...rows].every(row => row.length === head.length)) {
        return [{ text: block, table: { head, rows } }];
      }
    }
    const firstCode = lines.findIndex(line => {
      const start = line.trim().replace(/^[A-D][.)]\s+/i, '');
      return codeStarts.some(pattern => pattern.test(start));
    });
    if (firstCode === -1) return [{ text: block, code: false }];
    if (firstCode === 0) return [{ text: block, code: true }];
    return [
      { text: lines.slice(0, firstCode).join('\n'), code: false },
      { text: lines.slice(firstCode).join('\n'), code: true },
    ];
  });
}

export function practiceQueue(questions, results, mode = 'learn') {
  if (mode === 'repeat') return questions;
  if (mode === 'review') return questions.filter(q => results[q.id] === false);
  return questions.filter(q => !Object.hasOwn(results, q.id));
}

export const orderLabTopic = 'T4.1';
export const orderLabKey = 'order-lab';

export function orderLabComplete(chapter, progress, specialTopic = orderLabTopic) {
  const worked = progress.worked?.[chapter.topic];
  if (specialTopic && chapter.topic === specialTopic) return worked?.[orderLabKey] ?? chapter.cases.every(item => worked?.[item.file]);
  return chapter.cases.every(item => worked?.[item.file]);
}

export function chapterStep(chapter, progress, specialTopic = orderLabTopic) {
  const topic = chapter.topic;
  if (!progress.studied?.[topic]) return 'theory';
  if (practiceQueue(chapter.quiz, progress.results?.[topic] ?? {}).length) return 'quiz';
  const applied = topic === specialTopic
    ? orderLabComplete(chapter, progress, specialTopic)
    : chapter.cases.every(item => progress.worked?.[topic]?.[item.file]);
  if (!applied) return 'cases';
  return null;
}

export function finalQuestionRefs(chapters) {
  const refs = chapters.map(({ topic, quiz }) => ({
    topic, id: quiz[Math.floor(Math.random() * quiz.length)].id,
  }));
  for (let i = refs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [refs[i], refs[j]] = [refs[j], refs[i]];
  }
  return refs;
}

export async function loadCourse(read) {
  const [manifest, exercises, feedback, distractors] = await Promise.all([
    read('manifest.json').then(JSON.parse),
    read('exercise-focus-content.json').then(JSON.parse),
    read('practice-feedback.json').then(JSON.parse),
    read('practice-distractors.json').then(JSON.parse),
  ]);
  return Promise.all(manifest.map(async chapter => {
    const exercise = exercises.find(item => item.id === chapter.topic);
    const [rawQuiz, study, illustrated] = await Promise.all([
      read(chapter.quizFile ?? `originals/quizzes/${chapter.topic}-quiz.json`).then(JSON.parse),
      read(`${chapter.folder}/study.md`),
      read(`${exercise.folder}/tavole-esercizi.md`),
    ]);
    const { questions } = rawQuiz.quiz;
    const sections = studySections(study);
    const glossary = study.split(/^## Glossary & Cheat Sheet$/m)[1]?.trim();
    const chapterSummary = study.split(/^## Chapter summary$/m)[1]?.split(/^## Glossary & Cheat Sheet$/m)[0]?.trim();
    const diagrams = Array.from(study.matchAll(/^!\[([^\]]+)\]\(([^)]+\.png)\)$/gm),
      ([, alt, file]) => {
        const [width, height] = studyDiagramSizes[`${chapter.topic}/${file}`] ?? [1536, 1024];
        if (glossary?.includes(`](${file})`)) {
          const description = glossary.split(/\r?\n/).filter(line => line.startsWith('- ')).map(line => line.slice(2));
          return { alt, shortCaption: `${chapter.topic} · Visual cards · ${alt.split(' — ')[1]?.split(':')[0] ?? file}`, description,
            file: `${chapter.folder}/${file}`, width, height, glossary: true };
        }
        const section = sections.find(section => section.detail?.includes(file) || section.studyContent?.includes(file));
        const range = alt.match(/sections? (\d+)(?:[–-](\d+))?/);
        const covered = range ? sections.slice(Number(range[1]) - 1, Number(range[2] ?? range[1])) : sections;
        const description = range ? covered.map(section => `${section.title}: ${section.prose}`) :
          section ? [section.prose, ...section.points] : sections.map(section => `${section.title}: ${section.prose}`);
        const shortCaption = range ? `${chapter.title} · ${range[0]}` : ({
          'visual-guide-object-lifecycle.png': 'Object lifecycle, callbacks and storage.',
          'visual-guide-account-lock-timeline.png': 'Two processes safely update the same account.',
          'visual-guide-lock-modes-lifetime.png': 'Lock compatibility, release timing and E-type escalation.',
          'visual-guide-sql-lock-table.png': 'SQL row/table locks, the lock registry and %NOLOCK.',
          'index-structures-standard-bitmap-bitslice.png': 'Standard, bitmap and bitslice index structures.',
          'index-bitwise-operations.png': 'Bitmap filtering and bitslice aggregation.',
        }[file] ?? alt);
        return { alt, shortCaption, description, file: `${chapter.folder}/${file}`, width, height };
      });
    const exerciseDiagrams = Array.from(illustrated.matchAll(/^!\[([^\]]+)\]\(<(schema-esercizi([\w-]*)\.png)>\)$/gm),
      match => {
        const [, alt, file, suffix] = match;
        const heading = [...illustrated.slice(0, match.index).matchAll(/^## (.+)$/gm)].at(-1)?.[1];
        const [width, height] = wideExerciseSizes[chapter.topic + suffix] ?? [1536, 1024];
        const text = illustrated.slice(match.index + match[0].length).split(/^## /m)[0];
        const description = exercisePanels(text).map(panel => `${panel.title}. Example: ${panel.example} Reasoning: ${panel.reason}`);
        return { alt, shortCaption: heading?.split(': ').at(-1) ?? alt, description, caption: heading ? `${chapter.topic} — ${heading}` : alt, file: `${exercise.folder}/${file}`, width, height };
      });
    const panels = exercisePanels(illustrated);
    if (questions.length !== chapter.questions || sections.length !== chapter.sections ||
        sections.some(section => (section.studyContent ? !section.prose : (!section.points.length || !section.prose || !section.detail)) ||
          (chapter.optionalExamples !== true && !section.noteExampleCount) || !section.references.length) ||
        !exercise.cases.length || exerciseDiagrams.length !== (chapter.exerciseDiagrams ?? 2) || panels.length < exercise.cases.length) {
      throw new Error(`Incomplete study material for ${chapter.topic}`);
    }
    const cases = exercise.cases.map(({ code, file }, i) => ({
      ...panels[i], file,
      code: code?.replace(/^(\s*; )(.+)$/gm, (_, prefix, comment) => prefix + (codeComments[comment] ?? comment)),
    }));
    const chapterFeedback = feedback.chapters[chapter.topic];
    const quiz = questions.map(question => {
      const entry = question.feedback ?? chapterFeedback?.[question.id];
      const references = entry?.references ?? (entry?.sources ? entry.sources.map(key => feedback.sources[key]) : rawQuiz.references);
      const diagram = exerciseDiagrams[entry?.diagram];
      if (!entry?.explanation.trim() || !references?.length ||
          references.some(source => !source?.label || !source.url.startsWith('https://docs.intersystems.com/')) ||
          (entry.diagram !== undefined && !diagram)) {
        throw new Error(`Incomplete feedback for ${chapter.topic} question ${question.id}`);
      }
      const alternatives = entry?.alternatives ?? distractors[chapter.topic]?.[question.id - 1];
      if (!alternatives || question.options.some((_, index) => !question.correct.includes(index) && !alternatives[String.fromCharCode(65 + index)]?.trim())) {
        throw new Error(`Missing alternative explanations for ${chapter.topic} question ${question.id}`);
      }
      return { ...question, feedback: { explanation: entry.explanation, alternatives, example: entry.example, references, diagram } };
    });
    return { ...chapter, cases, panels, sections, glossary, chapterSummary, diagrams, exerciseDiagrams, quiz };
  }));
}
