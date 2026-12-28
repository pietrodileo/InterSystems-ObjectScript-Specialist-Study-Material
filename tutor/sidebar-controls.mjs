import { tutorStorage } from './tutor-storage.mjs';

const themeToggles = [...document.querySelectorAll('[data-theme-toggle]')];
const themeColor = document.querySelector('meta[name="theme-color"]');
const root = document.documentElement;
const themeStorageKey = 'objectscript-tutor-theme';

function applyTheme(theme) {
  root.dataset.theme = theme;
  const dark = theme === 'dark';
  const action = dark ? 'Switch to light mode' : 'Switch to dark mode';
  themeToggles.forEach(toggle => {
    toggle.setAttribute('aria-checked', String(dark));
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
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-info-open]');
    if (!button) return;
    event.preventDefault();
    const parentMenu = button.closest('details');
    infoOpener = parentMenu?.querySelector('summary') ?? button;
    if (parentMenu) parentMenu.open = false;
    selectInfoTab(button.dataset.infoOpen || 'about');
    infoDialog.showModal();
    const section = button.dataset.infoSection && infoDialog.querySelector(`#${button.dataset.infoSection}`);
    if (section) {
      section.scrollIntoView({ block: 'start' });
      section.focus({ preventScroll: true });
    }
  });
  document.querySelector('#close-info')?.addEventListener('click', () => infoDialog.close());
  infoDialog.addEventListener('close', () => {
    if (infoOpener?.isConnected) infoOpener.focus({ preventScroll: true });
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
