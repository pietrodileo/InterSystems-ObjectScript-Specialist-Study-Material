import { profileStorageKey, loadSharedProfile, loadProfileDraft, saveSharedProfile, importSharedProfile } from './profile-store.mjs';
import { renderProfile } from './profile-view.mjs?v=profile-panels-2';
import { profileBackHref } from './profile-navigation.mjs';
import { routeHref, readRoute } from './navigation.mjs?v=study-usability-2';
import { chapterStep, correctSelection, galleryItems, loadCourse, orderLabComplete, orderLabKey, orderLabTopic, packPath, passedAnswer, practiceQueue, quizBlocks, recordPractice, reconcilePracticeAnswers, reviewItems, searchCourse, topics as objectScriptTopics } from './content.mjs?v=iris-source-theory-20261223-1';
import { createSimulationView } from './simulation-view.mjs?v=iris-reviewed-quizzes-1';
import { simulationLimitsFor } from './simulation.mjs?v=iris-course-1';
import { bindSidebarSections } from './sidebar-sections.mjs?v=independent-exam-topic-accordion-1';
import * as objectScriptCourse from './lesson-guides.mjs?v=practice-feedback-1';
import * as irisCourse from './iris-course-content.mjs?v=iris-course-2';
import { reviewScenarios } from './review-scenarios.mjs?v=1';
import * as objectScriptExamples from './code-examples.mjs';
import './sidebar-controls.mjs?v=profile-panels-2';
import { galleryDownloadPlan } from './gallery-download.mjs?v=2';
import { chapterPdf, coursePdf, galleryPdf } from './pdf-content.mjs?v=iris-practical-study-20261227';
import { startDownload, syncDownloadButtons } from './pdf-download.mjs?v=iris-reviewed-quizzes-1';
import { courseConfigs, courseContentFor } from './course-config.mjs';
import { clearTutorLocalData, clearSignalKey, signalTutorDataCleared, tutorStorage } from './tutor-storage.mjs';
import { legalLinks } from './legal-content.mjs';
import { practiceIcon, quizToolbar } from './practice-ui.mjs';
import { reviewHeader, reviewScenarioSummary, reviewEvidence, updateReviewCard, updateReviewProgress } from './review-ui.mjs';

const courseUrl = new URL(window.location.href);
let savedCourse = '';
try { savedCourse = tutorStorage.getItem('intersystems-tutor-course') ?? ''; } catch {}
const requestedCourse = courseUrl.searchParams.get('course') ?? savedCourse;
let courseId = requestedCourse === 'iris-dev' ? 'iris-dev' : 'objectscript';
const openedAfterClear = courseUrl.searchParams.has('data-cleared');
let skipStartupSaveAfterClear = openedAfterClear;
if (!openedAfterClear) {
  try { tutorStorage.setItem('intersystems-tutor-course', courseId); } catch {}
}
const courseModules = { objectScriptCourse, objectScriptExamples, irisCourse, reviewScenarios, objectScriptTopics };
let courseContent = courseContentFor(courseId, courseModules);
let {
  caseFocus, courseInfo, diagramExamples, examAreaDescriptions, guides, reviewScenarios: courseReviewScenarios,
  studyExamples, topics, variations,
} = courseContent;
let courseOrderLabTopic = courseId === 'objectscript' ? orderLabTopic : null;
const certificationSelect = document.querySelector('#certification-select');
const certificationCurrent = document.querySelector('#certification-current');
const certificationLabel = document.querySelector('.course-switch-label');
const headerTools = document.querySelector('.header-tools');
const drawerCertification = document.querySelector('#drawer-certification');
const brandCertification = document.querySelector('.brand-certification');
const brandName = document.querySelector('.brand-name');
const brandDetail = document.querySelector('.brand-detail');
const aboutOfficialLink = document.querySelector('#about-official-exam-link');
const aboutCourseDescription = document.querySelector('#about-course-description');
const aboutSimulationDescription = document.querySelector('#about-simulation-description');

function updateCourseChrome(id) {
  const config = courseConfigs[id];
  document.documentElement.dataset.course = id;
  if (brandCertification) brandCertification.setAttribute('aria-label', config.brandLabel);
  if (brandName) brandName.textContent = config.brandName;
  if (brandDetail) brandDetail.textContent = config.specialization;
  if (certificationSelect) {
    for (const option of certificationSelect.options) {
      if (courseConfigs[option.value]) option.textContent = courseConfigs[option.value].selectorLabel;
    }
    certificationSelect.value = id;
  }
  if (certificationCurrent) certificationCurrent.textContent = config.selectorLabel;
  document.title = config.documentTitle;
  document.querySelectorAll('.official-exam-link').forEach(link => { link.href = config.certificationUrl; });
  if (aboutOfficialLink) aboutOfficialLink.href = config.certificationUrl;
  if (aboutCourseDescription) {
    aboutCourseDescription.textContent = `This is an independent study companion for the ${courseInfo.title} exam. It turns the Study Pack into a guided set of chapters you can work through at your own pace.`;
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--topbar').trim());
  requestAnimationFrame(syncBrandLabel);
}

function syncBrandLabel() {
  if (!brandCertification) return;
  if (window.innerWidth <= 380) {
    brandCertification.classList.remove('is-compact');
    return;
  }
  const canShowFullName = window.innerWidth >= 1024;
  brandCertification.classList.remove('is-compact');
  if (!canShowFullName && brandCertification.scrollWidth > brandCertification.clientWidth + 1) {
    brandCertification.classList.add('is-compact');
  }
}

updateCourseChrome(courseId);
document.querySelectorAll('[data-legal-link]').forEach(anchor => {
  const url = legalLinks[anchor.dataset.legalLink];
  if (url) anchor.href = url;
});

function loadCourseState(id) {
  const config = courseConfigs[id];
  let nextState = {};
  let nextStorageWorks = true;
  try {
    const stored = tutorStorage.getItem(config.storageKey);
    nextState = stored ? JSON.parse(stored) : {};
    if (!nextState || typeof nextState !== 'object' || Array.isArray(nextState)) nextState = {};
  } catch { nextStorageWorks = false; }
  nextState.results ||= {};
  nextState.studied ||= {};
  nextState.worked ||= {};
  nextState.history ||= {};
  delete nextState.final;
  delete nextState.assessments;
  delete nextState.assessmentIndex;
  nextState.drafts ||= {};
  const content = courseContentFor(id, courseModules);
  nextState.openTopics ??= [nextState.topic?.split('.')[0] ?? Object.keys(content.topics)[0] ?? 'T1'];

  return { state: nextState, storageWorks: nextStorageWorks };
}

const lesson = document.querySelector('#lesson');
const nav = document.querySelector('#chapters');
const courseMenu = document.querySelector('#course-menu');
const skipLink = document.querySelector('.skip');
const sidebar = document.querySelector('#course');
const sidebarToggle = document.querySelector('#sidebar-toggle');
const sidebarBrand = sidebarToggle.parentElement;
const mobileNavigation = document.querySelector('#mobile-navigation-drawer');
const mobileNavigationToggle = document.querySelector('#mobile-navigation-toggle');
const courseMenuBackdrop = document.querySelector('#course-menu-backdrop');
const settingsGroups = document.querySelector('#settings-groups');
const settingsHome = settingsGroups.parentElement;
const themeSwitch = document.querySelector('#theme-toggle');
const themeHome = themeSwitch.parentElement;
const sidebarSections = [...document.querySelectorAll('.sidebar-section')];
const mobileMenu = window.matchMedia('(max-width: 899px)');
const exportProgress = document.querySelector('#export-progress');
const importProgress = document.querySelector('#import-progress');
const progressFile = document.querySelector('#progress-file');
const transferStatus = document.querySelector('#progress-transfer-status');
let storageKey = courseConfigs[courseId].storageKey;
let caseDraftStorageKey = courseConfigs[courseId].caseDraftStorageKey;
let backupFormat = courseConfigs[courseId].backupFormat;
const phases = { theory: 'Study', quiz: 'Practice', cases: 'Review', glossary: 'Glossary' };
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const markdownText = value => escape(value.replaceAll('&lt;', '<').replaceAll('&gt;', '>'))
  .replace(/`([^`]+)`/g, '<code translate="no">$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const leadParagraphs = value => value.trim().split(/\n\s*\n/).map(block => `<p class=\"lead\">${markdownText(block.replace(/\s*\n\s*/g, ' '))}</p>`).join('');
const link = (url, label) => `<a href="${escape(url)}" target="_blank" rel="noopener">${markdownText(label)} ↗</a>`;
const letter = index => String.fromCharCode(65 + index);

let { state, storageWorks } = loadCourseState(courseId);
let profile = loadSharedProfile(tutorStorage);
let profileDraft = loadProfileDraft(tutorStorage);
let profileEditing = false;
let renderedRoute;
let profileReturnRoute;
let profileStatus = '';

let chapters, chapter, phase, cursor, practiceMode, drafts, checked;
let simulation;
function createCourseSimulation() {
  return createSimulationView({
    getChapters: () => chapters, courseInfo, topics, escape, quizText, questionExplanation, questionPrompt,
    theoryHref: topic => routeHref({ topic, phase: 'theory' }),
    download: startDownload, syncDownloads: syncDownloadButtons,
  });
}
simulation = createCourseSimulation();
let browseRoutes = {};
const selectedGalleryImages = new Set();
const results = item => state.results[item.topic] ?? {};
const attempted = item => item.quiz.filter(q => Object.hasOwn(results(item), q.id)).length;
const missed = item => item.quiz.filter(q => results(item)[q.id] === false).length;
const step = item => chapterStep(item, state, courseOrderLabTopic);
const nextChapter = () => chapters.find(step);
const completedCases = item => item.cases.filter(exercise => state.worked[item.topic]?.[exercise.file]).length;

function save() {
  if (skipStartupSaveAfterClear) return;
  try {
    tutorStorage.setItem(storageKey, JSON.stringify(state));
    storageWorks = true;
  } catch {
    storageWorks = false;
  }
}

