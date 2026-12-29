// Presentation only: grading, history and navigation remain owned by the tutor.
const paths = {
  code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  hint: '<path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2Z"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  previous: '<path d="m14 6-6 6 6 6"/>',
  next: '<path d="m10 6 6 6-6 6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  incorrect: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>',
  edit: '<path d="m15 4 5 5M4 20l5-1L20 8l-5-5L4 14Z"/>',
  grid: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/>',
  theory: '<path d="M12 5v16m0-16C8 2 3 3 3 3v15s5-1 9 3c4-4 9-3 9-3V3s-5-1-9 2Z"/>',
  quiz: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 10h6m-6 4h6m-6 4h4"/>',
  cases: '<path d="m3 7 9-4 9 4-9 4Zm0 5 9 4 9-4M3 17l9 4 9-4"/>',
  glossary: '<path d="M4 3v18M8 3v18M12 3v18m4-18 5 17"/>',
  external: '<path d="M14 3h7v7m0-7L10 14m0-10H4v16h16v-6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
};
export function practiceIcon(name) {
  return `<svg class="practice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? paths.quiz}</svg>`;
}

export function quizToolbar(index, total, graded) {
  return `<nav class="quiz-toolbar${graded ? ' is-graded' : ''}" aria-label="Quiz controls">
    <button type="button" class="quiz-previous" data-question="${index - 1}" aria-label="Previous question" ${index === 0 ? 'disabled' : ''}>${practiceIcon('previous')}<span>Previous question</span></button>
    <button type="button" class="quiz-summary-link" data-quiz-summary>${practiceIcon('grid')}<span>Quiz summary</span></button>
    ${graded ? `<button type="button" class="quiz-edit" data-edit-answer aria-label="Edit answer">${practiceIcon('edit')}<span>Edit answer</span></button>` : ''}
    <button type="button" class="quiz-next${graded ? ' primary' : ''}" data-question="${index + 1}" aria-label="Next question" ${index + 1 === total ? 'disabled' : ''}><span>Next question</span>${practiceIcon('next')}</button>
    ${graded ? '' : `<button type="submit" class="quiz-check primary">${practiceIcon('check')}<span>Check answer</span></button>`}
  </nav>`;
}
