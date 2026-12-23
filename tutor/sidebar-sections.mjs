export function bindSidebarSections(sections, isMobile = () => window.matchMedia('(max-width: 899px)').matches) {
  const courseNavigation = sections.find(section => section.matches('.sidebar-course-pages'));
  sections.forEach(section => section.addEventListener('toggle', () => {
    if (!isMobile() || section !== courseNavigation || section.open) return;
    section.open = true;
  }));
}
