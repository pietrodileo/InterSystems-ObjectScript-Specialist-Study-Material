import { routeHref, readRoute } from './navigation.mjs?v=study-usability-2';
import { assessmentAnswered, assessmentComplete, chapterStep, correctSelection, finalQuestionRefs, loadCourse, packPath, passedAnswer, practiceQueue, quizBlocks, recordPractice, reviewItems, topics } from './content.mjs?v=chapter-revision-3';
import { caseFocus, examAreaDescriptions, guides, variations } from './lesson-guides.mjs?v=practice-feedback-1';
import { diagramExamples, studyExamples } from './code-examples.mjs';
import './sidebar-controls.mjs?v=chapter-layout-2';
import { createZip, galleryDownloadPlan } from './gallery-download.mjs?v=2';
import { chapterPdf, coursePdf, galleryPdf } from './pdf-content.mjs?v=pdf-1';
import { downloadPdf } from './pdf-download.mjs?v=pdf-1';
import { galleryItems, searchCourse } from './content.mjs?v=chapter-revision-3';

const lesson = document.querySelector('#lesson');
const nav = document.querySelector('#chapters');
const courseMenu = document.querySelector('#course-menu');
const sidebar = document.querySelector('#course');
const sidebarToggle = document.querySelector('#sidebar-toggle');
const sidebarBrand = sidebarToggle.parentElement;
const sidebarHeader = sidebarBrand.parentElement;
const mobileMenu = window.matchMedia('(max-width: 720px)');
const exportProgress = document.querySelector('#export-progress');
const importProgress = document.querySelector('#import-progress');
const progressFile = document.querySelector('#progress-file');
const transferStatus = document.querySelector('#progress-transfer-status');
const storageKey = 'objectscript-tutor-v1';
const profileStorageKey = 'objectscript-tutor-profile-v1';
const phases = { theory: 'Study', quiz: 'Practice', cases: 'Apply', glossary: 'Glossary' };
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const paragraph = text => `<p class="prose">${escape(text)}</p>`;
const markdownText = value => escape(value.replaceAll('&lt;', '<').replaceAll('&gt;', '>'))
  .replace(/`([^`]+)`/g, '<code translate="no">$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const leadParagraphs = value => value.trim().split(/\n\s*\n/).map(block => `<p class=\"lead\">${markdownText(block.replace(/\s*\n\s*/g, ' '))}</p>`).join('');
const link = (url, label) => `<a href="${escape(url)}" target="_blank" rel="noopener">${markdownText(label)} ↗</a>`;
const letter = index => String.fromCharCode(65 + index);

let state = {};
let storageWorks = true;
try {
  state = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {
  storageWorks = false;
}
let profile = { firstName: '', lastName: '', role: '' };
let profileStatus = '';
let profileDraft;
try {
  const draft = JSON.parse(localStorage.getItem(profileStorageKey + '-draft'));
  if (draft && ['firstName', 'lastName', 'role'].every(key => typeof draft[key] === 'string')) profileDraft = draft;
} catch {}
try {
  const savedProfile = JSON.parse(localStorage.getItem(profileStorageKey));
  if (savedProfile && typeof savedProfile === 'object' && !Array.isArray(savedProfile)) {
    profile = Object.fromEntries(['firstName', 'lastName', 'role']
      .map(key => [key, typeof savedProfile[key] === 'string' ? savedProfile[key] : '']));
  }
} catch {
  // A missing or unavailable profile should not prevent the tutor from loading.
}
state.results ||= {};
state.studied ||= {};
state.worked ||= {};
state.history ||= {};
state.assessments ||= [];
state.drafts ||= {};
state.openTopics ??= [state.topic?.split('.')[0] ?? 'T1'];

let chapters, chapter, phase, cursor, practiceMode, drafts, checked;
const browseRoutes = {};
const selectedGalleryImages = new Set();
const results = item => state.results[item.topic] ?? {};
const attempted = item => item.quiz.filter(q => Object.hasOwn(results(item), q.id)).length;
const missed = item => item.quiz.filter(q => results(item)[q.id] === false).length;
const step = item => chapterStep(item, state);
const nextChapter = () => chapters.find(step);
const completedCases = item => item.cases.filter(exercise => state.worked[item.topic]?.[exercise.file]).length;

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageWorks = true;
  } catch {
    storageWorks = false;
  }
}

function setSidebarOpen(open) {
  sidebar.hidden = !open;
  const label = open ? 'Collapse course index' : 'Expand course index';
  sidebarToggle.setAttribute('aria-expanded', String(open));
  if (mobileMenu.matches) {
    sidebarToggle.removeAttribute('aria-label');
    sidebarToggle.removeAttribute('title');
  } else {
    sidebarToggle.setAttribute('aria-label', label);
    sidebarToggle.title = label;
  }
}

function syncSidebarLayout() {
  const open = !mobileMenu.matches && (state.sidebarOpen ?? true);
  const focused = document.activeElement;
  if (mobileMenu.matches) sidebarHeader.append(sidebarToggle);
  else sidebarBrand.prepend(sidebarToggle);
  setSidebarOpen(open);
  if (focused === sidebarToggle || (!open && sidebar.contains(focused))) {
    sidebarToggle.focus({ preventScroll: true });
  }
}

syncSidebarLayout();
mobileMenu.addEventListener('change', syncSidebarLayout);
sidebarToggle.addEventListener('click', () => {
  const open = sidebar.hidden;
  setSidebarOpen(open);
  if (!mobileMenu.matches) {
    state.sidebarOpen = open;
    save();
  }
});

function renderNavigation() {
  const seen = chapters.reduce((sum, item) => sum + attempted(item), 0);
  const total = chapters.reduce((sum, item) => sum + item.quiz.length, 0);
  const errors = chapters.reduce((sum, item) => sum + missed(item), 0);
  const done = chapters.filter(item => !step(item)).length;
  const progress = document.querySelector('#progress');
  progress.max = chapters.length;
  progress.value = done;
  document.querySelector('#progress-label').textContent =
    `${done}/${chapters.length} chapters complete.${storageWorks ? '' : ' Progress could not be saved in this browser. Export a backup before leaving.'}`;
  document.querySelector('#quiz-progress-label').textContent =
    `Practice: ${seen - errors}/${total} correct · ${seen}/${total} answered${errors ? ` · ${errors} to review` : ''}`;
  courseMenu.innerHTML = Object.entries({ roadmap: 'Home', index: 'Course Index', gallery: 'Gallery', review: 'Answer review', final: 'Final assessment' }).map(([page, label]) =>
    `<a class="nav-link" data-course="${page}" ${phase === page ? 'aria-current="page"' : ''} href="${escape(routeHref({ page, ...browseRoutes[page] }))}">${label}</a>`).join('');
  const activeArea = phase === 'area' ? state.area : chapter?.topic.split('.')[0];
  nav.innerHTML = Object.entries(topics).map(([code, name]) => {
    const group = chapters.filter(item => item.topic.startsWith(`${code}.`));
    const completed = group.filter(item => !step(item)).length;
    return `<a class="nav-link area-nav-button" data-area="${escape(code)}" ${activeArea === code ? 'aria-current="page"' : ''} href="${escape(routeHref({ area: code }))}">
      <span class="area-nav-code">${escape(code)}</span>
      <span class="area-nav-copy"><strong>${escape(name)}</strong><small>${completed}/${group.length} chapters complete</small></span>
    </a>`;
  }).join('');
}

function openChapter(item, nextPhase = step(item) ?? 'theory', mode = 'learn', questionId) {
  chapter = item;
  phase = nextPhase;
  practiceMode = mode;
  drafts = new Map(Object.entries(state.drafts[chapter.topic] ?? {}).map(([id, selected]) => [Number(id), selected]));
  const pending = chapter.quiz.find(question => drafts.has(question.id) && (mode !== 'review' || results(chapter)[question.id] === false));
  const savedQuestion = state.resume?.topic === chapter.topic && (state.resume.mode ?? 'learn') === mode ? state.resume.question : undefined;
  const first = questionId ?? savedQuestion ?? pending?.id ?? practiceQueue(chapter.quiz, results(chapter), mode)[0]?.id;
  cursor = Math.max(0, chapter.quiz.findIndex(question => question.id === first));
  checked = new Map();
  const area = chapter.topic.split('.')[0];
  if (state.topic !== chapter.topic && !state.openTopics.includes(area)) state.openTopics.push(area);
  state.topic = chapter.topic;
  state.phase = phase;
  state.resume = { topic: chapter.topic, phase, mode, question: chapter.quiz[cursor]?.id };
  save();
  render();
}

function openCourse(page) {
  chapter = null;
  phase = page;
  state.phase = page;
  save();
  render();
}

function openArea(code) {
  if (!Object.hasOwn(topics, code)) return;
  chapter = null;
  phase = 'area';
  state.area = code;
  state.phase = 'area';
  save();
  render();
}

let restoringRoute = false;
function restoreRoute() {
  const route = readRoute(window.location.hash, chapters, topics);
  if (!route) return false;
  restoringRoute = true;
  try {
    if (route.topic) openChapter(chapters.find(item => item.topic === route.topic), route.phase, route.mode, route.question);
    else if (route.area) openArea(route.area);
    else {
      if (route.page === 'index' || route.page === 'gallery') browseRoutes[route.page] = route;
      if (route.page === 'past') {
        if (!state.assessments[route.assessment]) {
          window.history.replaceState(null, '', routeHref({ page: 'review' }));
          openCourse('review');
          return true;
        }
        state.assessmentIndex = route.assessment;
      }
      openCourse(route.page);
    }
    if (mobileMenu.matches) setSidebarOpen(false);
    if (route.section !== undefined) {
      const target = lesson.querySelectorAll('.sections > details')[route.section];
      if (target) {
        target.open = true;
        target.scrollIntoView({ block: 'start' });
        target.querySelector('summary').focus({ preventScroll: true });
      }
    }
    if (route.image) {
      const target = [...lesson.querySelectorAll('[data-image-viewer]')]
        .find(link => link.getAttribute('href') === packPath(route.image));
      for (let parent = target?.parentElement; parent; parent = parent.parentElement) {
        if (parent.tagName === 'DETAILS') parent.open = true;
      }
      target?.scrollIntoView({ block: 'center' });
      target?.focus({ preventScroll: true });
    }
  } finally { restoringRoute = false; }
  return true;
}
window.addEventListener('hashchange', () => {
  if (window.location.hash === '#lesson') return;
  if (chapters && !restoreRoute()) {
    window.history.replaceState(null, '', routeHref({ page: 'roadmap' }));
    openCourse('roadmap');
  }
});

