const pages = new Set(['roadmap', 'index', 'gallery', 'review', 'final', 'profile', 'past']);
const phases = new Set(['theory', 'quiz', 'cases', 'glossary']);

export function routeHref(route) {
  const params = new URLSearchParams();
  if (route.topic) {
    params.set('topic', route.topic);
    params.set('phase', route.phase ?? 'theory');
    if (route.mode && route.mode !== 'learn') params.set('mode', route.mode);
    if (route.question !== undefined) params.set('question', route.question);
    if (route.section !== undefined) params.set('section', route.section);
    if (route.image) params.set('image', route.image);
  } else if (route.area) params.set('area', route.area);
  else {
    params.set('page', route.page ?? 'roadmap');
    if (route.page === 'past') params.set('assessment', route.assessment);
    if (['index', 'gallery'].includes(route.page) && route.q) params.set('q', route.q);
    if (route.page === 'gallery') {
      if (route.chapter) params.set('chapter', route.chapter);
      if (route.step) params.set('step', route.step);
    }
  }
  return '#' + params;
}

export function readRoute(hash, chapters, topics) {
  const params = new URLSearchParams(hash.slice(1));
  const topic = params.get('topic');
  if (topic) {
    const chapter = chapters.find(item => item.topic === topic);
    const phase = params.get('phase') ?? 'theory';
    const mode = params.get('mode') ?? 'learn';
    if (!chapter || !phases.has(phase) || !['learn', 'review', 'repeat'].includes(mode)) return null;
    const route = { topic, phase, mode };
    if (params.has('question')) {
      const question = Number(params.get('question'));
      if (phase !== 'quiz' || !/^\d+$/.test(params.get('question')) || !chapter.quiz.some(item => item.id === question)) return null;
      route.question = question;
    }
    if (params.has('section')) {
      const section = Number(params.get('section'));
      if (!/^\d+$/.test(params.get('section')) || !Number.isSafeInteger(section) || !chapter.sections[section] || phase !== 'theory') return null;
      route.section = section;
    }
    const image = params.get('image');
    if (image) {
      if (![...chapter.diagrams, ...chapter.exerciseDiagrams].some(diagram => diagram.file === image)) return null;
      route.image = image;
      if (chapter.diagrams.some(diagram => diagram.file === image && diagram.glossary)) route.phase = 'glossary';
    }
    return route;
  }
  const area = params.get('area');
  if (area) return Object.hasOwn(topics, area) ? { area } : null;
  const page = params.get('page');
  if (!pages.has(page)) return null;
  if (page === 'past') {
    const assessment = Number(params.get('assessment'));
    if (!/^\d+$/.test(params.get('assessment') ?? '') || !Number.isSafeInteger(assessment)) return null;
    return { page, assessment };
  }
  if (page === 'index' || page === 'gallery') {
    const route = { page };
    if (params.get('q')) route.q = params.get('q');
    if (page === 'gallery') {
      const chapter = params.get('chapter');
      const step = params.get('step');
      if (chapter && !chapters.some(item => item.topic === chapter)) return null;
      if (step && !phases.has(step)) return null;
      if (chapter) route.chapter = chapter;
      if (step) route.step = step;
    }
    return route;
  }
  return { page };
}
