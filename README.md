# NexHIRE

**Your Skills. Your Future. Your Opportunity.**

A responsive, client-side recruitment portal (branded **HIRE** in the interface) built for Cognifyz Technologies Task 4. Explore 32 fictional roles at eight companies, build a shortlist, complete a four-step application and track simulated hiring decisions. The interface uses native ES modules, Bootstrap 5 Reboot, Bootstrap Icons, locally served Google Fonts and Chart.js.

## Demo status

No public live demo is linked from this repository yet, and the app is an educational prototype with fictional companies, roles and candidate data only — it is not a real hiring service. Run it locally with the steps below, or deploy the static build to Vercel (using the supplied `vercel.json`) or Netlify as described under Run locally.

## Run locally

Use Node.js 22.12+ or 24 and npm. From the project directory run:

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. The development server serves the SPA entry point for direct route requests. Opening index.html from the filesystem bypasses module resolution and routing.

```sh
npm run build
npm run preview
```

The generated **dist/** folder contains the standalone static release. Font files, icons, charts and hero artwork ship with it. Serve the app at the domain root. On Netlify, set the build command to `npm run build` and publish directory to `dist`. The build copies `public/_redirects` into the output. Vercel uses the supplied `vercel.json`. Other static hosts must serve existing assets first and rewrite application paths to `/index.html`.

## Try the candidate journey

1. Search the landing page or choose a location using the keyboard-accessible picker.
2. Open a job and choose **Apply now**. **Explore with demo account** returns you to that application. For manual login, use the fictional address **candidate@hire.example** and password **Explore-Hire!27**.
3. Enter fictional details and select a sample PDF or DOCX. Review all four steps and confirm submission.
4. Open **Applications → View details** to simulate a recruiter status and inspect its timeline.
5. Use **Settings** to change appearance, expire a session, sign out or reset candidate data.

## Validation

| Area                     | Rules and feedback                                                                                                                                                                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name and email           | Unicode letters and combining marks, spaces, apostrophes and hyphens. Trimmed email structure and case-insensitive detection of duplicate registrations in the open tab.                                                                                                                           |
| Indian mobile            | Ten digits starting with 6–9. An optional +91 prefix is accepted. Valid values normalize to +91 plus ten digits.                                                                                                                                                                                   |
| Minimum age              | A valid calendar birthday at least 18 years before the local date. The eighteenth birthday qualifies.                                                                                                                                                                                              |
| Password                 | At least 12 characters, uppercase, lowercase, digit and symbol. No whitespace, common weak substrings, predictable repetitions, full email or full name. The live checklist and strength indicator recalculate when related fields change. Confirmation and acceptance of demo terms are required. |
| Education                | Graduation year ranges from 65 years ago through six years ahead. A candidate claiming professional experience needs a completed graduation year. CGPA accepts 0–10 and percentage accepts 0–100.                                                                                                  |
| Professional information | Experience accepts 0–50 years. A positive value reveals a required employer field. Expected annual salary accepts ₹0.1–500 lakh. At least one distinct skill is required. Optional web links require HTTP(S). Professional links must use the specified host and include a path.                   |
| Resume                   | Non-empty PDF or DOCX up to 5 MiB (5 × 1024 × 1024 bytes). The filename extension must match the MIME type when the browser supplies it. Only temporary name, size and type participate in review.                                                                                                 |
| Final submit             | Every step validates before continuation and focuses its first invalid input. Submission rechecks the full draft, declaration and duplicate application state. The browser presents a confirmation dialog before recording the application.                                                        |

## DOM and application architecture

- **js/app.js** registers views and mounts the shell. **js/router.js** intercepts same-origin links through event delegation, handles dynamic job IDs and popstate, uses pushState for navigation and replaceState for redirects. It updates titles and focus, disposes the previous view and ignores superseded asynchronous renders.
- **js/state.js** owns the listing catalogue, candidate state, preferences and notifications. Changes emit CustomEvent through EventTarget. Views subscribe to relevant changes and unsubscribe on unmount. **js/storage.js** handles invalid JSON and unavailable storage.
- **js/utils.js** creates DOM nodes with document.createElement and append. User values become text nodes or input values. Job cards clone a template, set dataset attributes and render result batches using DocumentFragment, appendChild and replaceChildren. Search is debounced. Skill chips, field feedback, strength bars, tracking cards and completion meters update in place.
- **js/components/** contains shared form, navigation, job-card, dialog and notification controls. Native modal dialogs provide keyboard focus containment and Escape dismissal. Reduced-motion styles suppress transitions and animations.
- **js/pages/dashboard.js** loads Chart.js on demand, renders three charts, supplies text equivalents and destroys chart instances before redraw or route disposal.

## Routes and privacy

Public routes are `/`, `/login`, `/register`, `/jobs`, `/jobs/:id` and `/404`. Candidate routes are `/dashboard`, `/apply/:id`, `/saved`, `/applications`, `/profile` and `/settings`. Invalid job IDs and unknown paths render a recovery link.

This educational client-side authentication model cannot enforce production security. Anyone controlling the browser can alter demonstration state. Use fictional information. New registrations keep their email lookup and salted verifier in tab memory. Reloading clears registered login credentials. A separate non-secret candidate identifier and expiry can restore an existing simulated session. Normal sessions use SessionStorage for 30 minutes. Remember me uses LocalStorage for seven days.

Saved job IDs, job/status timelines, notifications, structured filter preferences and theme survive reloads. Free-text search, applicant contact details, date of birth, custom profile fields, resume metadata and drafts are excluded from browser storage. Drafts survive client-side navigation within an authenticated tab. Reload or sign-out clears temporary personal information. No file content is read or uploaded. A withdrawn application remains in history and cannot be resubmitted for the same role in that candidate’s demo dataset.

## Verification

Run `npm test` for the validation and catalogue suite. Build and start the preview server, then use a second terminal to run `npm run test:browser` and `node tests/routes.js`. The scripts default to http://127.0.0.1:4173 and detect a local Windows Chrome or Edge installation. Elsewhere set `CHROME_PATH` or install Playwright Chromium using `npx playwright install chromium`. Set `HIRE_URL` to test a different origin.

See [the test report](TEST_REPORT.md), [Task 4 checklist](TASK_4_COMPLETION.md) and [product brief](PRODUCT.md).

---
Made by Surya Sujit Sanapala as part of my Cognifyz internship tasks. [GitHub](https://github.com/Sujit-S3)

## Verified interface walkthrough

Actual screenshots from an isolated local build of the recruitment coursework prototype. All listings, demo accounts and candidate details are fictional; the application uses browser storage and does not contact recruiters or use a backend.

![NexHIRE homepage](docs/media/start.jpg)

![Fictional job listings and filters](docs/media/jobs.jpg)

![Validation feedback for the sample application](docs/media/validation.jpg)
