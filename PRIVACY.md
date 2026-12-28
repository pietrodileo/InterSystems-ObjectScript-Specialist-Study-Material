# Privacy notice

Last updated: 2026-12-28

## About this notice

This notice describes the browser-based InterSystems certification tutor and the local data it uses. It is a technical description of the current application, not a claim that the project complies with every privacy law. The tutor is hosted as a static site through GitHub Pages.

## Accounts and application backend

The tutor does not require registration, authentication or an online account. The application has no dedicated backend or application database for collecting profiles, progress, answers, notes or learning activity. The maintainer does not receive or have access to the data saved in a visitor's browser.

## Data stored in your browser

The tutor uses `localStorage` for the following functions:

| Storage keys or namespace | Information | Purpose | Retention and deletion |
| --- | --- | --- | --- |
| `objectscript-tutor-v1`, `iris-development-professional-tutor-v1` | Course progress, chapter completion, submitted answers, review history, drafts, navigation and sidebar preferences | Resume study and display progress for each course | Stays in this browser until removed by Clear local data, browser site-data settings or browser storage eviction |
| `intersystems-tutor-profile-v1` and its `-draft` key | Optional shared first name, last name and role; unfinished edits kept separately | Personalise every certification locally | Same as above; former course-specific profile keys are removed after migration |
| `objectscript-case-draft/…`, `iris-dev-case-draft/…` | Optional free-text working notes for Review scenarios | Restore notes while studying | Same as above; these notes are not included in progress backup files |
| `objectscript-tutor-theme` | Light or dark theme preference | Apply the selected appearance | Same as above |
| `intersystems-tutor-course` | Selected certification | Reopen the last selected course | Same as above |

These keys use the site's origin-wide browser storage. GitHub Pages project sites can share an origin with other projects, so Clear local data removes only the keys and namespaces listed above. It does not call `localStorage.clear()` and leaves unrelated storage keys alone.

The tutor does not use `sessionStorage`, IndexedDB, Cache Storage or a service worker. Simulation attempts, answers, notes and results are held in application memory for the active page session. They are discarded when the page is left or reloaded unless you explicitly download a simulation report. That report is generated locally and may contain your selected answers, results and notes.

## Technical audit summary

The audit covers the app source, its build workflow, local PDF generation and static resources in this repository.

| Technology | Used | Purpose | Data stored or transmitted | Retention | Deletion |
| --- | --- | --- | --- | --- | --- |
| `localStorage` | Yes | Progress, profile, notes and preferences | Tutor-owned values listed above; not sent to an application backend | Until user/browser removes them | Clear local data or browser site-data settings |
| `sessionStorage` | No | — | None | — | — |
| IndexedDB | No | — | None | — | — |
| Cookies | No app access | — | The tutor does not read or set cookies | — | — |
| Cache Storage / service worker | No | — | None | — | — |
| Analytics / tracking / telemetry | No | — | No application tracking identifiers or learning data | — | — |
| `fetch` / Web Worker | Yes | Load same-site static course files and render PDFs locally | Static file requests only; no profile, progress, answers or notes in the requests | The app does not set a retention period for ordinary browser/network caches | Browser cache controls |
| External hosting | GitHub Pages | Serve the static site | GitHub says visitor IP addresses are logged and stored for security | GitHub's applicable policies; no project-controlled retention period | Contact GitHub through its privacy channels |

The application has no XMLHttpRequest, WebSocket, `sendBeacon`, application POST, remote error-reporting endpoint, tracking pixel, external CDN font or auto-loaded third-party widget. Its external links open only after a visitor selects them. The GitHub Pages host's server-side processing is separate from application storage.

## Backup, restore and PDFs

Export creates a JSON backup for the selected certification in the browser and downloads it to your device. Each certification is exported separately. Import reads a file selected by you and replaces supported progress for the selected certification. Its profile may initialise an empty shared profile; an existing configured shared profile is preserved. Neither action uploads the file to an application service. Backup files and downloaded PDFs are files you manage; Clear local data does not delete files already downloaded.

Study PDFs are generated in the browser using locally hosted application code and materials. The app's PDF worker loads the corresponding static study files from the same site. It does not send profile data, answers or notes to a PDF service. Personal answers, results and notes in a simulation report remain the user's own and are not covered by the project's proposed educational-content licence.

## Network activity, cookies and external resources

The application requests its own static JavaScript, CSS, fonts, diagrams and study-pack files from the site to display course content and generate PDFs. The source contains no analytics, advertising, telemetry, error-reporting endpoint, tracking pixel, fingerprinting code, WebSocket, form submission or application POST request. Local profile information, progress, answers, notes and preferences are not included in these static content requests.

The application does not read or set cookies. It does not use browser storage for advertising, cross-site identification or behavioural profiling. Links to InterSystems documentation, exam information, GitHub and other websites are opened only when selected; those websites have their own policies and may receive ordinary connection information from your browser.

## Hosting by GitHub Pages

The tutor itself does not collect learning data. GitHub states that when a GitHub Pages site is visited, the visitor's IP address is logged and stored for security purposes, whether or not the visitor is signed in. GitHub's handling of information in its hosting infrastructure is separate from the tutor's local browser storage and is governed by GitHub's policies. This project does not determine or state GitHub's log-retention period.

- [GitHub General Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)
- [GitHub Pages data collection](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection)

## Deleting local data

Use **Clear local data** in the tutor's Local data & privacy settings to remove tutor-owned `localStorage` keys for both certifications. You can also clear the site's stored data in your browser settings. Browser storage eviction may remove data independently. Export a backup first if you want to retain progress. Previously downloaded files are unaffected.

## Privacy enquiries and legal details

For questions about the tutor's technical privacy practices, use the [project repository](https://github.com/pietrodileo/InterSystems-ObjectScript-Specialist-Study-Material). Do not post personal or confidential information in public issues or discussions. For matters concerning GitHub's hosting infrastructure, use GitHub's privacy information and contact channels.

This repository does not currently provide a separate private privacy contact address. The maintainer should decide whether to publish one and confirm any controller identity, legal basis, applicable data-subject rights or other notice details required for the project. No controller role, legal basis, log-retention term or universal legal compliance status is asserted here.
