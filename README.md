# CodeTrack — Smart DSA Progress Tracker & Revision Analytics

**CodeTrack** is a modern, responsive Data Structures & Algorithms (DSA) workspace built with **React**, **Vite**, **Tailwind CSS**, and **Recharts**. It helps developers and interview candidates track solved problems across LeetCode and Codeforces, retain patterns using a **3/7/15/30-day spaced-repetition scheduler**, document structured problem notes, and identify weak topics through interactive analytics computed from their workspace data.

> **Current Status:** Frontend Phases **1–6** complete with `localStorage` persistence and **mock LeetCode/Codeforces synchronization** (`src/services/platformService.js`). Real backend persistence, authentication, and live external API integration are **planned** for Phase 7.

---

## Key Features

- **Single-Screen Dashboard (`/`)**
  - Clean, non-scrollable desktop overview displaying key KPIs (**Problems Solved**, **Current Streak**, **Weekly Goal**, **Due for Revision**), weekly activity bar chart, platform & difficulty breakdown, today's focus progress, and revision reminder.
- **Problem Tracker (`/problems`)**
  - Full CRUD (add, edit, delete), starring, inline status updates (`Solved`, `Attempted`, `Revisit`, `Todo`), multi-filtering by topic, difficulty, status, and platform, sorting, URL-synced search, and **CSV export**.
- **Smart Revision Scheduler (`/revision`)**
  - Spaced-repetition ladder across **3 → 7 → 15 → 30-day** intervals with **Due Queue**, **Upcoming**, **Mastered**, and **Unscheduled** tabs.
  - Active-recall review modal that lets you reveal saved notes before rating recall confidence (**Again**, **Hard**, **Good**, **Easy**).
- **Structured Problem Notes (`/notes`)**
  - Slide-over note editor and searchable knowledge base covering **approach & intuition**, **mistakes / edge cases**, **time & space complexity** (with quick Big-O presets), key takeaways, copyable code snippets, and **Markdown cheat-sheet export**.
- **Weak-Topic Analytics & Goals (`/analytics`)**
  - Topic mastery scoring with color-coded horizontal bar chart, difficulty mix donut chart, **16-week consistency heatmap**, actionable practice recommendations, and custom preparation goals tied to live metrics.
- **Contest Analysis (`/contests`)**
  - Dual-line LeetCode & Codeforces rating trajectory chart using mock contest history and user-logged entries, contest accuracy insights, post-contest retrospective logs, add/delete contest modal, and graceful empty states.
- **Settings & Mock Platform Sync (`/settings`)**
  - Configurable LeetCode and Codeforces handles with **simulated (mock) syncing** and disconnect controls (live API sync is planned for Phase 7), profile editor, auto-schedule preference, **JSON backup export/import**, and **Reset Demo Data**.
- **Global Productivity Tools**
  - `Ctrl+K` / `Cmd+K` **Quick Search** command palette (synced live with `/problems?search=...`), due-revision notifications popover, toast feedback, and responsive sidebar/mobile drawer navigation.

---

## Screenshots

Add screenshots of your running app at the paths below so GitHub renders them in this layout (image files are not yet present in the repository):

| Dashboard (Single-Screen Overview) | Problem Tracker |
| :---: | :---: |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Problems](docs/screenshots/problems.png) |

| Revision Scheduler | Analytics & Heatmap |
| :---: | :---: |
| ![Revision](docs/screenshots/revision.png) | ![Analytics](docs/screenshots/analytics.png) |

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend Framework** | React 19 |
| **Build Tool** | Vite 8 |
| **Styling** | Tailwind CSS v4 |
| **Routing** | React Router 7 |
| **Charts & Visualizations** | Recharts 3 |
| **Icons** | Lucide React |
| **Persistence (Current)** | Browser `localStorage` (`codetrack_state_v1`) |
| **Linting** | ESLint 10 (`react-hooks`, `react-refresh`) |
| **Planned Backend (Phase 7)** | Node.js, Express, MongoDB Atlas, Mongoose, JWT Auth |

---

## Folder Structure

```text
codetrack/
├── index.html                  # App entry HTML & Google Fonts (Inter, JetBrains Mono)
├── package.json                # Dependencies and npm scripts
├── vite.config.js              # Vite + React + Tailwind v4 config
└── src/
    ├── App.jsx                 # Route definitions for all 7 pages
    ├── main.jsx                # React root mount
    ├── index.css               # Tailwind v4 theme tokens and base styles
    │
    ├── context/                # Centralized state & actions
    │   ├── AppContext.jsx      # CRUD, revision, contest, goal, sync & persistence logic
    │   └── useApp.js           # Custom hook for consuming AppContext
    │
    ├── data/
    │   └── seedData.js         # Initial curated DSA problems, notes, contests & goals
    │
    ├── services/
    │   └── platformService.js  # Mock LeetCode/Codeforces sync adapter (API-ready)
    │
    ├── utils/                  # Pure helper functions
    │   ├── analytics.js        # Streaks, activity series, heatmap & weak-topic scoring
    │   ├── revision.js         # 3/7/15/30-day spaced-repetition engine
    │   └── storage.js          # localStorage load/save/clear + JSON/CSV export helpers
    │
    ├── components/
    │   ├── Sidebar.jsx         # Left navigation menu with live revision badge
    │   ├── Topbar.jsx          # Header, Quick Search trigger, notifications & profile
    │   ├── layout/             # AppLayout (responsive shell + Dashboard viewport lock)
    │   ├── dashboard/          # ActivityChart, PlatformOverview, ContributionHeatmap
    │   ├── problems/           # ProblemModal & NoteDrawer
    │   └── common/             # Badge, Modal, EmptyState, Toast, QuickSearchModal
    │
    └── pages/                  # One component per route
        ├── DashboardPage.jsx
        ├── ProblemsPage.jsx
        ├── RevisionPage.jsx
        ├── NotesPage.jsx
        ├── AnalyticsPage.jsx
        ├── ContestsPage.jsx
        └── SettingsPage.jsx
```

---

## Getting Started

### Prerequisites
- **Node.js** `v20.19+` or `v22.12+` (compatible with Vite 8)
- **npm** `v9+`

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/Alex-Ravi/CodeTrack.git
cd CodeTrack

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **http://localhost:5173** in your browser. The workspace loads immediately with curated demo data stored in your browser's `localStorage`.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite dev server with hot reload |
| `npm run build` | Builds the production bundle to `dist/` |
| `npm run preview` | Locally previews the production build |
| `npm run lint` | Runs ESLint across the project |

---

## Development Roadmap

- [x] **Phase 1:** Dashboard with live DSA statistics and activity analytics
- [x] **Phase 2:** LeetCode & Codeforces account integration *(mock adapter with configurable handles)*
- [x] **Phase 3:** Problem tracker with topic, difficulty, status, and platform filters
- [x] **Phase 4:** Smart revision scheduler (3 / 7 / 15 / 30-day intervals)
- [x] **Phase 5:** Problem notes (approach, mistakes, time & space complexity, code snippets)
- [x] **Phase 6:** Weak-topic analytics, preparation goals, and contest analysis
- [ ] **Phase 7:** Express + MongoDB Atlas backend, JWT authentication, and **planned** live LeetCode/Codeforces API integration
- [ ] **Phase 8:** Unit tests (Vitest), route-level code splitting, and cloud deployment

---

## License

This project is licensed under the [MIT License](LICENSE).
