# Mobile course menu regression

## Cause

The mobile `toggle` handler treated every `.sidebar-section` as part of one exclusive accordion. Opening **Exam topics** set the sibling **Course navigation** `<details>` to `open = false`. The browser then hid its contents, including Home, Course Index, Gallery, Answer review, and Simulation. The links were not removed by `renderNavigation()`, and the handler did not call `scrollIntoView()` or alter `scrollTop`.

The drawer already scrolls vertically as a whole on small screens: the fixed sidebar has a viewport-based height and `overflow-y: auto`, while `.sidebar-scroll-content` does not create a second scroll area at the mobile breakpoint. The symptom came from the closed `<details>`, not clipping or an unexpected scroll position.

## Correction

`bindSidebarSections()` no longer closes sibling sections. Exam topics now controls only its own contents. The main course navigation stays open on mobile, while the drawer visibility remains controlled by the separate course-menu toggle. Topic and chapter selection can close the drawer without changing either section's independent open state.

## Verification

- Regression test first failed on the old behavior: opening Exam topics changed Course navigation to `open = false`.
- After the correction, all four `tutor/sidebar-sections.test.mjs` checks pass, including topic open/close independence, always-open mobile course navigation, and unchanged desktop toggling.
- In a local Edge browser session, repeated open/close, exam-topic selection, chapter selection, and drawer close/reopen worked without a page refresh for both certifications in light and dark themes.
- Responsive viewports checked: 390 × 844 and 844 × 390 (iPhone-sized portrait/landscape), and 412 × 915 and 915 × 412 (S25+-sized portrait/landscape). At 844 × 390, the drawer scrollbar reached the lower course sections while all main navigation links remained present in the accessibility tree.
- The desktop-width sidebar and its navigation remained available at 915 × 412.
- Native Chrome mobile, Safari on iPhone, and Samsung Internet were not available in the test environment. The viewport checks used Edge's Chromium engine and do not replace testing those browser engines on devices.