function continueCourse() {
  const next = nextChapter();
  if (next) openChapter(next);
  else openCourse('final');
}

const copyIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>';
const copiedIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';

function enhanceCodeBlocks() {
  for (const pre of lesson.querySelectorAll('pre:has(code)')) {
    if (pre.parentElement.classList.contains('code-block')) continue;
    const block = document.createElement('div');
    block.className = 'code-block';
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.copyCode = '';
    button.className = 'copy-code';
    button.innerHTML = copyIcon;
    button.title = 'Copy code';
    button.setAttribute('aria-label', 'Copy code');
    const status = document.createElement('span');
    status.className = 'copy-status';
    status.setAttribute('role', 'status');
    pre.before(block);
    block.append(button, pre, status);
  }
}
new MutationObserver(enhanceCodeBlocks).observe(lesson, { childList: true, subtree: true });

function focusLesson() {
  lesson.querySelector('h1')?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function render() {
  const href = routeHref(chapter ? { topic: chapter.topic, phase, mode: practiceMode, question: phase === 'quiz' ? chapter.quiz[cursor]?.id : undefined } :
    { ...browseRoutes[phase], page: phase, area: phase === 'area' ? state.area : undefined,
      assessment: phase === 'past' ? state.assessmentIndex : undefined });
  if (!restoringRoute && window.location.hash !== href) {
    window.history[window.location.hash ? 'pushState' : 'replaceState'](null, '', href);
  }
  renderNavigation();
  if (!chapter) {
    renderCourse();
    focusLesson();
    return;
  }
  const number = chapters.indexOf(chapter) + 1;
  lesson.innerHTML = `
    <header class="lesson-header">
      <h1 tabindex="-1">${escape(chapter.title.split(': ')[1])}</h1>
      <p class="chapter-location">${escape(topics[chapter.topic.split('.')[0]])} / ${chapter.topic} / Chapter ${number} of ${chapters.length}</p>
      ${phase === 'theory' ? `<details class="chapter-overview"><summary>Chapter overview · ${chapter.sections.length} concepts</summary>${leadParagraphs(guides[chapter.topic][0])}</details>` : ''}
      <details class="chapter-pdf">
        <summary>Download chapter PDF</summary>
        <div class="actions">
          <button type="button" data-pdf="study">Study</button>
          <button type="button" data-pdf="glossary">Glossary</button>
          <button type="button" data-pdf="full">Full chapter</button>
          <a class="button-link" href="${escape(packPath(`${chapter.folder}/study.md`))}" download="${escape(chapter.topic)}-study-notes.md">Markdown (.md)</a>
        </div>
      </details>
    </header>
    <nav class="phases" aria-label="Chapter steps">
      ${Object.entries(phases).map(([id, label], i) => `
        <a class="nav-link" data-phase="${id}" ${phase === id ? 'aria-current="step"' : ''} href="${escape(routeHref({ phase: id, topic: chapter.topic }))}"><span class="phase-number">${i + 1}</span> ${id === 'glossary' ? '<span class="phase-full-label">Glossary &amp; Cheat Sheet</span><span class="phase-short-label">Glossary</span>' : label}</a>
      `).join('')}
    </nav>
    <section id="panel" class="panel"></section>`;
  const panel = document.querySelector('#panel');
  if (phase === 'theory') renderTheory(panel);
  if (phase === 'quiz') renderQuiz(panel);
  if (phase === 'cases') renderCases(panel);
  if (phase === 'glossary') renderGlossary(panel);
  focusLesson();
}

function renderHomeChapters(matches, searching = false) {
  const sections = Object.entries(topics).map(([code, name]) => {
    const group = chapters.filter(item => item.topic.startsWith(`${code}.`));
    const unfinished = group.filter(item => matches ? matches.some(match => match.item === item) : step(item));
    if (!unfinished.length) return '';
    const completedCount = group.filter(item => !step(item)).length;
    const isOpen = searching || state.openTopics.includes(code);
    return `<details class="home-area" ${searching ? '' : `data-home-area="${escape(code)}"`} ${isOpen ? 'open' : ''}>
      <summary class="home-area-summary">
        <span class="home-area-title">${escape(code)} · ${escape(name)}</span>
        <small>${completedCount}/${group.length} complete</small>
      </summary>
      <div class="home-chapter-list">
        ${unfinished.map(item => {
          const currentStep = step(item);
          const answered = attempted(item);
          const casesDone = completedCases(item);
          const title = item.title.split(': ').slice(1).join(': ');
          const concepts = matches?.find(match => match.item === item).sections;
          return `<div class="home-chapter"><a class="nav-link home-chapter-card" data-topic="${escape(item.topic)}" href="${escape(routeHref({ topic: item.topic, phase: matches ? 'theory' : step(item) ?? 'theory' }))}">
            <span class="home-chapter-code">${escape(item.topic)}</span>
            <strong class="home-chapter-title">${escape(title)}</strong>
            <span class="home-chapter-open" aria-hidden="true">Open chapter</span>
            <small class="home-chapter-status">${chapterStatus(item, currentStep)} · ${answered}/${item.quiz.length} questions answered · ${casesDone}/${item.cases.length} cases complete</small>
          </a>${concepts?.length ? `
            <details class="chapter-concepts" ${searching ? 'open' : ''}>
              <summary aria-label="${searching ? 'Matching concepts' : 'Concepts'} (${concepts.length}) for ${escape(item.topic)} ${escape(title)}"><span>${searching ? 'Matching concepts' : 'Concepts'} <small>(${concepts.length})</small></span></summary>
              <ul class="course-concepts">${concepts.map(({ section, index }) => `
                <li><a class="nav-link" data-topic="${escape(item.topic)}" data-phase="theory" data-section="${index}" href="${escape(routeHref({ topic: item.topic, phase: 'theory', section: index }))}">${markdownText(section.title)}</a></li>
              `).join('')}</ul>
            </details>` : ''}</div>`;
        }).join('')}
      </div>
    </details>`;
  }).join('');
  const allComplete = !matches && chapters.every(item => !step(item));
  return `<section class="home-chapters">
    <h2>${matches ? 'Course chapters' : 'Chapters to complete'}</h2>
    <p class="muted">${matches ? 'Expand an exam area to browse its chapters and concepts.' : 'All unfinished chapters are listed here. Choose any one to work on its current step.'}</p>
    ${allComplete
      ? `<div class="home-all-complete"><p>All chapters are complete. The final assessment is ready.</p><a class="nav-link primary" data-course="final" href="${escape(routeHref({ page: 'final' }))}">Start final assessment</a></div>`
      : sections}
  </section>`;
}
function chapterStatus(item, currentStep) {
  if (currentStep === null) return '<span class="completion-badge"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"></path></svg>Completed</span>';
  const ongoing = state.studied[item.topic] || attempted(item) > 0 || completedCases(item) > 0;
  return `${ongoing ? '<span class="completion-badge ongoing-badge">Ongoing</span> · ' : ''}${phases[currentStep]}`;
}

function renderCourse() {
  if (phase === 'index') {
    renderCourseIndex();
    return;
  }
  if (phase === 'gallery') {
    renderGallery();
    return;
  }
  if (phase === 'area' && Object.hasOwn(topics, state.area)) {
    const code = state.area;
    const group = chapters.filter(item => item.topic.startsWith(`${code}.`));
    lesson.innerHTML = `
      <header class="lesson-header">
        <p class="chapter-location">Exam area · ${escape(code)}</p>
        <h1 tabindex="-1">${escape(topics[code])}</h1>
        <p class="lead">${escape(examAreaDescriptions[code] ?? '')}</p>
      </header>
      <section class="area-chapter-list" aria-label="${escape(topics[code])} chapters">
        ${group.map(item => {
          const number = chapters.indexOf(item) + 1;
          const currentStep = step(item);
          const completed = currentStep === null;
          const status = chapterStatus(item, currentStep);
          const title = item.title.split(': ').slice(1).join(': ');
          return `<a class="nav-link area-chapter-card${completed ? ' is-complete' : ''}" data-topic="${escape(item.topic)}" href="${escape(routeHref({ topic: item.topic, phase: step(item) ?? 'theory' }))}">
            <span class="area-chapter-heading"><b>${escape(item.topic)}</b><strong>${escape(title)}</strong></span>
            <span class="area-chapter-status">Chapter ${number} of ${chapters.length} · ${status}</span>
          </a>`;
        }).join('')}
      </section>`;
    return;
  }
  if (phase === 'profile') {
    const fields = profileDraft ?? profile;
    lesson.innerHTML = `
      <header class="lesson-header">
        <h1 tabindex="-1">Your profile</h1>
        <p class="lead">Add a few details to make your study space feel more like yours.</p>
      </header>
      <form id="profile-form" class="panel profile-panel">
        <div class="profile-fields">
          <label>First name
            <input name="firstName" type="text" autocomplete="given-name" maxlength="60" value="${escape(fields.firstName ?? '')}" required>
          </label>
          <label>Last name <span class="muted">(optional)</span>
            <input name="lastName" type="text" autocomplete="family-name" maxlength="60" value="${escape(fields.lastName ?? '')}">
          </label>
          <label class="profile-role">Role <span class="muted">(optional)</span>
            <input name="role" type="text" autocomplete="organization-title" maxlength="80" value="${escape(fields.role ?? '')}" placeholder="e.g. Software engineer">
          </label>
        </div>
        <p class="muted profile-note">Unfinished edits are kept in this browser. Save your profile to update the home page and include these details in your backup.</p>
        <div class="actions">
          <button type="submit" class="primary">Save profile</button>
          <a class="nav-link" data-course="roadmap" href="${escape(routeHref({ page: 'roadmap' }))}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -0.125em" aria-hidden="true" focusable="false">
              <path d="m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9"></path>
            </svg>
            Back to home
          </a>
        </div>
        <p class="profile-status" role="status" aria-live="polite">${escape(profileStatus)}</p>
      </form>`;
    return;
  }
  if (phase === 'review') {
    renderReview();
    return;
  }
  if (phase === 'final' || phase === 'past') {
    lesson.innerHTML = `
      <header class="lesson-header">
        <h1 tabindex="-1">Final assessment</h1>
        <p class="lead">Answer one question from each chapter in shuffled order. Review your answers when you finish.</p>
      </header>
      <section id="panel" class="panel"></section>`;
    const panel = document.querySelector('#panel');
    if (phase === 'past') renderAssessmentSummary(panel, state.assessments[state.assessmentIndex]);
    else renderFinal(panel);
    return;
  }

  const resume = chapters.find(item => item.topic === (state.resume?.topic ?? state.topic) && step(item)) ?? nextChapter();
  const resumePhase = resume?.topic === state.resume?.topic ? state.resume.phase : resume ? step(resume) : null;
  lesson.innerHTML = `
    <header class="lesson-header home-header">
      <div class="home-heading">
        <h1 tabindex="-1">${profile.firstName ? `Hi, ${escape(profile.firstName)}` : 'Welcome to your study space'}</h1>
        <a class="nav-link home-settings-button" data-course="profile" aria-label="Edit profile" title="Edit profile" href="${escape(routeHref({ page: 'profile' }))}">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.1a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.1a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.1a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.1a1.65 1.65 0 0 0-1.5 1z"></path>
          </svg>
        </a>
      </div>
      ${profile.role ? `<p class="home-role muted">${escape(profile.role)}</p>` : ''}
      <p class="lead">Your InterSystems ObjectScript Specialist course is ready whenever you are.</p>
    </header>
    <section class="study-start" aria-label="Continue studying">
      <div>
        <h2>${resume ? 'Continue your course' : 'Ready for the final assessment'}</h2>
        <p class="muted">${resume ? `${escape(resume.title)} · ${phases[resumePhase]}` : 'All chapters are complete. Check your understanding.'}</p>
      </div>
      <div class="actions">
        <a class="nav-link primary" href="${escape(routeHref(resume ? { topic: resume.topic, phase: resumePhase, mode: state.resume?.topic === resume.topic ? state.resume.mode : undefined, question: resumePhase === 'quiz' && state.resume?.topic === resume.topic ? state.resume.question : undefined } : { page: 'final' }))}">${resume ? `Resume · ${escape(resume.topic)} · ${phases[resumePhase]}` : 'Start final assessment'}</a>
        ${chapters.some(missed) ? `<a class="nav-link" href="${escape(routeHref({ page: 'review' }))}">Review missed answers</a>` : ''}
      </div>
    </section>
    <section class="panel study-outline">
      ${renderHomeChapters()}
    </section>
    <div class="actions"><button type="button" data-pdf="course">Download full course PDF</button></div>`;
}

function renderCourseIndex() {
  lesson.innerHTML = `
    <header class="lesson-header">
      <h1 tabindex="-1">Course Index</h1>
      <p class="lead">Explore the exam areas, chapters, and concepts in your course.</p>
    </header>
    <section class="panel gallery-filters" aria-label="Search course">
      <label>Search course<input id="course-search" type="search" placeholder="Topic, chapter, concept or keyword" aria-controls="course-results"></label>
    </section>
    <section id="course-overview" class="panel study-outline">
      <h2>The five exam areas</h2>
      <ul class="exam-areas">${Object.entries(topics).map(([code, name]) => {
        const group = chapters.filter(item => item.topic.startsWith(`${code}.`));
        return `<li>
          <span class="topic-code">${escape(code)}</span>
          <strong>${escape(name)}</strong>
          <span class="muted">${group.filter(item => !step(item)).length}/${group.length} chapters complete</span>
          <span class="muted exam-area-description">${escape(examAreaDescriptions[code])}</span>
        </li>`;
      }).join('')}</ul>
      <h2>How each chapter works</h2>
      <ol class="roadmap">
        <li><strong>Study.</strong> Read the chapter overview, use the diagrams, and open concepts for explanations, code examples, and official references.</li>
        <li><strong>Practice.</strong> Answer the chapter quiz, read why each answer is right or wrong, and retry missed questions from Answer review.</li>
        <li><strong>Apply.</strong> Work through each case and try its variation before opening the solution. Check off the case when you finish.</li>
      </ol>
      <p>After the final assessment, use Answer review to decide what to revisit.</p>
      <div class="actions"><a class="nav-link" data-course="review" href="${escape(routeHref({ page: 'review' }))}">Open answer review</a></div>
    </section>
    <p id="course-count" class="muted" role="status"></p>
    <section id="course-results" class="panel study-outline"></section>`;
  lesson.querySelector('#course-search').value = browseRoutes.index?.q ?? '';
  lesson.querySelector('#course-search').addEventListener('input', () => {
    rememberBrowseRoute({ q: lesson.querySelector('#course-search').value });
    renderCourseResults();
  });
  renderCourseResults();
}

function rememberBrowseRoute(filters) {
  browseRoutes[phase] = { page: phase, ...filters };
  window.history.replaceState(null, '', routeHref(browseRoutes[phase]));
  renderNavigation();
}

function renderCourseResults() {
  const query = lesson.querySelector('#course-search').value;
  lesson.querySelector('#course-overview').hidden = Boolean(query.trim());
  const matches = searchCourse(chapters, query);
  lesson.querySelector('#course-count').textContent = `${matches.length} of ${chapters.length} chapters`;
  lesson.querySelector('#course-results').innerHTML = matches.length
    ? renderHomeChapters(matches, Boolean(query.trim()))
    : '<p>No chapters or concepts match your search. Try another keyword.</p>';
}

function diagramInline(text) {
  return text.split(/(`[^`]+`)/).map(part => markdownText(part.startsWith('`') ? part :
    part.replace(/(?<![\w])(?:##super|\.\.#[A-Za-z]\w*|\.\.[A-Za-z]\w*|\.[A-Za-z]\w*|\$[A-Z][A-Za-z]*|ByRef|ClassMethod|Output|oref)(?!\w)/g, '`$&`'))).join('');
}

function renderDiagramCaption(caption) {
  const summary = caption.match(/^(.*?visual summary of sections? [\d–-]+):\s*(.+)$/);
  return `<div data-diagram-caption>${summary
    ? `<p><strong>${diagramInline(summary[1])}</strong></p><ul>${summary[2].split(/;\s*(?=\d+\.)/)
      .map(item => `<li>${diagramInline(item.replace(/^\d+\.\s*/, ''))}</li>`).join('')}</ul>`
    : `<p>${diagramInline(caption)}</p>`}</div>`;
}

function renderDiagramDescription(description, caption) {
  return `<template data-diagram-details>${renderDiagramCaption(caption)}${description?.length
    ? `<ul data-diagram-explanation>${description.map(text => `<li>${diagramInline(text)}</li>`).join('')}</ul>` : ''}</template>`;
}

function renderDiagrams(diagrams) {
  return `<div class="diagrams">${diagrams.map(({ alt, caption = alt, shortCaption = caption, description, file, width, height }) => {
    const url = escape(packPath(file));
    return `<figure><a href="${url}" target="_blank" rel="noopener" data-image-viewer aria-haspopup="dialog" aria-controls="image-viewer" aria-label="Open ${escape(caption)}">
      <img src="${url}" alt="${escape(alt)}" width="${width}" height="${height}" loading="lazy">
    </a><figcaption>${diagramInline(shortCaption)}</figcaption>${renderDiagramDescription(description, caption)}</figure>`;
  }).join('')}</div>`;
}

function renderGallery() {
  lesson.innerHTML = `
    <header class="lesson-header">
      <h1 tabindex="-1">Gallery</h1>
      <p class="lead">Open an image to zoom or download the original.</p>
    </header>
    <section class="panel gallery-filters" aria-label="Filter images">
      <label>Search images<input id="gallery-search" type="search" placeholder="Caption, chapter or section"></label>
      <label>Chapter<select id="gallery-chapter"><option value="">All chapters</option>${chapters.map(item => `<option value="${escape(item.topic)}">${escape(item.title)}</option>`).join('')}</select></label>
      <label>Course step<select id="gallery-phase"><option value="">All steps</option><option value="theory">Study</option><option value="quiz">Practice</option><option value="cases">Apply</option><option value="glossary">Glossary</option></select></label>
      <p id="gallery-count" class="muted" role="status"></p>
    </section>
    <section class="gallery-downloads" aria-labelledby="gallery-download-title">
      <h2 id="gallery-download-title">Download materials</h2>
      <p class="muted">Select images below or leave all unchecked to download the current results.</p>
      <div class="gallery-actions">
        <button type="button" id="gallery-select-all">Select visible</button>
        <button type="button" id="gallery-clear-selection">Clear selection</button>
      </div>
      <p id="gallery-selection-count" role="status"></p>
      <div class="gallery-actions">
        <button type="button" class="primary" data-pdf="gallery" aria-describedby="gallery-selection-count">Download PDF<small>One document</small></button>
        <button type="button" class="primary" id="gallery-download" aria-describedby="gallery-selection-count">Download ZIP<small>Original images</small></button>
      </div>
      <p id="gallery-download-status" role="status"></p>
    </section>
    <div id="gallery-grid" class="gallery-grid"></div>`;
  lesson.querySelector('#gallery-search').value = browseRoutes.gallery?.q ?? '';
  lesson.querySelector('#gallery-chapter').value = browseRoutes.gallery?.chapter ?? '';
  lesson.querySelector('#gallery-phase').value = browseRoutes.gallery?.step ?? '';
  for (const input of lesson.querySelectorAll('.gallery-filters input, .gallery-filters select')) {
    input.addEventListener('input', () => {
      rememberBrowseRoute({ q: lesson.querySelector('#gallery-search').value,
        chapter: lesson.querySelector('#gallery-chapter').value, step: lesson.querySelector('#gallery-phase').value });
      renderGalleryGrid();
    });
  }
  lesson.querySelector('#gallery-download').addEventListener('click', downloadGallery);
  lesson.querySelector('#gallery-select-all').addEventListener('click', () => {
    for (const item of filteredGallery()) selectedGalleryImages.add(item.file);
    renderGalleryGrid();
  });
  lesson.querySelector('#gallery-clear-selection').addEventListener('click', () => {
    selectedGalleryImages.clear();
    renderGalleryGrid();
  });
  lesson.querySelector('#gallery-grid').addEventListener('change', event => {
    const input = event.target.closest('[data-gallery-select]');
    if (!input) return;
    if (input.checked) selectedGalleryImages.add(input.dataset.gallerySelect);
    else selectedGalleryImages.delete(input.dataset.gallerySelect);
    updateGallerySelection();
  });
  renderGalleryGrid();
}

function currentGalleryDownload(items = galleryItems(chapters), visible = filteredGallery(items)) {
  return galleryDownloadPlan(items, visible, selectedGalleryImages);
}

function updateGallerySelection(plan = currentGalleryDownload()) {
  const zip = lesson.querySelector('#gallery-download');
  lesson.querySelector('#gallery-selection-count').textContent = plan.summary;
  lesson.querySelector('#gallery-clear-selection').disabled = !selectedGalleryImages.size;
  lesson.querySelector('#gallery-select-all').disabled = !plan.canSelect;
  lesson.querySelector('[data-pdf="gallery"]').disabled = !plan.items.length;
  zip.disabled = !plan.items.length || zip.hasAttribute('aria-busy');
  if (!zip.hasAttribute('aria-busy')) lesson.querySelector('#gallery-download-status').textContent = '';
}

async function downloadGallery() {
  const { items, summary } = currentGalleryDownload();
  if (!items.length || !window.confirm(summary + '\nDownload as ZIP?')) return;
  const button = lesson.querySelector('#gallery-download');
  const status = lesson.querySelector('#gallery-download-status');
  button.setAttribute('aria-busy', 'true');
  button.disabled = true;
  status.textContent = `Preparing ZIP with ${items.length} images…`;
  try {
    const files = [];
    for (const item of items) {
      const response = await fetch(packPath(item.file));
      if (!response.ok) throw new Error('An image could not be loaded.');
      files.push({ name: `${item.topic}/${item.file.split('/').at(-1)}`, data: new Uint8Array(await response.arrayBuffer()) });
      status.textContent = `Preparing ZIP: ${files.length} of ${items.length} images…`;
    }
    const url = URL.createObjectURL(createZip(files));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'objectscript-gallery.zip';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status.textContent = `Download started: ${items.length} images in objectscript-gallery.zip.`;
  } catch {
    status.textContent = 'The ZIP could not be created. Please try again.';
  } finally {
    button.removeAttribute('aria-busy');
    if (button.isConnected) button.disabled = !currentGalleryDownload().items.length;
  }
}

function filteredGallery(items = galleryItems(chapters)) {
  const query = lesson.querySelector('#gallery-search').value.trim().toLowerCase();
  const topic = lesson.querySelector('#gallery-chapter').value;
  const selectedPhase = lesson.querySelector('#gallery-phase').value;
  return items.filter(item => (!topic || item.topic === topic) &&
    (!selectedPhase || (selectedPhase === 'glossary' ? item.glossary : selectedPhase === 'quiz' ? item.locations.some(location => location.startsWith('Practice')) : item.phase === selectedPhase)) &&
    `${item.title} ${item.caption} ${item.locations.join(' ')}`.toLowerCase().includes(query));
}

function renderGalleryGrid() {
  const items = galleryItems(chapters);
  const visible = filteredGallery(items);
  lesson.querySelector('#gallery-count').textContent = `Showing ${visible.length} of ${items.length} images`;
  lesson.querySelector('#gallery-grid').innerHTML = visible.length ? visible.map(item => {
    const url = escape(packPath(item.file));
    return `<figure class="gallery-card">
      <a href="${url}" data-image-viewer target="_blank" rel="noopener" aria-haspopup="dialog" aria-controls="image-viewer" aria-label="Open ${escape(item.caption)}">
        <img src="${url}" alt="${escape(item.caption)}" width="${item.width}" height="${item.height}" loading="lazy">
      </a>
      <figcaption>
        <label class="gallery-select"><input type="checkbox" data-gallery-select="${escape(item.file)}" ${selectedGalleryImages.has(item.file) ? 'checked' : ''} aria-label="Select ${escape(item.caption)}"> Select</label>
        <p class="muted">Chapter ${item.chapter} · ${escape(item.title)}</p>
        <p>${diagramInline(item.shortCaption ?? item.caption)}</p>
        <p class="muted">${item.locations.map(escape).join('<br>')}</p>
        <div class="actions">
          <a class="nav-link" data-gallery-file="${escape(item.file)}" data-topic="${escape(item.topic)}" data-phase="${item.phase}" href="${escape(routeHref({ topic: item.topic, phase: item.phase, image: item.file }))}">View in chapter</a>
          <a class="button-link" href="${url}" download>Download</a>
        </div>
      </figcaption>
      ${renderDiagramDescription(item.description, item.caption)}
    </figure>`;
  }).join('') : '<p>No images match these filters. Try another chapter or search term.</p>';
  updateGallerySelection(currentGalleryDownload(items, visible));
}


function renderStudyNotes(markdown, diagrams) {
  if (!markdown?.trim()) return '';
  const lines = markdown.trim().split(/\r?\n/);
  const html = [];
  const inline = value => {
    const code = [];
    const withCodePlaceholders = value.replace(/\x60([^\x60]+)\x60/g, (_, text) => {
      code.push('<code translate="no">' + escape(text) + '</code>');
      return `\uE000${code.length - 1}\uE001`;
    });
    return escape(withCodePlaceholders.replaceAll('-&gt;', '→').replaceAll('&lt;', '<').replaceAll('&gt;', '>'))
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((#topic=T\d+\.\d+)\)/g, '<a href="$2">$1</a>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
        (_, label, url) => '<a href="' + escape(url) + '" target="_blank" rel="noopener">' + escape(label) + ' ↗</a>')
      .replace(/\uE000(\d+)\uE001/g, (_, index) => code[index]);
  };
  const cells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(cell => cell.trim().replaceAll('\\|', '|'));
  const tableSeparator = line => /^\|.*\|$/.test(line.trim()) &&
    cells(line).every(cell => /^:?-{3,}:?$/.test(cell));
  const isBlockStart = index => /^(\x60{3}|#{1,6}\s|[-*]\s|\d+\.\s|\|.*\|$|!\[)/.test(lines[index].trim());
  const bullet = index => lines[index]?.match(/^(\s*)[-*]\s+(.+)$/);
  const unorderedList = (start, indent) => {
    const items = [];
    let index = start;
    while (bullet(index)?.[1].length === indent) {
      const [, , label] = bullet(index++);
      const childIndent = bullet(index)?.[1].length;
      let children = '';
      if (childIndent > indent) {
        [children, index] = unorderedList(index, childIndent);
      }
      items.push('<li>' + inline(label) + children + '</li>');
    }
    return ['<ul>' + items.join('') + '</ul>', index];
  };
  for (let i = 0; i < lines.length;) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    if (line.startsWith('\x60\x60\x60')) {
      const code = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('\x60\x60\x60')) code.push(lines[i++]);
      if (i < lines.length) i++;
      html.push('<pre><code translate="no">' + escape(code.join('\n')) + '</code></pre>');
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const tag = heading[1].length >= 4 ? 'h4' : 'h3';
      html.push('<' + tag + '>' + inline(heading[2]) + '</' + tag + '>');
      i++;
      continue;
    }
    const image = line.match(/^!\[[^\]]+\]\((visual-guide-[\w-]+\.png)\)$/);
    const diagram = image && diagrams.find(({ file }) => file.endsWith(`/${image[1]}`));
    if (diagram) {
      html.push(renderDiagrams([diagram]));
      i++;
      continue;
    }
    if (i + 1 < lines.length && /^\|.*\|$/.test(line) && tableSeparator(lines[i + 1])) {
      const header = cells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\|.*\|$/.test(lines[i].trim())) rows.push(cells(lines[i++]));
      html.push('<div class="study-table-wrap"><table><thead><tr>' +
        header.map(cell => '<th scope="col">' + inline(cell) + '</th>').join('') +
        '</tr></thead><tbody>' + rows.map(row =>
          '<tr>' + row.map(cell => '<td>' + inline(cell) + '</td>').join('') + '</tr>').join('') +
        '</tbody></table></div>');
      continue;
    }
    if (bullet(i)) {
      const [list, end] = unorderedList(i, bullet(i)[1].length);
      html.push(list);
      i = end;
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push('<li>' + inline(lines[i++].trim().replace(/^\d+\.\s+/, '')) + '</li>');
      }
      html.push('<ol>' + items.join('') + '</ol>');
      continue;
    }
    const paragraphLines = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(i)) paragraphLines.push(lines[i++].trim());
    html.push('<p>' + inline(paragraphLines.join(' ')) + '</p>');
  }
  return '<div class="study-notes">' + html.join('') + '</div>';
}

