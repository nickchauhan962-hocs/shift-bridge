# ShiftBridge

**Working Tagline:** Nothing important gets lost between people, teams, or shifts.

## Product Overview

ShiftBridge is an operational continuity platform designed for manufacturing plants, warehouses, and multi-shift or multi-department teams. It helps frontline staff, supervisors, maintenance technicians, and operations managers capture operational issues, assign clear ownership, track resolution, and formally hand over unresolved work across shift changes.

## Product Status & Demonstration Limitations

- **Current Stage:** **Milestone 1 — Working Product Foundation (Local Demonstration Prototype)**
- **Not Production-Ready:** This version is a local demonstration prototype. It stores state in browser `localStorage` (`shiftbridge.demo.workspace.v1`) using fictional plant data (*Apex Precision Components (Demo Plant)*).
- **Important Limitations:**
  - Data is stored locally per browser and is **not** shared across devices or users.
  - There is **no** server-side authentication, multi-tenant database isolation, or cloud file storage yet.
  - Do not enter real passwords, secrets, or confidential operational records.

## Visual Identity

ShiftBridge uses a clean, white-first B2B SaaS interface tailored for industrial operations and management:

- **Foundations:** `#F7F8FA` background, `#FFFFFF` card surfaces, `#F0F2F6` soft section surfaces, `#202735` primary charcoal typography
- **Primary Brand:** Cobalt Blue (`#244BD7` / `#1939AE` hover / `#EAF0FF` pale tint)
- **Secondary Brand:** Royal Violet (`#7656D6` / `#6042BC` hover / `#F1EDFF` lavender highlight)
- **Semantic Statuses:** Success (`#25835B`), Warning (`#D9952B` — reserved strictly for warning/overdue/pending states), Critical (`#CE4444`)

## Implemented Features (Milestone 1)

- **Overview (`/`):** Live KPI cards (Total, Open, In Progress, Blocked, Overdue, Recently Resolved, Pending Handovers), pending handover alerts, blocked/overdue/critical watchlist, and recent operational activity timeline.
- **Issue Reporting:** Validated modal form with title, description, department, work area, category, priority, reporter, assigned owner, due date, and optional photo attachment (up to 1.5 MB with preview and removal).
- **Issue Management (`/issues`):** Search, filtering (status, category, department, priority, overdue-only), detail drawer with owner reassignment, priority/due-date updates, comments, immutable activity history, and distinct `Resolved` vs. `Closed` (verified) transitions.
- **Shift Handover (`/handover`):** Create shift handovers by department, outgoing/incoming shifts, supervisors, timestamp, and notes; automatically carries forward unresolved and blocked issues; supports incoming supervisor **Acknowledge Handover** without automatically resolving or closing open issues.
- **Teams (`/teams`) & Settings (`/settings`):** Department overview cards, shift/department-filterable employee roster, acting demo-user switcher, local storage summary, and workspace reset.

## Technology Stack

- **Framework:** Next.js 15 (App Router)
- **UI & Language:** React 19, TypeScript 5
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Testing:** Vitest (unit tests), Playwright (E2E & responsive visual QA)

## Architecture

- `src/types/domain.ts` — Core operational domain models (`Issue`, `ShiftHandover`, `ActivityEvent`, `Department`, `Employee`, `WorkspaceData`).
- `src/lib/domain-service.ts` — Pure business logic for metrics, filtering, issue lifecycle, and shift handover custody.
- `src/lib/repository.ts` — Async `ShiftBridgeRepository` interface with `LocalDemoRepository` (`localStorage`), structured for future replacement by Supabase / PostgreSQL.
- `src/lib/seed-data.ts` — Fictional demonstration factory dataset.
- `src/context/WorkspaceContext.tsx` — Client state provider and persistence actions.
- `src/components/` & `src/app/` — Responsive application shell, modals, drawers, and five primary routes.

## Repository Structure

```text
ShiftBridge/
├── .github/workflows/ci.yml
├── docs/                        # Milestone 0, 0.5 & 1 discovery, validation & QA docs
├── public/
├── src/
│   ├── app/                     # Next.js App Router pages (/, /issues, /handover, /teams, /settings)
│   ├── components/              # AppShell, StatusBadge, IssueReportModal, IssueDetailDrawer
│   ├── context/                 # WorkspaceContext
│   ├── lib/                     # domain-service, repository, seed-data, unit tests
│   └── types/                   # TypeScript domain definitions
├── tests/
│   └── e2e/                     # Playwright browser QA & responsive visual specs
├── CONTRIBUTING.md
├── package.json
├── package-lock.json
├── playwright.config.ts
└── README.md
```

## Local Setup & Commands

```bash
npm ci
npm run dev
```

Open `http://localhost:3000` in your browser.

On Windows PowerShell where `.ps1` script execution is restricted, use `npm.cmd`:

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:e2e
npm.cmd run build
```

See [docs/QA_REPORT.md](docs/QA_REPORT.md) for Milestone 1.1 & 1.2 browser QA results and [docs/ROADMAP.md](docs/ROADMAP.md) for full milestone details.

## Roadmap

- **Milestone 0:** Secondary research and product discovery *(Complete — primary validation pending)*
- **Milestone 0.5:** Customer interviews & validation *(Toolkit ready in `docs/`)*
- **Milestone 1:** Working product foundation *(Current local demo prototype)*
- **Milestone 2:** Supabase + PostgreSQL multi-tenant backend, authentication, and private object storage *(Planned)*

See [docs/ROADMAP.md](docs/ROADMAP.md) for full details.
