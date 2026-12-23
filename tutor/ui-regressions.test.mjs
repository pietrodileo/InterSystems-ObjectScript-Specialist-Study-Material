import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const app = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('./style.css', import.meta.url), 'utf8');

test('desktop Home includes a Profile action and a full-width divider before Course progress', () => {
  const header = app.indexOf('<header class="lesson-header home-header">');
  const profile = app.indexOf('class="nav-link home-profile-link"', header);
  const divider = app.indexOf('<hr class="home-divider"', header);
  const progress = app.indexOf('<div class="home-progress-group"', header);
  assert.ok(header >= 0 && profile > header && divider > profile && progress > divider);
  assert.match(css, /\.home-profile-link,\s*\.home-divider\s*\{[^}]*display:\s*none/);
  assert.match(css, /@media \(min-width:\s*900px\)[\s\S]*?\.home-profile-link\s*\{[^}]*display:\s*inline-flex/);
  assert.match(css, /@media \(min-width:\s*900px\)[\s\S]*?\.home-divider\s*\{[^}]*height:\s*1px[^}]*var\(--color-divider\)/);
});

test('desktop sidebar uses the same hamburger and X icon pair as the mobile Course control', () => {
  assert.match(html, /class="sidebar-state-icon icon-course-list"/);
  assert.match(html, /class="sidebar-state-icon icon-course-close"/);
  const desktop = css.slice(css.indexOf('@media (min-width: 900px) {'), css.indexOf('@media (min-width: 900px) and'));
  assert.match(desktop, /\.sidebar-toggle\[aria-expanded="true"\] \.icon-course-close,[\s\S]*?\.sidebar-toggle\[aria-expanded="false"\] \.icon-course-list\s*\{\s*display:\s*block/);
  assert.match(app, /sidebarToggle\.setAttribute\('aria-expanded', String\(open\)\)/);
  assert.match(app, /sidebarToggle\.setAttribute\('aria-label', label\)/);
});

test('desktop Resources has a visible currentColor chevron that follows the details state', () => {
  assert.match(html, /<details class="resources-menu desktop-resources-menu">\s*<summary><span>Resources<\/span><svg class="resources-chevron"[^>]*stroke="currentColor"/);
  assert.match(css, /\.desktop-resources-menu > summary::after\s*\{[^}]*content:\s*none/);
  assert.match(css, /\.resources-chevron\s*\{[^}]*width:\s*18px[^}]*height:\s*18px[^}]*stroke-width:\s*2/);
  assert.match(css, /\.desktop-resources-menu\[open\] > summary \.resources-chevron\s*\{[^}]*transform:\s*rotate\(180deg\)/);
});
