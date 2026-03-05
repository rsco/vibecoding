# CLAUDE.md

## Project Overview

**Office Chore App** — A single-page calendar app for tracking recurring office chores among team members. No backend; all data persists in `localStorage`.

## Tech Stack

- **React 19** + **TypeScript 5** (strict mode)
- **Vite 7** — dev server & build tool
- **Tailwind CSS v3** — utility-first styling; dynamic member colors via inline `style` props
- **No external state library** — `useReducer` + `localStorage`

## Key Directories

```
chore-app/src/
├── types/index.ts          # All shared TypeScript interfaces (Member, Chore, AppState, ...)
├── utils/
│   ├── storage.ts          # loadState / saveState (localStorage key: 'office-chore-app')
│   └── calendar.ts         # Recurrence expansion & calendar grid logic
├── hooks/useAppState.ts    # Single useReducer hook; auto-persists on every state change
├── components/
│   ├── Calendar/           # MonthView, DayCell, ChoreChip
│   ├── Modals/             # ChoreModal (add/edit), MembersModal
│   └── UI/                 # Button (variants: primary/secondary/danger/ghost), Modal shell
└── App.tsx                 # Root: owns modal state machine, wires state hook to UI
```

## Build & Dev Commands

All commands run from `chore-app/`:

```bash
npm run dev       # Vite dev server → http://localhost:5173 (HMR enabled)
npm run build     # tsc -b && vite build  (type-checks first, then bundles to dist/)
npm run lint      # ESLint with typescript-eslint + react-hooks rules
npm run preview   # Preview the production build locally
```

## Adding New Features or Fixing Bugs

**IMPORTANT:** When you work on a new feature or bug fix, create a git branch first.
Then work on changes in that branch for the remainder of the session.

## Data Model Essentials

- **Recurrence:** `type: 'none' | 'daily'` with `interval` (days), `startDate`, optional `endDate`
- **Completions:** stored as `{ choreId, date }` tuples — toggled per occurrence, not per chore
- **Occurrences:** computed on-demand in `calendar.ts`; never stored
- **Unassigned chores:** `assigneeId: null`; member removal sets this on affected chores

## Additional Documentation

Check these files when working on relevant areas:

| Topic | File |
|---|---|
| Architectural patterns & design decisions | `.claude/docs/architectural_patterns.md` |
