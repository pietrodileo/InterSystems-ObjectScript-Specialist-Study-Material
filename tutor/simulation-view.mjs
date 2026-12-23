import { createAttempt, elapsedMs, finishAttempt, formatDuration, remainingMs, simulationAvailabilityMessage, simulationItems, simulationLimitsFor, simulationStats, togglePause } from './simulation.mjs';
import { simulationPdf } from './pdf-content.mjs?v=iris-reviewed-quizzes-1';

const labels = { correct: 'Correct', incorrect: 'Incorrect', unanswered: 'Unanswered' };
const symbols = { correct: '✓', incorrect: '✕', unanswered: '○' };
const letter = index => String.fromCharCode(65 + index);

export function createSimulationView({ getChapters, courseInfo, topics, escape, quizText, questionExplanation, questionPrompt, theoryHref, download, syncDownloads }) {
  let attempt = null;
  let root;
  let ticker;
  let filter = 'attention';
  let settings = { count: null, mode: 'free', minutes: 60 };
  let setupActive = false;
  const badge = status => `<span class="sim-badge sim-${status}"><span aria-hidden="true">${symbols[status]}</span> ${labels[status]}</span>`;
  const answered = () => attempt.answers.filter(answer => answer?.length).length;
  const focusHeading = () => {
    root.querySelector('h2')?.focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
  };

  window.addEventListener('beforeunload', event => {
    if (!attempt) return;
    event.preventDefault();
    event.returnValue = '';
  });
  // Browsers throttle timers in hidden tabs. Recheck the real deadline on return.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  window.addEventListener('pageshow', event => {
    // A back/forward-cache restore must not resurrect a closed attempt.
    if (event.persisted) { discard(); if (root?.isConnected) render(); }
  });

  function discard() {
    clearInterval(ticker);
    attempt = null;
    setupActive = false;
  }

  function leave() {
    if (!attempt) {
      setupActive = false;
      return true;
    }
    const message = attempt.finishedAt === null
      ? 'Leave this simulation? Your answers, notes and time will be lost.'
      : 'Leave these results? They are not saved. Download the PDF first if you want to keep them.';
    if (!window.confirm(message)) {
      window.history.replaceState(null, '', '#page=final');
      return false;
    }
    discard();
    return true;
  }

  function submit(reason = 'manual') {
    if (!attempt || attempt.finishedAt !== null) return;
    finishAttempt(attempt, reason);
    clearInterval(ticker);
    const stats = simulationStats(getChapters(), attempt, topics);
    filter = stats.incorrect + stats.unanswered ? 'attention' : 'all';
    render();
    focusHeading();
  }

  function tick() {
    if (!attempt || attempt.finishedAt !== null) return;
    if (attempt.mode === 'timed' && remainingMs(attempt) === 0) { submit('timeout'); return; }
    if (!root?.isConnected) return;
    const clock = root.querySelector('[data-sim-clock]');
    if (clock) clock.textContent = formatDuration(attempt.mode === 'timed' ? Math.ceil(remainingMs(attempt) / 1000) * 1000 : elapsedMs(attempt));
    root.querySelector('.sim-timer')?.classList.toggle('sim-time-low', attempt.mode === 'timed' && remainingMs(attempt) <= 60_000);
  }

  function setup() {
    const chapters = getChapters();
    const limits = simulationLimitsFor(chapters);
    if (!setupActive) settings.count = limits.min;
    setupActive = true;
    const unavailableMessage = simulationAvailabilityMessage(chapters);
    root.innerHTML = `
      <div class="sim-setup">
        <section class="sim-intro" aria-labelledby="sim-setup-title">
          <h2 id="sim-setup-title" tabindex="-1">A fresh mix. Every chapter.</h2>
          <p>Check what you remember across all ${chapters.length} chapters, then use the explanations to plan your next study session.</p>
          <dl class="sim-facts">
            <div><dt>Question source</dt><dd>The same ${chapters.reduce((sum, chapter) => sum + chapter.quiz.length, 0)} questions used in chapter practice. You may have seen them before.</dd></div>
            <div><dt>Balanced coverage</dt><dd>At least one question per chapter. Extra questions are spread evenly, with no repeats within a simulation. The final order is shuffled.</dd></div>
            <div><dt>Review after finishing</dt><dd>Solutions stay hidden during the attempt. Skip, revisit, flag questions and add personal notes as you go.</dd></div>
          </dl>
          <p class="sim-retention"><strong>Only in this open session.</strong> Leaving or reloading this page discards the attempt and its results. Download your result PDF before leaving.</p>
        </section>
        <form class="sim-config" data-sim-setup>
          <h3>Your simulation</h3>
          <label for="sim-count">Number of questions</label>
          <div class="sim-count-control"><input id="sim-count" name="count" type="number" min="${limits.min}" max="${limits.max}" step="1" value="${settings.count}" ${unavailableMessage ? 'disabled' : ''} required aria-describedby="sim-count-hint"><span>${limits.min}–${limits.max}</span></div>
          <p id="sim-count-hint" class="muted">All ${chapters.length} chapters are always included.</p>
          <fieldset class="sim-mode"><legend>Time mode</legend>
            <label><input type="radio" name="mode" value="free" ${settings.mode === 'free' ? 'checked' : ''}><span><strong>Free pace</strong><small>Count up, pause when needed.</small></span></label>
            <label><input type="radio" name="mode" value="timed" ${settings.mode === 'timed' ? 'checked' : ''}><span><strong>Time limit</strong><small>Count down, submit automatically.</small></span></label>
          </fieldset>
          <div data-sim-duration ${settings.mode === 'free' ? 'hidden' : ''}>
            <label for="sim-minutes">Time limit in minutes</label>
            <input id="sim-minutes" name="minutes" type="number" min="1" max="1440" step="1" value="${settings.minutes}" ${settings.mode === 'free' ? 'disabled' : ''} required>
            <p class="muted">1–1440 minutes. No pause in this mode.</p>
          </div>
          <p class="validation" role="alert">${unavailableMessage}</p>
          <button type="submit" class="primary" ${unavailableMessage ? 'disabled' : ''}>Start simulation</button>
        </form>
      </div>`;
  }

  function mapMarkup() {
    return `<p class="sim-map-progress" data-sim-progress>${answered()} of ${attempt.refs.length} answered</p>
      <progress data-sim-progress-bar max="${attempt.refs.length}" value="${answered()}" aria-label="Questions answered"></progress>
      <div class="sim-legend"><span>○ Unanswered</span><span>● Answered</span><span>⚑ To review</span></div>
      <nav class="sim-grid" aria-label="Jump to a simulation question">${attempt.refs.map((_, index) => {
        const done = Boolean(attempt.answers[index]?.length);
        const flagged = attempt.flagged[index];
        return `<button type="button" data-sim-go="${index}" class="sim-number ${done ? 'is-answered' : ''} ${flagged ? 'is-flagged' : ''}"
          ${index === attempt.cursor ? 'aria-current="step"' : ''} aria-label="Question ${index + 1}, ${done ? 'answered' : 'unanswered'}${flagged ? ', flagged for review' : ''}">
          <span>${index + 1}</span><small aria-hidden="true">${flagged ? '⚑' : done ? '●' : '○'}</small></button>`;
      }).join('')}</nav>`;
  }

  function updateMap() {
    root.querySelector('[data-sim-map]').innerHTML = mapMarkup();
    const flag = root.querySelector('[data-sim-action="flag"]');
    flag.setAttribute('aria-pressed', String(attempt.flagged[attempt.cursor]));
    flag.textContent = attempt.flagged[attempt.cursor] ? '⚑ Flagged for review' : '⚑ Flag for review';
  }

  function active() {
    const { chapter, question, selected } = simulationItems(getChapters(), attempt)[attempt.cursor];
    const paused = attempt.pausedAt !== null;
    const mapOpen = root.querySelector('.sim-map')?.open ?? window.matchMedia('(min-width: 1000px)').matches;
    root.innerHTML = `
      <div class="sim-session-bar">
        <div class="sim-session-progress"><strong>${attempt.mode === 'timed' ? 'Timed simulation' : 'Free pace simulation'}</strong><span>Question ${attempt.cursor + 1} of ${attempt.refs.length}</span><progress max="${attempt.refs.length}" value="${attempt.cursor + 1}" aria-label="Question ${attempt.cursor + 1} of ${attempt.refs.length}"></progress></div>
        <div class="sim-timer" role="timer" aria-label="${attempt.mode === 'timed' ? 'Time remaining' : 'Elapsed time'}"><span>${attempt.mode === 'timed' ? 'Time remaining' : paused ? 'Paused' : 'Elapsed time'}</span><strong data-sim-clock>${formatDuration(attempt.mode === 'timed' ? remainingMs(attempt) : elapsedMs(attempt))}</strong></div>
      </div>
      <nav class="sim-session-actions" aria-label="Simulation controls">
        ${attempt.mode === 'free' ? `<button type="button" class="secondary" data-sim-action="pause">${paused ? 'Resume' : 'Pause'}</button>` : ''}
        ${paused ? '' : '<button type="button" class="secondary sim-map-toggle" data-sim-action="overview">Question map</button>'}
        <button type="button" class="secondary" data-sim-action="finish">Finish simulation</button>
      </nav>
      ${paused ? `<section class="sim-paused"><h2 tabindex="-1">Your timer is paused</h2><p>Your answers and notes remain in this open session. Resume when you are ready.</p><button class="primary" type="button" data-sim-action="pause">Resume simulation</button></section>` : `
      <div class="sim-workspace">
        <section class="sim-question" aria-labelledby="sim-question-title">
          <div class="sim-question-heading"><h2 id="sim-question-title" tabindex="-1">Question ${attempt.cursor + 1} <span>of ${attempt.refs.length}</span></h2>
            <button type="button" data-sim-action="flag" aria-pressed="${attempt.flagged[attempt.cursor]}">${attempt.flagged[attempt.cursor] ? '⚑ Flagged for review' : '⚑ Flag for review'}</button></div>
          <p class="sim-chapter">${escape(chapter.title)}</p>
          <div class="question-prompt quiz-text">${quizText(question.question, true)}</div>
          <form data-sim-answer autocomplete="off"><fieldset><legend>${question.type === 'multiple' ? 'Select all correct answers.' : 'Select one answer.'}</legend>
            ${question.options.map((option, index) => `<label class="option"><input type="${question.type === 'multiple' ? 'checkbox' : 'radio'}" name="option" value="${index}" ${selected.includes(index) ? 'checked' : ''}><span class="letter">${letter(index)}</span><span class="quiz-text">${quizText(option)}</span></label>`).join('')}
          </fieldset></form>
          <div class="sim-question-actions"><button type="button" data-sim-action="clear" ${selected.length ? '' : 'disabled'}>Clear answer</button><span>Changes stay editable until you finish.</span></div>
          <label class="sim-notes" for="sim-note">Personal notes <span>Optional · included in your PDF</span></label>
          <textarea id="sim-note" data-sim-note rows="3" maxlength="10000" placeholder="What would you like to revisit?">${escape(attempt.notes[attempt.cursor])}</textarea>
          <nav class="sim-question-footer" aria-label="Question navigation"><button type="button" data-sim-go="${attempt.cursor - 1}" ${attempt.cursor === 0 ? 'disabled' : ''}>Previous</button>
            ${attempt.cursor + 1 < attempt.refs.length ? `<button type="button" class="primary" data-sim-go="${attempt.cursor + 1}">Next question</button>` : '<button type="button" class="primary" data-sim-action="overview">Review question map</button>'}</nav>
        </section>
        <details class="sim-map" ${mapOpen ? 'open' : ''}><summary>Question map</summary><div class="sim-map-body" data-sim-map>${mapMarkup()}</div></details>
      </div>`}
      <p class="sim-session-note">This attempt is not saved. Leaving or reloading the page discards it.</p>`;
    tick();
  }

  function reviewItem({ chapter, question, selected, status, index, note, flagged }) {
    return `<details class="sim-review-item sim-review-${status}">
      <summary>${badge(status)}<span class="sim-review-heading"><strong>Question ${index + 1}</strong><span>${escape(questionPrompt(question))}</span><small>${escape(chapter.title)}${flagged ? ' · Flagged for review' : ''}</small></span></summary>
      <div class="sim-review-body">
        <div class="question-prompt quiz-text">${quizText(question.question, true)}</div>
        <p><strong>Your answer:</strong> ${selected.length ? selected.map(letter).join(', ') : 'Not answered'}<br><strong>Correct answer${question.correct.length > 1 ? 's' : ''}:</strong> ${question.correct.map(letter).join(', ')}</p>
        <ul class="sim-options">${question.options.map((option, optionIndex) => {
          const chosen = selected.includes(optionIndex);
          const correct = question.correct.includes(optionIndex);
          return `<li class="${correct ? 'sim-option-correct' : chosen ? 'sim-option-incorrect' : ''}"><div class="sim-option-label"><strong>${letter(optionIndex)}</strong><span>${correct ? '✓ Correct answer' : chosen ? '✕ Incorrect choice' : 'Other option'}${chosen ? ' · Your choice' : correct ? ' · Not selected' : ''}</span></div><div class="quiz-text">${quizText(option)}</div></li>`;
        }).join('')}</ul>
        ${questionExplanation(question)}
        ${note ? `<section class="sim-saved-note"><h3>Your notes</h3><p>${escape(note)}</p></section>` : ''}
        <a class="nav-link" href="${escape(theoryHref(chapter.topic))}" target="_blank" rel="noopener">Review chapter theory ↗</a>
      </div></details>`;
  }

  function reviewList() {
    const items = simulationItems(getChapters(), attempt).filter(item => filter === 'all' || (filter === 'attention' ? item.status !== 'correct' : item.status === filter));
    root.querySelector('[data-sim-reviews]').innerHTML = items.length ? items.map(reviewItem).join('') : '<p class="sim-empty">No questions in this category. Choose another filter.</p>';
    root.querySelector('[data-sim-review-count]').textContent = `${items.length} question${items.length === 1 ? '' : 's'} shown · in attempt order`;
    root.querySelectorAll('[data-sim-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.simFilter === filter)));
  }

  function results() {
    const chapters = getChapters();
    const stats = simulationStats(chapters, attempt, topics);
    root.innerHTML = `
      <section class="sim-result-summary" aria-labelledby="sim-result-title">
        <div class="sim-score"><strong>${stats.percent}<span>%</span></strong><span>${stats.correct} of ${stats.total} correct</span></div>
        <div class="sim-result-copy"><h2 id="sim-result-title" tabindex="-1">${escape(courseInfo?.shortName ?? 'Certification')} simulation results</h2><p>${attempt.finishReason === 'timeout' ? 'Time limit reached. Your answers were submitted automatically.' : 'Simulation completed. Review your choices and decide what to revisit.'}</p>
          <p>${attempt.mode === 'timed' ? `Timed · ${formatDuration(attempt.limitMs)} limit` : 'Free pace'} · Duration <strong>${formatDuration(elapsedMs(attempt))}</strong></p><p class="muted">${escape(new Date(attempt.finishedAt).toLocaleString('en-GB'))} · No penalty for incorrect answers. Unanswered questions count toward the total.</p></div>
      </section>
      <div class="sim-outcomes">${['correct', 'incorrect', 'unanswered'].map(status => `<div class="sim-outcome sim-${status}"><span aria-hidden="true">${symbols[status]}</span><strong>${stats[status]}</strong><span>${labels[status]}</span></div>`).join('')}</div>
      <section class="sim-export"><div><h3>Keep a copy of this attempt</h3><p>Results are not saved. The PDF includes your answers, solutions, explanations and personal notes.</p></div><div class="actions"><button class="primary" type="button" data-sim-action="pdf" data-pdf="simulation">Download full report PDF</button><button type="button" data-sim-action="pdf-errors" data-pdf="simulation" ${stats.incorrect + stats.unanswered ? '' : 'disabled data-empty'}>Errors & unanswered PDF</button></div></section>
      <section class="sim-area-section"><h3>Results by exam area</h3><p class="muted">${stats.areas.length} exam areas across ${chapters.length} chapters.</p><div class="sim-area-list">${stats.areas.map(area => `<div class="sim-area"><div><strong>${area.code} · ${escape(area.name)}</strong><span>${area.correct}/${area.total} correct</span></div><progress max="${area.total}" value="${area.correct}" aria-label="${escape(area.name)}: ${area.correct} of ${area.total} correct"></progress><small>${area.incorrect} incorrect · ${area.unanswered} unanswered</small></div>`).join('')}</div></section>
      <section class="sim-review-section" aria-labelledby="sim-review-title"><h3 id="sim-review-title">Review your answers</h3>
        <div class="sim-filters" role="group" aria-label="Filter simulation results">${[['attention', 'Errors & unanswered', stats.incorrect + stats.unanswered], ['all', 'All', stats.total], ['incorrect', 'Incorrect', stats.incorrect], ['unanswered', 'Unanswered', stats.unanswered], ['correct', 'Correct', stats.correct]].map(([key, text, count]) => `<button type="button" data-sim-filter="${key}" aria-pressed="${filter === key}">${text} <span>${count}</span></button>`).join('')}</div>
        <p class="muted" data-sim-review-count role="status"></p><div data-sim-reviews></div>
      </section><div class="actions"><button type="button" data-sim-action="restart">Set up a new simulation</button></div>`;
    reviewList();
    syncDownloads();
  }

  function render() {
    if (!attempt) setup();
    else if (attempt.finishedAt !== null) results();
    else active();
  }

  function mount(panel) {
    root = panel;
    root.classList.add('simulation');
    root.onsubmit = event => {
      event.preventDefault();
      if (!event.target.matches('[data-sim-setup]')) return;
      if (!event.target.reportValidity()) return;
      const data = new FormData(event.target);
      settings = { count: Number(data.get('count')), mode: data.get('mode'), minutes: Number(data.get('minutes') ?? settings.minutes) };
      try { attempt = createAttempt(getChapters(), settings); }
      catch (error) { root.querySelector('.validation').textContent = error.message; return; }
      ticker = setInterval(tick, 250);
      render();
      focusHeading();
    };
    root.onchange = event => {
      if (event.target.name === 'mode') {
        const timed = event.target.value === 'timed';
        root.querySelector('[data-sim-duration]').hidden = !timed;
        root.querySelector('#sim-minutes').disabled = !timed;
      }
      if (!event.target.closest('[data-sim-answer]') || !attempt || attempt.finishedAt !== null) return;
      tick();
      if (attempt.finishedAt !== null || attempt.pausedAt !== null) return;
      const chosen = [...root.querySelectorAll('[name="option"]:checked')].map(input => Number(input.value));
      attempt.answers[attempt.cursor] = chosen.length ? chosen : null;
      root.querySelector('[data-sim-action="clear"]').disabled = !chosen.length;
      updateMap();
    };
    root.oninput = event => {
      if (event.target.matches('#sim-count')) {
        settings.count = event.target.value;
      }
      if (event.target.matches('[data-sim-note]') && attempt?.finishedAt === null) {
        const value = event.target.value;
        tick();
        if (attempt.finishedAt === null && attempt.pausedAt === null) attempt.notes[attempt.cursor] = value;
      }
    };
    root.onclick = event => {
      const button = event.target.closest('[data-sim-action], [data-sim-go], [data-sim-filter]');
      if (!button || button.disabled) return;
      event.stopPropagation();
      if (!attempt) return;
      tick();
      const action = button.dataset.simAction;
      if (button.dataset.simFilter) { filter = button.dataset.simFilter; reviewList(); return; }
      if (action === 'pdf' || action === 'pdf-errors') {
        download(simulationPdf(getChapters(), attempt, action === 'pdf-errors', courseInfo, topics));
        return;
      }
      if (action === 'restart') {
        if (leave()) { render(); focusHeading(); }
        return;
      }
      if (attempt.finishedAt !== null) return;
      if (action === 'pause') { togglePause(attempt); render(); focusHeading(); return; }
      if (action === 'finish') {
        const missing = attempt.refs.length - answered();
        const flagged = attempt.flagged.filter(Boolean).length;
        if (window.confirm(`Finish this simulation? ${missing} unanswered question${missing === 1 ? '' : 's'} and ${flagged} flagged for review. You will not be able to change your answers.`)) submit();
        else tick();
        return;
      }
      if (attempt.pausedAt !== null) return;
      if (action === 'flag') { attempt.flagged[attempt.cursor] = !attempt.flagged[attempt.cursor]; updateMap(); }
      if (action === 'clear') { attempt.answers[attempt.cursor] = null; render(); }
      if (action === 'overview') {
        const map = root.querySelector('.sim-map');
        map.open = true;
        map.scrollIntoView({ block: 'center' });
        map.querySelector('summary').focus();
      }
      if (button.dataset.simGo !== undefined) {
        const cursor = Number(button.dataset.simGo);
        if (cursor >= 0 && cursor < attempt.refs.length) {
          if (window.matchMedia('(max-width: 999px)').matches) root.querySelector('.sim-map').open = false;
          attempt.cursor = cursor;
          render();
          focusHeading();
        }
      }
    };
    render();
  }

  return { mount, leave };
}
