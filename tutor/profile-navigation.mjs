import { readRoute, routeHref } from './navigation.mjs';

export function profileBackHref(previous, courseId, chapters, topics) {
  if (previous?.courseId === courseId) {
    const route = readRoute(previous.hash, chapters, topics);
    if (route && route.page !== 'profile' && route.page !== 'past') return previous.hash;
  }
  return routeHref({ page: 'roadmap' });
}