function renderCodeExamples(examples) {
  return examples.map(([title, code, observation]) => `
    <figure class="code-example">
      <figcaption>${escape(title)}</figcaption>
      <pre><code translate="no">${escape(code)}</code></pre>
      ${observation ? `<p>${markdownText(observation)}</p>` : ''}
    </figure>`).join('');
}

function renderTheory(panel) {
  panel.innerHTML = `
    <div class="sections">${chapter.sections.map((section, i) => {
      const examples = studyExamples[`${chapter.topic}/${i + 1}`] ?? [];
      const exampleSummary = examples.length
        ? `${examples.length === 1 ? 'Worked example' : `${examples.length} worked examples`} · ${examples[0][0]} · full notes and examples`
        : `${section.noteExampleCount} code ${section.noteExampleCount === 1 ? 'example' : 'examples'} in the full explanation`;
      return `
      <details class="reading" ${i === 0 ? 'open' : ''}>
        <summary><h2 class="concept-heading">${markdownText(section.title)}
          <small class="summary-note">${escape(exampleSummary)}</small>
        </h2></summary>
        <div class="disclosure-body">
          <p>${markdownText(section.prose)}</p>
          <ul>${section.points.map(point => `<li>${markdownText(point)}</li>`).join('')}</ul>
          ${renderCodeExamples(examples)}
          <details class="reading inset" ${examples.length ? '' : 'open'}>
            <summary>Full explanation and ${section.noteExampleCount} ${section.noteExampleCount === 1 ? 'code example' : 'code examples'}</summary>
            <div class="disclosure-body">${renderStudyNotes(section.detail, chapter.diagrams)}</div>
          </details>
          <div class="documentation">
            <h3>Official documentation</h3>
            <ul>${section.references.map(({ url, label }) => `<li>${link(url, label)}</li>`).join('')}</ul>
          </div>
        </div>
      </details>`;
    }).join('')}</div>
    <details class="reading chapter-diagrams"><summary><h2 class="concept-heading">Chapter diagrams</h2></summary>
      <div class="disclosure-body">${renderDiagrams(chapter.diagrams.filter(diagram => !diagram.glossary))}</div>
    </details>
    <section class="controls-panel" aria-labelledby="chapter-controls-title">
      <h2 id="chapter-controls-title" class="concept-heading">Chapter controls</h2>
      <div class="controls-row">
        <button type="button" class="primary" data-phase="quiz" data-study>${state.studied[chapter.topic] ? 'Go to quiz' : 'Mark as studied and start quiz'}</button>
      </div>
    </section>`;
}

