import { practiceIcon as icon } from './practice-ui.mjs';

const escape = text => String(text).replace(/[&<>"']/g, value => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[value]));

export function reviewHeader(title, description, total) {
  return `<div class="review-header"><div><div class="review-heading">${icon('search')}<h2 id="review-lab-title" tabindex="-1">${escape(title)}</h2></div><p>Inspect the evidence, develop your reasoning, then compare it with the walkthrough.</p></div><div class="review-progress"><span id="case-progress" role="status"></span><progress max="${total}" value="0" aria-label="Review completion"></progress></div></div><details class="review-about"><summary>${icon('theory')}<span>About this lab</span></summary><p>${escape(description)}</p></details>`;
}

export function reviewScenarioSummary(title, index, total, kind = 'observations') {
  return `<summary><span class="review-index" data-review-index>${index + 1}</span><span class="review-summary-text"><span class="review-title">${escape(title)}</span><span class="review-meta"><span>${icon('search')}${total} ${kind}</span><span>${icon('theory')}Guided walkthrough</span></span></span><span class="review-state" data-review-state>Not started</span></summary>`;
}

export function reviewEvidence(total, kind = 'observations') {
  return `<div class="review-evidence-heading"><h4>${kind === 'iterations' ? 'Execution trace' : 'Observations'}</h4><span data-review-count data-total="${total}">0 / ${total} revealed</span></div><p class="review-evidence-empty">${kind === 'iterations' ? 'Trace the loop one iteration at a time.' : 'Reveal the evidence one observation at a time.'}</p>`;
}

export function updateReviewCard(card, complete = card.querySelector('[data-case]')?.checked ?? false) {
  const count = card.querySelector('[data-review-log]').childElementCount;
  const counter = card.querySelector('[data-review-count]');
  counter.textContent = `${count} / ${counter.dataset.total} revealed`;
  card.querySelector('.review-evidence-empty').hidden = count > 0;
  const started = count > 0 || [...card.querySelectorAll('textarea')].some(input => input.value.trim());
  const label = complete ? 'Complete' : started ? 'In progress' : 'Not started';
  card.querySelector('[data-review-state]').textContent = label;
  card.querySelector('[data-review-index]').innerHTML = complete ? icon('check') : String([...card.parentElement.querySelectorAll(':scope > [data-review-scenario]')].indexOf(card) + 1);
  card.classList.toggle('is-complete', complete);
}

export function updateReviewProgress(panel, completed, total, label = 'scenarios') {
  panel.querySelector('#case-progress').textContent = `${completed}/${total} ${label} complete`;
  const progress = panel.querySelector('.review-progress progress');
  progress.max = total;
  progress.value = completed;
}
