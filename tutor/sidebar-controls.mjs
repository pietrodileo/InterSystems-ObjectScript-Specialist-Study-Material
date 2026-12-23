import { tutorStorage } from './tutor-storage.mjs';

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
  if (tutorStorage.getItem(themeStorageKey) === 'dark') theme = 'dark';
} catch {}
applyTheme(theme);

themeToggles.forEach(toggle => toggle.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try {
    tutorStorage.setItem(themeStorageKey, theme);
  } catch {}
  if (toggle.closest('#mobile-navigation-drawer')) {
    mobileNavigation.close();
    mobileNavigationToggle.focus({ preventScroll: true });
  }
}));

const infoDialog = document.querySelector('#info-dialog');
if (infoDialog) {
  const tabs = [...infoDialog.querySelectorAll('[role="tab"]')];
  let infoOpener = null;
  function selectInfoTab(name, { focus = false } = {}) {
    const active = tabs.find(tab => tab.dataset.infoTab === name) ?? tabs[0];
    if (!active) return;
    tabs.forEach(tab => {
      const selected = tab === active;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = infoDialog.querySelector(`#${tab.getAttribute('aria-controls')}`);
      if (panel) panel.hidden = !selected;
    });
    const panel = infoDialog.querySelector(`#${active.getAttribute('aria-controls')}`);
    if (panel) panel.scrollTop = 0;
    if (focus) active.focus({ preventScroll: true });
  }
  document.querySelectorAll('#info-button, [data-info-open]').forEach(button => button.addEventListener('click', event => {
    event?.preventDefault?.();
    const parentMenu = button.closest('details');
    infoOpener = parentMenu?.querySelector('summary') ?? button;
    if (parentMenu) parentMenu.open = false;
    selectInfoTab(button.dataset.infoOpen || 'about');
    if (mobileNavigation.open) mobileNavigation.close();
    infoDialog.showModal();
  }));
  document.querySelector('#close-info')?.addEventListener('click', () => infoDialog.close());
  infoDialog.addEventListener('close', () => {
    if (infoOpener?.closest('#mobile-navigation-drawer')) mobileNavigationToggle.focus({ preventScroll: true });
    else if (infoOpener?.isConnected) infoOpener.focus({ preventScroll: true });
    infoOpener = null;
  });
  infoDialog.addEventListener('click', event => {
    const selected = event.target.closest('[role="tab"]');
    if (selected) selectInfoTab(selected.dataset.infoTab);
  });
  infoDialog.addEventListener('keydown', event => {
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    selectInfoTab(tabs[index].dataset.infoTab, { focus: true });
  });
  infoDialog.addEventListener('click', event => {
    if (event.target === infoDialog) infoDialog.close();
  });
}
