import { correctSelection, topics } from './content.mjs?v=chapter-revision-3';

export const simulationLimits = { max: 60 };

export function simulationLimitsFor(chapters) {
  if (!chapters.length) return { min: 0, max: 0 };
  const min = chapters.length;
  const questionCounts = chapters.map(chapter => Array.isArray(chapter.quiz) ? chapter.quiz.length : 0);
  const total = questionCounts.reduce((sum, count) => sum + count, 0);
  const perChapterMaximum = Math.min(...questionCounts) * chapters.length;
  return { min, max: Math.min(simulationLimits.max, total, perChapterMaximum) };
}

export function simulationAvailabilityMessage(chapters) {
  if (!chapters.length) return 'Simulation requires at least one chapter.';
  if (chapters.some(chapter => !Array.isArray(chapter.quiz) || chapter.quiz.length === 0)) {
    return 'Every chapter must have at least one usable question before a simulation can start.';
  }
  const { min, max } = simulationLimitsFor(chapters);
  if (max < min) return 'There are not enough questions to cover every chapter.';
  return '';
}

function shuffle(items, random) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// Deal a shuffled round to every chapter before starting the next round.
export function simulationRefs(chapters, count, random = Math.random) {
  const unavailableMessage = simulationAvailabilityMessage(chapters);
  if (unavailableMessage) throw new RangeError(unavailableMessage);
  const limits = simulationLimitsFor(chapters);
  if (!Number.isInteger(count) || count < limits.min || count > limits.max ||
      chapters.some(chapter => chapter.quiz.length < Math.ceil(count / chapters.length))) {
    throw new RangeError(`Choose between ${limits.min} and ${limits.max} questions.`);
  }
  const pools = chapters.map(chapter => ({ topic: chapter.topic, questions: shuffle([...chapter.quiz], random) }));
  const refs = [];
  while (refs.length < count) {
    for (const pool of shuffle([...pools], random)) {
      refs.push({ topic: pool.topic, id: pool.questions.pop().id });
      if (refs.length === count) break;
    }
  }
  return shuffle(refs, random);
}

export function createAttempt(chapters, { count = simulationLimitsFor(chapters).min, mode = 'free', minutes = 60 } = {}, now = Date.now()) {
  if (!['free', 'timed'].includes(mode) || (mode === 'timed' && (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440))) {
    throw new RangeError('Choose a time limit from 1 to 1440 minutes.');
  }
  const refs = simulationRefs(chapters, count);
  return { refs, answers: Array(count).fill(null), notes: Array(count).fill(''), flagged: Array(count).fill(false),
    cursor: 0, mode, limitMs: mode === 'timed' ? minutes * 60_000 : null,
    startedAt: now, pausedMs: 0, pausedAt: null, finishedAt: null, finishReason: null };
}

export function elapsedMs(attempt, now = Date.now()) {
  return Math.max(0, (attempt.finishedAt ?? attempt.pausedAt ?? now) - attempt.startedAt - attempt.pausedMs);
}

export function remainingMs(attempt, now = Date.now()) {
  return attempt.limitMs === null ? null : Math.max(0, attempt.limitMs - elapsedMs(attempt, now));
}

export function formatDuration(ms) {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':');
}

export function finishAttempt(attempt, reason = 'manual', now = Date.now()) {
  if (attempt.finishedAt !== null) return;
  const expired = attempt.mode === 'timed' && remainingMs(attempt, now) === 0;
  if (attempt.pausedAt !== null) {
    attempt.pausedMs += now - attempt.pausedAt;
    attempt.pausedAt = null;
  }
  attempt.finishedAt = expired ? attempt.startedAt + attempt.limitMs : now;
  attempt.finishReason = expired ? 'timeout' : reason;
}

export function togglePause(attempt, now = Date.now()) {
  if (attempt.mode !== 'free' || attempt.finishedAt !== null) return;
  if (attempt.pausedAt === null) attempt.pausedAt = now;
  else {
    attempt.pausedMs += now - attempt.pausedAt;
    attempt.pausedAt = null;
  }
}

export function simulationItems(chapters, attempt) {
  return attempt.refs.map((ref, index) => {
    const chapter = chapters.find(chapter => chapter.topic === ref.topic);
    const question = chapter.quiz.find(question => question.id === ref.id);
    const selected = attempt.answers[index] ?? [];
    const status = !selected.length ? 'unanswered' : correctSelection(question.correct, selected) ? 'correct' : 'incorrect';
    return { chapter, question, selected, status, index, note: attempt.notes[index], flagged: attempt.flagged[index] };
  });
}

export function simulationStats(chapters, attempt, areaNames = topics) {
  const items = simulationItems(chapters, attempt);
  const tally = list => ({ total: list.length, correct: list.filter(item => item.status === 'correct').length,
    incorrect: list.filter(item => item.status === 'incorrect').length, unanswered: list.filter(item => item.status === 'unanswered').length });
  const total = tally(items);
  return { ...total, percent: Math.round(total.correct / total.total * 100),
    areas: Object.entries(areaNames).filter(([code]) => chapters.some(chapter => chapter.topic.startsWith(`${code}.`))).map(([code, name]) => ({ code, name,
      ...tally(items.filter(item => item.chapter.topic.startsWith(`${code}.`))) })) };
}
