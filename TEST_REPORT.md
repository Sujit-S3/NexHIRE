# Task 4 verification report

Tested on 5 December 2026 on Windows with Node.js 24, the installed Google Chrome, Playwright and axe-core. Browser tests used the built application served locally by Vite preview. Each test script launched an isolated browser context with fictional data.

## Executed checks

| Check                    | Observed result                                                                                                                                                                                                                                                                                      |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production build         | Passed. Vite transformed 49 modules and emitted the HTML entry point, hashed assets, bundled fonts, lazy Chart.js chunk and static-host fallback.                                                                                                                                                    |
| ESLint                   | Passed with zero reported problems.                                                                                                                                                                                                                                                                  |
| Node unit suite          | 8 tests passed. Covered Unicode names, contact details, exact age boundaries, calendar validity, password requirements, numeric limits, professional links, resume types and sizes, filtering, ordering and storage errors.                                                                          |
| Candidate journey        | Passed in Chrome. Registered a fictional user, rejected the duplicate demo email, corrected a password mismatch, signed out and signed in with the new registration. Verified protected redirects, explicit expiry, remembered sessions and expiry on reload.                                        |
| Four-step application    | Passed. Verified invalid-field focus, forward/back navigation, normalized mobile, invalid CGPA, conditional employer field, skill entry, invalid and valid resume metadata, review, consent, confirmation and duplicate prevention. An in-progress location value survived navigation away and back. |
| Discovery and tracking   | Passed. Checked keyword empty state, filter reset, location selection, pagination, salary sort, save and reload, status simulation, timeline dialog, withdrawal and dashboard charts.                                                                                                                |
| Profile and storage      | Passed. Duplicate skills produced feedback. User-entered markup displayed literally. Inspected LocalStorage and SessionStorage for the test password, email, phone, resume filename, university and bio. None were present. Malformed fixture data recovered successfully.                           |
| Routing                  | Passed. Checked direct entry, back/forward, authenticated return route, unavailable job ID, unknown URL and protected-session fallback.                                                                                                                                                              |
| Responsive layout        | **168 of 168 passed** for horizontal overflow across 12 routes × 2 themes × 7 viewport widths. Widths were 320, 375, 576, 768, 992, 1200 and 1440 CSS pixels. Also checked the populated application review and dashboard.                                                                           |
| Accessibility automation | **24 route/theme scans** plus **6 interaction-state scans** returned zero axe violations under the selected WCAG A/AA tags. Exercised keyboard-operated location selection, Escape dismissal, modal confirmation and invalid-field focus. The route sweep used reduced motion.                       |
| Console                  | Both final browser suites reported zero console errors and zero uncaught page errors.                                                                                                                                                                                                                |
| Visual inspection        | Reviewed desktop and mobile landing screenshots for headline legibility, hierarchy, imagery, search layout, navigation and company strip. Strengthened the overlay on narrow screens.                                                                                                                |

## Corrections verified during the audit

- Chart canvases temporarily exceeded their containers during responsive resizing. The final build constrains each canvas inside its chart container. Layout checks wait for resize rendering.
- The text job-save button had an accessible name that omitted the visible word “job”. The button now includes its visible label in its accessible name in both themes.
- The tracking assertion initially selected both a status option and the status on the application card. Scoping it to the visible card verified the intended UI state.

## Evidence and reproduction

Use the commands in [README.md](README.md). The browser runs generate `tests/output/audit.json`, `tests/output/routes-audit.json`, `tests/output/landing-desktop.png` and `tests/output/landing-mobile.png`. The test sources contain the assertions and run against a fresh local session.

## Verification limits

The audit used desktop Chrome with resized viewports. Safari, Firefox, physical mobile devices, manual screen-reader sessions and live hosting-provider deployments were not exercised. The axe results cover the rules and states scanned. Production authentication, real recruiter decisions and external resume delivery are outside the educational implementation.