function renderGlossary(panel) {
  const [terms, cards = ''] = chapter.glossary.split(/^### Visual recap$/m);
  panel.innerHTML = `
    <h2 tabindex="-1">Glossary &amp; Cheat Sheet</h2>
    <details class="reading" open><summary>Glossary</summary>
      <div class="disclosure-body">${renderStudyNotes(terms, [])}</div>
    </details>
    <details class="reading"><summary>Visual cards</summary>
      <div class="disclosure-body">${renderStudyNotes(cards, chapter.diagrams.filter(diagram => diagram.glossary))}</div>
    </details>`;
}

function answerOptions(question, selected) {
  return `<ul>${selected.map(index => `<li><strong>${letter(index)}.</strong> ${quizText(question.options[index])}</li>`).join('')}</ul>`;
}

function questionPrompt(question) {
  const lines = question.question.trim().split('\n');
  return lines.findLast(line => line.includes('?'))?.trim() || 'Open question';
}

function renderPracticeReferences() {
  const exampleCount = chapter.quiz.filter(question => question.feedback.example).length;
  const diagramCount = chapter.quiz.filter(question => question.feedback.diagram).length;
  const questions = chapter.quiz.map(question => {
    const { explanation, example, references, diagram } = question.feedback;
    const text = explanation.split('\n\n').map(part => '<p>' + quizInline(part) + '</p>').join('');
    const code = example ? renderCodeExamples([[example.title, example.code, example.note]]) : '';
    const docs = references.map(({ label, url }) => '<li>' + link(url, label) + '</li>').join('');
    const image = diagram ? '<h4>Related diagram</h4>' + renderDiagrams([diagram]) : '';
    return '<details class="reading inset apply-question-reference" data-apply-reference="' + question.id + '">' +
      '<summary>Q' + question.id + ' · ' + escape(questionPrompt(question)) + '</summary>' +
      '<div class="disclosure-body">' +
        '<h4>Practice question</h4><div class="prompt quiz-text">' + quizText(question.question, true) + '</div>' +
        '<h4>Why the answer is correct</h4>' + text + renderOptionReasons(question) + (code ? '<details class="reading inset"><summary>Worked code example</summary>' + code + '</details>' : '') +
        '<h4>Official documentation</h4><ul>' + docs + '</ul>' + image +
      '</div></details>';
  }).join('');
  const counts = chapter.quiz.length + ' questions' +
    (exampleCount ? ' · ' + exampleCount + ' code examples' : '') +
    (diagramCount ? ' · ' + diagramCount + ' diagrams' : '');
  return '<details class="reading apply-question-reference-group">' +
    '<summary><span>Practice explanations, examples and sources<small class="summary-note">' + counts + '</small></span></summary>' +
    '<div class="disclosure-body">' +
      '<p>Question-by-question explanations from Practice are collected here for review. Open a question to see the expected answer, why the alternatives do not apply, code examples when available, official documentation and related diagrams.</p>' +
      questions +
    '</div></details>';
}

function questionExplanation(question) {
  const { explanation, example, references, diagram } = question.feedback;
  return `
    <h3>Answer explanation</h3>
    ${explanation.split('\n\n').map(paragraph => `<p>${quizInline(paragraph)}</p>`).join('')}
    ${renderOptionReasons(question)}
    ${example ? `<details class="reading inset"><summary>Worked code example</summary>${renderCodeExamples([[example.title, example.code, example.note]])}</details>` : ''}
    <h3>Official documentation</h3>
    <ul>${references.map(({ label, url }) => `<li>${link(url, label)}</li>`).join('')}</ul>
    ${diagram ? `<details class="reading inset">
      <summary>See the practice diagram</summary>
      <div class="disclosure-body">${renderDiagrams([diagram])}</div>
    </details>` : ''}`;
}

function renderOptionReasons(question) {
  const rows = Object.entries(question.feedback.alternatives).map(([letter, reason]) =>
    `<div><dt>${letter}:</dt><dd>${escape(reason)}</dd></div>`).join('');
  return `<section class="reason-section"><h4>Why are the other answers incorrect?</h4><dl class="option-reasons">${rows}</dl></section>`;
}

function answerDetails(question, attempts) {
  const last = attempts.at(-1);
  const passed = passedAnswer(last);
  const outcome = passed ? 'Correct' : 'Incorrect';
  const recovered = passed && attempts.some(attempt => !passedAnswer(attempt));
  const prompt = questionPrompt(question);
  return `<details class="reading">
    <summary>Q${question.id} · ${outcome}${recovered ? ' on retry' : ''} · ${escape(prompt)}</summary>
    <div class="disclosure-body">
      <div class="prompt quiz-text">${quizText(question.question, true)}</div>
      <h3>Your answers</h3>
      <ol class="attempts">${attempts.map(attempt => `<li>
        <strong class="${passedAnswer(attempt) ? 'correct-text' : 'incorrect-text'}">${passedAnswer(attempt) ? 'Correct' : 'Incorrect'}</strong>
        ${typeof attempt === 'boolean' ? ' · Earlier result. The selected options were not recorded.' : answerOptions(question, attempt.selected)}
      </li>`).join('')}</ol>
      <h3>Expected answer</h3>
      ${answerOptions(question, question.correct)}
      ${questionExplanation(question)}
      ${chapter && chapter.quiz.includes(question) ? '<p class="muted">This explanation is also collected in Apply.</p><button type="button" data-phase="cases" data-apply-question="' + question.id + '">Find this explanation in Apply</button>' : ''}
    </div>
  </details>`;
}

function renderReview() {
  const groups = chapters.map(item => ({ item, answers: reviewItems(item, state), errors: missed(item) }))
    .sort((a, b) => b.errors - a.errors);
  const answered = groups.reduce((total, group) => total + group.answers.length, 0);
  const errors = groups.reduce((total, group) => total + group.errors, 0);
  const total = chapters.reduce((count, item) => count + item.quiz.length, 0);
  lesson.innerHTML = `
    <header class="lesson-header">
      <h1 tabindex="-1">Answer review</h1>
      <p class="lead">Compare your choices with the answers and see which chapters need another look.</p>
    </header>
    <section class="panel">
      <h2 tabindex="-1">Chapter quiz results</h2>
      <p class="result-line"><strong class="correct-text">${answered - errors} correct</strong>
        <strong class="incorrect-text">${errors} incorrect</strong><span>${total - answered} unanswered</span></p>
      <p>The totals count your latest answer to each question. Chapters with the most mistakes appear first. Open any question to see every attempt.</p>
      ${!answered ? '<p>No quiz answers yet. Start a chapter quiz to build your review list.</p>' : ''}
      ${groups.filter(group => group.answers.length).map(({ item, answers, errors }) => `<details class="reading">
        <summary>${escape(item.title)} · ${answers.length - errors} correct · ${errors} incorrect · ${item.quiz.length - answers.length} unanswered</summary>
        <div class="disclosure-body">
          <div class="actions">
            <a class="nav-link" data-topic="${item.topic}" data-phase="theory" href="${escape(routeHref({ topic: item.topic, phase: 'theory' }))}">Review theory</a>
            ${errors ? `<a class="nav-link" data-topic="${item.topic}" data-phase="quiz" data-mode="review" href="${escape(routeHref({ topic: item.topic, phase: 'quiz', mode: 'review' }))}">Retry missed questions</a>` : ''}
          </div>
          ${[...answers].sort((a, b) => Number(a.passed) - Number(b.passed))
            .map(({ question, attempts }) => answerDetails(question, attempts)).join('')}
        </div>
      </details>`).join('')}
      <div class="actions">
        <a class="nav-link" data-course="roadmap" href="${escape(routeHref({ page: 'roadmap' }))}">Back to study plan</a>
        <a class="nav-link" data-course="final" href="${escape(routeHref({ page: 'final' }))}">Final assessment results</a>
      </div>
      ${state.assessments.length ? `<h3>Past assessments</h3>
        <ol class="roadmap">${state.assessments.map((final, index) => `<li><a class="nav-link" href="${escape(routeHref({ page: 'past', assessment: index }))}">
          Attempt ${index + 1} · ${final.answers.filter(passedAnswer).length}/${final.refs.length} correct
        </a></li>`).join('')}</ol>` : ''}
    </section>`;
}

function quizInline(text) {
  const parts = text.split(/(##class\([^)]+\)(?:\.[%\w]+)*|(?:\${1,3}|%|\^(?:\|\|)?|\.\.?#?)[A-Za-z]\w*(?:\.\w+)*\*?|<[A-Z]+>)/g);
  return parts.map((part, i) => i % 2 ? `<code translate="no">${escape(part)}</code>` : escape(part)).join('');
}

function quizText(text, allowTables = false) {
  return quizBlocks(text).map(block => {
    if (allowTables && block.table) {
      const { head, rows } = block.table;
      return `<div class="quiz-table" role="region" aria-label="Question table" tabindex="0"><table>
        <thead><tr>${head.map(cell => `<th scope="col">${quizInline(cell)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${quizInline(label)}</th>
          ${cells.map(cell => `<td>${quizInline(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`;
    }
    if (block.code) return `<code class="quiz-code" translate="no">${escape(block.text)}</code>`;
    return `<span class="quiz-prose">${quizInline(block.text)}</span>`;
  }).join('');
}

function practiceAnswer(id) {
  return checked.get(id) ?? (practiceMode === 'learn' ? state.history[chapter.topic]?.[id]?.at(-1) : undefined);
}

function renderQuestionNav(panel, final) {
  const questions = final ? final.refs : chapter.quiz;
  const index = final ? final.cursor : cursor;
  const count = final ? assessmentAnswered(final) : attempted(chapter);
  const errors = final ? 0 : missed(chapter);
  panel.querySelector('.question-picker').innerHTML = `
    <p class="session-status">${count} of ${questions.length} answered${errors ? ` · ${errors} to review` : ''}</p>
    <div class="question-numbers">${questions.map((item, i) => {
      const answered = final ? final.answers[i] != null : Object.hasOwn(results(chapter), item.id);
      const needsReview = !final && results(chapter)[item.id] === false;
      const number = final ? i + 1 : item.id;
      const status = needsReview ? 'to review' : answered ? 'answered' : '';
      return `<button type="button" data-question="${i}" ${i === index ? 'aria-current="step"' : ''}
        class="${needsReview ? 'needs-review' : answered ? 'answered' : ''}" aria-label="Question ${number}${status ? `, ${status}` : ''}">${number}</button>`;
    }).join('')}</div>`;
  if (final) panel.querySelector('[data-finish-final]').disabled = count !== questions.length;
}

function renderQuizSummary(panel) {
  const errors = missed(chapter);
  const remaining = chapter.quiz.length - attempted(chapter);
  panel.innerHTML = `
    <h2 tabindex="-1">Chapter quiz summary</h2>
    <p>${attempted(chapter)} of ${chapter.quiz.length} questions answered.
      ${errors ? `${errors} to review.` : remaining ? '' : 'All of your latest answers are correct.'}
    </p>
    <div class="actions">
      <button type="button" class="primary" data-question="${cursor}">Back to questions</button>
      ${errors ? `<a class="nav-link" href="${escape(routeHref({ topic: chapter.topic, phase: 'quiz', mode: 'review' }))}">Retry missed questions</a>` : ''}
      <a class="nav-link" data-phase="cases" href="${escape(routeHref({ phase: 'cases', topic: chapter.topic }))}">Open worked cases</a>
      <a class="nav-link" data-course="review" href="${escape(routeHref({ page: 'review' }))}">Open answer review</a>
      ${!remaining ? `<a class="nav-link" href="${escape(routeHref({ topic: chapter.topic, phase: 'quiz', mode: 'repeat' }))}">Retake full quiz</a>` : ''}
      ${!errors && chapters.some(missed) ? '<button type="button" data-review-next>Review next chapter</button>' : ''}
    </div>`;
  focusQuestion(panel);
}

function focusQuestion(panel) {
  const heading = panel.querySelector('h2');
  heading.focus({ preventScroll: true });
  panel.scrollIntoView({ block: 'start' });
}

function renderQuiz(panel, final = null) {
  const index = final ? final.cursor : cursor;
  const ref = final?.refs[index];
  const item = ref ? chapters.find(candidate => candidate.topic === ref.topic) : chapter;
  const question = ref ? item.quiz.find(q => q.id === ref.id) : item.quiz[index];
  const { id, options, type, correct } = question;
  const attempt = final ? final.answers[index] : drafts.has(id) ? undefined : practiceAnswer(id);
  const selected = attempt?.selected ?? (final ? [] : drafts.get(id) ?? []);
  const graded = !final && attempt !== undefined;
  const inputType = type === 'multiple' ? 'checkbox' : 'radio';

  panel.innerHTML = `
    <nav class="question-picker" aria-label="Jump to question"></nav>
    <div class="question-meta">
      <h2 tabindex="-1">Question ${final ? index + 1 : id}</h2>
      ${!final && practiceMode !== 'review' && missed(chapter) ? `<a class="nav-link" href="${escape(routeHref({ topic: chapter.topic, phase: 'quiz', mode: 'review' }))}">Retry missed questions</a>` : ''}
    </div>
    <div class="question-prompt quiz-text">${quizText(question.question, true)}</div>
    <form autocomplete="off">
      <fieldset ${graded ? 'disabled' : ''}>
        <legend>${type === 'multiple' ? 'Select all correct answers.' : 'Select one answer.'}</legend>
        ${options.map((option, i) => `<label class="option">
          <input type="${inputType}" name="option" value="${i}" ${selected.includes(i) ? 'checked' : ''}>
          <span class="letter">${letter(i)}</span><span class="quiz-text">${quizText(option)}</span>
        </label>`).join('')}
      </fieldset>
      <p class="validation" role="alert"></p>
      ${graded ? `<section class="feedback ${passedAnswer(attempt) ? 'passed' : 'retry'}">
        <p class="feedback-status" tabindex="-1">${passedAnswer(attempt) ? 'Correct' : 'Incorrect'}. Expected ${correct.map(letter).join(', ')}.</p>
        ${questionExplanation(question)}
      </section>` : ''}
      <section class="controls-panel" aria-labelledby="quiz-controls-title">
        <h3 id="quiz-controls-title">${final ? 'Assessment controls' : 'Quiz controls'}</h3>
        <div class="controls-row">
          ${final ? '<button type="button" class="primary" data-finish-final>Finish assessment</button>'
            : graded ? '<button type="button" data-edit-answer>Edit answer</button>'
            : '<button type="submit" class="primary">Check answer</button>'}
          <nav class="controls-row" aria-label="Question navigation">
            ${index > 0 ? `<button type="button" data-question="${index - 1}">Previous question</button>` : ''}
            ${index + 1 < (final?.refs ?? chapter.quiz).length ? `<button type="button" data-question="${index + 1}">Next question</button>` : ''}
            ${final ? '' : '<button type="button" data-quiz-summary>Quiz summary</button>'}
          </nav>
        </div>
        ${final ? '<p class="muted">Your choices save as you go. Answer every question to finish.</p>' : ''}
      </section>
    </form>`;
  renderQuestionNav(panel, final);

  const form = panel.querySelector('form');
  const selection = () => new FormData(form).getAll('option').map(Number);
  form.addEventListener('change', () => {
    const chosen = selection();
    form.querySelector('.validation').textContent = '';
    if (!final) {
      drafts.set(id, chosen);
      state.drafts[chapter.topic] = Object.fromEntries(drafts);
      save();
      renderNavigation();
      return;
    }
    final.answers[index] = chosen.length ? { passed: correctSelection(correct, chosen), selected: chosen } : null;
    save();
    renderQuestionNav(panel, final);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (final || graded) return;
    const chosen = selection();
    if (!chosen.length) {
      form.querySelector('.validation').textContent = 'Select at least one answer before submitting.';
      form.querySelector('input').focus();
      return;
    }
    const answer = { passed: correctSelection(correct, chosen), selected: chosen };
    recordPractice(state, chapter.topic, id, answer);
    drafts.delete(id);
    state.drafts[chapter.topic] = Object.fromEntries(drafts);
    checked.set(id, answer);
    save();
    renderNavigation();
    renderQuiz(panel);
    panel.querySelector('.feedback-status').focus();
  });
}

function renderFinal(panel) {
  const final = state.final;
  if (!final) {
    const left = chapters.filter(step).length;
    panel.innerHTML = `
      <h2 tabindex="-1">Before you start</h2>
      <p>${chapters.length} single- or multiple-answer questions from the Study Pack.
        At the end, review your results by exam area and compare your choices with the solutions.</p>
      ${left ? `<p>You have ${left} chapters left. Resume the study plan to pick up at the first unfinished step.</p>` : ''}
      <div class="actions">
        ${left ? '<button type="button" class="primary" data-continue>Resume study plan</button>' : ''}
        ${chapters.some(missed) ? '<button type="button" data-review-next>Retry missed questions</button>' : ''}
        <button type="button" ${left ? '' : 'class="primary"'} data-start-final>Start assessment</button>
      </div>`;
    return;
  }

  if (!assessmentComplete(final)) {
    final.submitted ??= false;
    final.cursor ??= Math.max(0, final.refs.findIndex((_, i) => final.answers[i] == null));
    renderQuiz(panel, final);
    return;
  }
  renderAssessmentSummary(panel, final);
}

function renderAssessmentSummary(panel, final) {
  const correct = final.answers.filter(passedAnswer).length;
  const ordered = final.refs.map((ref, index) => ({ ref, attempt: final.answers[index] }))
    .sort((a, b) => Number(passedAnswer(a.attempt)) - Number(passedAnswer(b.attempt)));
  panel.innerHTML = `
    <h2 tabindex="-1">${phase === 'past' ? `Assessment attempt ${state.assessmentIndex + 1}` : 'Assessment results'}</h2>
    <p class="result-line"><strong class="correct-text">${correct} correct</strong>
      <strong class="incorrect-text">${final.refs.length - correct} incorrect</strong></p>
    <ul class="roadmap">${Object.entries(topics).map(([code, name]) => {
      const area = final.answers.filter((_, i) => final.refs[i].topic.startsWith(`${code}.`));
      return `<li><strong>${code} · ${name}</strong> · ${area.filter(passedAnswer).length}/${area.length} correct</li>`;
    }).join('')}</ul>
    <h3>Review your answers</h3>
    ${ordered.map(({ ref, attempt }) => {
      const item = chapters.find(candidate => candidate.topic === ref.topic);
      const question = item.quiz.find(q => q.id === ref.id);
      return `<section class="assessment-item">
        <div class="result-line"><strong>${escape(item.title)}</strong>
          <a class="nav-link" data-topic="${item.topic}" data-phase="theory" href="${escape(routeHref({ topic: item.topic, phase: 'theory' }))}">Review theory</a></div>
        ${answerDetails(question, [attempt])}
      </section>`;
    }).join('')}
    <div class="actions">
      ${phase === 'final' ? '<button type="button" data-start-final>Start a new assessment</button>' : `<a class="nav-link" href="${escape(routeHref({ page: 'final' }))}">Current assessment</a>`}
      <a class="nav-link" data-course="review" href="${escape(routeHref({ page: 'review' }))}">Open answer review</a>
    </div>`;
}

function renderCases(panel) {
  const errors = missed(chapter);
  const additionalPanels = chapter.panels.slice(chapter.cases.length);
  const extraExamples = additionalPanels.map(item => diagramExamples[`${chapter.topic}/${item.title}`] ?? []);
  const codeCount = extraExamples.flat().length;
  panel.innerHTML = `
    <h2 tabindex="-1">Apply</h2>
    <p>Use what you learned in a worked case. Predict the outcome, check your reasoning, then try a variation.</p>
    <div class="case-toolbar"><h3>Worked cases</h3><span id="case-progress" role="status"></span><button type="button" data-complete-cases>Mark all complete</button></div>
    <p id="case-draft-status" class="muted" role="status"></p>
    ${chapter.cases.map((item, i) => {
      const [challenge, solution] = variations[chapter.topic][i];
      return `<details class="reading" ${i === 0 ? 'open' : ''}>
        <summary>Case ${i + 1}. ${escape(item.title)}</summary>
        <div class="disclosure-body">
          <p>${markdownText(caseFocus[chapter.topic][i])}</p>
          ${item.code ? `<pre><code translate="no">${escape(item.code)}</code></pre>` : ''}
          <label class="case-response">1. Predict the outcome
            <textarea data-case-draft="${i}/prediction" rows="3" placeholder="Predict the output or outcome, and explain why.">${escape(readCaseDraft(`${i}/prediction`))}</textarea>
          </label>
          <details class="reading inset"><summary>2. Check your reasoning</summary>
            <div class="disclosure-body">
              ${paragraph(item.example)}
              ${paragraph(item.reason)}
            </div>
          </details>
          <h3>3. Try a variation</h3>
          <p>${markdownText(challenge)}</p>
          <label class="case-response">Your variation solution<textarea data-case-draft="${i}/variation" rows="3" placeholder="Write your approach before revealing the solution.">${escape(readCaseDraft(`${i}/variation`))}</textarea></label>
          <details class="reading inset"><summary>Variation solution</summary>
            <div class="disclosure-body"><p>${markdownText(solution)}</p></div>
          </details>
          <label class="case-done">
            <input type="checkbox" data-case="${i}" ${state.worked[chapter.topic]?.[item.file] ? 'checked' : ''}>
            <span>Mark case complete</span>
          </label>
          <div class="case-quiz">
            <h3>Practice the same skill in the quiz</h3>
            <p>Use these questions to check whether you can apply the skill you just practiced.</p>
            <div class="case-questions">${item.qs.map(id => `
              <button type="button" data-case-question="${id}" aria-label="Open question ${id} in Practice">Q${id}</button>
            `).join('')}</div>
          </div>
        </div>
      </details>`;
    }).join('')}
    <details class="reading apply-library"><summary>Reference material</summary><div class="disclosure-body">
    ${renderPracticeReferences()}
    <h3>Exercise diagrams</h3>
    ${renderDiagrams(chapter.exerciseDiagrams)}
    <details class="reading"><summary><span>Examples behind the diagrams
      <small class="summary-note">${additionalPanels.length} explanations${codeCount ? ` and ${codeCount} code ${codeCount === 1 ? 'example' : 'examples'}` : ''}</small>
    </span></summary>
      <div class="disclosure-body">
        ${additionalPanels.map((item, i) => `<section class="diagram-example">
          <h3>${escape(item.title)}</h3>
          <h4>Walkthrough</h4>
          <p>${markdownText(item.example)}</p>
          <h4>How to reason it through</h4>
          <p>${markdownText(item.reason)}</p>
          ${renderCodeExamples(extraExamples[i])}
        </section>`).join('')}
      </div>
    </details>
    <details class="reading"><summary>Chapter note</summary>
      <div class="disclosure-body"><p>${markdownText(guides[chapter.topic][1])}</p></div>
    </details>
    </div></details>
    <div class="actions">
      ${attempted(chapter) < chapter.quiz.length ? `<a class="nav-link primary" href="${escape(routeHref({ topic: chapter.topic, phase: 'quiz' }))}">Finish quiz</a>` : ''}
      ${errors ? `<a class="nav-link" href="${escape(routeHref({ topic: chapter.topic, phase: 'quiz', mode: 'review' }))}">Retry missed questions</a>` : ''}
      <button type="button" class="primary" data-continue id="continue-after-cases" hidden></button>
    </div>`;
  renderCaseProgress();
}

function renderCaseProgress() {
  const completed = completedCases(chapter);
  const next = nextChapter();
  const button = document.querySelector('#continue-after-cases');
  document.querySelector('#case-progress').textContent = `${completed}/${chapter.cases.length} cases complete`;
  button.hidden = completed < chapter.cases.length;
  const completeAll = lesson.querySelector('[data-complete-cases]');
  completeAll.disabled = completed === chapter.cases.length;
  completeAll.textContent = completeAll.disabled ? 'All cases complete' : 'Mark all complete';
  button.textContent = next ? `Continue · ${next.topic} · ${phases[step(next)]}` : 'Go to final assessment';
}

function readCaseDraft(field) {
  try { return localStorage.getItem(`objectscript-case-draft/${chapter.topic}/${field}`) ?? ''; }
  catch { return ''; }
}

lesson.addEventListener('input', event => {
  const field = event.target.closest('textarea[data-case-draft]');
  if (!field) return;
  const status = lesson.querySelector('#case-draft-status');
  try {
    localStorage.setItem(`objectscript-case-draft/${chapter.topic}/${field.dataset.caseDraft}`, field.value);
    status.textContent = 'Your working notes are saved in this browser. Progress backups do not include these notes.';
  } catch {
    status.textContent = 'The browser could not save these working notes. Copy them before leaving this page.';
  }
});

lesson.addEventListener('toggle', event => {
  const details = event.target;
  if (!details.matches?.('details[data-home-area]')) return;
  const code = details.dataset.homeArea;
  if (details.open) {
    if (!state.openTopics.includes(code)) state.openTopics.push(code);
  } else state.openTopics = state.openTopics.filter(area => area !== code);
  save();
}, true);

lesson.addEventListener('input', event => {
  const form = event.target.closest('#profile-form');
  if (!form) return;
  profileDraft = Object.fromEntries(new FormData(form));
  try {
    localStorage.setItem(profileStorageKey + '-draft', JSON.stringify(profileDraft));
    form.querySelector('.profile-status').textContent = 'Edits kept in this browser. Save profile when ready.';
  } catch {
    form.querySelector('.profile-status').textContent = 'Edits kept until you close this page. Save profile before leaving.';
  }
});

lesson.addEventListener('submit', event => {
  if (event.target.id !== 'profile-form') return;
  event.preventDefault();
  const form = new FormData(event.target);
  profile = {
    firstName: String(form.get('firstName') ?? '').trim(),
    lastName: String(form.get('lastName') ?? '').trim(),
    role: String(form.get('role') ?? '').trim(),
  };
  try {
    localStorage.setItem(profileStorageKey, JSON.stringify(profile));
    profileDraft = undefined;
    localStorage.removeItem(profileStorageKey + '-draft');
    profileStatus = 'Profile saved in this browser.';
  } catch {
    profileStatus = 'The browser could not save your profile.';
  }
  render();
});

lesson.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-copy-code')) {
    const block = button.closest('.code-block');
    const status = block.querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(block.querySelector('code').textContent);
      button.innerHTML = copiedIcon;
      button.title = 'Copied';
      button.setAttribute('aria-label', 'Copied');
      status.textContent = 'Code copied';
      window.setTimeout(() => {
        button.innerHTML = copyIcon;
        button.title = 'Copy code';
        button.setAttribute('aria-label', 'Copy code');
        status.textContent = '';
      }, 2000);
    } catch {
      status.textContent = 'Select the code and copy it manually';
      button.title = status.textContent;
    }
  } else if (button.hasAttribute('data-retry')) {
    window.location.reload();
  } else if (button.dataset.pdf) {
    const scope = button.dataset.pdf;
    if (scope === 'gallery') {
      const { items } = currentGalleryDownload();
      if (items.length) downloadPdf(galleryPdf(items));
    } else if (scope === 'course') downloadPdf(coursePdf(chapters));
    else if (chapter) downloadPdf(chapterPdf(chapter, scope));
  } else if (button.hasAttribute('data-complete-cases')) {
    state.worked[chapter.topic] ??= {};
    for (const item of chapter.cases) state.worked[chapter.topic][item.file] = true;
    lesson.querySelectorAll('input[data-case]').forEach(input => { input.checked = true; });
    save();
    renderCaseProgress();
    renderNavigation();
  } else if (button.dataset.applyQuestion !== undefined) {
    const targetChapter = chapter;
    const questionId = Number(button.dataset.applyQuestion);
    openChapter(targetChapter, 'cases');
    const reference = lesson.querySelector('[data-apply-reference="' + questionId + '"]');
    const group = reference?.closest('.apply-question-reference-group');
    if (group) group.open = true;
    const library = reference?.closest('.apply-library');
    if (library) library.open = true;
    if (reference) {
      reference.open = true;
      reference.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
      reference.querySelector('summary')?.focus({ preventScroll: true });
    }
  } else if (button.hasAttribute('data-continue')) {
    continueCourse();
  } else if (button.hasAttribute('data-review-next')) {
    openChapter(chapters.find(missed), 'quiz', 'review');
  } else if (button.dataset.caseQuestion !== undefined) {
    openChapter(chapter, 'quiz', 'learn', Number(button.dataset.caseQuestion));
    focusQuestion(document.querySelector('#panel'));
  } else if (button.dataset.question !== undefined) {
    const panel = document.querySelector('#panel');
    const index = Number(button.dataset.question);
    const final = phase === 'final' ? state.final : null;
    if (final) {
      final.cursor = index;
      save();
    } else {
      cursor = index;
      state.resume = { topic: chapter.topic, phase, mode: practiceMode, question: chapter.quiz[cursor].id };
      save();
      window.history.pushState(null, '', routeHref(state.resume));
    }
    renderQuiz(panel, final);
    focusQuestion(panel);
  } else if (button.hasAttribute('data-edit-answer')) {
    const id = chapter.quiz[cursor].id;
    drafts.set(id, practiceAnswer(id)?.selected ?? []);
    state.drafts[chapter.topic] = Object.fromEntries(drafts);
    save();
    const panel = document.querySelector('#panel');
    renderQuiz(panel);
    panel.querySelector('input:checked, input').focus();
  } else if (button.hasAttribute('data-quiz-summary')) {
    renderQuizSummary(document.querySelector('#panel'));
  } else if (button.hasAttribute('data-finish-final')) {
    if (assessmentAnswered(state.final) !== state.final.refs.length) return;
    state.final.submitted = true;
    save();
    render();
  } else if (button.hasAttribute('data-start-final')) {
    if (state.final && assessmentComplete(state.final)) state.assessments.push(state.final);
    state.final = { refs: finalQuestionRefs(chapters), answers: [], submitted: false };
    openCourse('final');
  } else if (button.dataset.phase) {
    if (button.hasAttribute('data-study')) state.studied[chapter.topic] = true;
    openChapter(chapter, button.dataset.phase, button.dataset.mode);
  }
});

lesson.addEventListener('change', event => {
  const input = event.target.closest('input[data-case]');
  if (!input) return;
  state.worked[chapter.topic] ??= {};
  state.worked[chapter.topic][chapter.cases[Number(input.dataset.case)].file] = input.checked;
  save();
  renderCaseProgress();
  renderNavigation();
});

try {
  chapters = await loadCourse(async path => {
    const response = await fetch(packPath(path), { cache: 'no-cache' });
    if (!response.ok) throw new Error(`${path} (${response.status})`);
    return response.text();
  });
  const previous = chapters.find(item => item.topic === state.topic);
  if (!restoreRoute()) {
    if (window.location.hash && window.location.hash !== '#lesson') {
      window.history.replaceState(null, '', routeHref({ page: 'roadmap' }));
      openCourse('roadmap');
    }
    else if (previous && Object.hasOwn(phases, state.phase)) openChapter(previous, state.phase);
    else if (state.phase === 'past' && state.assessments[state.assessmentIndex]) openCourse('past');
    else if (state.phase === 'area' && Object.hasOwn(topics, state.area)) openArea(state.area);
    else openCourse(['final', 'review', 'profile', 'gallery', 'index'].includes(state.phase) ? state.phase : 'roadmap');
  }
} catch (error) {
  lesson.innerHTML = `<h1 tabindex="-1">Could not load the Study Pack</h1><p>${window.location.protocol === 'file:' ? 'Open the tutor through a local web server using the launch instructions in the README.' : 'Check your connection and try again. Your saved study progress is still in this browser.'}</p><button type="button" data-retry>Try again</button>`;
  console.error(error);
}

const backupFormat = 'objectscript-certification-tutor-progress';
const backupVersion = 1;

function progressSnapshot() {
  const keys = ['results', 'studied', 'worked', 'history', 'assessments', 'openTopics', 'topic', 'phase', 'area', 'assessmentIndex', 'final', 'sidebarOpen', 'drafts', 'resume'];
  return {
    ...Object.fromEntries(keys.filter(key => Object.hasOwn(state, key)).map(key => [key, state[key]])),
    profile: { firstName: profile.firstName ?? '', lastName: profile.lastName ?? '', role: profile.role ?? '' },
  };
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isValidAttempt(attempt, question) {
  if (typeof attempt === 'boolean') return true;
  return isRecord(attempt) && typeof attempt.passed === 'boolean' && Array.isArray(attempt.selected) &&
    attempt.selected.length > 0 && attempt.selected.every(index => Number.isInteger(index) && index >= 0 && index < question.options.length) &&
    new Set(attempt.selected).size === attempt.selected.length;
}

function validateProgressBackup(backup) {
  if (!isRecord(backup) || backup.format !== backupFormat || backup.version !== backupVersion || !isRecord(backup.progress)) return null;
  const saved = backup.progress;
  if (!isRecord(saved.results) || !isRecord(saved.studied) || !isRecord(saved.worked) || !isRecord(saved.history) ||
      !Array.isArray(saved.assessments) || !Array.isArray(saved.openTopics)) return null;

  const byTopic = new Map(chapters.map(item => [item.topic, {
    questions: new Map(item.quiz.map(question => [String(question.id), question])),
    cases: new Set(item.cases.map(exercise => exercise.file)),
  }]));
  const validTopicMap = (value, validate) => isRecord(value) && Object.entries(value).every(([topic, entries]) => {
    const known = byTopic.get(topic);
    return Boolean(known && validate(entries, known));
  });
  const validResults = validTopicMap(saved.results, (entries, known) => isRecord(entries) && Object.entries(entries).every(([id, passed]) => known.questions.has(id) && typeof passed === 'boolean'));
  const validHistory = validTopicMap(saved.history, (entries, known) => isRecord(entries) && Object.entries(entries).every(([id, attempts]) =>
    known.questions.has(id) && Array.isArray(attempts) && attempts.every(attempt => isValidAttempt(attempt, known.questions.get(id)))));
  const validStudied = validTopicMap(saved.studied, value => typeof value === 'boolean');
  const validDrafts = saved.drafts === undefined || validTopicMap(saved.drafts, (entries, known) => isRecord(entries) &&
    Object.entries(entries).every(([id, selected]) => {
      const question = known.questions.get(id);
      return question && Array.isArray(selected) && new Set(selected).size === selected.length &&
        selected.every(index => Number.isInteger(index) && index >= 0 && index < question.options.length);
    }));
  const validResume = saved.resume === undefined || (isRecord(saved.resume) && byTopic.has(saved.resume.topic) && Object.hasOwn(phases, saved.resume.phase) &&
    (saved.resume.question === undefined || byTopic.get(saved.resume.topic).questions.has(String(saved.resume.question))) &&
    (saved.resume.mode === undefined || ['learn', 'review', 'repeat'].includes(saved.resume.mode)));
  const validWorked = validTopicMap(saved.worked, (entries, known) => isRecord(entries) && Object.entries(entries).every(([file, done]) => known.cases.has(file) && typeof done === 'boolean'));
  if (!validResults || !validHistory || !validStudied || !validWorked || !validDrafts || !validResume || !saved.openTopics.every(topic => Object.hasOwn(topics, topic))) return null;
  const validProfile = saved.profile === undefined || (isRecord(saved.profile) &&
    typeof saved.profile.firstName === 'string' && saved.profile.firstName.length <= 60 &&
    (saved.profile.lastName === undefined || (typeof saved.profile.lastName === 'string' && saved.profile.lastName.length <= 60)) &&
    (saved.profile.role === undefined || (typeof saved.profile.role === 'string' && saved.profile.role.length <= 80)) &&
    Object.keys(saved.profile).every(key => ['firstName', 'lastName', 'role'].includes(key)));
  if (!validProfile || (saved.area !== undefined && !Object.hasOwn(topics, saved.area)) ||
      (saved.phase === 'area' && !Object.hasOwn(topics, saved.area))) return null;

  const validFinal = final => {
    if (!isRecord(final) || !Array.isArray(final.refs) || !Array.isArray(final.answers) || final.refs.length !== final.answers.length ||
        (final.submitted !== undefined && typeof final.submitted !== 'boolean') ||
        (final.cursor !== undefined && (!Number.isInteger(final.cursor) || final.cursor < 0 || final.cursor >= final.refs.length))) return false;
    return final.refs.every((ref, index) => {
      if (!isRecord(ref) || typeof ref.topic !== 'string') return false;
      const question = byTopic.get(ref.topic)?.questions.get(String(ref.id));
      const answer = final.answers[index];
      return Boolean(question && (answer === null || isValidAttempt(answer, question)));
    });
  };
  if (!saved.assessments.every(validFinal) || (saved.final !== undefined && !validFinal(saved.final))) return null;
  if (saved.topic !== undefined && !byTopic.has(saved.topic)) return null;
  if (saved.phase !== undefined && !['theory', 'quiz', 'cases', 'glossary', 'roadmap', 'review', 'final', 'past', 'profile', 'area', 'gallery', 'index'].includes(saved.phase)) return null;
  if (saved.assessmentIndex !== undefined && (!Number.isInteger(saved.assessmentIndex) || saved.assessmentIndex < 0 || saved.assessmentIndex >= saved.assessments.length)) return null;
  if (saved.sidebarOpen !== undefined && typeof saved.sidebarOpen !== 'boolean') return null;

  const restored = Object.fromEntries(['results', 'studied', 'worked', 'history', 'assessments', 'openTopics', 'topic', 'phase', 'area', 'assessmentIndex', 'final', 'sidebarOpen', 'drafts', 'resume']
    .filter(key => Object.hasOwn(saved, key)).map(key => [key, saved[key]]));
  if (saved.profile !== undefined) restored.profile = {
    firstName: saved.profile.firstName ?? '', lastName: saved.profile.lastName ?? '', role: saved.profile.role ?? '',
  };
  return restored;
}

exportProgress.addEventListener('click', () => {
  const backup = { format: backupFormat, version: backupVersion, exportedAt: new Date().toISOString(), progress: progressSnapshot() };
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'objectscript-progress-' + new Date().toISOString().slice(0, 10) + '.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  transferStatus.textContent = 'Course progress and profile backup downloaded. Keep the file somewhere safe.';
});

importProgress.addEventListener('click', () => progressFile.click());
progressFile.addEventListener('change', async () => {
  const file = progressFile.files?.[0];
  if (!file) return;
  transferStatus.textContent = '';
  try {
    if (file.size > 1_000_000) throw new Error();
    const restored = validateProgressBackup(JSON.parse(await file.text()));
    if (!restored) throw new Error();
    if (!window.confirm('Importing this backup will replace the progress currently saved in this browser. Continue?')) {
      transferStatus.textContent = 'Import cancelled.';
      return;
    }
    const { profile: importedProfile, ...restoredProgress } = restored;
    localStorage.setItem(storageKey, JSON.stringify(restoredProgress));
    if (importedProfile) localStorage.setItem(profileStorageKey, JSON.stringify(importedProfile));
    localStorage.removeItem(profileStorageKey + '-draft');
    window.location.reload();
  } catch {
    transferStatus.textContent = 'This file is not a valid progress backup, or the browser could not save it.';
  } finally {
    progressFile.value = '';
  }
});

if (chapters) {
  exportProgress.disabled = false;
  importProgress.disabled = false;
}
