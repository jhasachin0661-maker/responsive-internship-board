# Responsive Internship Board

A responsive, accessible internship discovery board built with semantic HTML5, modern CSS3, and vanilla JavaScript — no framework, backend, database, or external API.

## Live Demo

- **Live Preview:** `https://jhasachin0661-make.github.io/responsive-internship-board/`
- **Repository:** `https://github.com/jhasachin0661-make/responsive-internship-board`

> If your GitHub username or repository name differs, update the URLs above after enabling GitHub Pages.

## Screenshots

### Desktop (`1440×900`)
![Desktop view of Responsive Internship Board](assets/screenshots/desktop.png)

### Mobile (`390×844`)
![Mobile view of Responsive Internship Board](assets/screenshots/mobile.png)

## Features

- **Real-time search:** Case-insensitive search across role title, company, domain, skills, location, and work mode with a 180ms debounce.
- **Combined filtering & sorting:** Filter by domain, work mode (`Remote`, `Hybrid`, `On-site`), and type (`Paid`, `Unpaid`) with removable active filter chips, plus sorting by newest first or deadline soonest.
- **Saved internships:** Bookmark and unbookmark listings using stable IDs persisted in browser `localStorage`, with a dedicated **Saved** view and graceful fallback if storage is unavailable.
- **Accessible details dialog:** Native `<dialog>` modal displaying full role overview, eligibility, skills, dates, and a clearly marked external demo apply link (`rel="noopener noreferrer"`), with `Escape` support and focus restoration.
- **Resilient UI states:** Loading skeleton, empty search state with one-click reset, empty saved state, expired deadline badge treatment, and dataset validation error panel.

## Technology Stack

- **Markup:** Semantic HTML5 (`header`, `nav`, `main`, `section`, `dialog`, `footer`)
- **Styling:** Vanilla CSS3 with design tokens, mobile-first CSS Grid (`minmax(0, 1fr)`), `:focus-visible`, and `prefers-reduced-motion`
- **Logic:** Vanilla ES Modules (zero dependencies, zero build step)
- **Persistence:** Browser `localStorage` (`internship-board:saved:v1`)

## Run Locally

Because the app uses native ES modules (`<script type="module">`), serve the folder with any static HTTP server:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Folder Structure

```text
responsive-internship-board/
├── index.html
├── README.md
├── BRAIN.md
├── LICENSE
├── .gitignore
├── assets/
│   └── screenshots/
│       ├── desktop.png
│       └── mobile.png
├── css/
│   └── styles.css
├── data/
│   └── internships.js
└── js/
    ├── app.js
    ├── filters.js
    ├── render.js
    ├── storage.js
    └── utils.js
```

## Data Model Summary

Listings live in `data/internships.js` and are validated at startup in `js/utils.js`:

- `id`, `title`, `company`, `domain`, `type`, `workMode`, `location`
- `stipend`, `duration`, `postedAt` (`YYYY-MM-DD`), `deadline` (`YYYY-MM-DD`)
- `skills` (non-empty string array), `description`, `eligibility`, `applyUrl` (`https://`)

## Application Flow

```mermaid
flowchart TD
  A[Open Internship Board] --> B[Load local dataset]
  B --> C{Dataset valid?}
  C -- No --> D[Show error state]
  C -- Yes --> E[Render all listings]
  E --> F[Search / Filters / Sort]
  F --> G[Derive visible listings]
  G --> H{Any results?}
  H -- Yes --> I[Render internship cards]
  H -- No --> J[Show empty state]
  I --> K{User action}
  K --> L[Open details]
  K --> M[Save or unsave]
  K --> N[Open verified apply URL]
  M --> O[Persist IDs in localStorage]
  J --> P[Clear filters]
  P --> E
```

## Accessibility & Responsive Notes

- Tested against relevant WCAG 2.2 criteria: visible `<label>` elements on all controls, `:focus-visible` outlines, polite `aria-live` result count announcements, keyboard-only navigation (`Tab`, `Enter`, `Space`, `Escape`), and `prefers-reduced-motion` support.
- Verified with zero horizontal overflow at `360×800`, `390×844`, `768×1024`, `1024×768`, and `1440×900`.

## Limitations

- Uses a curated static demo dataset (`data/internships.js`); listings are not live vacancies.
- No backend, user accounts, or application submission processing.
- Saved internships are stored locally in the current browser and do not sync across devices.
