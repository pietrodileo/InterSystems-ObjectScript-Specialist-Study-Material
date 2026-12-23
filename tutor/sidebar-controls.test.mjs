import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

function createHarness(savedTheme = null) {
  const listeners = new Map();
  const makeElement = (name, { inDrawer = false } = {}) => {
    const label = { textContent: '' };
    return {
      name,
      dataset: {},
      attributes: {},
      listeners: {},
      addEventListener(type, handler) { this.listeners[type] = handler; },
      setAttribute(key, value) { this.attributes[key] = value; },
      querySelector(selector) { return selector === '[data-theme-label]' ? label : null; },
      closest(selector) { return selector === '#mobile-navigation-drawer' && inDrawer ? drawer : null; },
      focus() { this.focused = true; },
      label,
    };
  };
  const drawer = { open: true, close() { this.open = false; } };
  const desktopTheme = makeElement('desktop-theme');
  const mobileTheme = makeElement('mobile-theme', { inDrawer: true });
  const hamburger = makeElement('hamburger');
  const desktopInfo = makeElement('desktop-info');
  const mobileInfo = makeElement('mobile-info', { inDrawer: true });
  const closeInfo = makeElement('close-info');
  const themeColor = { value: '', setAttribute(name, value) { if (name === 'content') this.value = value; } };
  const root = { dataset: { course: 'iris-dev' } };
  const panels = ['about', 'privacy', 'legal'].map(name => ({ name, hidden: name !== 'about', scrollTop: 12 }));
  const tabs = ['about', 'privacy', 'legal'].map((name, index) => ({
    dataset: { infoTab: name }, attributes: { 'aria-controls': `panel-${name}` }, tabIndex: index === 0 ? 0 : -1,
    setAttribute(key, value) { this.attributes[key] = value; }, getAttribute(key) { return this.attributes[key]; },
    focus() { this.focused = true; },
  }));
  const infoDialog = {
    open: false,
    addEventListener(type, handler) {
      const key = `dialog:${type}`;
      listeners.set(key, [...(listeners.get(key) ?? []), handler]);
    },
    querySelectorAll(selector) { return selector === '[role="tab"]' ? tabs : []; },
    querySelector(selector) { return panels.find(panel => `#panel-${panel.name}` === selector) ?? null; },
    showModal() { this.open = true; },
    close() { this.open = false; listeners.get('dialog:close')?.forEach(handler => handler()); },
  };
  const values = new Map(savedTheme ? [['objectscript-tutor-theme', savedTheme]] : []);
  const document = {
    documentElement: root,
    querySelectorAll(selector) {
      if (selector === '[data-theme-toggle]') return [desktopTheme, mobileTheme];
      if (selector === '#info-button, [data-info-open]') return [desktopInfo, mobileInfo];
      return [];
    },
    querySelector(selector) {
      return ({
        '#mobile-navigation-drawer': drawer,
        '#mobile-navigation-toggle': hamburger,
        'meta[name="theme-color"]': themeColor,
        '#info-dialog': infoDialog,
        '#close-info': closeInfo,
      })[selector] ?? null;
    },
  };
  const sourcePromise = readFile(new URL('./sidebar-controls.mjs', import.meta.url), 'utf8');
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  const harness = {
    document, root, drawer, hamburger, desktopTheme, mobileTheme, desktopInfo, mobileInfo, closeInfo,
    infoDialog, themeColor, values, listeners, storage, tabs, panels,
    async load() {
      const source = (await sourcePromise).replace("import { tutorStorage } from './tutor-storage.mjs';", 'const tutorStorage = localStorage;');
      vm.runInNewContext(source, {
        document,
        window: { matchMedia: () => ({ matches: true }) },
        localStorage: storage,
        getComputedStyle: () => ({ getPropertyValue: () => root.dataset.theme === 'dark' ? '#071b20' : '#07575b' }),
      });
    },
  };
  return harness;
}

test('applies saved theme with the selected course header color', async () => {
  const harness = createHarness('dark');
  await harness.load();
  assert.equal(harness.root.dataset.theme, 'dark');
  assert.equal(harness.themeColor.value, '#071b20');
  assert.equal(harness.mobileTheme.attributes['aria-label'], 'Switch to light mode');
  assert.equal(harness.mobileTheme.label.textContent, 'Light mode');
});

test('mobile theme action persists the setting and closes the drawer', async () => {
  const harness = createHarness('dark');
  await harness.load();
  harness.mobileTheme.listeners.click();
  assert.equal(harness.root.dataset.theme, 'light');
  assert.equal(harness.themeColor.value, '#07575b');
  assert.equal(harness.values.get('objectscript-tutor-theme'), 'light');
  assert.equal(harness.drawer.open, false);
  assert.equal(harness.hamburger.focused, true);
});

test('About transfers from the drawer to its dialog and returns focus to the hamburger', async () => {
  const harness = createHarness();
  await harness.load();
  harness.mobileInfo.listeners.click();
  assert.equal(harness.drawer.open, false);
  assert.equal(harness.infoDialog.open, true);
  harness.closeInfo.listeners.click();
  assert.equal(harness.infoDialog.open, false);
  assert.equal(harness.hamburger.focused, true);
});

test('Privacy & legal opens the privacy tab and tab selection resets its scroll position', async () => {
  const harness = createHarness();
  harness.mobileInfo.dataset.infoOpen = 'privacy';
  await harness.load();
  harness.mobileInfo.listeners.click();
  assert.equal(harness.infoDialog.open, true);
  assert.equal(harness.tabs[1].attributes['aria-selected'], 'true');
  assert.equal(harness.panels[1].hidden, false);
  assert.equal(harness.panels[1].scrollTop, 0);
  harness.listeners.get('dialog:click')[0]({ target: { closest: () => harness.tabs[2] } });
  assert.equal(harness.tabs[2].attributes['aria-selected'], 'true');
  assert.equal(harness.panels[2].hidden, false);
  assert.equal(harness.panels[1].hidden, true);
});
