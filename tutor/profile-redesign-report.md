# Shared profile implementation report

Implemented against `origin/main` at `7bf892a`. Local work was saved before the fast-forward update and reapplied afterwards. The original stash remains available as a safety copy. A conflict in the existing content test was resolved by preserving its local increment against the updated upstream diagram totals (139 gallery diagrams, 95 study diagrams).

## Implementation

The profile now opens in view mode with a locally generated initials avatar, saved name and optional role, a shared-profile badge and Edit action. A fresh browser shows an optional setup action. Editing stays inside the card and supports required first-name validation, trimmed values, Save changes and Cancel. User values are escaped before HTML rendering. Unfinished drafts remain separate from saved details and never personalise Home until saved.

Privacy & local data and About this project follow the supplied content references. The four project rows link to existing README, privacy, disclaimer and educational licence documents. The licence is still explicitly a draft pending maintainer approval. No legal terms were changed.

The shared component uses existing theme variables for blue ObjectScript and teal IRIS accents, backgrounds, borders, secondary text and focus styles. Its CSS is scoped to the profile. The information cards use two columns above 1100 px and one column below; the summary wraps and form fields stack at 720 px and below. Inputs and long text can shrink or wrap within the available width.

## Storage and migration

`profile-store.mjs` owns `intersystems-tutor-profile-v1` and its separate `-draft` key. The only shared personal fields are first name, last name and role. A valid canonical record always wins. Otherwise the ObjectScript legacy profile initialises the shared record, or an empty record is persisted. The empty canonical record also prevents a later repeat migration. Legacy course-specific profile and draft keys are removed only after successful shared persistence. An ObjectScript draft may migrate separately; an IRIS-only legacy profile does not override the specified migration source.

Profile storage is independent of course configuration. Changing certification reloads the same saved profile and Home greeting. Existing course state keys, working-note namespaces, preferences and progress logic remain separate and unchanged. Clear local data recognises the new shared keys as well as legacy keys.

## Backup and navigation

Both existing certification backup formats and version 1 remain supported. `progress.profile` now exports the shared saved profile; the JSON shape is unchanged. An imported profile can initialise an empty shared profile. A configured shared profile is preserved by default. Import still writes learning progress only to the selected course key. Intentional personal-detail replacement remains available through Edit.

Back uses a validated internal route captured when entering Profile. It retains chapter, phase, quiz question, mode and section parameters. Direct Profile visits fall back to the current certification's Home. It never uses browser history to leave the app. Certification switching retains the existing Home destination and clears the old profile-return route. Simulation navigation retains the existing confirmation and ephemeral-attempt behaviour; this change does not add simulation persistence.

## Files

Created:

- `tutor/profile-store.mjs`: shared persistence, normalisation, migration, import policy and initials.
- `tutor/profile-view.mjs`: profile summary, inline form and informational content.
- `tutor/profile-navigation.mjs`: contextual Back validation and fallback.
- `tutor/profile.test.mjs`: nine focused regression tests.
- `tutor/profile-redesign-report.md`: this report.

Modified:

- `tutor/app.mjs`: shared profile integration, edit events, greeting, return-route tracking, import and cross-tab refresh.
- `tutor/course-config.mjs`: removed per-course profile ownership.
- `tutor/tutor-storage.mjs`: shared and legacy profile cleanup ownership.
- `tutor/style.css`: profile-scoped layout and responsive styles.
- `tutor/index.html`: CSS and application cache versions only.
- `README.md`, `PRIVACY.md`: current storage and restore behaviour.

Existing local changes in the security chapter and `tutor/content.test.mjs` were preserved. Other untracked user files were left in place.

## Validation

- `node --test tutor/*.test.mjs`: **98 passed, 0 failed**.
- Added tests exercise migration precedence and idempotence, empty/malformed records, unavailable storage, drafts, failed saves, import preservation, unrelated storage isolation, data cleanup, initials, escaped rendering, contextual routes and actual Save/Cancel event handlers.
- `git diff --check`: passed.
- Static build: reproduced the GitHub Pages archive packaging locally, overlaid the working-tree changes and new profile modules, applied the workflow's build timestamp, and checked syntax of every packaged tutor `.mjs` module. **Passed.** There is no separate frontend compilation step. No deployment was performed.
- Browser: verified empty state, keyboard editing, whitespace-only first-name error, successful save, initials PD, Cancel after long drafts, reload persistence, shared IRIS/ObjectScript Home greeting and both course accents.
- Browser: verified Back round trips from Home, Answer review, Simulation setup, study section 0 and quiz question 2.
- Browser: measured all eight requested widths (320, 375, 390, 430, 768, 1024, 1440, 1920) in view and edit modes, for both certifications and both themes: **64 layout checks without horizontal document overflow**. Long drafts were additionally checked in ObjectScript light edit mode at all eight widths.
- Browser screenshots were saved for desktop light, mobile light, desktop dark and mobile dark edit mode. Initial screenshot/resize timeouts were resolved by using the hidden browser and separate viewport verification.

## Artifacts and limits

Validation artifacts, screenshots, width measurements, navigation results, test output and the packaged `_site` are under `C:/Users/p.dileo/.codex/visualizations/2026/12/28/01a2bc71-057d-70b2-a5e1-4d87a399a429/profile-validation/`.

The browser matrix checks layout geometry; it is not an exhaustive screen-reader or contrast audit. Backup preservation is covered by automated storage/backup tests rather than a complete browser file-picker import/export round trip. Screenshot captures show the viewport, so the complete page may require scrolling.

The application header, certification selector, Resources, settings menus, sidebar, Home layout, study content, quizzes, review and simulation interfaces were not redesigned. No new framework, production dependency, backend, authentication, tracking or remote profile service was introduced.
