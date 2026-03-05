# Architectural Patterns

Patterns observed across multiple files in `chore-app/`.

---

## 1. Centralized Reducer + Auto-Persist

**Files:** `hooks/useAppState.ts`, `utils/storage.ts`

All mutations go through a single `useReducer`. A `useEffect` watching `state` calls `saveState()` on every change — no manual save calls anywhere else.

- `loadState()` is the reducer initializer (third arg to `useReducer`), so state hydrates from localStorage before first render.
- `saveState()` / `loadState()` are both wrapped in try/catch; failures are silent with a `DEFAULT_STATE` fallback.

---

## 2. Discriminated Union for Modal State

**Files:** `App.tsx`, `components/Modals/ChoreModal.tsx`

Modal visibility is a single state value with a `kind` discriminant:

```
{ kind: 'none' }
{ kind: 'members' }
{ kind: 'addChore' }
{ kind: 'editChore'; chore: Chore }
```

`ChoreModal` is reused for add and edit — its mode is determined by whether an initial `chore` prop is present. This avoids two separate boolean flags that could get out of sync.

---

## 3. Computed Data, Not Derived Storage

**Files:** `utils/calendar.ts`, `components/Calendar/MonthView.tsx`

Chore occurrences are never stored — they are computed fresh each render by `getOccurrencesForDays(chores, completions, days)`. This returns a `Map<dateStr, ChoreOccurrence[]>`.

Consequence: changing a chore's recurrence retroactively updates the entire calendar. There is no stale derived data to migrate.

---

## 4. Date Strings as the Primary Date Type

**Files:** `utils/calendar.ts`, `utils/storage.ts`, `types/index.ts`, all components

Dates are stored and passed as `"YYYY-MM-DD"` strings, not `Date` objects. `Date` objects are only constructed at the last moment for display or arithmetic, via `fromDateString()` and `toDateString()` helpers.

This avoids timezone serialization bugs in JSON and makes equality checks (`===`) safe.

---

## 5. Normalized State with Foreign Keys

**Files:** `types/index.ts`, `hooks/useAppState.ts`

State is normalized: `members`, `chores`, and `completions` are flat arrays. References use string IDs (`assigneeId`, `choreId`). There is no nesting.

Referential integrity is maintained in the reducer:
- `REMOVE_MEMBER` sets `assigneeId = null` on affected chores (rather than deleting them).
- `REMOVE_CHORE` filters out all completions for that `choreId`.

---

## 6. Component Responsibility Tiers

**Files:** `components/UI/`, `components/Calendar/`, `components/Modals/`, `App.tsx`

| Tier | Components | Responsibility |
|---|---|---|
| Atoms | `Button`, `Modal` | Styling + DOM behavior only; no business logic |
| Display | `ChoreChip`, `DayCell` | Render data passed via props; fire callbacks upward |
| Composite | `MonthView`, `ChoreModal`, `MembersModal` | Own local UI state (current month, form fields) |
| Root | `App` | Owns modal state machine; wires `useAppState` to the tree |

Callbacks always flow up to `App`; data flows down as props. No context or global store.

---

## 7. ID Generation Pattern

**Files:** `components/Modals/ChoreModal.tsx`, `components/Modals/MembersModal.tsx`

New IDs are generated inline at save time:

```ts
id: Math.random().toString(36).slice(2) + Date.now().toString(36)
```

Same pattern in both modals. Sufficient for a single-user, client-only app.

---

## 8. Dual-Mode Forms

**Files:** `components/Modals/ChoreModal.tsx`, `components/Modals/MembersModal.tsx`

Forms initialize local state from props (or defaults) on mount. `ChoreModal` accepts an optional `chore` prop — present means edit mode, absent means add mode. The save handler creates a new object either way and calls the appropriate callback (`onSave` vs `onUpdate`).