function setSidebarOpen(open) {
  sidebar.hidden = !open;
  courseMenuBackdrop.hidden = !open || !mobileMenu.matches;
  if (mobileMenu.matches) {
    lesson.inert = open;
    skipLink.inert = open;
    sidebar.setAttribute('role', open ? 'dialog' : 'navigation');
    if (open) sidebar.setAttribute('aria-modal', 'true');
    else sidebar.removeAttribute('aria-modal');
    if (open) document.body.dataset.drawerOpen = 'course';
    else if (document.body.dataset.drawerOpen === 'course') delete document.body.dataset.drawerOpen;
  } else {
    lesson.inert = false;
    skipLink.inert = false;
    sidebar.setAttribute('role', 'navigation');
    sidebar.removeAttribute('aria-modal');
  }
  const label = mobileMenu.matches
    ? (open ? 'Close course menu' : 'Open course menu')
    : (open ? 'Collapse sidebar' : 'Expand sidebar');
  sidebarToggle.setAttribute('aria-expanded', String(open));
  sidebarToggle.setAttribute('aria-controls', 'course');
  sidebarToggle.setAttribute('aria-label', label);
  sidebarToggle.title = label;
}

function syncSettingsToggle() {
  const open = mobileNavigation.open;
  const label = open ? 'Close settings' : 'Open settings';
  mobileNavigationToggle.setAttribute('aria-expanded', String(open));
  mobileNavigationToggle.setAttribute('aria-label', label);
  mobileNavigationToggle.title = label;
}

function closeMobileNavigation({ restoreFocus = false } = {}) {
  if (mobileNavigation.open) mobileNavigation.close();
  syncSettingsToggle();
  if (document.body.dataset.drawerOpen === 'settings') delete document.body.dataset.drawerOpen;
  if (restoreFocus) mobileNavigationToggle.focus({ preventScroll: true });
}

function updateTopbarHeight() {
  document.documentElement.style.setProperty('--topbar-height', `${document.querySelector('.topbar').getBoundingClientRect().height}px`);
}

function syncSidebarLayout() {
  const open = !mobileMenu.matches && (state.sidebarOpen ?? true);
  const focused = document.activeElement;
  const focusInDesktopResources = document.querySelector('.desktop-resources-menu')?.contains(focused);
  const wasInSettings = mobileNavigation.contains(focused);
  closeMobileNavigation();
  if (mobileMenu.matches) {
    document.querySelector('#drawer-appearance').append(themeSwitch);
    document.querySelector('#drawer-settings').append(settingsGroups);
    drawerCertification.append(certificationLabel);
    sidebarSections.forEach(section => { section.open = section.matches('.sidebar-course-pages'); });
  } else {
    themeHome.append(themeSwitch);
    settingsHome.append(settingsGroups);
    headerTools.prepend(certificationLabel);
    sidebarBrand.prepend(sidebarToggle);
    sidebarSections.forEach(section => { section.open = true; });
  }
  setSidebarOpen(open);
  updateTopbarHeight();
  if (!mobileMenu.matches && wasInSettings) {
    const target = (open && sidebar.contains(focused)) || certificationLabel.contains(focused) ? focused : sidebarToggle;
    target.focus();
  } else if (mobileMenu.matches && mobileNavigation.contains(focused)) {
    mobileNavigationToggle.focus({ preventScroll: true });
  } else if (focused === sidebarToggle || (!open && sidebar.contains(focused)) || focusInDesktopResources) {
    sidebarToggle.focus({ preventScroll: true });
  }
}

