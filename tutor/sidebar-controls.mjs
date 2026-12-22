const themeToggles = [...document.querySelectorAll('[data-theme-toggle]')];
const mobileNavigation = document.querySelector('#mobile-navigation-drawer');
const mobileNavigationToggle = document.querySelector('#mobile-navigation-toggle');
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
  themeColor?.setAttribute('content', getComputedStyle(root).getPropertyValue('--topbar').trim());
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
  if (toggle.closest('#mobile-navigation-drawer')) {
    mobileNavigation.close();
    mobileNavigationToggle.focus({ preventScroll: true });
  }
}));

const infoDialog = document.querySelector('#info-dialog');
if (infoDialog) {
  document.querySelectorAll('#info-button, [data-info-open]').forEach(button => button.addEventListener('click', () => {
    if (mobileNavigation.open) mobileNavigation.close();
    infoDialog.showModal();
  }));
  document.querySelector('#close-info')?.addEventListener('click', () => infoDialog.close());
  infoDialog.addEventListener('close', () => {
    if (window.matchMedia('(max-width: 899px)').matches) mobileNavigationToggle.focus({ preventScroll: true });
  });
  infoDialog.addEventListener('click', event => {
    if (event.target === infoDialog) infoDialog.close();
  });
}
