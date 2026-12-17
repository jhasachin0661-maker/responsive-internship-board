# BRAIN.md — Responsive Internship Board

## Mission
Build a polished, accessible, responsive internship discovery board.
This is a static frontend assignment, not a SaaS platform.

## Non-negotiable constraints
- No frontend framework (no React, Vue, Angular, Next.js).
- No backend, database, authentication, serverless functions, or external API.
- Use semantic HTML5, modern CSS3, and vanilla JavaScript only.
- Keep internship records in a local JavaScript data module.
- Use localStorage only for small client-side preferences/saved IDs.
- Deploy as a static site with GitHub Pages.
- Do not pretend sample listings are verified live vacancies.

## Product principles
1. Clarity beats decoration.
2. Mobile-first, content-first responsive layout.
3. Accessibility is a feature, not a final polish step.
4. Reusable data-driven components; avoid duplicated hardcoded cards.
5. Every interactive control must work.
6. Every failure or empty state must explain what happened and what to do next.

## Visual direction
- Editorial, calm, credible career-product aesthetic.
- Warm neutral background, white surfaces, deep navy/ink text.
- One restrained blue accent; subtle borders and restrained shadows.
- Strong type hierarchy, consistent spacing, clear card anatomy.
- No neon palette, excessive gradients, glassmorphism, or clutter.

## Required features
- Search by title, company, domain, skills, location, work mode.
- Filters: domain, work mode, internship type.
- Sort: newest and deadline soonest.
- Saved internships with localStorage persistence.
- Listing detail dialog/panel with complete information.
- Result count, clear-all, empty state, no-saved state, error state.
- Keyboard-accessible interactions and visible focus.
- Responsive mobile, tablet, and desktop layouts.

## Data contract
Each listing must have:
id, title, company, domain, type, workMode, location,
stipend, duration, postedAt, deadline, skills,
description, eligibility, applyUrl.

Use unique IDs and ISO date strings (YYYY-MM-DD).
Validate required fields before rendering.
Use realistic demo data; label demo content honestly.

## Architecture
- index.html: semantic structure and page landmarks.
- css/: design tokens, layout, responsive styles, states.
- data/internships.js: curated listing records.
- js/app.js: app state, bootstrap, event listeners.
- js/render.js: DOM creation and rendering.
- js/filters.js: pure filtering and sorting functions.
- js/storage.js: saved ID persistence.
- js/utils.js: validation, normalisation, formatting.

## Coding rules
- Prefer small pure functions.
- Render dynamic text with textContent/createElement.
- Avoid unsafe innerHTML for dynamic content.
- Use event delegation where it simplifies repeated card actions.
- Use stable listing IDs, never array indexes as saved identifiers.
- Keep source data immutable; derive visible results from full dataset.
- Handle localStorage errors and malformed data.
- Use relative paths so GitHub Pages project URLs work.
- Do not add dependencies unless the assignment explicitly changes.

## Accessibility rules
- Use header, nav, main, section, footer landmarks appropriately.
- Every input/select has a programmatic label.
- Use native buttons and anchors for actions/navigation.
- All functionality must work with keyboard only.
- Provide visible :focus-visible styling.
- Keep focus order logical; no keyboard traps.
- Announce result count changes with a polite live region.
- Ensure sufficient text contrast and meaningful link/button names.
- Respect prefers-reduced-motion.
- Do not communicate state using color alone.

## Definition of done
- Search, filters, sorting, save, details, and clear-all work.
- No horizontal overflow at 360px, 768px, 1024px, and 1440px.
- No console errors on normal flows.
- Keyboard-only smoke test passes.
- Empty, saved-empty, and invalid-data states work.
- README has overview, features, setup, architecture, screenshots,
  accessibility notes, limitations, and live demo URL.
- Public GitHub repository and GitHub Pages deployment are verified.

## Do not do
- Do not add login/signup, admin panel, chat, payment, or recruiter features.
- Do not add fake live scraping or external APIs.
- Do not over-engineer state management.
- Do not claim WCAG certification; test against relevant WCAG criteria.
- Do not ship dead buttons, placeholder links, or fake application flows.