syncSidebarLayout();
mobileMenu.addEventListener('change', syncSidebarLayout);
new ResizeObserver(updateTopbarHeight).observe(document.querySelector('.topbar'));
new ResizeObserver(syncBrandLabel).observe(document.querySelector('.topbar'));
sidebarToggle.addEventListener('click', () => {
  const open = sidebar.hidden;
  closeMobileNavigation();
  setSidebarOpen(open);
  if (mobileMenu.matches) {
    if (open) sidebar.querySelector('#course-menu a')?.focus({ preventScroll: true });
    else sidebarToggle.focus({ preventScroll: true });
  } else {
    state.sidebarOpen = open;
    save();
  }
});
mobileNavigationToggle.addEventListener('click', () => {
  if (mobileNavigation.open) {
    closeMobileNavigation({ restoreFocus: true });
    return;
  }
  setSidebarOpen(false);
  document.body.dataset.drawerOpen = 'settings';
  mobileNavigation.showModal();
  mobileNavigation.scrollTop = 0;
  syncSettingsToggle();
});
document.querySelector('#close-settings').addEventListener('click', () => closeMobileNavigation({ restoreFocus: true }));
mobileNavigation.addEventListener('close', () => {
  if (mobileNavigation.open) return;
  syncSettingsToggle();
  if (document.body.dataset.drawerOpen === 'settings') delete document.body.dataset.drawerOpen;
});
courseMenuBackdrop.addEventListener('click', () => {
  setSidebarOpen(false);
  sidebarToggle.focus({ preventScroll: true });
});
bindSidebarSections(sidebarSections, () => mobileMenu.matches);
document.addEventListener('keydown', event => {
  if (mobileNavigation.open) return;
  if (mobileMenu.matches && !mobileNavigation.open && !sidebar.hidden) {
    if (event.key === 'Escape') {
      event.preventDefault();
      setSidebarOpen(false);
      sidebarToggle.focus({ preventScroll: true });
      return;
    }
    if (event.key === 'Tab') {
      const drawerControls = [...sidebar.querySelectorAll('a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter(element => !element.hidden && element.getClientRects().length);
      const currentIndex = [sidebarToggle, ...drawerControls].indexOf(document.activeElement);
      if (document.activeElement === sidebarToggle && event.shiftKey) {
        event.preventDefault();
        drawerControls.at(-1)?.focus({ preventScroll: true });
      } else if (document.activeElement === sidebarToggle && !event.shiftKey) {
        event.preventDefault();
        drawerControls[0]?.focus({ preventScroll: true });
      } else if (event.shiftKey && currentIndex === 1) {
        event.preventDefault();
        sidebarToggle.focus({ preventScroll: true });
      } else if (!event.shiftKey && currentIndex === drawerControls.length) {
        event.preventDefault();
        sidebarToggle.focus({ preventScroll: true });
      }
    }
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
  courseMenu.innerHTML = Object.entries({ roadmap: 'Home', index: 'Course Index', gallery: 'Gallery', review: 'Answer review', final: 'Simulation' }).map(([page, label]) =>
    `<a class="nav-link" data-course="${page}" ${phase === page ? 'aria-current="page"' : ''} href="${escape(routeHref({ page, ...browseRoutes[page] }))}">${label}</a>`).join('');
  const activeArea = phase === 'area' ? state.area : chapter?.topic.split('.')[0];
  const currentChapterLink = chapter ? `<a class="current-chapter-link" data-topic="${escape(chapter.topic)}" data-phase="${escape(phase)}" href="${escape(routeHref({ topic: chapter.topic, phase }))}"><span>Current chapter</span><strong>${escape(chapter.topic)} · ${escape(chapter.title.split(': ').slice(1).join(': '))}</strong></a>` : '';
  nav.innerHTML = `${currentChapterLink}${Object.entries(topics).map(([code, name]) => {
    const group = chapters.filter(item => item.topic.startsWith(`${code}.`));
    const completed = group.filter(item => !step(item)).length;
    return `<a class="nav-link area-nav-button" data-area="${escape(code)}" ${activeArea === code ? 'aria-current="page"' : ''} href="${escape(routeHref({ area: code }))}">
      <span class="area-nav-code">${escape(code)}</span>
      <span class="area-nav-copy"><strong>${escape(name)}</strong><small>${completed}/${group.length} chapters complete</small></span>
    </a>`;
  }).join('')}`;
}

function openChapter(item, nextPhase = step(item) ?? 'theory', mode = 'learn', questionId) {
  if (typeof simulation !== 'undefined' && !simulation.leave()) return;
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
  if (page !== 'final' && !simulation.leave()) return;
  chapter = null;
  phase = page;
  state.phase = page;
  save();
  render();
}

function openArea(code) {
  if (!Object.hasOwn(topics, code)) return;
  if (!simulation.leave()) return;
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
        window.history.replaceState(null, '', routeHref({ page: 'final' }));
        openCourse('final');
        return true;
      }
      openCourse(route.page);
    }
    if (mobileMenu.matches) {
      setSidebarOpen(false);
      closeMobileNavigation();
      lesson.querySelector('h1')?.focus({ preventScroll: true });
    }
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
        .find(link => link.getAttribute('href') === packPath(route.image, courseId));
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
  if (phase === 'profile' && renderedRoute?.courseId === courseId && renderedRoute.phase !== 'profile') profileReturnRoute = renderedRoute;
  const href = routeHref(chapter ? { topic: chapter.topic, phase, mode: practiceMode, question: phase === 'quiz' ? chapter.quiz[cursor]?.id : undefined } :
    { ...browseRoutes[phase], page: phase, area: phase === 'area' ? state.area : undefined });
  if (!restoringRoute && window.location.hash !== href) {
    window.history[window.location.hash ? 'pushState' : 'replaceState'](null, '', href);
  }
  renderedRoute = { courseId, phase, hash: window.location.hash };
  renderNavigation();
  if (!chapter) {
    renderCourse();
    syncDownloadButtons();
    focusLesson();
    return;
  }
  const number = chapters.indexOf(chapter) + 1;
  lesson.innerHTML = `
    <header class="lesson-header chapter-page-header">
      <p class="chapter-location">${escape(topics[chapter.topic.split('.')[0]])} / ${chapter.topic} · Chapter ${number} of ${chapters.length}</p>
      <h1 tabindex="-1">${escape(chapter.title.split(': ')[1])}</h1>
      <div class="chapter-utility-row">
        ${phase === 'theory' ? `<details class="chapter-overview"><summary>Chapter overview <span>${chapter.sections.length} concepts</span></summary><div class="chapter-overview-body">${leadParagraphs(guides[chapter.topic][0])}</div></details>` : ''}
        <details class="chapter-pdf">
          <summary aria-label="Download chapter" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg><span class="download-label">Chapter PDF</span></summary>
          <div class="actions">
            <button type="button" data-pdf="study">Study</button>
            <button type="button" data-pdf="glossary">Glossary</button>
            <button type="button" data-pdf="full">Full chapter</button>
            <a class="button-link" href="${escape(packPath(`${chapter.folder}/study.md`, courseId))}" download="${escape(chapter.topic)}-study-notes.md">Markdown (.md)</a>
          </div>
        </details>
      </div>
    </header>
    <nav class="phases" role="tablist" aria-label="Chapter sections">
      ${Object.keys(phases).map(id => {
        const complete = id === 'theory' ? Boolean(state.studied[chapter.topic])
          : id === 'quiz' ? attempted(chapter) === chapter.quiz.length && chapter.quiz.length > 0
            : id === 'cases' ? completedCases(chapter) === chapter.cases.length && chapter.cases.length > 0 : false;
        const label = id === 'glossary'
          ? '<span class="phase-full-label">Glossary &amp; Cheat Sheet</span><span class="phase-short-label" aria-hidden="true">Glossary</span>'
          : phases[id];
        return `<a class="nav-link${complete ? ' is-complete' : ''}" role="tab" id="chapter-tab-${id}" aria-controls="panel" aria-selected="${phase === id}" tabindex="${phase === id ? '0' : '-1'}" data-phase="${id}" href="${escape(routeHref({ phase: id, topic: chapter.topic }))}">${practiceIcon(id)}${label}</a>`;
      }).join('')}
    </nav>
    <section id="panel" class="panel" role="tabpanel" aria-labelledby="chapter-tab-${phase}" tabindex="0"></section>`;
  const panel = document.querySelector('#panel');
  if (phase === 'theory') renderTheory(panel);
  if (phase === 'quiz') renderQuiz(panel);
  if (phase === 'cases' && chapter.topic === courseOrderLabTopic) renderOrderLab(panel);
  else if (phase === 'cases') renderReviewScenarios(panel);
  if (phase === 'glossary') renderGlossary(panel);
  syncDownloadButtons();
  focusLesson();
}

// Native dialog supplies modal focus containment, Escape and focus restoration.
lesson.addEventListener('click', event => {
  const trigger = event.target.closest('.chapter-pdf > summary');
  if (!trigger) return;
  event.preventDefault();
  const dialog = document.createElement('dialog');
  dialog.className = 'chapter-download-sheet';
  dialog.setAttribute('aria-labelledby', 'chapter-download-title');
  dialog.innerHTML = `<div class="download-sheet-heading"><h2 id="chapter-download-title">Download chapter</h2><button type="button" aria-label="Close download menu" data-close-download>${practiceIcon('close')}</button></div><div class="download-sheet-options">${trigger.parentElement.querySelector('.actions').innerHTML}</div>`;
  lesson.append(dialog);
  const kinds = ['theory', 'glossary', 'quiz', 'cases'];
  dialog.querySelectorAll('.download-sheet-options > *').forEach((item, index) => {
    item.insertAdjacentHTML('afterbegin', practiceIcon(kinds[index]));
    item.insertAdjacentHTML('beforeend', practiceIcon('download'));
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
    } else if (e.target.closest('[data-close-download], [data-pdf], a[download]')) dialog.close();
  });
  dialog.addEventListener('close', () => { dialog.remove(); trigger.focus({ preventScroll: true }); });
  dialog.showModal();
});

lesson.addEventListener('keydown', event => {
  const activeTab = event.target.closest('.phases[role="tablist"] [role="tab"]');
  if (!activeTab) return;
  const tablist = activeTab.closest('[role="tablist"]');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const index = tabs.indexOf(activeTab);
  const targetIndex = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? (index + 1) % tabs.length
    : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? (index - 1 + tabs.length) % tabs.length
      : event.key === 'Home' ? 0
        : event.key === 'End' ? tabs.length - 1 : -1;
  if (targetIndex < 0) return;
  event.preventDefault();
  const nextId = tabs[targetIndex].dataset.phase;
  if (chapter && nextId !== phase) {
    if (phase === 'theory') state.studied[chapter.topic] = true;
    openChapter(chapter, nextId, practiceMode);
  }
  lesson.querySelector(`.phases [data-phase="${nextId}"]`)?.focus({ preventScroll: true });
});

function renderHomeChapters(matches, searching = false) {
  const mobileOpenTopic = mobileMenu.matches ? state.openTopics.at(-1) : null;
  const sections = Object.entries(topics).map(([code, name]) => {
    const group = chapters.filter(item => item.topic.startsWith(`${code}.`));
    const visibleChapters = matches ? group.filter(item => matches.some(match => match.item === item)) : group;
    if (!visibleChapters.length) return '';
    const completedCount = group.filter(item => !step(item)).length;
    const isOpen = searching || (mobileMenu.matches ? mobileOpenTopic === code : state.openTopics.includes(code));
    return `<details class="home-area" ${searching ? '' : `data-home-area="${escape(code)}"`} ${isOpen ? 'open' : ''}>
      <summary class="home-area-summary">
        <span class="home-area-title">${escape(code)} · ${escape(name)}</span>
        <small>${completedCount}/${group.length} complete</small>
      </summary>
      <div class="home-chapter-list">
        ${visibleChapters.map(item => {
          const currentStep = step(item);
          const answered = attempted(item);
          const applicationStatus = item.topic === courseOrderLabTopic
            ? (orderLabComplete(item, state, courseOrderLabTopic) ? 'Lab complete' : 'Lab pending')
            : `${completedCases(item)}/${item.cases.length} scenarios complete`;
          const title = item.title.split(': ').slice(1).join(': ');
          const concepts = matches?.find(match => match.item === item).sections;
          const href = routeHref({ topic: item.topic, phase: matches ? 'theory' : currentStep ?? 'theory' });
          return `<div class="home-chapter home-chapter-row">
            <a class="home-chapter-main" data-topic="${escape(item.topic)}" href="${escape(href)}">
              <span class="home-chapter-code">${escape(item.topic)}</span>
              <strong class="home-chapter-title">${escape(title)}</strong>
              <small class="home-chapter-status">${chapterStatus(item, currentStep)} · ${answered}/${item.quiz.length} questions answered</small>
            </a>
            <details class="home-chapter-details">
              <summary aria-label="Show details for ${escape(item.topic)} ${escape(title)}"><span>Details</span></summary>
              <div class="home-chapter-detail-panel">
                <p>${applicationStatus} · ${answered} of ${item.quiz.length} Practice questions answered.</p>
                <a class="home-chapter-open" data-topic="${escape(item.topic)}" href="${escape(href)}">Open chapter</a>
                ${concepts?.length ? `<details class="chapter-concepts" ${searching ? 'open' : ''}>
                  <summary aria-label="${searching ? 'Matching concepts' : 'Concepts'} (${concepts.length}) for ${escape(item.topic)} ${escape(title)}"><span>${searching ? 'Matching concepts' : 'Concepts'} <small>(${concepts.length})</small></span></summary>
                  <ul class="course-concepts">${concepts.map(({ section, index }) => `
                    <li><a class="nav-link" data-topic="${escape(item.topic)}" data-phase="theory" data-section="${index}" href="${escape(routeHref({ topic: item.topic, phase: 'theory', section: index }))}">${markdownText(section.title)}</a></li>
                  `).join('')}</ul>
                </details>` : ''}
              </div>
            </details>
          </div>`;
        }).join('')}
      </div>
    </details>`;
  }).join('');
  const allComplete = !matches && chapters.every(item => !step(item));
  return `<section class="home-chapters">
    <h2>${matches ? 'Course chapters' : 'Chapters to complete'}</h2>
    ${allComplete
      ? `<div class="home-all-complete"><p>All chapters are complete. You are ready for a simulation.</p><a class="nav-link primary" data-course="final" href="${escape(routeHref({ page: 'final' }))}">Start simulation</a></div>`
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
    lesson.innerHTML = renderProfile({ profile, draft: profileDraft, editing: profileEditing, status: profileStatus,
      backHref: profileBackHref(profileReturnRoute, courseId, chapters, topics) });
    return;
  }
  if (phase === 'review') {
    renderReview();
    return;
  }
  if (phase === 'final') {
    lesson.innerHTML = `
      <header class="lesson-header">
        <h1 tabindex="-1">Simulation</h1>
        <p class="lead">A balanced mix from all ${chapters.length} chapters, at your pace or against the clock.</p>
      </header>
      <section id="panel" class="panel"></section>`;
    const panel = document.querySelector('#panel');
    simulation.mount(panel);
    return;
  }

  const resume = chapters.find(item => item.topic === (state.resume?.topic ?? state.topic) && step(item)) ?? nextChapter();
  const resumeIsSaved = resume?.topic === state.resume?.topic;
  const resumePhase = resumeIsSaved ? state.resume.phase : resume ? step(resume) : null;
  const completedChapters = chapters.filter(item => !step(item)).length;
  const overallProgress = chapters.length ? Math.round(completedChapters / chapters.length * 100) : 0;
  const missedCount = chapters.reduce((total, item) => total + missed(item), 0);
  const resumeHref = routeHref(resume ? { topic: resume.topic, phase: resumePhase,
    mode: resumeIsSaved ? state.resume.mode : undefined,
    question: resumeIsSaved && resumePhase === 'quiz' ? state.resume.question : undefined,
  } : { page: 'final' });
  const resumeTitle = resume ? resume.title.split(': ').slice(1).join(': ') : 'All chapters complete';
  lesson.innerHTML = `
    <header class="lesson-header home-header">
      <h1 tabindex="-1">${profile.firstName ? `Hi, ${escape(profile.firstName)}` : 'Welcome to your study space'}</h1>
      <a class="nav-link home-profile-link" href="${escape(routeHref({ page: 'profile' }))}" aria-label="Open profile settings" title="Open profile settings">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3"></circle><path d="M5 20a7 7 0 0 1 14 0"></path></svg>
        <span>Profile</span>
      </a>
      <p class="home-certification">${escape(courseInfo?.title ?? 'InterSystems ObjectScript Specialist')}</p>
    </header>
    <hr class="home-divider" aria-hidden="true">
    <div class="home-progress-group" role="group" aria-label="Course progress and continue studying">
      <section class="course-progress-summary" aria-label="Course progress">
        <div class="course-progress-heading"><h2>Course progress</h2><strong>${overallProgress}%</strong></div>
        <p>${completedChapters} of ${chapters.length} chapters complete</p>
        <progress max="${chapters.length}" value="${completedChapters}" aria-label="${completedChapters} of ${chapters.length} chapters complete"></progress>
      </section>
      <section class="study-start" aria-label="Continue studying">
        <div class="resume-copy">
          <p class="resume-label">Continue your course</p>
          <p class="resume-chapter"><span>${resume ? escape(resume.topic) : '✓'}</span><strong>${escape(resumeTitle)}</strong></p>
          <p class="resume-phase">${resume ? phases[resumePhase] : 'Ready for a simulation'}</p>
        </div>
        <a class="nav-link primary resume-button" href="${escape(resumeHref)}">${resume ? 'Resume' : 'Start simulation'}</a>
      </section>
    </div>
    ${missedCount ? `<a class="review-missed-link" href="${escape(routeHref({ page: 'review' }))}"><span class="review-missed-icon" aria-hidden="true">↻</span><strong>Review missed answers</strong><small>${missedCount} to review</small><span class="review-missed-chevron" aria-hidden="true">›</span></a>` : ''}
    <section class="study-outline">
      ${renderHomeChapters()}
    </section>
    <section class="course-downloads" aria-labelledby="course-download-title">
      <h2 id="course-download-title">Download course materials</h2>
      <p class="muted">Choose one PDF covering all ${chapters.length} chapters.</p>
      <div class="course-download-options">
        ${[
          ['full', 'Full course', 'Study, questions with solutions, applied cases and glossary'],
          ['questions', 'Questions only', `${chapters.reduce((sum, item) => sum + item.quiz.length, 0)} questions with answer choices, no solutions`],
          ['glossary', 'Glossary only', 'Key terms, cheat sheets and visual recaps'],
          ['study', 'Study only', 'Theory, worked examples and study diagrams'],
        ].map(([scope, label, description]) => {
          const card = `
            <span><strong>${label}</strong><small>${description}</small></span>
            <span class="course-pdf-label"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>PDF</span>`;
          return scope === 'full' && courseId === 'objectscript'
            ? `<a class="button-link" href="./objectscript-complete-study-pack.pdf" download>${card}</a>`
            : `<button type="button" data-pdf="course" data-part="${scope}">${card}</button>`;
        }).join('')}
      </div>
    </section>`;
}

function renderCourseIndex() {
  const examFacts = courseInfo?.questionCount ? `
    <section class="panel study-outline exam-facts-panel" aria-labelledby="exam-facts-title">
      <h2 id="exam-facts-title">Official exam format</h2>
      <dl class="exam-facts sim-facts">
        <div><dt>Questions</dt><dd>${courseInfo.questionCount} total · ${courseInfo.scoredQuestions} scored · ${courseInfo.unscoredQuestions} unscored</dd></div>
        <div><dt>Time limit</dt><dd>${courseInfo.durationMinutes / 60} hours</dd></div>
        <div><dt>Passing score</dt><dd>${courseInfo.passingPercent}%</dd></div>
        <div><dt>Language</dt><dd>${escape(courseInfo.language)}</dd></div>
        <div><dt>Outline version basis</dt><dd>${escape(courseInfo.versionBasis)}</dd></div>
      </dl>
      <p class="muted">The tutor’s ${chapters.reduce((sum, item) => sum + item.quiz.length, 0)} practice questions are separate from the official exam question count.</p>
    </section>` : '';
  lesson.innerHTML = `
    <header class="lesson-header">
      <h1 tabindex="-1">Course Index</h1>
      <p class="lead">Explore the exam areas, chapters, and concepts in your course.</p>
    </header>
    <section class="panel course-search-panel" aria-label="Search course">
      <label>Search course<input id="course-search" type="search" placeholder="Topic, chapter, concept or keyword" aria-controls="course-results"></label>
    </section>
    ${examFacts}
    <section id="course-overview" class="panel study-outline">
      <h2>The ${Object.keys(topics).length} exam areas</h2>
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
        <li><strong>Review.</strong> Work through the scenarios in the browser, then revisit the explanations, examples, and diagrams from Practice.</li>
      </ol>
      <p>Use Answer review for chapter practice, or start a Simulation to check your understanding across all chapters.</p>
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
    const url = escape(packPath(file, courseId));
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
    <section class="panel gallery-toolbar" aria-label="Filter images">
      <label class="gallery-search">Search images<input id="gallery-search" type="search" placeholder="Caption, chapter or section"></label>
      <p id="gallery-count" class="muted" role="status"></p>
      <details class="gallery-filter-disclosure">
        <summary>Filters <span id="gallery-filter-summary">All images</span></summary>
        <div class="gallery-filter-controls">
          <label>Chapter<select id="gallery-chapter"><option value="">All chapters</option>${chapters.map(item => `<option value="${escape(item.topic)}">${escape(item.title)}</option>`).join('')}</select></label>
          <label>Course step<select id="gallery-phase"><option value="">All steps</option><option value="theory">Study</option><option value="quiz">Practice</option><option value="cases">Review</option><option value="glossary">Glossary</option></select></label>
          <button type="button" class="secondary" id="gallery-clear-filters">Clear filters</button>
        </div>
      </details>
    </section>
    <details class="gallery-downloads">
      <summary><span id="gallery-download-title">Download materials</span><small>PDF and ZIP options</small></summary>
      <div class="gallery-download-body">
        <p class="muted">Select images below or leave all unchecked to download the current results.</p>
        <div class="gallery-actions">
          <button type="button" id="gallery-select-all">Select visible</button>
          <button type="button" id="gallery-clear-selection">Clear selection</button>
        </div>
        <p id="gallery-selection-count" role="status"></p>
        <div class="gallery-actions">
          <button type="button" class="secondary" data-pdf="gallery" aria-describedby="gallery-selection-count">Download PDF<small>One document</small></button>
          <button type="button" class="secondary" id="gallery-download" aria-describedby="gallery-selection-count">Download ZIP<small>Original images</small></button>
        </div>
      </div>
    </details>
    <div id="gallery-grid" class="gallery-grid"></div>`;
  lesson.querySelector('#gallery-search').value = browseRoutes.gallery?.q ?? '';
  lesson.querySelector('#gallery-chapter').value = browseRoutes.gallery?.chapter ?? '';
  lesson.querySelector('#gallery-phase').value = browseRoutes.gallery?.step ?? '';
  for (const input of lesson.querySelectorAll('.gallery-toolbar input, .gallery-toolbar select')) {
    const updateFilters = () => {
      rememberBrowseRoute({ q: lesson.querySelector('#gallery-search').value,
        chapter: lesson.querySelector('#gallery-chapter').value, step: lesson.querySelector('#gallery-phase').value });
      renderGalleryGrid();
    };
    input.addEventListener(input.matches('input') ? 'input' : 'change', updateFilters);
  }
  lesson.querySelector('#gallery-clear-filters').addEventListener('click', () => {
    lesson.querySelector('#gallery-search').value = '';
    lesson.querySelector('#gallery-chapter').value = '';
    lesson.querySelector('#gallery-phase').value = '';
    rememberBrowseRoute({ q: '', chapter: '', step: '' });
    renderGalleryGrid();
  });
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
  lesson.querySelector('#gallery-selection-count').textContent = plan.summary;
  lesson.querySelector('#gallery-clear-selection').disabled = !selectedGalleryImages.size;
  lesson.querySelector('#gallery-select-all').disabled = !plan.canSelect;
  for (const button of lesson.querySelectorAll('[data-pdf="gallery"], #gallery-download')) {
    button.toggleAttribute('data-empty', !plan.items.length);
  }
  syncDownloadButtons();
}

function downloadGallery() {
  const { items, summary } = currentGalleryDownload();
  if (!items.length || !window.confirm(summary + '\nDownload as ZIP?')) return;
  const files = items.map(({ topic, file }) => ({
    name: `${topic}/${file.split('/').at(-1)}`,
    path: packPath(file, courseId),
  }));
  startDownload({ fileName: `${courseId}-gallery.zip`, files });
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
  const activeFilters = [];
  const query = lesson.querySelector('#gallery-search').value.trim();
  const topic = lesson.querySelector('#gallery-chapter').value;
  const selectedPhase = lesson.querySelector('#gallery-phase').value;
  if (query) activeFilters.push(`Search: ${query}`);
  if (topic) activeFilters.push(lesson.querySelector('#gallery-chapter').selectedOptions[0].textContent);
  const phaseLabel = { theory: 'Study', quiz: 'Practice', cases: 'Review', glossary: 'Glossary' }[selectedPhase];
  if (phaseLabel) activeFilters.push(phaseLabel);
  lesson.querySelector('#gallery-filter-summary').textContent = activeFilters.join(' · ') || 'All images';
  lesson.querySelector('#gallery-grid').innerHTML = visible.length ? visible.map(item => {
    const url = escape(packPath(item.file, courseId));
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
      .replace(/\[([^\]]+)\]\(\.\.\/\.\.\/(examples\/[\w./-]+)\)/g,
        (_, label, path) => path.split('/').includes('..') ? label :
          '<a href="' + escape(packPath(path, courseId)) + '" target="_blank" rel="noopener">' + label + ' ↗</a>')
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
    const image = line.match(/^!\[[^\]]+\]\(([\w-]+\.png)\)$/);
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
  panel.classList.add('learning-panel');
  panel.innerHTML = `
    <div class="sections">${chapter.sections.map((section, i) => {
      const examples = studyExamples[`${chapter.topic}/${i + 1}`] ?? [];
      const noteExampleCount = section.noteExampleCount ?? 0;
      const conceptTitle = section.title.replace(new RegExp(`^\\s*0?${i + 1}\\.\\s*`), '');
      return `
      <details class="reading" ${i === 0 ? 'open' : ''}>
        <summary><span class="concept-number">${String(i + 1).padStart(2, '0')}</span><h2 class="concept-heading">${markdownText(conceptTitle)}</h2></summary>
        <div class="disclosure-body">
          ${section.studyContent ? renderStudyNotes(section.studyContent, chapter.diagrams) : section.sourceTheory ? renderStudyNotes(section.sourceTheory, chapter.diagrams) : `
          <p>${markdownText(section.prose)}</p>
          <ul>${section.points.map(point => `<li>${markdownText(point)}</li>`).join('')}</ul>`}
          ${renderCodeExamples(examples)}
          ${section.detail ? `<details class="reading inset" ${examples.length ? '' : 'open'}>
            <summary>${practiceIcon('code')}<span>${noteExampleCount ? `Full explanation and ${noteExampleCount} ${noteExampleCount === 1 ? 'code example' : 'code examples'}` : 'Full explanation'}</span></summary>
            <div class="disclosure-body">${renderStudyNotes(section.detail, chapter.diagrams)}</div>
          </details>` : ''}
          <div class="documentation">
            <h3>Official documentation</h3>
            <ul>${section.references.map(({ url, label }) => `<li>${link(url, label)}</li>`).join('')}</ul>
          </div>
        </div>
      </details>`;
    }).join('')}</div>
    <details class="reading chapter-diagrams"><summary>${practiceIcon('image')}<h2 class="concept-heading">Chapter diagrams</h2></summary>
      <div class="disclosure-body">${renderDiagrams(chapter.diagrams.filter(diagram => !diagram.glossary))}</div>
    </details>
    ${chapter.chapterSummary ? `<details class="reading chapter-summary"><summary><h2 class="concept-heading">Chapter summary</h2></summary>
      <div class="disclosure-body">${renderStudyNotes(chapter.chapterSummary, chapter.diagrams)}</div>
    </details>` : ''}
    <section class="controls-panel" aria-label="Chapter controls">
      <div class="controls-row">
        <button type="button" class="primary" data-phase="quiz" data-study>${practiceIcon('play')}<span>${state.studied[chapter.topic] ? 'Go to quiz' : 'Mark as studied and start quiz'}</span></button>
      </div>
    </section>`;
}

function renderGlossary(panel) {
  panel.classList.add('learning-panel');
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
        questionSource(question) + '<h4>Expected answer</h4>' + answerOptions(question, question.correct) + '<h4>Why the answer is correct</h4>' + text + renderOptionReasons(question) + (code ? '<details class="reading inset"><summary>Worked code example</summary>' + code + '</details>' : '') +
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

function questionExplanation(question, compact = false) {
  const { explanation, example, references, diagram } = question.feedback;
  return `
    ${questionSource(question)}
    <h3>Answer explanation</h3>
    ${explanation.split('\n\n').map(paragraph => `<p>${quizInline(paragraph)}</p>`).join('')}
    ${renderOptionReasons(question, compact)}
    ${example ? `<details class="reading inset"><summary>Worked code example</summary>${renderCodeExamples([[example.title, example.code, example.note]])}</details>` : ''}
    <h3>Official documentation</h3>
    ${compact ? `<div class="feedback-docs">${references.map(({ label, url }) => `<a href="${escape(url)}" target="_blank" rel="noopener">${practiceIcon('theory')}<span>${escape(label)}</span>${practiceIcon('external')}</a>`).join('')}</div>` : `<ul>${references.map(({ label, url }) => `<li>${link(url, label)}</li>`).join('')}</ul>`}
    ${diagram ? `<details class="reading inset">
      <summary>See the practice diagram</summary>
      <div class="disclosure-body">${renderDiagrams([diagram])}</div>
    </details>` : ''}`;
}

function questionSource(question) {
  return question.source ? `<p class="muted">Source: ${link(question.source.url, `${question.source.provider} · Question ${question.source.id}`)}. ${question.review ? 'Answers and explanations reviewed against InterSystems documentation.' : 'Answer and explanation reproduced from the source.'}</p>` : '';
}

function renderOptionReasons(question, compact = false) {
  if (!Object.keys(question.feedback.alternatives).length) return '';

  const rows = Object.entries(question.feedback.alternatives).map(([letter, reason]) =>
    `<div><dt>${letter}${compact ? '' : ':'}</dt><dd>${escape(reason)}</dd></div>`).join('');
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
      ${chapter && chapter.quiz.includes(question) ? `<p class="muted">This explanation is also collected in the chapter’s Review tab.</p><button type="button" data-phase="cases" data-apply-question="${question.id}">Find this explanation in chapter Review</button>` : ''}
    </div>
  </details>`;
}

function renderReview() {
  const groups = chapters.map(item => ({ item, answers: reviewItems(item, state), errors: missed(item) }))
    .sort((a, b) => b.errors - a.errors);
  const answered = groups.reduce((total, group) => total + group.answers.length, 0);
  const errors = groups.reduce((total, group) => total + group.errors, 0);
  const total = chapters.reduce((count, item) => count + item.quiz.length, 0);
  const suggestedPractice = chapters.find(item => attempted(item) < item.quiz.length) ?? chapters[0];
  lesson.innerHTML = `
    <header class="lesson-header">
      <h1 tabindex="-1">Answer review</h1>
      <p class="lead">Answer review shows your submitted Practice results and explanations. For browser based investigations, open a chapter’s Review tab.</p>
    </header>
    <section class="panel">
      <h2 tabindex="-1">Chapter quiz results</h2>
      <p class="result-line"><strong class="correct-text">${answered - errors} correct</strong>
        <strong class="incorrect-text">${errors} incorrect</strong><span>${total - answered} unanswered</span></p>
      <p>The totals count your latest answer to each question. Chapters with the most mistakes appear first. Open any question to see every attempt.</p>
      ${!answered ? `<div class="answer-review-empty"><h3>No answers to review yet</h3><p>Answer a few Practice questions to see your choices, correct answers, and explanations here. Start with ${escape(suggestedPractice?.topic ?? 'a chapter')} and your results will appear in this list.</p><div class="actions">${suggestedPractice ? `<a class="nav-link primary" data-topic="${escape(suggestedPractice.topic)}" data-phase="quiz" href="${escape(routeHref({ topic: suggestedPractice.topic, phase: 'quiz' }))}">Open Practice in ${escape(suggestedPractice.topic)}</a>` : ''}<a class="nav-link" data-course="roadmap" href="${escape(routeHref({ page: 'roadmap' }))}">Back to Home</a></div></div>` : ''}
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
        <a class="nav-link" data-course="final" href="${escape(routeHref({ page: 'final' }))}">Open simulation</a>
      </div>

    </section>`;
}

function quizInline(text) {
  text = text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
    .replace(/<code>([\s\S]*?)<\/code>/g, '`$1`');
  const parts = text.split(/(`[^`]+`|##class\([^)]+\)(?:\.[%\w]+)*|(?:\${1,3}|%|\^(?:\|\|)?|\.\.?#?)[A-Za-z]\w*(?:\.\w+)*\*?|<[A-Z]+>)/g);
  return parts.map((part, i) => i % 2 ? `<code translate="no">${escape(part.startsWith('`') ? part.slice(1, -1) : part)}</code>` : escape(part)).join('');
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

function renderQuestionNav(panel) {
  const questions = chapter.quiz;
  const index = cursor;
  const count = attempted(chapter);
  const errors = missed(chapter);
  panel.querySelector('.question-picker').innerHTML = `
    <details class="question-map">
      <summary><span>Question ${index + 1} <span class="question-of">of</span> ${questions.length}</span><progress class="desktop-question-progress" max="${questions.length}" value="${index + 1}" aria-label="Question ${index + 1} of ${questions.length}"></progress><progress class="mobile-question-progress" max="${questions.length}" value="${count}" aria-label="Questions answered"></progress><small>${count} answered${errors ? ` · ${errors} to review` : ''}</small></summary>
      <nav class="question-numbers" aria-label="Jump to question">${questions.map((item, i) => {
      const answered = Object.hasOwn(results(chapter), item.id);
      const needsReview = results(chapter)[item.id] === false;
      const number = item.id;
      const status = needsReview ? 'to review' : answered ? 'answered' : '';
      const statusMark = needsReview ? '!' : answered ? '✓' : '○';
      return `<button type="button" data-question="${i}" ${i === index ? 'aria-current="step"' : ''}
        class="${needsReview ? 'needs-review' : answered ? 'answered' : ''}" aria-label="Question ${number}${status ? `, ${status}` : ', unanswered'}"><span>${number}</span><small aria-hidden="true">${statusMark}</small></button>`;
      }).join('')}</nav>
    </details>`;
}

function renderQuizSummary(panel) {
  const errors = missed(chapter);
  const remaining = chapter.quiz.length - attempted(chapter);
  panel.classList.add('quiz-summary-panel');
  const count = attempted(chapter);
  const total = chapter.quiz.length;
  const completion = total ? Math.round(count / total * 100) : 0;
  panel.innerHTML = `
    <h2 tabindex="-1">Chapter quiz summary</h2>
    <div class="quiz-summary-content">
      <div class="quiz-completion"><div class="completion-ring" style="--completion:${completion}%" role="img" aria-label="${completion}% completed"><strong>${completion}%</strong><small>Completed</small></div>
      <div><strong class="completion-count">${count} / ${total}</strong><span>Questions answered</span><span class="summary-correct">${count - errors} correct</span><span class="summary-incorrect">${errors} incorrect</span><span>${remaining} remaining</span></div></div>
      <h3>Question navigator</h3>
      <nav class="question-numbers" aria-label="Quiz summary questions">${chapter.quiz.map((item, i) => {
        const answer = results(chapter)[item.id];
        const status = answer === false ? 'incorrect' : answer === true ? 'correct' : 'unanswered';
        return `<button type="button" data-question="${i}" class="${status}" aria-label="Question ${item.id}, ${status}">${i + 1}<small aria-hidden="true">${answer === false ? '!' : answer === true ? '✓' : ''}</small></button>`;
      }).join('')}</nav>
    </div>
    <div class="actions">
      <button type="button" class="primary summary-back" data-question="${cursor}">Back to questions</button>
      ${errors ? `<a class="nav-link summary-retry" href="${escape(routeHref({ topic: chapter.topic, phase: 'quiz', mode: 'review' }))}">Retry missed questions</a>` : ''}
      <a class="nav-link summary-chapter-review" data-phase="cases" href="${escape(routeHref({ phase: 'cases', topic: chapter.topic }))}">Open chapter Review</a>
      <a class="nav-link summary-answer-review" data-course="review" href="${escape(routeHref({ page: 'review' }))}">Open answer review</a>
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

function renderQuiz(panel) {
  panel.classList.remove('quiz-summary-panel');
  panel.classList.add('practice-panel');
  const index = cursor;
  const question = chapter.quiz[index];
  const { id, options, type, correct } = question;
  const attempt = drafts.has(id) ? undefined : practiceAnswer(id);
  const selected = attempt?.selected ?? drafts.get(id) ?? [];
  const graded = attempt !== undefined;
  const inputType = type === 'multiple' ? 'checkbox' : 'radio';

  panel.innerHTML = `
    <div class="question-picker"></div>
    <div class="question-meta">
      <h2 tabindex="-1">Question ${id}</h2>
      ${practiceMode !== 'review' && missed(chapter) ? `<a class="nav-link" href="${escape(routeHref({ topic: chapter.topic, phase: 'quiz', mode: 'review' }))}">Retry missed questions</a>` : ''}
    </div>
    <div class="question-prompt quiz-text">${quizText(question.question, true)}</div>
    <form autocomplete="off">
      <fieldset ${graded ? 'disabled' : ''}>
        <legend>${type === 'multiple' ? 'Select all correct answers.' : 'Select one answer.'}</legend>
        ${options.map((option, i) => `<label class="option${graded ? correct.includes(i) ? ' is-correct' : selected.includes(i) ? ' is-incorrect' : '' : ''}">
          <input type="${inputType}" name="option" value="${i}" ${selected.includes(i) ? 'checked' : ''}>
          <span class="letter">${letter(i)}</span><span class="quiz-text">${quizText(option)}${graded && (correct.includes(i) || selected.includes(i)) ? `<span class="option-outcome">${correct.includes(i) ? 'Correct option' : 'Incorrect selection'}</span>` : ''}</span>
        </label>`).join('')}
      </fieldset>
      <p class="validation" role="alert"></p>
      ${graded ? `<section class="feedback ${passedAnswer(attempt) ? 'passed' : 'retry'}">
        <div class="feedback-result">${practiceIcon(passedAnswer(attempt) ? 'check' : 'incorrect')}<div><p class="feedback-status" tabindex="-1">${passedAnswer(attempt) ? 'Correct answer' : 'Incorrect answer'}</p><p>Correct ${correct.length > 1 ? 'options' : 'option'}: ${correct.map(letter).join(', ')}${attempt?.selected ? ` · Your selection: ${attempt.selected.map(letter).join(', ')}` : ''}</p></div></div>
        ${questionExplanation(question, true)}
      </section>` : ''}
      ${quizToolbar(index, chapter.quiz.length, graded)}
    </form>`;
  renderQuestionNav(panel);

  const form = panel.querySelector('form');
  const selection = () => new FormData(form).getAll('option').map(Number);
  form.addEventListener('change', () => {
    const chosen = selection();
    form.querySelector('.validation').textContent = '';
    drafts.set(id, chosen);
    state.drafts[chapter.topic] = Object.fromEntries(drafts);
    save();
    renderNavigation();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (graded) return;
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

function renderOrderLab(panel) {
  panel.classList.add('review-panel');
  const readKey = 'SET labKey=$ORDER(labOrder(labKey))';
  const writeValue = 'WRITE labOrder(labKey),!';
  const guard = 'QUIT:labKey=""';
  const fixedLoop = `FOR  ${readKey} ${guard}  ${writeValue}`;
  const scenarios = [
    {
      id: 'export',
      title: 'The export fails after printing every row',
      context: 'An export should print `A`, then `B`, and return normally. Both values reach the output, but the job reports an error.',
      setup: 'KILL labOrder\nSET labOrder(5)="B",labOrder(2)="A",labKey=""',
      loop: `FOR  ${readKey} ${writeValue} ${guard}`,
      trace: [
        '`$ORDER` returns `2`. `WRITE` prints `A`.',
        '`$ORDER` returns `5`. `WRITE` prints `B`.',
        '`$ORDER` returns `""`. `WRITE` tries to read `labOrder("")` and fails before `QUIT` runs.',
      ],
      hint: 'Follow the commands on the iteration immediately after key `5`.',
      prompt: 'At which iteration does execution diverge from what the export needs? What should happen before that read?',
      diagnosis: 'Put `QUIT:labKey=""` immediately after `$ORDER`. Now the loop exits before attempting to read the empty subscript. Numeric keys are still visited in order, even though the setup inserts `5` before `2`.',
      variation: 'If the array starts empty, the very first call returns `""`. The repaired loop exits before printing anything.',
    },
    {
      id: 'report',
      title: 'The report silently drops rows',
      context: 'A report should print `A`, `Z`, and `B` for keys `-2`, `0`, and `2`. It prints only `A` and returns normally, so the caller treats the report as complete.',
      setup: 'KILL labOrder\nSET labOrder(2)="B",labOrder(0)="Z",labOrder(-2)="A",labKey=""',
      loop: `FOR  ${readKey} QUIT:'labKey  ${writeValue}`,
      trace: [
        '`$ORDER` returns `-2`. The guard is false and `WRITE` prints `A`.',
        '`$ORDER` returns `0`. `QUIT:\'labKey` exits before `WRITE` can print `Z`. The loop never reaches key `2`.',
      ],
      hint: 'Compare the value of the subscript at the last observed iteration with the value that signals the end of traversal.',
      prompt: 'Why does the loop finish without an error, and which two rows never reach the report?',
      diagnosis: '`0` is a valid subscript. `QUIT:\'labKey` treats zero as false and exits early. Test explicitly for `""` so key `0` and the keys after it reach `WRITE`.',
      variation: 'With only keys `-2` and `2`, the original loop appears to work. A test that includes key `0` exposes the bug.',
    },
  ];
  panel.innerHTML = `
    <section aria-labelledby="review-lab-title">
      ${reviewHeader('Debug two $ORDER loops', 'Trace each loop one iteration at a time. Work out where it goes wrong, then compare your diagnosis.', 1)}
      <div class="review-scenarios">
      ${scenarios.map((scenario, i) => `
        <details class="reading review-card" data-review-scenario="${scenario.id}">
          ${reviewScenarioSummary(scenario.title, i, scenario.trace.length, 'iterations')}
          <div class="disclosure-body">
            <p>${markdownText(scenario.context)}</p>
            ${renderCodeExamples([['Original code', `${scenario.setup}\n${scenario.loop}`]])}
            <section class="review-evidence">
            ${reviewEvidence(scenario.trace.length, 'iterations')}
            <ol class="review-steps" data-review-log aria-label="Execution trace" aria-live="polite" aria-relevant="additions"></ol>
            <div class="actions review-observation-actions"><button type="button" data-trace-next>${practiceIcon('next')}Next iteration</button><button type="button" data-trace-reset disabled>${practiceIcon('reset')}Reset trace</button></div>
            </section>
            <p>${markdownText(scenario.prompt)}</p>
            <label class="case-response">Your diagnosis (optional)
              <textarea data-case-draft="order-lab/${scenario.id}" rows="2">${escape(readCaseDraft(`order-lab/${scenario.id}`))}</textarea>
            </label>
            <div class="review-support">
            <details class="reading inset review-tool">
              <summary>${practiceIcon('hint')}<span>Show hint</span></summary>
              <div class="disclosure-body"><p>${markdownText(scenario.hint)}</p></div>
            </details>
            <details class="reading inset review-tool">
              <summary>${practiceIcon('theory')}<span>Show diagnosis and fix</span></summary>
              <div class="disclosure-body">
                <p>${markdownText(scenario.diagnosis)}</p>
                ${renderCodeExamples([['Corrected code', `${scenario.setup}\n${fixedLoop}`]])}
                <p>${markdownText(scenario.variation)}</p>
              </div>
            </details>
            </div>
          </div>
        </details>`).join('')}
      </div>
      <p id="case-draft-status" class="muted" role="status"></p>
      <label class="case-done">
        <input type="checkbox" data-order-lab>
        <span>Mark Lab complete</span>
      </label>
    </section>
    <footer class="review-footer">${renderCaseActions()}</footer>
    ${renderCaseLibrary()}`;
  bindReviewSteps(panel, scenarios.map(({ id, trace }) => ({ id, steps: trace })));
  renderCaseProgress();
}

function bindReviewSteps(panel, scenarios) {
  for (const { id, steps } of scenarios) {
    const card = panel.querySelector(`[data-review-scenario="${id}"]`);
    const log = card.querySelector('[data-review-log]');
    const next = card.querySelector('[data-trace-next]');
    const reset = card.querySelector('[data-trace-reset]');
    const syncCard = () => updateReviewCard(card, panel.querySelector('[data-order-lab]')?.checked ?? card.querySelector('[data-case]')?.checked ?? false);
    syncCard();
    card.addEventListener('input', syncCard);
    next.addEventListener('click', () => {
      const cursor = log.childElementCount;
      log.insertAdjacentHTML('beforeend', `<li><span>${markdownText(steps[cursor])}</span></li>`);
      reset.disabled = false;
      if (cursor + 1 === steps.length) {
        next.disabled = true;
        reset.focus();
      }
      syncCard();
    });
    reset.addEventListener('click', () => {
      log.replaceChildren();
      next.disabled = false;
      next.focus();
      reset.disabled = true;
      syncCard();
    });
  }
}

function renderCaseActions() {
  const errors = missed(chapter);
  return `<div class="actions review-course-actions">
      ${attempted(chapter) < chapter.quiz.length ? `<a class="nav-link primary" href="${escape(routeHref({ topic: chapter.topic, phase: 'quiz' }))}">Finish quiz</a>` : ''}
      ${errors ? `<a class="nav-link" href="${escape(routeHref({ topic: chapter.topic, phase: 'quiz', mode: 'review' }))}">Retry missed questions</a>` : ''}
      <button type="button" class="primary" data-continue id="continue-after-cases" hidden></button>
    </div>`;
}

function renderReviewScenarios(panel) {
  panel.classList.add('review-panel');
  const scenarios = courseReviewScenarios[chapter.topic];
  panel.innerHTML = `
    ${reviewHeader('Investigate the scenarios', 'Review is for browser based investigations: inspect the evidence one observation at a time, then compare your reasoning with the walkthrough. Answer review keeps the results of submitted Practice questions.', chapter.cases.length)}
    <div class="review-scenarios">
    ${chapter.cases.map((item, i) => {
      const { title, setup } = scenarios[i];
      const [challenge, solution] = variations[chapter.topic][i];
      return `<details class="reading review-card" data-review-scenario="${i}">
        ${reviewScenarioSummary(title, i, scenarios[i].observations.length)}
        <div class="disclosure-body">
          <p class="review-section-label">Scenario</p>
          <p>${markdownText(setup)}</p>
          <section class="review-evidence">
          ${reviewEvidence(scenarios[i].observations.length)}
          <ol class="review-steps" data-review-log aria-label="Scenario observations" aria-live="polite" aria-relevant="additions"></ol>
          <div class="actions review-observation-actions"><button type="button" data-trace-next>${practiceIcon('next')}Next observation</button><button type="button" data-trace-reset disabled>${practiceIcon('reset')}Reset observations</button></div>
          </section>
          <label class="case-response">Your reasoning (optional)
            <textarea data-case-draft="${i}/prediction" rows="2">${escape(readCaseDraft(`${i}/prediction`))}</textarea>
          </label>
          <div class="review-support">
          <details class="reading inset review-tool"><summary>${practiceIcon('hint')}<span>Show hint</span></summary>
            <div class="disclosure-body"><p>${markdownText(caseFocus[chapter.topic][i])}</p></div>
          </details>
          <details class="reading inset review-tool"><summary>${practiceIcon('theory')}<span>Show walkthrough</span></summary>
            <div class="disclosure-body">
              <p>${markdownText(item.example)}</p>
              <p>${markdownText(item.reason)}</p>
              ${item.code ? renderCodeExamples([['Code from the case', item.code]]) : ''}
            </div>
          </details>
          <details class="reading inset review-tool"><summary>${practiceIcon('cases')}<span>Try a variation</span></summary>
            <div class="disclosure-body">
              <p>${markdownText(challenge)}</p>
              <label class="case-response">Your variation solution (optional)
                <textarea data-case-draft="${i}/variation" rows="2">${escape(readCaseDraft(`${i}/variation`))}</textarea>
              </label>
              <details class="reading inset"><summary>Show variation solution</summary>
                <div class="disclosure-body"><p>${markdownText(solution)}</p></div>
              </details>
            </div>
          </details>
          </div>
          <div class="review-scenario-footer">
          <label class="case-done">
            <input type="checkbox" data-case="${i}" ${state.worked[chapter.topic]?.[item.file] ? 'checked' : ''}>
            <span>Mark scenario complete</span>
          </label>
          <div class="case-quiz">
            <h4>Related Practice questions</h4>
            <div class="case-questions">${item.qs.map(id => `
              <button type="button" data-case-question="${id}" aria-label="Open question ${id} in Practice">Q${id}</button>
            `).join('')}</div>
          </div>
          </div>
        </div>
      </details>`;
    }).join('')}
    </div>
    <p id="case-draft-status" class="muted" role="status"></p>
    <footer class="review-footer"><button type="button" class="review-mark-all" data-complete-cases>${practiceIcon('check')}<span>Mark all complete</span></button>${renderCaseActions()}</footer>
    ${renderCaseLibrary()}`;
  bindReviewSteps(panel, scenarios.map(({ observations }, id) => ({ id, steps: observations })));
  renderCaseProgress();
}

function renderCaseLibrary() {
  const additionalPanels = chapter.panels.slice(chapter.cases.length);
  const extraExamples = additionalPanels.map(item => diagramExamples[`${chapter.topic}/${item.title}`] ?? []);
  const codeCount = extraExamples.flat().length;
  return `<details class="reading apply-library"><summary>${practiceIcon('theory')}<span>Practice explanations, examples &amp; diagrams</span></summary><div class="disclosure-body">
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
    </div></details>`;
}

function renderCaseProgress() {
  const next = nextChapter();
  const button = document.querySelector('#continue-after-cases');
  button.textContent = next ? `Continue · ${next.topic} · ${phases[step(next)]}` : 'Go to simulation';
  const lab = lesson.querySelector('[data-order-lab]');
  if (lab) {
    lab.checked = orderLabComplete(chapter, state, courseOrderLabTopic);
    button.hidden = !lab.checked;
    const panel = lesson.querySelector('.review-panel');
    updateReviewProgress(panel, Number(lab.checked), 1, 'lab');
    panel.querySelectorAll('[data-review-scenario]').forEach(card => updateReviewCard(card, lab.checked));
    return;
  }
  const completed = completedCases(chapter);
  const panel = lesson.querySelector('.review-panel');
  updateReviewProgress(panel, completed, chapter.cases.length);
  panel.querySelectorAll('[data-review-scenario]').forEach(card => updateReviewCard(card));
  button.hidden = completed < chapter.cases.length;
  const completeAll = lesson.querySelector('[data-complete-cases]');
  completeAll.disabled = completed === chapter.cases.length;
  completeAll.querySelector('span').textContent = completeAll.disabled ? 'All scenarios complete' : 'Mark all complete';
}

function readCaseDraft(field) {
  try { return tutorStorage.getItem(`${caseDraftStorageKey}/${chapter.topic}/${field}`) ?? ''; }
  catch { return ''; }
}

lesson.addEventListener('input', event => {
  const field = event.target.closest('textarea[data-case-draft]');
  if (!field) return;
  const status = lesson.querySelector('#case-draft-status');
  try {
    tutorStorage.setItem(`${caseDraftStorageKey}/${chapter.topic}/${field.dataset.caseDraft}`, field.value);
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
    if (mobileMenu.matches) {
      lesson.querySelectorAll('details[data-home-area]').forEach(other => {
        if (other !== details) other.open = false;
      });
      state.openTopics = state.openTopics.filter(area => area === code);
    }
    if (!state.openTopics.includes(code)) state.openTopics.push(code);
  } else state.openTopics = state.openTopics.filter(area => area !== code);
  save();
}, true);

lesson.addEventListener('input', event => {
  const form = event.target.closest('#profile-form');
  if (!form) return;
  profileDraft = Object.fromEntries(new FormData(form));
  form.elements.firstName.setCustomValidity('');
  form.elements.firstName.removeAttribute('aria-invalid');
  form.querySelector('#profile-error').textContent = '';
  try {
    tutorStorage.setItem(profileStorageKey + '-draft', JSON.stringify(profileDraft));
    form.querySelector('.profile-status').textContent = 'Edits kept in this browser. Save profile when ready.';
  } catch {
    form.querySelector('.profile-status').textContent = 'Edits kept until you close this page. Save profile before leaving.';
  }
});

lesson.addEventListener('submit', event => {
  if (event.target.id !== 'profile-form') return;
  event.preventDefault();
  const form = event.target;
  const values = Object.fromEntries(new FormData(form));
  const firstName = form.elements.firstName;
  firstName.setCustomValidity(values.firstName.trim() ? '' : 'Enter your first name.');
  firstName.setAttribute('aria-invalid', String(!firstName.validity.valid));
  if (!form.checkValidity()) {
    form.querySelector('#profile-error').textContent = firstName.validationMessage || 'Check the profile fields.';
    form.reportValidity();
    return;
  }
  try {
    profile = saveSharedProfile(tutorStorage, values);
    profileDraft = undefined;
    profileEditing = false;
    profileStatus = 'Profile saved in this browser.';
  } catch {
    form.querySelector('#profile-error').textContent = 'The browser could not save your profile. Your edits are still available.';
    return;
  }
  render();
});

lesson.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-profile-edit')) {
    profileEditing = true;
    profileStatus = '';
    render();
    lesson.querySelector('[name="firstName"]').focus();
    return;
  }
  if (button.hasAttribute('data-profile-cancel')) {
    profileDraft = undefined;
    try { tutorStorage.removeItem(profileStorageKey + '-draft'); } catch {}
    profileEditing = false;
    profileStatus = '';
    render();
    lesson.querySelector('[data-profile-edit]').focus();
    return;
  }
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
  } else if (button.hasAttribute('data-course-retry')) {
    changeCourse(button.dataset.courseRetry);
  } else if (button.hasAttribute('data-retry')) {
    window.location.reload();
  } else if (button.dataset.pdf) {
    const scope = button.dataset.pdf;
    if (scope === 'gallery') {
      const { items } = currentGalleryDownload();
      if (items.length) startDownload(galleryPdf(items, courseId));
    } else if (scope === 'course') startDownload(coursePdf(chapters, button.dataset.part, courseContent));
    else if (chapter) startDownload(chapterPdf(chapter, scope, courseContent));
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
    cursor = index;
    state.resume = { topic: chapter.topic, phase, mode: practiceMode, question: chapter.quiz[cursor].id };
    save();
    window.history.pushState(null, '', routeHref(state.resume));
    renderQuiz(panel);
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
  } else if (button.dataset.phase) {
    if (button.hasAttribute('data-study')) state.studied[chapter.topic] = true;
    openChapter(chapter, button.dataset.phase, button.dataset.mode);
  }
});

lesson.addEventListener('change', event => {
  const input = event.target.closest('input[data-case], input[data-order-lab]');
  if (!input) return;
  state.worked[chapter.topic] ??= {};
  const key = input.hasAttribute('data-order-lab') ? orderLabKey : chapter.cases[Number(input.dataset.case)].file;
  state.worked[chapter.topic][key] = input.checked;
  save();
  renderCaseProgress();
  renderNavigation();
});

let courseRequestSequence = 0;
let activeCourseController = null;
let skeletonThreshold = null;
let retryCourseId = courseId;

function fetchCourseChapters(id, signal) {
  return loadCourse(async path => {
    const response = await fetch(packPath(path, id), { cache: 'no-cache', signal });
    if (!response.ok) throw new Error(`${path} (${response.status})`);
    return response.text();
  });
}

function showCourseSkeleton() {
  if (lesson.querySelector('.course-transition-skeleton')) return;
  const skeleton = document.createElement('div');
  skeleton.className = 'course-transition-skeleton';
  skeleton.setAttribute('aria-hidden', 'true');
  skeleton.innerHTML = `
    <span class="course-skeleton-title"></span>
    <span class="course-skeleton-subtitle"></span>
    <div class="course-skeleton-progress"><span></span></div>
    <div class="course-skeleton-resume"><span></span><span></span></div>
    <span class="course-skeleton-heading"></span>
    <span class="course-skeleton-row"></span>
    <span class="course-skeleton-row"></span>
    <span class="course-skeleton-row"></span>`;
  lesson.append(skeleton);
  lesson.dataset.courseLoading = 'true';
}

function clearCourseRequest() {
  if (skeletonThreshold !== null) window.clearTimeout(skeletonThreshold);
  skeletonThreshold = null;
  activeCourseController?.abort();
  activeCourseController = null;
}

function setCourseBusy(busy) {
  if (busy) {
    lesson.setAttribute('aria-busy', 'true');
    sidebar.setAttribute('aria-busy', 'true');
  } else {
    lesson.removeAttribute('aria-busy');
    sidebar.removeAttribute('aria-busy');
    lesson.removeAttribute('data-course-pending');
    lesson.removeAttribute('data-course-loading');
    lesson.querySelector('.course-transition-skeleton')?.remove();
  }
}

function updateSimulationDescription() {
  if (!aboutSimulationDescription || !chapters?.length) return;
  const limits = simulationLimitsFor(chapters);
  aboutSimulationDescription.textContent = `Use Simulation for ${limits.min}–${limits.max} balanced questions, with a stopwatch or time limit and a downloadable result report.`;
}

function showCourseLoadError(id, error, { initial = false } = {}) {
  retryCourseId = id;
  setCourseBusy(false);
  lesson.removeAttribute('data-course-transitioning');
  if (initial) lesson.replaceChildren();
  else lesson.querySelector('.course-load-error')?.remove();
  const notice = document.createElement('section');
  notice.className = 'course-load-error';
  notice.setAttribute('role', 'alert');
  const description = initial
    ? (window.location.protocol === 'file:'
      ? 'Open the tutor through a local web server using the launch instructions in the README.'
      : 'Check your connection. Your saved study progress is still in this browser.')
    : `The ${courseConfigs[id].selectorLabel} content could not be loaded. Your current course and saved progress are still available.`;
  notice.innerHTML = `<strong>${initial ? 'Could not load the Study Pack' : 'Could not change certification'}</strong><p>${escape(description)}</p><button type="button" data-course-retry="${escape(id)}">Try again</button>`;
  lesson.prepend(notice);
  console.error(error);
}

async function changeCourse(nextCourseId) {
  if (!courseConfigs[nextCourseId]) return;
  if (nextCourseId === courseId) {
    if (!activeCourseController && lesson.querySelector('.course-load-error')) {
      window.location.reload();
      return;
    }
    if (activeCourseController) {
      courseRequestSequence++;
      clearCourseRequest();
      setCourseBusy(false);
      lesson.removeAttribute('data-course-transitioning');
    }
    if (certificationSelect) certificationSelect.value = courseId;
    return;
  }
  if (simulation && !simulation.leave()) {
    if (certificationSelect) certificationSelect.value = courseId;
    return;
  }

  const preserveSidebarOpen = state.sidebarOpen ?? !sidebar.hidden;
  const requestId = ++courseRequestSequence;
  clearCourseRequest();
  const controller = new AbortController();
  activeCourseController = controller;
  retryCourseId = nextCourseId;
  if (mobileNavigation.open) closeMobileNavigation({ restoreFocus: true });
  if (certificationSelect) certificationSelect.value = courseId;
  lesson.dataset.coursePending = 'true';
  lesson.setAttribute('aria-busy', 'true');
  sidebar.setAttribute('aria-busy', 'true');
  skeletonThreshold = window.setTimeout(() => {
    if (requestId === courseRequestSequence && activeCourseController === controller) showCourseSkeleton();
  }, 180);

  try {
    const loadedChapters = await fetchCourseChapters(nextCourseId, controller.signal);
    if (requestId !== courseRequestSequence || controller.signal.aborted) return;
    if (skeletonThreshold !== null) window.clearTimeout(skeletonThreshold);
    skeletonThreshold = null;

    const nextContent = courseContentFor(nextCourseId, courseModules);
    const nextProgress = loadCourseState(nextCourseId);
    courseId = nextCourseId;
    courseContent = nextContent;
    ({
      caseFocus, courseInfo, diagramExamples, examAreaDescriptions, guides,
      reviewScenarios: courseReviewScenarios, studyExamples, topics, variations,
    } = courseContent);
    courseOrderLabTopic = courseId === 'objectscript' ? orderLabTopic : null;
    storageKey = courseConfigs[courseId].storageKey;
    caseDraftStorageKey = courseConfigs[courseId].caseDraftStorageKey;
    backupFormat = courseConfigs[courseId].backupFormat;
    ({ state, storageWorks } = nextProgress);
    profile = loadSharedProfile(tutorStorage);
    profileReturnRoute = undefined;
    renderedRoute = undefined;
    profileEditing = false;
    state.sidebarOpen = preserveSidebarOpen;
    state.phase = 'roadmap';
    profileStatus = '';
    chapters = loadedChapters;
    if (reconcilePracticeAnswers(chapters, state)) save();
    chapter = null;
    phase = 'roadmap';
    cursor = 0;
    practiceMode = 'learn';
    drafts = new Map();
    checked = new Map();
    browseRoutes = {};
    selectedGalleryImages.clear();
    simulation = createCourseSimulation();
    lesson.dataset.courseTransitioning = 'true';
    setCourseBusy(false);
    if (mobileMenu.matches) closeMobileNavigation();
    setSidebarOpen(mobileMenu.matches ? false : preserveSidebarOpen);
    updateCourseChrome(courseId);
    updateSimulationDescription();

    const url = new URL(window.location.href);
    if (courseId === 'iris-dev') url.searchParams.set('course', 'iris-dev');
    else url.searchParams.delete('course');
    url.hash = routeHref({ page: 'roadmap' });
    window.history.replaceState(null, '', url);
    try { tutorStorage.setItem('intersystems-tutor-course', courseId); } catch {}
    transferStatus.textContent = '';
    exportProgress.disabled = false;
    importProgress.disabled = false;
    render();
    save();
    requestAnimationFrame(() => {
      if (requestId === courseRequestSequence) lesson.removeAttribute('data-course-transitioning');
    });
    activeCourseController = null;
  } catch (error) {
    if (requestId !== courseRequestSequence || controller.signal.aborted) return;
    controller.abort();
    showCourseLoadError(nextCourseId, error);
    activeCourseController = null;
  }
}

if (certificationSelect) {
  certificationSelect.addEventListener('change', () => {
    const requested = certificationSelect.value;
    if (requested === courseId) {
      if (activeCourseController) changeCourse(requested);
      return;
    }
    changeCourse(requested);
  });
}

const initialCourseRequest = ++courseRequestSequence;
const initialController = new AbortController();
activeCourseController = initialController;
try {
  chapters = await fetchCourseChapters(courseId, initialController.signal);
  if (initialCourseRequest === courseRequestSequence && !initialController.signal.aborted) {
    if (reconcilePracticeAnswers(chapters, state)) save();
    const previous = chapters.find(item => item.topic === state.topic);
    if (!restoreRoute()) {
      if (window.location.hash && window.location.hash !== '#lesson') {
        window.history.replaceState(null, '', routeHref({ page: 'roadmap' }));
        openCourse('roadmap');
      }
      else if (previous && Object.hasOwn(phases, state.phase)) openChapter(previous, state.phase);
      else if (state.phase === 'area' && Object.hasOwn(topics, state.area)) openArea(state.area);
      else openCourse(['final', 'review', 'profile', 'gallery', 'index'].includes(state.phase) ? state.phase : 'roadmap');
    }
    exportProgress.disabled = false;
    importProgress.disabled = false;
    updateSimulationDescription();
    activeCourseController = null;
  }
} catch (error) {
  if (initialCourseRequest === courseRequestSequence && !initialController.signal.aborted) {
    showCourseLoadError(courseId, error, { initial: true });
    activeCourseController = null;
  }
}

const backupVersion = 1;

function progressSnapshot() {
  const keys = ['results', 'studied', 'worked', 'history', 'openTopics', 'topic', 'phase', 'area', 'sidebarOpen', 'drafts', 'resume'];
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
      !Array.isArray(saved.openTopics)) return null;

  const byTopic = new Map(chapters.map(item => [item.topic, {
    questions: new Map(item.quiz.map(question => [String(question.id), question])),
    cases: new Set([...item.cases.map(exercise => exercise.file), ...(item.topic === courseOrderLabTopic ? [orderLabKey] : [])]),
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

  if (saved.topic !== undefined && !byTopic.has(saved.topic)) return null;
  if (saved.phase !== undefined && !['theory', 'quiz', 'cases', 'glossary', 'roadmap', 'review', 'final', 'past', 'profile', 'area', 'gallery', 'index'].includes(saved.phase)) return null;
  if (saved.sidebarOpen !== undefined && typeof saved.sidebarOpen !== 'boolean') return null;

  const restored = Object.fromEntries(['results', 'studied', 'worked', 'history', 'openTopics', 'topic', 'phase', 'area', 'sidebarOpen', 'drafts', 'resume']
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
  anchor.download = `${courseId}-progress-${new Date().toISOString().slice(0, 10)}.json`;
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
    tutorStorage.setItem(storageKey, JSON.stringify(restoredProgress));
    if (importedProfile) importSharedProfile(tutorStorage, importedProfile);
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

const clearDataDialog = document.querySelector('#clear-data-dialog');
const clearDataError = document.querySelector('#clear-data-error');
const clearDataConfirm = document.querySelector('#confirm-clear-data');
const tutorNotice = document.querySelector('#tutor-notice');
let clearDialogOpener = null;
let clearSignalHandled = false;

function showTutorNotice(message) {
  if (!tutorNotice) return;
  tutorNotice.textContent = message;
  tutorNotice.hidden = false;
  window.setTimeout(() => { tutorNotice.hidden = true; }, 5000);
}

function navigateToClearedTutor() {
  if (clearSignalHandled) return;
  clearSignalHandled = true;
  const url = new URL(window.location.href);
  url.searchParams.delete('course');
  url.searchParams.set('data-cleared', '1');
  url.hash = routeHref({ page: 'roadmap' });
  window.location.replace(url);
}

document.querySelectorAll('[data-clear-local-data]').forEach(button => button.addEventListener('click', () => {
  clearDialogOpener = button;
  clearDataError.hidden = true;
  clearDataError.textContent = '';
  clearDataDialog.showModal();
}));

document.querySelectorAll('[data-clear-cancel]').forEach(button => button.addEventListener('click', () => clearDataDialog.close('cancel')));
clearDataDialog.addEventListener('click', event => {
  if (event.target === clearDataDialog) clearDataDialog.close('cancel');
});
clearDataDialog.addEventListener('close', () => {
  if (clearDialogOpener?.isConnected) clearDialogOpener.focus({ preventScroll: true });
  clearDialogOpener = null;
});

document.querySelector('[data-clear-export]').addEventListener('click', () => {
  clearDataDialog.close('export');
  exportProgress.click();
});

clearDataConfirm.addEventListener('click', () => {
  clearDataConfirm.disabled = true;
  clearDataError.hidden = true;
  try {
    clearTutorLocalData();
    signalTutorDataCleared();
    navigateToClearedTutor();
  } catch (error) {
    clearDataError.textContent = 'The browser could not remove all tutor data. Some information may remain in this browser. You can try again or clear this website’s data in your browser settings.';
    clearDataError.hidden = false;
    clearDataConfirm.disabled = false;
    console.error(error);
  }
});

window.addEventListener('storage', event => {
  if (event.key === clearSignalKey && event.newValue) navigateToClearedTutor();
  if (event.key === profileStorageKey) {
    profile = loadSharedProfile(tutorStorage);
    if (phase === 'profile' || phase === 'roadmap') render();
  }
});
if (typeof BroadcastChannel === 'function') {
  try {
    const clearChannel = new BroadcastChannel('intersystems-certification-tutor');
    clearChannel.addEventListener('message', event => {
      if (event.data?.type === 'local-data-cleared') navigateToClearedTutor();
    });
  } catch {}
}

if (openedAfterClear) {
  skipStartupSaveAfterClear = false;
  const url = new URL(window.location.href);
  url.searchParams.delete('data-cleared');
  window.history.replaceState(null, '', url);
  showTutorNotice('All tutor data has been cleared from this browser.');
}
