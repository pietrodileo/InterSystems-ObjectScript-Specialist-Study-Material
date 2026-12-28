import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

function createHarness(savedTheme = null) {
  const listeners = new Map();
  const makeElement = (name, { inDrawer = false } = {}) => {
    const label = { textContent: '' };
    return {
      name, isConnected: true,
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
    addEventListener(type, handler) { listeners.set(`document:${type}`, handler); },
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
      for (const button of [desktopInfo, mobileInfo]) button.listeners.click = () => listeners.get('document:click')({ target: { closest: () => button }, preventDefault() {} });
    },
  };
  return harness;
}

test('applies saved theme with the selected course header color', async () => {
  const harness = createHarness('dark');
  await harness.load();
  assert.equal(harness.root.dataset.theme, 'dark');
  assert.equal(harness.themeColor.value, '#071b20');
  assert.equal(harness.mobileTheme.attributes['aria-checked'], 'true');
  assert.equal(harness.mobileTheme.label.textContent, 'Light mode');
});

test('mobile theme action persists the setting and keeps Settings open', async () => {
  const harness = createHarness('dark');
  await harness.load();
  harness.mobileTheme.listeners.click();
  assert.equal(harness.root.dataset.theme, 'light');
  assert.equal(harness.themeColor.value, '#07575b');
  assert.equal(harness.values.get('objectscript-tutor-theme'), 'light');
  assert.equal(harness.mobileTheme.attributes['aria-checked'], 'false');
  assert.equal(harness.mobileTheme.label.textContent, 'Dark mode');
  assert.equal(harness.drawer.open, true);
});

test('About opens above Settings and restores focus to its row', async () => {
  const harness = createHarness();
  await harness.load();
  harness.mobileInfo.listeners.click();
  assert.equal(harness.drawer.open, true);
  assert.equal(harness.infoDialog.open, true);
  harness.closeInfo.listeners.click();
  assert.equal(harness.infoDialog.open, false);
  assert.equal(harness.mobileInfo.focused, true);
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

test('one switch and one set of actions serve both layouts', async () => {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  assert.match(html, /data-theme-toggle role="switch" aria-label="Dark mode" aria-checked="false"/);
  for (const marker of ['data-theme-toggle', 'id="export-progress"', 'id="import-progress"', 'data-clear-local-data', 'id="info-button"']) {
    assert.equal(html.split(marker).length, 2, marker);
  }
  assert.match(html, /id="close-settings" aria-label="Close settings"/);
  assert.match(html, /id="theme-toggle"[\s\S]*id="course-menu"[\s\S]*id="progress"[\s\S]*id="settings-groups"/);
});

test('dynamic profile rows select their panel and section and restore focus on close', async () => {
  const harness = createHarness();
  await harness.load();
  const section = { scrollIntoView() { this.scrolled = true; }, focus() { this.focused = true; } };
  const originalQuery = harness.infoDialog.querySelector;
  harness.infoDialog.querySelector = selector => selector === '#info-materials-licence' ? section : originalQuery(selector);
  for (const name of ['about', 'privacy', 'legal']) {
    const row = { dataset: { infoOpen: name, infoSection: name === 'legal' ? 'info-materials-licence' : '' }, isConnected: true, closest() { return null; }, focus() { this.focused = true; } };
    let prevented = false;
    harness.listeners.get('document:click')({ target: { closest: () => row }, preventDefault() { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(harness.infoDialog.open, true);
    assert.equal(harness.panels.find(panel => panel.name === name).hidden, false);
    harness.closeInfo.listeners.click();
    assert.equal(row.focused, true);
  }
  assert.equal(section.scrolled, true);
  assert.equal(section.focused, true);
});
