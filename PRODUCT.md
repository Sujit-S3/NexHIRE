# HIRE product brief

Cognifyz Task 4 is a candidate-facing recruitment portal for learners and early-career professionals. The central journey is discovery, shortlist, validated application and tracking.

| User story                                                   | Acceptance measure                                                                  |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| As a visitor I can compare roles by skill, pay and location. | Search, combined filters and pagination work without reloading.                     |
| As a candidate I can register and correct input as I type.   | All mandatory rules pass before submission, including an age of 18 on today's date. |
| As an applicant I can review my information before applying. | Four steps, file metadata checks, final consent and duplicate prevention.           |
| As a returning candidate I can see my activity.              | Saved jobs and application events survive reloads for my demo identity.             |

The MVP is a static educational SPA with fictional listings and simulated hiring decisions. Personal fields and newly registered credentials stay in memory. Production would require server-owned accounts, private resume storage, verified recruiters and server-side authorization. An enterprise version would add tenant isolation, recruiter roles and retention controls. Those stages require separate privacy, operational and security design. Success is measured by passing the validation, routing, persistence, accessibility and responsive checks in TEST_REPORT.md.
