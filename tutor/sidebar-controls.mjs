const themeToggles = [...document.querySelectorAll('[data-theme-toggle]')];
const sidebar = document.querySelector('#course');
if (sidebar) {
  const fitSidebar = () => sidebar.style.setProperty('--sidebar-top', `${Math.max(16, sidebar.getBoundingClientRect().top)}px`);
  window.addEventListener('scroll', fitSidebar, { passive: true });
  window.addEventListener('resize', fitSidebar);
  const observer = new ResizeObserver(fitSidebar);
  observer.observe(sidebar);
  observer.observe(document.querySelector('.topbar'));
  fitSidebar();
}
const mobileNavigation = document.querySelector('#mobile-navigation');
const themeColor = document.querySelector('meta[name="theme-color"]');
const root = document.documentElement;
const themeStorageKey = 'objectscript-tutor-theme';

function applyTheme(theme) {
  root.dataset.theme = theme;
  const dark = theme === 'dark';
  const action = dark ? 'Switch to light mode' : 'Switch to dark mode';
  themeToggles.forEach(toggle => {
    toggle.setAttribute('aria-label', action);
    toggle.setAttribute('title', action);
    const label = toggle.querySelector('[data-theme-label]');
    if (label) label.textContent = dark ? 'Light mode' : 'Dark mode';
  });
  themeColor?.setAttribute('content', dark ? '#080f20' : '#21328c');
}

let theme = 'light';
try {
  if (localStorage.getItem(themeStorageKey) === 'dark') theme = 'dark';
} catch {}
applyTheme(theme);

themeToggles.forEach(toggle => toggle.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch {}
  if (toggle.closest('#mobile-navigation')) {
    mobileNavigation.open = false;
    mobileNavigation.querySelector('summary').focus({ preventScroll: true });
  }
}));

const infoDialog = document.querySelector('#info-dialog');
if (infoDialog) {
  document.querySelectorAll('#info-button, [data-info-open]').forEach(button => button.addEventListener('click', () => {
    mobileNavigation.open = false;
    infoDialog.showModal();
  }));
  document.querySelector('#close-info')?.addEventListener('click', () => infoDialog.close());
  infoDialog.addEventListener('click', event => {
    if (event.target === infoDialog) infoDialog.close();
  });
}
