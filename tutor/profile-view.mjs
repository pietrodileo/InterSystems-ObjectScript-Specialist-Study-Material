import { profileInitials } from './profile-store.mjs';

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const paths = {
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  edit: '<path d="m16 3 5 5-12 12-6 1 1-6ZM14 5l5 5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  shield: '<path d="m12 3 9 4v5c0 5-9 10-9 10S3 17 3 12V7Zm-4 9 3 3 5-6"/>',
  device: '<rect x="4" y="4" width="16" height="13" rx="1"/><path d="M2 21h20l-2-4H4Z"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 4 18 4 18 0V5M3 12c0 4 18 4 18 0"/>',
  layers: '<path d="m12 2 10 6-10 6L2 8Zm-10 11 10 6 10-6M2 18l10 5 10-5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v1"/>',
  scales: '<path d="M12 3v18M6 21h12M3 7h18M5 7l-4 9h8Zm14 0-4 9h8Z"/>',
  document: '<rect x="5" y="2" width="15" height="20" rx="2"/><path d="M9 7h7M9 12h7m-7 5h4"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;

export function renderProfile({ profile, draft, editing, status = '', backHref }) {
  const fields = draft ?? profile;
  const hasProfile = Boolean(profile.firstName);
  const privacy = [
    ['shield', 'No account required', 'No registration, email address or password.'],
    ['device', 'Stored on your device', 'Your profile is saved locally in your browser.'],
    ['database', 'No central database', 'Profile information is not sent to an application server.'],
    ['layers', 'One profile, all certifications', 'Your personal details are shared. Your learning progress stays separate for each certification.'],
  ];
  const links = [
    ['info', 'About the project', 'about', ''],
    ['shield', 'Privacy & local storage', 'privacy', ''],
    ['scales', 'Legal disclaimer', 'legal', 'info-legal-disclaimer'],
    ['document', 'Educational materials licence', 'legal', 'info-materials-licence'],
  ];
  return `<div class="study-profile">
    <a class="profile-back" href="${escape(backHref)}">${icon('back')}Back</a>
    <header class="lesson-header"><h1 tabindex="-1">Your study profile</h1><p class="lead">Make your learning space your own.</p></header>
    <section class="profile-card" aria-label="Personal profile">
      <div class="profile-summary">
        <div class="profile-avatar" aria-hidden="true">${hasProfile ? escape(profileInitials(profile)) : icon('user')}</div>
        <div class="profile-identity"><h2>${hasProfile ? escape([profile.firstName, profile.lastName].filter(Boolean).join(' ')) : 'Your study profile'}</h2>
          ${hasProfile ? (profile.role ? `<p>${escape(profile.role)}</p>` : '') : '<p>Add your name to personalise your learning experience across all certifications.</p>'}
          <span class="profile-shared">${icon('user')}Shared across all certifications</span>
        </div>
        ${editing ? '' : `<button type="button" data-profile-edit>${icon('edit')}${hasProfile ? 'Edit' : 'Set up profile'}</button>`}
      </div>
      ${editing ? `<form id="profile-form" novalidate>
        <div class="profile-fields">
          <label>First name<input name="firstName" type="text" autocomplete="given-name" maxlength="60" required aria-describedby="profile-error" value="${escape(fields.firstName)}"></label>
          <label>Last name <span class="muted">(optional)</span><input name="lastName" type="text" autocomplete="family-name" maxlength="60" value="${escape(fields.lastName)}"></label>
          <label class="profile-role">Role <span class="muted">(optional)</span><input name="role" type="text" autocomplete="organization-title" maxlength="80" placeholder="e.g. Software Engineer" value="${escape(fields.role)}"></label>
        </div>
        <p id="profile-error" role="alert"></p>
        <p class="muted profile-note">Unfinished edits are kept in this browser. Save changes to update your profile across all certifications.</p>
        <div class="actions"><button type="submit" class="primary">Save changes</button><button type="button" data-profile-cancel>Cancel</button></div>
        <p class="profile-status muted" role="status" aria-live="polite">${escape(status)}</p>
      </form>` : `<p class="profile-status muted" role="status" aria-live="polite">${escape(status)}</p>`}
    </section>
    <div class="profile-information">
      <section class="profile-card" aria-labelledby="profile-privacy-title"><h2 id="profile-privacy-title">Privacy &amp; local data</h2>
        <ul class="profile-privacy-list">${privacy.map(([glyph, title, text]) => `<li>${icon(glyph)}<div><h3>${title}</h3><p>${text}</p></div></li>`).join('')}</ul>
        <p class="profile-local-note">Your profile is optional and only personalises your learning space. Saved details may be included in exported backups. Clearing browser site data may remove them. They do not automatically sync across browsers or devices.</p>
      </section>
      <section class="profile-card" aria-labelledby="profile-about-title"><h2 id="profile-about-title">About this project</h2>
        <p>An independent, non-commercial educational project designed to support your InterSystems certification preparation.</p>
        <nav class="profile-project-links" aria-label="Project information">${links.map(([glyph, title, tab, section]) => `<button type="button" data-info-open="${tab}"${section ? ` data-info-section="${section}"` : ''} aria-haspopup="dialog" aria-controls="info-dialog">${icon(glyph)}<span>${escape(title)}</span>${icon('chevron')}</button>`).join('')}</nav>
        <p class="profile-local-note">Educational materials licence: draft pending maintainer approval. Open the panels above for details and links to the full documents on GitHub.</p>
      </section>
    </div>
    <p class="profile-footer">Independent educational project · No account required</p>
  </div>`;
}
